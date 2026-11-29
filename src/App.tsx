import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LayoutShell } from './components/LayoutShell';
import { HomePage } from './components/HomePage';
import { DictionaryView } from './components/DictionaryView';
import { ExplorerView } from './components/ExplorerView';
import { LearningView } from './components/LearningView';
import { AiAssistantView } from './components/AiAssistantView';
import { GamesView } from './components/GamesView';
import { VocabularyBankView } from './components/VocabularyBankView';
import {
  FavoritesView,
  ProfileView,
  ResetPasswordView,
} from './components/FavoritesAndProfileView';
import { AdminDashboardView } from './components/AdminDashboardView';
import { ConfirmDialog } from './components/ConfirmDialog';
import { NotFoundView } from './components/NotFoundView';
import { isSupabaseConfigured, supabase } from './lib/supabase';
import {
  dictionaryService,
  favoritesService,
  historyService,
  learningService,
  liveDictionaryService,
  profileService,
  statusService,
  vocabularyService,
  type PlatformStatus,
} from './services/kamusService';
import { isValidGameType } from './engine/GameRegistry';
import {
  mapSupabaseAuthErrorToIndonesian,
  parseRecoveryCallbackParams,
} from './utils/authValidation';
import { updatePageSeo } from './utils/seo';
import type {
  AppSectionItem,
  DictionaryEntry,
  DictionaryLookupOutcome,
  DictionarySearchItem,
  DictionarySource,
  FavoriteWordSnapshot,
  GameType,
  LearningModuleCode,
  SearchHistoryItem,
  UserProfileState,
  VocabularyEntry,
  VocabularyEntryType,
  WordCategory,
} from './types/kamus';

interface MinimalSupabaseUser {
  id: string;
  email?: string;
  created_at?: string;
  email_confirmed_at?: string | null;
  user_metadata?: Record<string, unknown>;
}

const FAVORITES_KEY = 'eduzone_kamus_favorites_v1';
const VOCAB_FAVORITES_KEY = 'eduzone_vocab_favorites_v1';
const HISTORY_KEY = 'eduzone_kamus_history_v1';
const GUEST_LEARNING_KEY = 'eduzone_kamus_learning_completed_v1';

const VOCAB_SLUG_TO_TYPE: Record<string, VocabularyEntryType> = {
  sinonim: 'synonym',
  antonim: 'antonym',
  peribahasa: 'proverb',
  idiom: 'idiom',
};

const VOCAB_TYPE_TO_SLUG: Record<VocabularyEntryType, string> = {
  synonym: 'sinonim',
  antonym: 'antonim',
  proverb: 'peribahasa',
  idiom: 'idiom',
};

function parseRouteFromPath(pathname: string): {
  section: AppSectionItem['id'];
  wordSlug?: string;
  gameType?: GameType;
  vocabTab?: VocabularyEntryType;
} {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/') return { section: 'beranda' };
  if (clean.startsWith('/kamus/')) {
    const slug = decodeURIComponent(clean.slice('/kamus/'.length));
    return slug ? { section: 'kamus', wordSlug: slug } : { section: 'kamus' };
  }
  if (clean === '/kamus') return { section: 'kamus' };
  if (clean === '/jelajahi') return { section: 'jelajahi' };
  if (clean === '/bank-kosakata') return { section: 'bank-kosakata', vocabTab: 'synonym' };
  if (clean.startsWith('/bank-kosakata/')) {
    const sub = clean.slice('/bank-kosakata/'.length).toLowerCase();
    return {
      section: 'bank-kosakata',
      vocabTab: VOCAB_SLUG_TO_TYPE[sub] || 'synonym',
    };
  }
  if (clean === '/pembelajaran') return { section: 'pembelajaran' };
  if (clean === '/kamus-ai') return { section: 'kamus-ai' };
  if (clean.startsWith('/permainan/')) {
    const gt = decodeURIComponent(clean.slice('/permainan/'.length));
    return isValidGameType(gt) ? { section: 'permainan', gameType: gt } : { section: 'not-found' };
  }
  if (clean === '/permainan') return { section: 'permainan' };
  if (clean === '/favorit') return { section: 'favorit' };
  if (clean === '/profil') return { section: 'profil' };
  if (clean === '/reset-password') return { section: 'reset-password' };
  if (clean === '/admin') return { section: 'admin' };
  return { section: 'not-found' };
}

function buildPathForSection(section: AppSectionItem['id'], subParam?: string): string {
  if (section === 'beranda') return '/';
  if (section === 'kamus' && subParam) return `/kamus/${encodeURIComponent(subParam)}`;
  if (section === 'permainan' && subParam) return `/permainan/${encodeURIComponent(subParam)}`;
  if (section === 'bank-kosakata' && subParam && subParam in VOCAB_TYPE_TO_SLUG) {
    return `/bank-kosakata/${VOCAB_TYPE_TO_SLUG[subParam as VocabularyEntryType]}`;
  }
  if (section === 'not-found') return window.location.pathname;
  return `/${section}`;
}

function toFavoriteSnapshotFromAny(raw: unknown): FavoriteWordSnapshot | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const slug = typeof obj.slug === 'string' ? obj.slug.trim() : '';
  if (!slug) return null;
  if (typeof obj.word === 'string' && typeof obj.shortDefinition === 'string') {
    return {
      slug,
      word: obj.word,
      partOfSpeech: typeof obj.partOfSpeech === 'string' ? obj.partOfSpeech : 'Kata',
      shortDefinition: obj.shortDefinition,
      sourceName:
        typeof obj.sourceName === 'string' ? obj.sourceName : 'KamusDaring (kamusdaring.web.id)',
      sourceUrl:
        typeof obj.sourceUrl === 'string'
          ? obj.sourceUrl
          : `https://kamusdaring.web.id/${encodeURIComponent(slug)}`,
      savedAt: typeof obj.savedAt === 'string' ? obj.savedAt : new Date().toISOString(),
    };
  }
  const defs = Array.isArray(obj.definitions) ? (obj.definitions as Array<{ text?: string }>) : [];
  return {
    slug,
    word: typeof obj.word === 'string' ? obj.word : slug.replace(/-/g, ' '),
    partOfSpeech: typeof obj.partOfSpeech === 'string' ? obj.partOfSpeech : 'Kata',
    shortDefinition: defs[0]?.text || '',
    sourceName:
      typeof obj.sourceAttribution === 'string'
        ? obj.sourceAttribution
        : 'KamusDaring (kamusdaring.web.id)',
    sourceUrl: `https://kamusdaring.web.id/${encodeURIComponent(slug)}`,
    savedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : new Date().toISOString(),
  };
}

function readLocalFavorites(): FavoriteWordSnapshot[] {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(toFavoriteSnapshotFromAny)
      .filter((item): item is FavoriteWordSnapshot => Boolean(item));
  } catch {
    return [];
  }
}

function writeLocalFavorites(items: FavoriteWordSnapshot[]) {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage error
  }
}

function readLocalVocabFavoriteIds(): string[] {
  try {
    const raw = localStorage.getItem(VOCAB_FAVORITES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function writeLocalVocabFavoriteIds(ids: string[]) {
  try {
    localStorage.setItem(VOCAB_FAVORITES_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage error
  }
}

function readLocalSearchHistory(): SearchHistoryItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item): SearchHistoryItem | null => {
        if (typeof item === 'string' && item.trim()) {
          return { query: item.trim(), searchedAt: new Date().toISOString() };
        }
        if (item && typeof item === 'object' && typeof (item as SearchHistoryItem).query === 'string') {
          return {
            query: (item as SearchHistoryItem).query,
            slug: (item as SearchHistoryItem).slug,
            searchedAt: (item as SearchHistoryItem).searchedAt || new Date().toISOString(),
          };
        }
        return null;
      })
      .filter((x): x is SearchHistoryItem => Boolean(x));
  } catch {
    return [];
  }
}

function writeLocalSearchHistory(items: SearchHistoryItem[]) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage error
  }
}

function readLocalCompletedModules(): string[] {
  try {
    const raw = localStorage.getItem(GUEST_LEARNING_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function writeLocalCompletedModules(ids: string[]) {
  try {
    localStorage.setItem(GUEST_LEARNING_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage error
  }
}

function entryToFavoriteSnapshot(entry: DictionaryEntry): FavoriteWordSnapshot {
  return {
    slug: entry.slug,
    word: entry.headword,
    partOfSpeech: entry.wordClasses.join(', ') || 'Kosakata',
    shortDefinition: (entry.senses[0]?.definition || '').slice(0, 260),
    sourceName: entry.source.displayName,
    sourceUrl: entry.source.sourceUrl,
    savedAt: new Date().toISOString(),
  };
}

export default function App() {
  const initialRoute = useMemo(() => parseRouteFromPath(window.location.pathname), []);
  const initialRecoveryParams = useMemo(
    () => parseRecoveryCallbackParams(window.location.hash, window.location.search),
    []
  );

  const [activeSection, setActiveSection] = useState<AppSectionItem['id']>(
    initialRecoveryParams.isRecovery || initialRecoveryParams.hasAuthError
      ? 'reset-password'
      : initialRoute.section
  );
  const [requestedPath, setRequestedPath] = useState<string>(window.location.pathname);
  const [platformStatus, setPlatformStatus] = useState<PlatformStatus | null>(null);
  const [categories, setCategories] = useState<WordCategory[]>([]);
  const [dailyEntry, setDailyEntry] = useState<DictionaryEntry | null>(null);
  const [dailySource, setDailySource] = useState<DictionarySource | null>(null);
  const [popularQueries, setPopularQueries] = useState<Array<{ word: string; slug: string }>>([]);

  // Live Dictionary State
  const [dictQuery, setDictQuery] = useState('');
  const [activeEntry, setActiveEntry] = useState<DictionaryEntry | null>(null);
  const [searchItems, setSearchItems] = useState<DictionarySearchItem[]>([]);
  const [vocabSearchMatches, setVocabSearchMatches] = useState<VocabularyEntry[]>([]);
  const [lookupOutcome, setLookupOutcome] = useState<DictionaryLookupOutcome | null>(null);
  const [dictLoading, setDictLoading] = useState(false);
  const [dictError, setDictError] = useState<string | null>(null);

  // Cross-section Handoffs
  const [explorerCategory, setExplorerCategory] = useState('Semua');
  const [learningInitialCode, setLearningInitialCode] = useState<LearningModuleCode>('A');
  const [vocabTab, setVocabTab] = useState<VocabularyEntryType>(initialRoute.vocabTab || 'synonym');
  const [selectedVocabEntryId, setSelectedVocabEntryId] = useState<string | null>(null);
  const [initialGameType, setInitialGameType] = useState<GameType | null>(
    initialRoute.gameType || null
  );
  const [adminInitialTab, setAdminInitialTab] = useState<'analytics' | 'games'>('analytics');
  const [aiInitialPrompt, setAiInitialPrompt] = useState('');

  // Favorites & Search History
  const [favoriteWords, setFavoriteWords] = useState<FavoriteWordSnapshot[]>(readLocalFavorites);
  const [favoriteVocabIds, setFavoriteVocabIds] = useState<string[]>(readLocalVocabFavoriteIds);
  const [allVocabEntries, setAllVocabEntries] = useState<VocabularyEntry[]>([]);
  const [favoritesLoading, setFavoritesLoading] = useState(false);
  const [pendingMergeItems, setPendingMergeItems] = useState<FavoriteWordSnapshot[]>([]);
  const [searchHistory, setSearchHistory] = useState<SearchHistoryItem[]>(readLocalSearchHistory);
  const [guestCompletedModules, setGuestCompletedModules] = useState<string[]>(
    readLocalCompletedModules
  );
  const [learningRefreshKey, setLearningRefreshKey] = useState(0);

  // User Profile & Admin Session
  const [authLoading, setAuthLoading] = useState<boolean>(isSupabaseConfigured);
  const [hasRecoverySession, setHasRecoverySession] = useState<boolean>(false);
  const [recoveryVerifyError, setRecoveryVerifyError] = useState<string | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfileState | null>(null);
  const [profileSyncError, setProfileSyncError] = useState<string | null>(null);
  const [supabaseAccessToken, setSupabaseAccessToken] = useState<string | null>(null);
  const [devAdminToken, setDevAdminToken] = useState<string | null>(null);

  const dictAbortRef = useRef<AbortController | null>(null);
  const activeSectionRef = useRef(activeSection);
  activeSectionRef.current = activeSection;
  const sessionUserRef = useRef<MinimalSupabaseUser | null>(null);

  const pushSearchHistory = useCallback(
    (query: string, slug?: string, token?: string | null) => {
      const clean = query.trim();
      if (clean.length < 2) return;
      const item: SearchHistoryItem = {
        query: clean,
        slug,
        searchedAt: new Date().toISOString(),
      };
      setSearchHistory((prev) => {
        const next = [
          item,
          ...prev.filter((t) => t.query.toLowerCase() !== clean.toLowerCase()),
        ].slice(0, 12);
        writeLocalSearchHistory(next);
        return next;
      });
      if (token) {
        historyService.record(clean, slug, token).catch(() => {});
      }
    },
    []
  );

  const loadBootstrapData = useCallback(async () => {
    const status = await statusService.getStatus().catch(() => null);
    if (status) {
      setPlatformStatus(status);
      if (status.supabaseDatabaseConfigured && !status.supabaseSchemaReady) {
        return;
      }
    }

    const [catRes, featuredRes, trendRes, vocabRes] = await Promise.allSettled([
      dictionaryService.getCategories(),
      liveDictionaryService.getFeatured(),
      dictionaryService.getTrending(),
      vocabularyService.list({}),
    ]);

    if (catRes.status === 'fulfilled') {
      setCategories(catRes.value.categories || []);
    }
    if (featuredRes.status === 'fulfilled') {
      setDailyEntry(featuredRes.value.dailyEntry || null);
      setDailySource(featuredRes.value.source || null);
      if (featuredRes.value.popularQueries?.length) {
        setPopularQueries(featuredRes.value.popularQueries);
      }
    }
    if (trendRes.status === 'fulfilled' && trendRes.value.popularQueries?.length) {
      setPopularQueries(trendRes.value.popularQueries);
    }
    if (vocabRes.status === 'fulfilled') {
      setAllVocabEntries(vocabRes.value.entries || []);
    }
  }, []);

  const syncUserCollections = useCallback(async (token: string) => {
    setFavoritesLoading(true);
    try {
      const [favRes, histRes, vocabFavRes] = await Promise.allSettled([
        favoritesService.list(token),
        historyService.list(token),
        vocabularyService.listFavorites(token),
      ]);

      if (favRes.status === 'fulfilled') {
        const serverFavs = favRes.value.favorites || [];
        const localGuestFavs = readLocalFavorites();
        const serverSlugs = new Set(serverFavs.map((w) => w.slug));
        const unsynced = localGuestFavs.filter((w) => w.slug && !serverSlugs.has(w.slug));
        setFavoriteWords(serverFavs);
        if (unsynced.length > 0) {
          setPendingMergeItems(unsynced);
        }
      }

      if (histRes.status === 'fulfilled' && histRes.value.history?.length) {
        setSearchHistory(histRes.value.history);
      }

      if (vocabFavRes.status === 'fulfilled') {
        setFavoriteVocabIds(vocabFavRes.value.entryIds || []);
      }
    } catch {
      // Keep current state if favorites endpoint fails
    } finally {
      setFavoritesLoading(false);
    }
  }, []);

  const loadProfile = useCallback(
    async (token?: string | null, adminToken?: string | null, authUser?: MinimalSupabaseUser | null) => {
      try {
        const extraHeaders: Record<string, string> = {};
        if (adminToken) extraHeaders['X-Dev-Admin-Token'] = adminToken;
        const urlSuffix = adminToken ? '?role=admin' : '';
        if (urlSuffix) {
          const res = await fetch(`/api/profile${urlSuffix}`, { headers: extraHeaders });
          if (res.ok) {
            const data = await res.json();
            setUserProfile(data.profile || null);
            setProfileSyncError(null);
          }
          return;
        }
        const data = await profileService.getProfile(token, extraHeaders);
        setUserProfile(data.profile || null);
        setProfileSyncError(null);
      } catch (err) {
        const resolvedAuthUser = authUser ?? sessionUserRef.current;
        if (token && resolvedAuthUser) {
          setProfileSyncError(
            err instanceof Error && err.message
              ? err.message
              : 'Profil dan statistik akun sedang gagal dimuat dari server.'
          );
          setUserProfile((prev) => {
            if (prev && !prev.isGuest && prev.id === resolvedAuthUser.id) {
              return prev;
            }
            const meta = resolvedAuthUser.user_metadata || {};
            const metaDisplayName =
              typeof meta.display_name === 'string' && meta.display_name.trim()
                ? meta.display_name.trim()
                : typeof meta.full_name === 'string' && meta.full_name.trim()
                  ? meta.full_name.trim()
                  : resolvedAuthUser.email?.split('@')[0] || 'Pengguna EduZone';
            const metaAvatar =
              typeof meta.avatar_url === 'string' && meta.avatar_url.trim()
                ? meta.avatar_url.trim()
                : null;
            return {
              id: resolvedAuthUser.id,
              email: resolvedAuthUser.email || '',
              displayName: metaDisplayName,
              educationLevel: 'Umum',
              avatarUrl: metaAvatar,
              role: 'user',
              isGuest: false,
              createdAt: resolvedAuthUser.created_at,
              emailConfirmed: Boolean(resolvedAuthUser.email_confirmed_at),
              xp: 0,
              level: 1,
              streakDays: 0,
              favoritesCount: 0,
              learnedVocabCount: 0,
              totalGamesPlayed: 0,
              totalGameScore: 0,
              badges: [],
              completedModules: [],
              recentLearningActivities: [],
              learningTrend: [],
              recentGames: [],
            };
          });
          return;
        }
        setUserProfile(null);
      }
    },
    []
  );

  const fetchWordBySlug = useCallback(
    async (slug: string) => {
      if (dictAbortRef.current) {
        dictAbortRef.current.abort();
      }
      const controller = new AbortController();
      dictAbortRef.current = controller;

      setDictLoading(true);
      setDictError(null);
      setLookupOutcome(null);

      try {
        const outcome = await liveDictionaryService.getWord(slug, {
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;

        setLookupOutcome(outcome);
        if (outcome.status === 'found' && outcome.entry) {
          setActiveEntry(outcome.entry);
          setDictQuery(outcome.entry.headword);
          pushSearchHistory(outcome.entry.headword, outcome.entry.slug, supabaseAccessToken);
          vocabularyService
            .search(outcome.entry.headword, 4)
            .then((r) => setVocabSearchMatches(r.items || []))
            .catch(() => setVocabSearchMatches([]));
        } else {
          setActiveEntry(null);
          const readableQuery = outcome.query || slug.replace(/-/g, ' ');
          setDictQuery(readableQuery);
          setSearchItems([]);
          if (outcome.status !== 'not_found') {
            setDictError(outcome.message);
          }
        }
      } catch (err) {
        if ((err as Error)?.name === 'AbortError' || controller.signal.aborted) return;
        setActiveEntry(null);
        setDictError('Layanan kamus sedang tidak dapat dihubungi. Silakan coba kembali.');
      } finally {
        if (dictAbortRef.current === controller) {
          dictAbortRef.current = null;
          setDictLoading(false);
        }
      }
    },
    [pushSearchHistory, supabaseAccessToken]
  );

  const performDictionarySearch = useCallback(
    async (query: string) => {
      const clean = query.trim();
      if (dictAbortRef.current) {
        dictAbortRef.current.abort();
      }

      setDictQuery(clean);
      setActiveEntry(null);
      setLookupOutcome(null);
      setDictError(null);
      setVocabSearchMatches([]);

      if (clean.length < 2) {
        setSearchItems([]);
        setDictLoading(false);
        return;
      }

      const controller = new AbortController();
      dictAbortRef.current = controller;
      setDictLoading(true);
      pushSearchHistory(clean, undefined, supabaseAccessToken);

      vocabularyService
        .search(clean, 4)
        .then((r) => {
          if (!controller.signal.aborted) setVocabSearchMatches(r.items || []);
        })
        .catch(() => {});

      try {
        const res = await liveDictionaryService.search(clean, {
          limit: 12,
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;

        setSearchItems(res.items || []);

        if (res.entry) {
          setActiveEntry(res.entry);
          setLookupOutcome({
            status: 'found',
            query: res.query,
            entry: res.entry,
            suggestions: res.items,
            message: '',
            source: res.entry.source,
            cacheStatus: res.cacheStatus,
          });
          const canonicalPath = buildPathForSection('kamus', res.entry.slug);
          if (window.location.pathname !== canonicalPath) {
            window.history.replaceState({}, '', canonicalPath);
            setRequestedPath(canonicalPath);
          }
          return;
        }

        if (res.status === 'rate_limited' || res.status === 'error') {
          setDictError(res.message);
          setLookupOutcome({
            status: res.status,
            query: res.query,
            entry: null,
            suggestions: [],
            message: res.message,
            source: res.source,
            cacheStatus: res.cacheStatus,
          });
          return;
        }

        if (res.items.length === 0) {
          setLookupOutcome({
            status: 'not_found',
            query: res.query,
            entry: null,
            suggestions: [],
            message:
              res.message ||
              'Tidak ditemukan entri untuk kata ini pada sumber kamus yang sedang digunakan.',
            source: res.source,
            cacheStatus: res.cacheStatus,
          });
        }
      } catch (err) {
        if ((err as Error)?.name === 'AbortError' || controller.signal.aborted) return;
        setSearchItems([]);
        setDictError('Layanan kamus sedang tidak dapat dihubungi. Silakan coba kembali.');
      } finally {
        if (dictAbortRef.current === controller) {
          dictAbortRef.current = null;
          setDictLoading(false);
        }
      }
    },
    [pushSearchHistory, supabaseAccessToken]
  );

  useEffect(() => {
    loadBootstrapData();

    if (isSupabaseConfigured && supabase) {
      const sb = supabase;
      const initSupabaseSession = async () => {
        try {
          if (initialRecoveryParams.tokenHash) {
            const { data: otpData, error: otpErr } = await sb.auth.verifyOtp({
              token_hash: initialRecoveryParams.tokenHash,
              type: 'recovery',
            });
            if (otpErr) {
              setRecoveryVerifyError(mapSupabaseAuthErrorToIndonesian(otpErr.message));
            } else if (otpData?.session) {
              setHasRecoverySession(true);
              setRecoveryVerifyError(null);
              setActiveSection('reset-password');
              if (window.location.pathname !== '/reset-password') {
                window.history.replaceState({}, '', '/reset-password');
                setRequestedPath('/reset-password');
              }
            }
          }

          const { data } = await sb.auth.getSession();
          const token = data.session?.access_token || null;
          sessionUserRef.current = (data.session?.user as MinimalSupabaseUser | undefined) ?? null;
          setSupabaseAccessToken(token);
          if (token) {
            if (initialRoute.section === 'reset-password' || initialRecoveryParams.isRecovery) {
              setHasRecoverySession(true);
              setActiveSection('reset-password');
              if (window.location.pathname !== '/reset-password') {
                window.history.replaceState({}, '', '/reset-password');
                setRequestedPath('/reset-password');
              }
            }
            await Promise.all([
              loadProfile(token, null, sessionUserRef.current),
              syncUserCollections(token),
            ]);
          } else if (
            initialRoute.section === 'reset-password' &&
            initialRecoveryParams.code &&
            !initialRecoveryParams.hasAuthError
          ) {
            setRecoveryVerifyError(
              'Tautan pemulihan dibuka pada peramban atau perangkat berbeda dari saat permintaan dibuat, atau tautan sudah kedaluwarsa. Silakan kirim ulang tautan Lupa Sandi dari perangkat ini.'
            );
          }
        } catch (err) {
          if (initialRoute.section === 'reset-password' || initialRecoveryParams.isRecovery) {
            setRecoveryVerifyError(mapSupabaseAuthErrorToIndonesian((err as Error).message));
          }
        } finally {
          setAuthLoading(false);
        }
      };

      initSupabaseSession();

      const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
        const token = session?.access_token || null;
        sessionUserRef.current = (session?.user as MinimalSupabaseUser | undefined) ?? null;
        setSupabaseAccessToken(token);

        if (event === 'PASSWORD_RECOVERY') {
          setHasRecoverySession(true);
          setRecoveryVerifyError(null);
          setActiveSection('reset-password');
          if (window.location.pathname !== '/reset-password') {
            window.history.replaceState({}, '', '/reset-password');
            setRequestedPath('/reset-password');
          }
        }

        if (token) {
          loadProfile(token, null, sessionUserRef.current);
          syncUserCollections(token);
        } else {
          setUserProfile(null);
          setProfileSyncError(null);
          setHasRecoverySession(false);
          setFavoriteWords(readLocalFavorites());
          setFavoriteVocabIds(readLocalVocabFavoriteIds());
          setSearchHistory(readLocalSearchHistory());
          if (event === 'SIGNED_OUT' && activeSectionRef.current === 'admin') {
            setActiveSection('profil');
            window.history.replaceState({}, '', '/profil');
            setRequestedPath('/profil');
          }
        }
        setAuthLoading(false);
      });
      return () => sub.subscription.unsubscribe();
    } else {
      loadProfile(null, null);
      setAuthLoading(false);
    }
  }, [initialRoute.section, loadBootstrapData, loadProfile, syncUserCollections]);

  useEffect(() => {
    if (initialRoute.section === 'kamus' && initialRoute.wordSlug) {
      fetchWordBySlug(initialRoute.wordSlug);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    updatePageSeo(activeSection, activeEntry);
  }, [activeSection, activeEntry]);

  useEffect(() => {
    const handlePop = () => {
      const parsed = parseRouteFromPath(window.location.pathname);
      setRequestedPath(window.location.pathname);
      setActiveSection(parsed.section);
      if (parsed.section === 'kamus' && parsed.wordSlug) {
        fetchWordBySlug(parsed.wordSlug);
      } else if (parsed.section === 'kamus') {
        setActiveEntry(null);
        setLookupOutcome(null);
      } else if (parsed.section === 'permainan') {
        setInitialGameType(parsed.gameType || null);
      } else if (parsed.section === 'bank-kosakata' && parsed.vocabTab) {
        setVocabTab(parsed.vocabTab);
        setSelectedVocabEntryId(null);
      }
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, [fetchWordBySlug]);

  const navigate = (section: AppSectionItem['id'], subParam?: string) => {
    const nextPath = buildPathForSection(section, subParam);
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setRequestedPath(nextPath);
    setActiveSection(section);

    if (section === 'kamus') {
      if (subParam) {
        fetchWordBySlug(subParam);
      } else {
        setActiveEntry(null);
        setLookupOutcome(null);
      }
    } else if (section === 'bank-kosakata') {
      if (subParam && ['synonym', 'antonym', 'proverb', 'idiom'].includes(subParam)) {
        setVocabTab(subParam as VocabularyEntryType);
      }
      setSelectedVocabEntryId(null);
    } else if (section === 'permainan') {
      setInitialGameType(subParam && isValidGameType(subParam) ? subParam : null);
    } else if (section === 'admin' && subParam !== 'games') {
      setAdminInitialTab('analytics');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenVocabularyEntry = (entry: VocabularyEntry) => {
    setVocabTab(entry.entryType);
    setSelectedVocabEntryId(entry.id);
    const nextPath = buildPathForSection('bank-kosakata', entry.entryType);
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setRequestedPath(nextPath);
    setActiveSection('bank-kosakata');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGlobalSearch = (query: string) => {
    const clean = query.trim();
    const nextPath = '/kamus';
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setRequestedPath(nextPath);
    setActiveSection('kamus');
    performDictionarySearch(clean);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleFavorite = async (entry: DictionaryEntry) => {
    const exists = favoriteWords.some((w) => w.slug === entry.slug);
    const snapshot = entryToFavoriteSnapshot(entry);

    if (supabaseAccessToken && isSupabaseConfigured) {
      const prev = favoriteWords;
      const optimistic = exists
        ? prev.filter((w) => w.slug !== entry.slug)
        : [snapshot, ...prev];
      setFavoriteWords(optimistic);
      try {
        if (exists) {
          await favoritesService.remove(entry.slug, supabaseAccessToken);
        } else {
          await favoritesService.add(
            {
              slug: snapshot.slug,
              word: snapshot.word,
              partOfSpeech: snapshot.partOfSpeech,
              shortDefinition: snapshot.shortDefinition,
              sourceName: snapshot.sourceName,
              sourceUrl: snapshot.sourceUrl,
            },
            supabaseAccessToken
          );
        }
        setUserProfile((p) =>
          p
            ? {
                ...p,
                favoritesCount: optimistic.length,
              }
            : p
        );
      } catch (err) {
        setFavoriteWords(prev);
        setDictError((err as Error).message || 'Gagal memperbarui favorit di Supabase.');
      }
      return;
    }

    setFavoriteWords((prev) => {
      const next = exists ? prev.filter((w) => w.slug !== entry.slug) : [snapshot, ...prev];
      writeLocalFavorites(next);
      return next;
    });
  };

  const handleRemoveFavorite = async (slug: string) => {
    if (supabaseAccessToken && isSupabaseConfigured) {
      const prev = favoriteWords;
      const next = prev.filter((w) => w.slug !== slug);
      setFavoriteWords(next);
      try {
        await favoritesService.remove(slug, supabaseAccessToken);
        setUserProfile((p) => (p ? { ...p, favoritesCount: next.length } : p));
      } catch {
        setFavoriteWords(prev);
      }
      return;
    }

    setFavoriteWords((prev) => {
      const next = prev.filter((w) => w.slug !== slug);
      writeLocalFavorites(next);
      return next;
    });
  };

  const handleToggleVocabularyFavorite = async (entry: VocabularyEntry) => {
    const exists = favoriteVocabIds.includes(entry.id);
    if (supabaseAccessToken && isSupabaseConfigured) {
      const prev = favoriteVocabIds;
      const optimistic = exists ? prev.filter((id) => id !== entry.id) : [entry.id, ...prev];
      setFavoriteVocabIds(optimistic);
      try {
        if (exists) {
          await vocabularyService.removeFavorite(entry.id, supabaseAccessToken);
        } else {
          await vocabularyService.addFavorite(entry.id, supabaseAccessToken);
        }
      } catch {
        setFavoriteVocabIds(prev);
      }
      return;
    }

    setFavoriteVocabIds((prev) => {
      const next = exists ? prev.filter((id) => id !== entry.id) : [entry.id, ...prev];
      writeLocalVocabFavoriteIds(next);
      return next;
    });
  };

  const handleRemoveVocabularyFavorite = async (entryId: string) => {
    if (supabaseAccessToken && isSupabaseConfigured) {
      const prev = favoriteVocabIds;
      setFavoriteVocabIds(prev.filter((id) => id !== entryId));
      try {
        await vocabularyService.removeFavorite(entryId, supabaseAccessToken);
      } catch {
        setFavoriteVocabIds(prev);
      }
      return;
    }
    setFavoriteVocabIds((prev) => {
      const next = prev.filter((id) => id !== entryId);
      writeLocalVocabFavoriteIds(next);
      return next;
    });
  };

  const handleRemoveSearchHistoryItem = async (query: string) => {
    const clean = query.trim();
    if (!clean) return;
    setSearchHistory((prev) => {
      const next = prev.filter((item) => item.query.toLowerCase() !== clean.toLowerCase());
      writeLocalSearchHistory(next);
      return next;
    });
    if (supabaseAccessToken) {
      historyService.removeItem(clean, supabaseAccessToken).catch(() => {});
    }
  };

  const handleClearSearchHistory = async () => {
    setSearchHistory([]);
    writeLocalSearchHistory([]);
    if (supabaseAccessToken) {
      historyService.clear(supabaseAccessToken).catch(() => {});
    }
  };

  const handleMergeGuestFavorites = async () => {
    if (!supabaseAccessToken || pendingMergeItems.length === 0) {
      setPendingMergeItems([]);
      return;
    }
    const itemsToMerge = pendingMergeItems;
    setPendingMergeItems([]);
    try {
      const res = await favoritesService.mergeGuestFavorites(itemsToMerge, supabaseAccessToken);
      setFavoriteWords(res.favorites || []);
      writeLocalFavorites([]);
      setUserProfile((p) => (p ? { ...p, favoritesCount: res.favorites?.length ?? 0 } : p));
    } catch {
      // Leave untouched if merge fails
    }
  };

  const handleDiscardGuestFavorites = () => {
    setPendingMergeItems([]);
    writeLocalFavorites([]);
  };

  const handleActivateDevAdmin = async () => {
    const res = await fetch('/api/dev/admin-session', { method: 'POST' });
    const data = await res.json();
    if (res.ok && data.token) {
      setDevAdminToken(data.token);
      setUserProfile(data.user);
      navigate('admin');
    }
  };

  const handleModuleCompleted = async (
    moduleId: string,
    score: number
  ): Promise<{ savedToDatabase: boolean; message?: string }> => {
    const data = await learningService.completeModule(moduleId, score, supabaseAccessToken);
    if (!data.savedToDatabase) {
      setGuestCompletedModules((prev) => {
        const next = Array.from(new Set([...prev, moduleId]));
        writeLocalCompletedModules(next);
        return next;
      });
    }
    setUserProfile((prev) =>
      prev
        ? {
            ...prev,
            completedModules: data.completedModules?.length
              ? data.completedModules
              : Array.from(new Set([...prev.completedModules, moduleId])),
            xp: typeof data.xp === 'number' && data.xp > 0 ? data.xp : prev.xp,
            level: typeof data.level === 'number' && data.level > 0 ? data.level : prev.level,
          }
        : prev
    );
    return { savedToDatabase: data.savedToDatabase, message: data.message };
  };

  const favoriteVocabEntries = useMemo(
    () => allVocabEntries.filter((e) => favoriteVocabIds.includes(e.id)),
    [allVocabEntries, favoriteVocabIds]
  );

  const isSupabaseMode =
    isSupabaseConfigured || platformStatus?.mode === 'production_supabase';
  const schemaError =
    platformStatus &&
    platformStatus.supabaseDatabaseConfigured &&
    !platformStatus.supabaseSchemaReady
      ? platformStatus.supabaseSchemaError ||
        'Tabel basis data Supabase belum dibuat. Jalankan SQL pada /supabase/migrations/009_production_schema_completeness.sql di SQL Editor Supabase.'
      : null;

  const isAdminAuthorized = Boolean(
    (isSupabaseMode && userProfile?.role === 'admin') || (!isSupabaseMode && devAdminToken)
  );

  const adminHeaders = useMemo<Record<string, string>>(() => {
    const headers: Record<string, string> = {};
    if (supabaseAccessToken) headers['Authorization'] = `Bearer ${supabaseAccessToken}`;
    if (devAdminToken) headers['X-Dev-Admin-Token'] = devAdminToken;
    return headers;
  }, [supabaseAccessToken, devAdminToken]);

  return (
    <LayoutShell
      activeSection={activeSection}
      onNavigate={navigate}
      onSearchSubmit={handleGlobalSearch}
      userProfile={userProfile}
      isAdminAuthorized={isAdminAuthorized}
      isSupabaseMode={isSupabaseMode}
      schemaError={schemaError}
    >
      {activeSection === 'beranda' && (
        <HomePage
          dailyEntry={dailyEntry}
          dailySource={dailySource}
          categories={categories}
          popularQueries={popularQueries}
          userXp={userProfile?.xp ?? 0}
          userLevel={userProfile?.level ?? 1}
          favoritesCount={favoriteWords.length + favoriteVocabEntries.length}
          isGuestUser={!userProfile || Boolean(userProfile.isGuest)}
          onNavigate={navigate}
          onSearchSubmit={handleGlobalSearch}
          onSelectCategory={(catName) => {
            setExplorerCategory(catName);
            navigate('jelajahi');
          }}
          onSelectLearningModule={(code) => {
            setLearningInitialCode(code);
            navigate('pembelajaran');
          }}
          onSelectGame={(gameType) => {
            navigate('permainan', gameType);
          }}
        />
      )}

      {activeSection === 'kamus' && (
        <DictionaryView
          initialQuery={dictQuery}
          activeEntry={activeEntry}
          searchItems={searchItems}
          bankMatches={vocabSearchMatches}
          lookupOutcome={lookupOutcome}
          isLoading={dictLoading}
          errorMessage={dictError}
          searchHistory={searchHistory}
          favoriteSlugs={favoriteWords.map((w) => w.slug)}
          onSearch={(q) => handleGlobalSearch(q)}
          onSelectWord={(slug) => navigate('kamus', slug)}
          onOpenVocabularyEntry={handleOpenVocabularyEntry}
          onBackToResults={() => {
            window.history.pushState({}, '', '/kamus');
            setRequestedPath('/kamus');
            setActiveEntry(null);
            setLookupOutcome(null);
          }}
          onToggleFavorite={handleToggleFavorite}
          onAskAiAboutWord={(wordText) => {
            setAiInitialPrompt(
              `Jelaskan makna kata "${wordText}", perbedaannya dengan kata yang mirip, serta berikan 2 contoh kalimat.`
            );
            navigate('kamus-ai');
          }}
        />
      )}

      {activeSection === 'jelajahi' && (
        <ExplorerView
          categories={categories}
          initialCategory={explorerCategory}
          onSelectWord={(slug) => navigate('kamus', slug)}
        />
      )}

      {activeSection === 'bank-kosakata' && (
        <VocabularyBankView
          initialTab={vocabTab}
          initialEntryId={selectedVocabEntryId}
          favoriteEntryIds={favoriteVocabIds}
          onToggleFavorite={handleToggleVocabularyFavorite}
          onOpenDictionaryWord={(wordText) => handleGlobalSearch(wordText)}
          accessToken={supabaseAccessToken}
          onTabChange={(nextTab) => {
            setVocabTab(nextTab);
            const nextPath = buildPathForSection('bank-kosakata', nextTab);
            if (window.location.pathname !== nextPath) {
              window.history.replaceState({}, '', nextPath);
              setRequestedPath(nextPath);
            }
          }}
        />
      )}

      {activeSection === 'pembelajaran' && (
        <LearningView
          initialModuleCode={learningInitialCode}
          completedModuleIds={
            userProfile && !userProfile.isGuest
              ? userProfile.completedModules
              : Array.from(
                  new Set([...guestCompletedModules, ...(userProfile?.completedModules || [])])
                )
          }
          refreshKey={learningRefreshKey}
          onModuleCompleted={handleModuleCompleted}
          onOpenWordInDictionary={(wordText) => handleGlobalSearch(wordText)}
          onOpenVocabularyBank={(nextTab) => navigate('bank-kosakata', nextTab)}
        />
      )}

      {activeSection === 'kamus-ai' && (
        <AiAssistantView
          initialPrompt={aiInitialPrompt}
          accessToken={supabaseAccessToken}
          onClearInitialPrompt={() => setAiInitialPrompt('')}
        />
      )}

      {activeSection === 'permainan' && (
        <GamesView
          initialGameType={initialGameType}
          onClearInitialGameType={() => setInitialGameType(null)}
          onRouteGameChange={(gameType) => {
            const nextPath = buildPathForSection('permainan', gameType || undefined);
            if (window.location.pathname !== nextPath) {
              window.history.pushState({}, '', nextPath);
            }
            setRequestedPath(nextPath);
          }}
          isAdminAuthorized={isAdminAuthorized}
          onOpenAdminGames={() => {
            setAdminInitialTab('games');
            navigate('admin', 'games');
          }}
          accessToken={supabaseAccessToken}
          userProfile={userProfile}
          onProfileUpdated={(updated) => setUserProfile(updated)}
        />
      )}

      {activeSection === 'favorit' && (
        <FavoritesView
          favoriteWords={favoriteWords}
          favoriteVocabEntries={favoriteVocabEntries}
          searchHistory={searchHistory}
          isLoading={favoritesLoading}
          isSyncedToSupabase={Boolean(supabaseAccessToken && isSupabaseConfigured)}
          onSelectWord={(slug) => navigate('kamus', slug)}
          onRemoveFavorite={handleRemoveFavorite}
          onOpenVocabularyEntry={handleOpenVocabularyEntry}
          onRemoveVocabularyFavorite={handleRemoveVocabularyFavorite}
          onSearchTerm={handleGlobalSearch}
          onRemoveHistoryItem={handleRemoveSearchHistoryItem}
          onClearHistory={handleClearSearchHistory}
          onOpenProfile={() => navigate('profil')}
        />
      )}

      {activeSection === 'profil' && (
        <ProfileView
          userProfile={userProfile}
          favoritesCount={favoriteWords.length + favoriteVocabEntries.length}
          searchHistory={searchHistory}
          accessToken={supabaseAccessToken}
          devAdminToken={devAdminToken}
          authLoading={authLoading}
          publicAppUrl={platformStatus?.publicAppUrl ?? null}
          profileSyncError={profileSyncError}
          onRetryProfileSync={() => {
            if (supabaseAccessToken) {
              loadProfile(supabaseAccessToken, null, sessionUserRef.current);
              syncUserCollections(supabaseAccessToken);
            }
          }}
          onActivateDevAdmin={handleActivateDevAdmin}
          onOpenAdmin={() => navigate('admin')}
          onProfileUpdated={(updated) => setUserProfile(updated)}
          onSelectHistoryTerm={handleGlobalSearch}
          onRemoveHistoryItem={handleRemoveSearchHistoryItem}
          onClearHistory={handleClearSearchHistory}
          onNavigateSection={(sec) => navigate(sec)}
          onAuthChanged={() => {
            if (supabase) {
              supabase.auth.getSession().then(({ data }) => {
                const token = data.session?.access_token || null;
                sessionUserRef.current =
                  (data.session?.user as MinimalSupabaseUser | undefined) ?? null;
                setSupabaseAccessToken(token);
                if (token) {
                  setProfileSyncError(null);
                  loadProfile(token, null, sessionUserRef.current);
                  syncUserCollections(token);
                } else {
                  setUserProfile(null);
                  setProfileSyncError(null);
                  setFavoriteWords(readLocalFavorites());
                  setFavoriteVocabIds(readLocalVocabFavoriteIds());
                  setSearchHistory(readLocalSearchHistory());
                }
              });
            }
          }}
        />
      )}

      {activeSection === 'reset-password' && (
        <ResetPasswordView
          hasRecoverySession={hasRecoverySession}
          recoveryVerifyError={recoveryVerifyError}
          onSuccessRedirect={() => navigate('profil')}
          onBackToProfile={() => navigate('profil')}
        />
      )}

      {activeSection === 'admin' &&
        (authLoading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
            <div className="mx-auto h-6 w-48 animate-pulse rounded bg-slate-200" />
            <p className="mt-3 text-sm text-slate-600">
              Memeriksa sesi dan hak akses administrator...
            </p>
          </div>
        ) : isAdminAuthorized ? (
          <AdminDashboardView
            categories={categories}
            authHeaders={adminHeaders}
            initialTab={adminInitialTab}
            onDictionaryChanged={loadBootstrapData}
            onLearningChanged={() => setLearningRefreshKey((k) => k + 1)}
            onUsersChanged={() => {
              if (supabaseAccessToken) {
                loadProfile(supabaseAccessToken, null, sessionUserRef.current);
              } else if (devAdminToken) {
                loadProfile(null, devAdminToken);
              }
            }}
          />
        ) : (
          <div className="rounded-2xl border border-red-200 bg-white p-8 text-center">
            <h1 className="font-serif text-2xl font-bold text-[#0F294A]">
              Akses Administrator Diperlukan
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Halaman ini hanya dapat diakses oleh administrator resmi EduZone KAMUS.
            </p>
            <button
              type="button"
              onClick={() => navigate('profil')}
              className="mt-4 rounded-xl bg-[#0F294A] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Ke Halaman Profil
            </button>
          </div>
        ))}

      {activeSection === 'not-found' && (
        <NotFoundView requestedPath={requestedPath} onNavigate={(sec) => navigate(sec)} />
      )}

      <ConfirmDialog
        open={pendingMergeItems.length > 0}
        title="Gabungkan Kata Favorit Lokal ke Akun?"
        message={`Anda memiliki ${pendingMergeItems.length} kata favorit tersimpan di peramban ini sebelum masuk. Apakah Anda ingin menggabungkannya ke akun Supabase Anda?`}
        confirmLabel="Gabungkan ke Akun"
        cancelLabel="Gunakan Favorit Akun Saja"
        tone="primary"
        onConfirm={handleMergeGuestFavorites}
        onCancel={handleDiscardGuestFavorites}
      />
    </LayoutShell>
  );
}
