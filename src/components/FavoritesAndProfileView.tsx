import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  Camera,
  CheckCircle2,
  Clock,
  Edit3,
  ExternalLink,
  Gamepad2,
  Heart,
  KeyRound,
  Library,
  Lock,
  LogOut,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { ConfirmDialog } from './ConfirmDialog';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { profileService } from '../services/kamusService';
import {
  FORGOT_PASSWORD_NEUTRAL_MESSAGE,
  isDuplicateSignUpResponse,
  mapSupabaseAuthErrorToIndonesian,
  parseRecoveryUrlError,
  resolveAuthRedirectUrl,
  validateDisplayName,
  validateEmailAddress,
  validatePasswordConfirmation,
  validatePasswordStrength,
} from '../utils/authValidation';
import {
  formatIndonesianDateTime,
  getUserInitials,
  validateAvatarUrlInput,
} from '../utils/profileProgressEngine';
import type {
  FavoriteWordSnapshot,
  LearningTrendPoint,
  SearchHistoryItem,
  UserProfileState,
  VocabularyEntry,
  VocabularyEntryType,
} from '../types/kamus';
import { getGameConfig } from '../engine/GameRegistry';
import { getLevelTitle } from '../utils/gameEngine';

const VOCAB_TYPE_BADGE: Record<VocabularyEntryType, string> = {
  synonym: 'Sinonim',
  antonym: 'Antonim',
  proverb: 'Peribahasa',
  idiom: 'Idiom',
};

interface FavoritesViewProps {
  favoriteWords: FavoriteWordSnapshot[];
  favoriteVocabEntries?: VocabularyEntry[];
  searchHistory: SearchHistoryItem[];
  isLoading?: boolean;
  isSyncedToSupabase?: boolean;
  onSelectWord: (slug: string) => void;
  onRemoveFavorite: (slug: string) => void;
  onOpenVocabularyEntry?: (entry: VocabularyEntry) => void;
  onRemoveVocabularyFavorite?: (entryId: string) => void;
  onSearchTerm: (term: string) => void;
  onRemoveHistoryItem?: (query: string) => void;
  onClearHistory?: () => void;
  onOpenProfile?: () => void;
}

export const FavoritesView: React.FC<FavoritesViewProps> = ({
  favoriteWords,
  favoriteVocabEntries = [],
  searchHistory,
  isLoading = false,
  isSyncedToSupabase = false,
  onSelectWord,
  onRemoveFavorite,
  onOpenVocabularyEntry,
  onRemoveVocabularyFavorite,
  onSearchTerm,
  onRemoveHistoryItem,
  onClearHistory,
  onOpenProfile,
}) => {
  const [filterText, setFilterText] = useState('');
  const [sortBy, setSortBy] = useState<'recent' | 'az' | 'za' | 'source'>('recent');

  const visibleFavorites = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    const filtered = q
      ? favoriteWords.filter(
          (w) =>
            w.word.toLowerCase().includes(q) ||
            w.partOfSpeech.toLowerCase().includes(q) ||
            w.shortDefinition.toLowerCase().includes(q) ||
            w.sourceName.toLowerCase().includes(q)
        )
      : [...favoriteWords];

    if (sortBy === 'az') {
      filtered.sort((a, b) => a.word.localeCompare(b.word, 'id'));
    } else if (sortBy === 'za') {
      filtered.sort((a, b) => b.word.localeCompare(a.word, 'id'));
    } else if (sortBy === 'source') {
      filtered.sort((a, b) => a.sourceName.localeCompare(b.sourceName, 'id'));
    }
    return filtered;
  }, [favoriteWords, filterText, sortBy]);

  const visibleVocabFavorites = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    const filtered = q
      ? favoriteVocabEntries.filter(
          (e) =>
            e.headword.toLowerCase().includes(q) ||
            e.meaning.toLowerCase().includes(q) ||
            e.category.toLowerCase().includes(q)
        )
      : [...favoriteVocabEntries];

    if (sortBy === 'az') {
      filtered.sort((a, b) => a.headword.localeCompare(b.headword, 'id'));
    } else if (sortBy === 'za') {
      filtered.sort((a, b) => b.headword.localeCompare(a.headword, 'id'));
    }
    return filtered;
  }, [favoriteVocabEntries, filterText, sortBy]);

  const totalFavorites = favoriteWords.length + favoriteVocabEntries.length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#0F294A]">Kata &amp; Ungkapan Favorit</h1>
          <p className="mt-1 text-sm text-slate-600">
            Kumpulan kosakata dari kamus daring dan Bank Kosakata yang telah Anda tandai untuk dipelajari kembali.
          </p>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
            isSyncedToSupabase
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-slate-200 bg-white text-slate-600'
          }`}
        >
          {isSyncedToSupabase ? 'Tersinkronisasi ke Akun Supabase' : 'Mode Tamu (Lokal Peramban)'}
        </span>
      </div>

      {!isSyncedToSupabase && isSupabaseConfigured && onOpenProfile && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-blue-200 bg-blue-50/70 p-4 sm:flex-row sm:items-center">
          <p className="text-xs leading-relaxed text-slate-700">
            Anda sedang menggunakan <strong>Mode Tamu</strong>. Favorit tersimpan sementara di peramban ini. Masuk atau daftar gratis agar favorit tersimpan permanen di akun Anda.
          </p>
          <button
            type="button"
            onClick={onOpenProfile}
            className="shrink-0 rounded-xl bg-[#0F294A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163A6B]"
          >
            Masuk / Daftar Gratis
          </button>
        </div>
      )}

      {totalFavorites > 0 && (
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              aria-label="Saring kata favorit"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Saring kata favorit, ungkapan, definisi, atau sumber..."
              className="h-10 w-full rounded-xl border border-slate-300 bg-slate-50 pl-9 pr-3 text-sm focus:border-blue-600 focus:bg-white focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <label htmlFor="fav-sort" className="text-xs font-semibold text-slate-600">
              Urutkan:
            </label>
            <select
              id="fav-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-blue-600 focus:outline-none"
            >
              <option value="recent">Terbaru Disimpan</option>
              <option value="az">Abjad A–Z</option>
              <option value="za">Abjad Z–A</option>
              <option value="source">Sumber</option>
            </select>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-24 animate-pulse rounded-2xl border border-slate-200 bg-white" />
          ))}
        </div>
      ) : totalFavorites === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <Heart className="mx-auto h-8 w-8 text-slate-300" />
          <h2 className="mt-3 text-base font-semibold text-[#0F294A]">
            Belum ada kata atau ungkapan favorit tersimpan
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Buka entri di menu Kamus atau Bank Kosakata lalu tekan tombol &ldquo;Favorit&rdquo; untuk menyimpannya di sini.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {visibleFavorites.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-sm font-bold text-[#0F294A]">
                Kosakata Kamus Daring ({visibleFavorites.length})
              </h2>
              <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
                {visibleFavorites.map((word, idx) => (
                  <div
                    key={`${word.slug}-${idx}`}
                    className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-slate-500">
                        {word.partOfSpeech} · {word.sourceName}
                      </p>
                      <button
                        type="button"
                        onClick={() => onSelectWord(word.slug)}
                        className="mt-0.5 text-left font-serif text-xl font-bold text-[#0F294A] hover:text-blue-700"
                      >
                        {word.word}
                      </button>
                      {word.shortDefinition && (
                        <p className="mt-1 text-sm text-slate-600">{word.shortDefinition}</p>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {word.sourceUrl && (
                        <a
                          href={word.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-slate-50"
                        >
                          <span>Sumber</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => onSelectWord(word.slug)}
                        className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-[#0F294A] hover:bg-slate-50"
                      >
                        Lihat Detail
                      </button>
                      <button
                        type="button"
                        aria-label={`Hapus ${word.word} dari favorit`}
                        onClick={() => onRemoveFavorite(word.slug)}
                        className="rounded-lg border border-red-200 p-2 text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {visibleVocabFavorites.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <Library className="h-4 w-4 text-blue-700" />
                <h2 className="text-sm font-bold text-[#0F294A]">
                  Bank Kosakata &amp; Ungkapan Tersimpan ({visibleVocabFavorites.length})
                </h2>
              </div>
              <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
                {visibleVocabFavorites.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="rounded border border-blue-200 bg-blue-50 px-2 py-0.5 font-semibold text-blue-800">
                          {VOCAB_TYPE_BADGE[entry.entryType]}
                        </span>
                        <span>{entry.difficulty}</span>
                        <span>·</span>
                        <span>{entry.category}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenVocabularyEntry?.(entry)}
                        className="mt-1 text-left font-serif text-xl font-bold text-[#0F294A] hover:text-blue-700"
                      >
                        {entry.headword}
                      </button>
                      <p className="mt-1 text-sm text-slate-600">{entry.meaning}</p>
                      {entry.relations.length > 0 && (
                        <p className="mt-1 text-xs text-slate-500">
                          Terkait: {entry.relations.map((r) => r.relatedWord).join(', ')}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {onOpenVocabularyEntry && (
                        <button
                          type="button"
                          onClick={() => onOpenVocabularyEntry(entry)}
                          className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-[#0F294A] hover:bg-slate-50"
                        >
                          Buka di Bank Kosakata
                        </button>
                      )}
                      {onRemoveVocabularyFavorite && (
                        <button
                          type="button"
                          aria-label={`Hapus ${entry.headword} dari favorit bank kosakata`}
                          onClick={() => onRemoveVocabularyFavorite(entry.id)}
                          className="rounded-lg border border-red-200 p-2 text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {visibleFavorites.length === 0 && visibleVocabFavorites.length === 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
              Tidak ada favorit yang cocok dengan saringan &ldquo;{filterText}&rdquo;.
            </div>
          )}
        </div>
      )}

      {searchHistory.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#0F294A]">Riwayat Pencarian Terakhir</h2>
            {onClearHistory && (
              <button
                type="button"
                onClick={onClearHistory}
                className="text-xs font-semibold text-red-700 hover:underline"
              >
                Hapus Semua Riwayat
              </button>
            )}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {searchHistory.map((item, idx) => (
              <div
                key={`${item.query}-${item.searchedAt}-${idx}`}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 pl-3 pr-1.5 py-1.5 text-xs font-medium text-slate-800"
              >
                <button
                  type="button"
                  onClick={() => onSearchTerm(item.query)}
                  className="hover:text-blue-700"
                >
                  {item.query}
                </button>
                {onRemoveHistoryItem && (
                  <button
                    type="button"
                    aria-label={`Hapus riwayat ${item.query}`}
                    onClick={() => onRemoveHistoryItem(item.query)}
                    className="rounded p-0.5 text-slate-400 hover:bg-red-50 hover:text-red-700"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

interface LearningTrendChartProps {
  points: LearningTrendPoint[];
}

const LearningTrendChart: React.FC<LearningTrendChartProps> = ({ points }) => {
  const maxVal = Math.max(
    10,
    ...points.map((p) => Math.max(p.totalScore, p.avgAccuracy))
  );
  const barAreaHeight = 132;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span>Data aktual dari riwayat permainan &amp; latihan modul tersimpan</span>
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#0F294A]" />
            Skor Harian
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-sm bg-emerald-600" />
            Akurasi (%)
          </span>
        </div>
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="flex min-w-[320px] items-end gap-3 border-b border-slate-200 pt-4 pb-2">
          {points.map((pt) => {
            const scoreH = Math.max(6, Math.round((pt.totalScore / maxVal) * barAreaHeight));
            const accH = Math.max(6, Math.round((pt.avgAccuracy / 100) * barAreaHeight));
            return (
              <div
                key={pt.dateKey}
                className="flex flex-1 min-w-[56px] flex-col items-center gap-1.5"
                title={`${pt.label}: ${pt.activitiesCount} aktivitas · Skor ${pt.totalScore} · Akurasi ${pt.avgAccuracy}%`}
              >
                <div className="flex items-end gap-1.5" style={{ height: `${barAreaHeight}px` }}>
                  <div className="flex flex-col items-center justify-end h-full">
                    <span className="mb-1 font-mono text-[10px] font-semibold text-[#0F294A] tabular-nums">
                      {pt.totalScore}
                    </span>
                    <div
                      className="w-4 rounded-t bg-[#0F294A] transition-all"
                      style={{ height: `${scoreH}px` }}
                    />
                  </div>
                  <div className="flex flex-col items-center justify-end h-full">
                    <span className="mb-1 font-mono text-[10px] font-semibold text-emerald-700 tabular-nums">
                      {pt.avgAccuracy}%
                    </span>
                    <div
                      className="w-4 rounded-t bg-emerald-600 transition-all"
                      style={{ height: `${accH}px` }}
                    />
                  </div>
                </div>
                <div className="text-center">
                  <p className="text-[11px] font-semibold text-slate-700">{pt.label}</p>
                  <p className="text-[10px] text-slate-400">{pt.activitiesCount} akt.</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

interface ProfileViewProps {
  userProfile: UserProfileState | null;
  favoritesCount: number;
  searchHistory?: SearchHistoryItem[];
  accessToken: string | null;
  devAdminToken: string | null;
  authLoading?: boolean;
  publicAppUrl?: string | null;
  profileSyncError?: string | null;
  onRetryProfileSync?: () => void;
  onActivateDevAdmin: () => Promise<void>;
  onOpenAdmin: () => void;
  onAuthChanged: () => void;
  onProfileUpdated: (profile: UserProfileState) => void;
  onSelectHistoryTerm?: (term: string) => void;
  onRemoveHistoryItem?: (query: string) => void;
  onClearHistory?: () => void;
  onNavigateSection?: (section: 'kamus' | 'pembelajaran' | 'permainan' | 'favorit') => void;
}

const EDUCATION_LEVELS = ['SD', 'SMP', 'SMA', 'Mahasiswa', 'Guru', 'Profesional', 'Umum'];

export const ProfileView: React.FC<ProfileViewProps> = ({
  userProfile,
  favoritesCount,
  searchHistory = [],
  accessToken,
  devAdminToken,
  authLoading = false,
  publicAppUrl = null,
  profileSyncError = null,
  onRetryProfileSync,
  onActivateDevAdmin,
  onOpenAdmin,
  onAuthChanged,
  onProfileUpdated,
  onSelectHistoryTerm,
  onRemoveHistoryItem,
  onClearHistory,
  onNavigateSection,
}) => {
  const [authTab, setAuthTab] = useState<'login' | 'register' | 'reset'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [authMessage, setAuthMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  // Edit profile form + avatar state
  const [editingProfile, setEditingProfile] = useState(false);
  const [editName, setEditName] = useState('');
  const [editLevel, setEditLevel] = useState('Umum');
  const [editAvatarUrl, setEditAvatarUrl] = useState('');
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarImgFailed, setAvatarImgFailed] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const avatarFileRef = useRef<HTMLInputElement | null>(null);

  // Change password (logged-in account)
  const [changingPassword, setChangingPassword] = useState(false);
  const [newAccountPassword, setNewAccountPassword] = useState('');
  const [confirmAccountPassword, setConfirmAccountPassword] = useState('');
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Reset XP confirmation
  const [confirmResetXp, setConfirmResetXp] = useState(false);
  const [resetXpBusy, setResetXpBusy] = useState(false);

  const isAuthenticatedUser = Boolean(userProfile && !userProfile.isGuest);

  const switchAuthTab = (nextTab: 'login' | 'register' | 'reset') => {
    setAuthTab(nextTab);
    setPassword('');
    setConfirmPassword('');
    setAuthMessage(null);
  };

  const handleSupabaseAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || authBusy) return;
    setAuthMessage(null);

    if (authTab === 'register') {
      const nameCheck = validateDisplayName(displayName);
      if (!nameCheck.valid) {
        setAuthMessage({ type: 'err', text: nameCheck.error || 'Nama tampilan tidak valid.' });
        return;
      }
    }

    const emailCheck = validateEmailAddress(email);
    if (!emailCheck.valid) {
      setAuthMessage({ type: 'err', text: emailCheck.error || 'Email tidak valid.' });
      return;
    }

    if (authTab === 'login') {
      if (!password) {
        setAuthMessage({ type: 'err', text: 'Kata sandi wajib diisi.' });
        return;
      }
    } else if (authTab === 'register') {
      const passCheck = validatePasswordStrength(password, { requireComplexity: true });
      if (!passCheck.valid) {
        setAuthMessage({ type: 'err', text: passCheck.error || 'Kata sandi belum memenuhi syarat.' });
        return;
      }
      const confirmCheck = validatePasswordConfirmation(password, confirmPassword);
      if (!confirmCheck.valid) {
        setAuthMessage({ type: 'err', text: confirmCheck.error || 'Konfirmasi kata sandi tidak cocok.' });
        return;
      }
    }

    setAuthBusy(true);
    const cleanEmail = email.trim();

    try {
      if (authTab === 'login') {
        const { error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (error) throw error;
        setPassword('');
        setAuthMessage({ type: 'ok', text: 'Berhasil masuk ke akun EduZone KAMUS.' });
        onAuthChanged();
      } else if (authTab === 'register') {
        const cleanName = displayName.trim();
        const signupRedirect = resolveAuthRedirectUrl(
          window.location.origin,
          '/profil',
          publicAppUrl
        );
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            emailRedirectTo: signupRedirect,
            data: { display_name: cleanName },
          },
        });
        if (error) throw error;
        if (isDuplicateSignUpResponse(data)) {
          setAuthMessage({
            type: 'err',
            text: 'Alamat email ini sudah terdaftar. Silakan masuk atau gunakan menu Lupa Sandi.',
          });
          return;
        }
        setPassword('');
        setConfirmPassword('');
        const needsVerification = !data.session;
        setAuthMessage({
          type: 'ok',
          text: needsVerification
            ? 'Pendaftaran berhasil! Silakan buka kotak masuk email Anda dan klik tautan verifikasi sebelum masuk.'
            : 'Pendaftaran berhasil! Anda sudah masuk ke akun EduZone KAMUS.',
        });
        onAuthChanged();
      } else {
        const resetRedirect = resolveAuthRedirectUrl(
          window.location.origin,
          '/reset-password',
          publicAppUrl
        );
        const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
          redirectTo: resetRedirect,
        });
        if (error) {
          const lower = (error.message || '').toLowerCase();
          if (
            lower.includes('rate limit') ||
            lower.includes('too many requests') ||
            lower.includes('redirect')
          ) {
            throw error;
          }
        }
        setAuthMessage({
          type: 'ok',
          text: FORGOT_PASSWORD_NEUTRAL_MESSAGE,
        });
      }
    } catch (err) {
      setAuthMessage({
        type: 'err',
        text: mapSupabaseAuthErrorToIndonesian((err as Error).message),
      });
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    if (supabase) {
      await supabase.auth.signOut();
      setAuthMessage(null);
      setEditingProfile(false);
      setChangingPassword(false);
      setProfileMsg(null);
      setPasswordMsg(null);
      onAuthChanged();
    }
  };

  const openEditProfile = () => {
    setEditName(userProfile?.displayName || '');
    setEditLevel(userProfile?.educationLevel || 'Umum');
    setEditAvatarUrl(userProfile?.avatarUrl || '');
    setProfileMsg(null);
    setChangingPassword(false);
    setEditingProfile(true);
  };

  const handleAvatarFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setProfileMsg({
        type: 'err',
        text: 'Format foto tidak didukung. Pilih berkas JPG, PNG, atau WEBP.',
      });
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setProfileMsg({ type: 'err', text: 'Ukuran foto maksimal 2 MB.' });
      return;
    }

    setAvatarUploading(true);
    setProfileMsg(null);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Gagal membaca berkas gambar.'));
        reader.readAsDataURL(file);
      });
      const res = await profileService.uploadAvatar(
        {
          fileName: file.name,
          contentType: file.type,
          dataBase64: dataUrl,
        },
        accessToken
      );
      setEditAvatarUrl(res.avatarUrl);
      setAvatarImgFailed(false);
      onProfileUpdated(res.profile);
      setProfileMsg({ type: 'ok', text: 'Foto profil berhasil diunggah dan disimpan.' });
    } catch (err) {
      setProfileMsg({
        type: 'err',
        text: (err as Error).message || 'Gagal mengunggah foto profil.',
      });
    } finally {
      setAvatarUploading(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    const nameCheck = validateDisplayName(editName);
    if (!nameCheck.valid) {
      setProfileMsg({ type: 'err', text: nameCheck.error || 'Nama tampilan tidak valid.' });
      return;
    }
    const avatarCheck = validateAvatarUrlInput(editAvatarUrl);
    if (!avatarCheck.valid) {
      setProfileMsg({ type: 'err', text: avatarCheck.error || 'URL foto profil tidak valid.' });
      return;
    }

    setProfileSaving(true);
    try {
      const res = await profileService.updateProfile(
        {
          displayName: editName.trim(),
          educationLevel: editLevel,
          avatarUrl: avatarCheck.sanitized,
        },
        accessToken
      );
      setAvatarImgFailed(false);
      onProfileUpdated(res.profile);
      setProfileMsg({ type: 'ok', text: 'Profil berhasil diperbarui.' });
      setEditingProfile(false);
    } catch (err) {
      setProfileMsg({ type: 'err', text: (err as Error).message || 'Gagal memperbarui profil.' });
    } finally {
      setProfileSaving(false);
    }
  };

  const handleChangeAccountPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || passwordBusy) return;
    setPasswordMsg(null);

    const passCheck = validatePasswordStrength(newAccountPassword, { requireComplexity: true });
    if (!passCheck.valid) {
      setPasswordMsg({ type: 'err', text: passCheck.error || 'Kata sandi baru belum memenuhi syarat.' });
      return;
    }
    const confirmCheck = validatePasswordConfirmation(newAccountPassword, confirmAccountPassword);
    if (!confirmCheck.valid) {
      setPasswordMsg({ type: 'err', text: confirmCheck.error || 'Konfirmasi kata sandi tidak cocok.' });
      return;
    }

    setPasswordBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newAccountPassword });
      if (error) throw error;
      setNewAccountPassword('');
      setConfirmAccountPassword('');
      setPasswordMsg({
        type: 'ok',
        text: 'Kata sandi akun berhasil diperbarui.',
      });
      setChangingPassword(false);
    } catch (err) {
      setPasswordMsg({
        type: 'err',
        text: mapSupabaseAuthErrorToIndonesian((err as Error).message),
      });
    } finally {
      setPasswordBusy(false);
    }
  };

  const handleConfirmResetXp = async () => {
    if (resetXpBusy) return;
    setResetXpBusy(true);
    setProfileMsg(null);
    try {
      const res = await profileService.resetXp(accessToken);
      if (res.profile) {
        onProfileUpdated(res.profile);
      } else if (userProfile) {
        onProfileUpdated({ ...userProfile, xp: 0, level: 1 });
      }
      setProfileMsg({ type: 'ok', text: 'Nilai XP akun Anda berhasil direset menjadi 0.' });
      setConfirmResetXp(false);
    } catch (err) {
      setProfileMsg({
        type: 'err',
        text: (err as Error).message || 'Gagal mereset nilai XP ke 0.',
      });
      setConfirmResetXp(false);
    } finally {
      setResetXpBusy(false);
    }
  };

  // Real database totals (zero mock numbers)
  const learnedVocabCount =
    userProfile?.learnedVocabCount ?? userProfile?.completedModules.length ?? 0;
  const totalGamesPlayed =
    userProfile?.totalGamesPlayed ?? userProfile?.recentGames.length ?? 0;
  const totalGameScore =
    userProfile?.totalGameScore ??
    (userProfile?.recentGames.reduce((sum, g) => sum + g.score, 0) || 0);
  const effectiveFavCount = userProfile?.favoritesCount ?? favoritesCount;
  const recentLearningActivities = userProfile?.recentLearningActivities || [];
  const learningTrend = userProfile?.learningTrend || [];
  const hasAnyRealActivity = Boolean(
    userProfile &&
      (learnedVocabCount > 0 ||
        totalGamesPlayed > 0 ||
        userProfile.badges.length > 0 ||
        effectiveFavCount > 0 ||
        recentLearningActivities.length > 0 ||
        searchHistory.length > 0 ||
        userProfile.xp > 0)
  );

  const roleBadgeLabel =
    userProfile?.role === 'admin'
      ? 'Administrator'
      : userProfile?.role === 'moderator'
        ? 'Moderator'
        : 'Pengguna Terdaftar';

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-bold text-[#0F294A]">Profil &amp; Progres Belajar</h1>
        <p className="mt-1 text-sm text-slate-600">
          Pantau pencapaian kosakata, riwayat permainan, riwayat pencarian, dan kelola akun EduZone KAMUS Anda.
        </p>
      </div>

      {/* Honest Development Mode Notice when Supabase credentials are not set */}
      {!isSupabaseConfigured && (
        <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            <div>
              <h2 className="font-semibold">
                Mode Pengembangan Lokal Aktif (Kredensial Supabase Belum Dikonfigurasi)
              </h2>
              <p className="mt-1 leading-relaxed text-amber-900">
                Aplikasi berjalan menggunakan penyimpanan pengembangan lokal. Untuk mengaktifkan autentikasi produksi, penyimpanan permanen PostgreSQL, dan Supabase RLS, tambahkan{' '}
                <code className="font-mono text-xs">VITE_SUPABASE_URL</code>,{' '}
                <code className="font-mono text-xs">VITE_SUPABASE_ANON_KEY</code>, dan{' '}
                <code className="font-mono text-xs">SUPABASE_SERVICE_ROLE_KEY</code> lalu jalankan migrasi SQL di folder{' '}
                <code className="font-mono text-xs">/supabase/migrations</code>.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {!devAdminToken ? (
                  <button
                    type="button"
                    onClick={onActivateDevAdmin}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F294A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#163A6B]"
                  >
                    <ShieldCheck className="h-4 w-4 text-emerald-300" />
                    <span>Aktifkan Sesi Admin Mode Pengembangan</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onOpenAdmin}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span>Buka Dasbor Administrator</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Supabase Production Auth / Account Card */}
      {isSupabaseConfigured && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          {authLoading ? (
            <div className="space-y-3 py-2" aria-busy="true">
              <div className="h-5 w-40 animate-pulse rounded bg-slate-200" />
              <div className="h-8 w-64 animate-pulse rounded bg-slate-100" />
            </div>
          ) : isAuthenticatedUser && userProfile ? (
            <div className="space-y-5">
              {profileSyncError && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
                  <span>{profileSyncError}</span>
                  {onRetryProfileSync && (
                    <button
                      type="button"
                      onClick={onRetryProfileSync}
                      className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-white px-3 py-1 font-semibold text-amber-900 hover:bg-amber-100"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>Muat Ulang Profil</span>
                    </button>
                  )}
                </div>
              )}

              <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                <div className="flex items-start gap-4">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-[#0F294A] text-white flex items-center justify-center font-serif text-xl font-bold">
                    {userProfile.avatarUrl && !avatarImgFailed ? (
                      <img
                        src={userProfile.avatarUrl}
                        alt={`Foto profil ${userProfile.displayName}`}
                        onError={() => setAvatarImgFailed(true)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span>{getUserInitials(userProfile.displayName, userProfile.email)}</span>
                    )}
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                        <UserCheck className="h-3 w-3" />
                        {userProfile.emailConfirmed === false ? 'Menunggu Verifikasi Email' : 'Akun Aktif'}
                      </span>
                      <span
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                          userProfile.role === 'admin'
                            ? 'border-blue-200 bg-blue-50 text-blue-900'
                            : 'border-slate-200 bg-slate-50 text-slate-700'
                        }`}
                      >
                        {roleBadgeLabel}
                      </span>
                    </div>
                    <h2 className="font-serif text-2xl font-bold text-[#0F294A] truncate">
                      {userProfile.displayName}
                    </h2>
                    <p className="text-sm text-slate-600 break-all">{userProfile.email}</p>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5 text-xs text-slate-500">
                      <span>Jenjang: {userProfile.educationLevel}</span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        Bergabung: {formatIndonesianDateTime(userProfile.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={openEditProfile}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#0F294A] hover:bg-slate-50"
                  >
                    <Edit3 className="h-4 w-4" />
                    <span>Edit Profil</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProfile(false);
                      setPasswordMsg(null);
                      setChangingPassword((v) => !v);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#0F294A] hover:bg-slate-50"
                  >
                    <Lock className="h-4 w-4" />
                    <span>Ganti Kata Sandi</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmResetXp(true)}
                    disabled={resetXpBusy}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs sm:text-sm font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-50"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>{resetXpBusy ? 'Mereset XP...' : 'Reset XP ke 0'}</span>
                  </button>
                  {userProfile.role === 'admin' && (
                    <button
                      type="button"
                      onClick={onOpenAdmin}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-emerald-800"
                    >
                      <ShieldCheck className="h-4 w-4" />
                      <span>Dasbor Admin</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 px-3.5 py-2 text-xs sm:text-sm font-semibold text-red-700 hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Keluar</span>
                  </button>
                </div>
              </div>
              {profileMsg && !editingProfile && (
                <p
                  role={profileMsg.type === 'err' ? 'alert' : 'status'}
                  className={`rounded-xl border p-3 text-xs font-medium ${
                    profileMsg.type === 'ok'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : 'border-red-200 bg-red-50 text-red-800'
                  }`}
                >
                  {profileMsg.text}
                </p>
              )}
            </div>
          ) : (
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="space-y-5 lg:col-span-6">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                    Mode Tamu
                  </span>
                  <h2 className="mt-2 font-serif text-xl font-bold text-[#0F294A]">
                    Masuk atau Daftar Gratis untuk Menyimpan Progres
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    Sebagai tamu Anda tetap dapat mencari kamus, mempelajari modul, dan bermain kuis. Masuk dengan akun EduZone KAMUS agar skor, kosakata yang dipelajari, favorit, dan pencapaian tersimpan permanen di Supabase.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      ['login', 'Masuk'],
                      ['register', 'Daftar Gratis'],
                      ['reset', 'Lupa Sandi'],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => switchAuthTab(key)}
                      className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold ${
                        authTab === key
                          ? 'bg-[#0F294A] text-white'
                          : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <form onSubmit={handleSupabaseAuth} noValidate className="space-y-4">
                  {authTab === 'register' && (
                    <div>
                      <label htmlFor="auth-name" className="block text-xs font-semibold text-slate-700">
                        Nama Tampilan
                      </label>
                      <input
                        id="auth-name"
                        type="text"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        required
                        placeholder="Contoh: Budi Santoso"
                        className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm focus:border-[#0F294A] focus:outline-none"
                      />
                    </div>
                  )}
                  <div>
                    <label htmlFor="auth-email" className="block text-xs font-semibold text-slate-700">
                      Alamat Email
                    </label>
                    <input
                      id="auth-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      placeholder="nama@email.com"
                      className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm focus:border-[#0F294A] focus:outline-none"
                    />
                  </div>
                  {authTab !== 'reset' && (
                    <div>
                      <div className="flex items-center justify-between">
                        <label htmlFor="auth-password" className="block text-xs font-semibold text-slate-700">
                          Kata Sandi
                        </label>
                        {authTab === 'login' && (
                          <button
                            type="button"
                            onClick={() => switchAuthTab('reset')}
                            className="text-xs font-semibold text-blue-700 hover:underline"
                          >
                            Lupa Sandi?
                          </button>
                        )}
                      </div>
                      <input
                        id="auth-password"
                        type="password"
                        autoComplete={authTab === 'login' ? 'current-password' : 'new-password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm focus:border-[#0F294A] focus:outline-none"
                      />
                      {authTab === 'register' && (
                        <p className="mt-1 text-[11px] text-slate-500">
                          Minimal 8 karakter dengan kombinasi huruf dan angka.
                        </p>
                      )}
                    </div>
                  )}
                  {authTab === 'register' && (
                    <div>
                      <label
                        htmlFor="auth-confirm-password"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        Konfirmasi Kata Sandi
                      </label>
                      <input
                        id="auth-confirm-password"
                        type="password"
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm focus:border-[#0F294A] focus:outline-none"
                      />
                    </div>
                  )}
                  <button
                    type="submit"
                    disabled={authBusy}
                    className="w-full rounded-xl bg-[#0F294A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#163A6B] disabled:opacity-50"
                  >
                    {authBusy
                      ? 'Memproses...'
                      : authTab === 'login'
                        ? 'Masuk'
                        : authTab === 'register'
                          ? 'Buat Akun Gratis'
                          : 'Kirim Tautan Pemulihan'}
                  </button>
                  {authMessage && (
                    <p
                      role={authMessage.type === 'err' ? 'alert' : 'status'}
                      className={`rounded-xl border p-3 text-sm ${
                        authMessage.type === 'ok'
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          : 'border-red-200 bg-red-50 text-red-800'
                      }`}
                    >
                      {authMessage.text}
                    </p>
                  )}
                </form>
              </div>

              <aside className="rounded-2xl border border-slate-200 bg-slate-50/80 p-5 lg:col-span-6 space-y-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#0F294A]">
                  <Sparkles className="h-4 w-4 text-amber-600" />
                  <span>Keuntungan Akun Gratis EduZone KAMUS</span>
                </div>
                <ul className="space-y-2.5 text-xs text-slate-700 leading-relaxed">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                    <span>Progres Modul A–L dan kosakata yang dikuasai tersimpan aman di basis data.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                    <span>Skor 8 permainan bahasa, XP, level, dan pencapaian tercatat ke papan peringkat.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                    <span>Kata favorit dan riwayat pencarian tersinkronisasi lintas perangkat.</span>
                  </li>
                </ul>
                {onNavigateSection && (
                  <div className="border-t border-slate-200 pt-4">
                    <p className="text-[11px] font-semibold text-slate-500">
                      Tetap ingin menjelajah dalam Mode Tamu?
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => onNavigateSection('kamus')}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F294A] hover:bg-slate-100"
                      >
                        Buka Kamus
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigateSection('pembelajaran')}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F294A] hover:bg-slate-100"
                      >
                        Modul Pembelajaran
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigateSection('permainan')}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F294A] hover:bg-slate-100"
                      >
                        Mainkan Kuis
                      </button>
                    </div>
                  </div>
                )}
              </aside>
            </div>
          )}
        </section>
      )}

      {/* Edit Profile Form */}
      {editingProfile && (isAuthenticatedUser || !isSupabaseConfigured) && (
        <form
          onSubmit={handleSaveProfile}
          className="max-w-xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0F294A]">Edit Profil Belajar</h2>
            <button
              type="button"
              onClick={() => setEditingProfile(false)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Tutup form edit profil"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Photo upload + URL */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-[#0F294A] text-white flex items-center justify-center font-serif text-lg font-bold">
                {editAvatarUrl ? (
                  <img src={editAvatarUrl} alt="Pratinjau foto profil" className="h-full w-full object-cover" />
                ) : (
                  <span>{getUserInitials(editName || userProfile?.displayName, userProfile?.email)}</span>
                )}
              </div>
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-slate-700">Foto Profil (Opsional)</p>
                <div className="flex flex-wrap gap-2">
                  <input
                    ref={avatarFileRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleAvatarFileSelected}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={avatarUploading}
                    onClick={() => avatarFileRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F294A] hover:bg-slate-100 disabled:opacity-50"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    <span>{avatarUploading ? 'Mengunggah...' : 'Unggah Foto'}</span>
                  </button>
                  {editAvatarUrl && (
                    <button
                      type="button"
                      onClick={() => setEditAvatarUrl('')}
                      className="rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                    >
                      Hapus Foto
                    </button>
                  )}
                </div>
                <p className="text-[11px] text-slate-500">JPG, PNG, atau WEBP maksimal 2 MB.</p>
              </div>
            </div>
            <div>
              <label htmlFor="edit-profile-avatar-url" className="block text-[11px] font-semibold text-slate-600">
                Atau masukkan tautan gambar HTTPS
              </label>
              <input
                id="edit-profile-avatar-url"
                type="url"
                value={editAvatarUrl}
                onChange={(e) => setEditAvatarUrl(e.target.value)}
                placeholder="https://..."
                className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs"
              />
            </div>
          </div>

          <div>
            <label htmlFor="edit-profile-name" className="block text-xs font-semibold text-slate-700">
              Nama Tampilan
            </label>
            <input
              id="edit-profile-name"
              type="text"
              required
              minLength={2}
              maxLength={60}
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="edit-profile-level" className="block text-xs font-semibold text-slate-700">
              Jenjang Pendidikan / Kategori Pengguna
            </label>
            <select
              id="edit-profile-level"
              value={editLevel}
              onChange={(e) => setEditLevel(e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
            >
              {EDUCATION_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={profileSaving || avatarUploading}
              className="rounded-xl bg-[#0F294A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163A6B] disabled:opacity-50"
            >
              {profileSaving ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
            <button
              type="button"
              onClick={() => setEditingProfile(false)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Batal
            </button>
          </div>
        </form>
      )}

      {/* Change Password Form (Authenticated) */}
      {changingPassword && isAuthenticatedUser && isSupabaseConfigured && (
        <form
          onSubmit={handleChangeAccountPassword}
          noValidate
          className="max-w-lg space-y-4 rounded-2xl border border-slate-200 bg-white p-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0F294A]">Ganti Kata Sandi Akun</h2>
            <button
              type="button"
              onClick={() => setChangingPassword(false)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Tutup form ganti kata sandi"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="text-xs text-slate-600">
            Masukkan kata sandi baru minimal 8 karakter dengan kombinasi huruf dan angka.
          </p>
          <div>
            <label htmlFor="account-new-password" className="block text-xs font-semibold text-slate-700">
              Kata Sandi Baru
            </label>
            <input
              id="account-new-password"
              type="password"
              autoComplete="new-password"
              value={newAccountPassword}
              onChange={(e) => setNewAccountPassword(e.target.value)}
              required
              className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="account-confirm-password" className="block text-xs font-semibold text-slate-700">
              Konfirmasi Kata Sandi Baru
            </label>
            <input
              id="account-confirm-password"
              type="password"
              autoComplete="new-password"
              value={confirmAccountPassword}
              onChange={(e) => setConfirmAccountPassword(e.target.value)}
              required
              className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={passwordBusy}
              className="rounded-xl bg-[#0F294A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163A6B] disabled:opacity-50"
            >
              {passwordBusy ? 'Menyimpan...' : 'Perbarui Kata Sandi'}
            </button>
            <button
              type="button"
              onClick={() => setChangingPassword(false)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Batal
            </button>
          </div>
        </form>
      )}

      {(profileMsg || passwordMsg) && (
        <div
          role="status"
          className={`flex items-center gap-2 rounded-xl border p-3.5 text-sm ${
            (profileMsg || passwordMsg)?.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-red-200 bg-red-50 text-red-800'
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{(profileMsg || passwordMsg)?.text}</span>
        </div>
      )}

      {/* User Progress Dashboard (Real Database Only) */}
      {userProfile && (
        <div className="space-y-6">
          {!isSupabaseConfigured && (
            <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5">
              <div>
                <p className="text-xs font-medium text-slate-500">Pengguna Sesi Lokal</p>
                <p className="text-lg font-bold text-[#0F294A]">{userProfile.displayName}</p>
                <p className="text-xs text-slate-600">Jenjang: {userProfile.educationLevel}</p>
              </div>
              <button
                type="button"
                onClick={openEditProfile}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-[#0F294A] hover:bg-slate-50"
              >
                <Edit3 className="h-3.5 w-3.5" />
                <span>Edit Profil</span>
              </button>
            </div>
          )}

          {!hasAnyRealActivity && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center space-y-3">
              <p className="text-sm font-medium text-[#0F294A]">
                Belum ada aktivitas belajar. Mulailah belajar kosakata dan mainkan permainan untuk melihat perkembangan Anda.
              </p>
              {onNavigateSection && (
                <div className="flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigateSection('pembelajaran')}
                    className="rounded-xl bg-[#0F294A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163A6B]"
                  >
                    Mulai Belajar Modul
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateSection('permainan')}
                    className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0F294A] hover:bg-slate-50"
                  >
                    Mainkan Permainan
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateSection('kamus')}
                    className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0F294A] hover:bg-slate-50"
                  >
                    Jelajahi Kamus
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Core Summary Metric Cards */}
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Kosakata Dipelajari</p>
              <p className="mt-1 font-serif text-2xl font-bold text-[#0F294A] tabular-nums">
                {learnedVocabCount}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                {userProfile.completedModules.length} modul selesai
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Permainan Selesai</p>
              <p className="mt-1 font-serif text-2xl font-bold text-[#0F294A] tabular-nums">
                {totalGamesPlayed}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">Sesi terverifikasi</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Total Skor Permainan</p>
              <p className="mt-1 font-serif text-2xl font-bold text-[#0F294A] tabular-nums">
                {totalGameScore}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                {userProfile.xp} XP · Level {userProfile.level} ({getLevelTitle(userProfile.level)})
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Pencapaian</p>
              <p className="mt-1 font-serif text-2xl font-bold text-[#0F294A] tabular-nums">
                {userProfile.badges.length}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Runtutan {userProfile.streakDays} hari
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Kata Favorit</p>
              <p className="mt-1 font-serif text-2xl font-bold text-[#0F294A] tabular-nums">
                {effectiveFavCount}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">Kamus &amp; Bank Kosakata</p>
            </div>
          </section>

          {/* Grafik Perkembangan Belajar (Real Data Only) */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-blue-700" />
              <h2 className="font-serif text-lg font-bold text-[#0F294A]">
                Grafik Perkembangan Belajar
              </h2>
            </div>
            {learningTrend.length > 0 ? (
              <div className="mt-4">
                <LearningTrendChart points={learningTrend} />
              </div>
            ) : (
              <p className="mt-3 text-sm text-slate-600">
                Grafik akan muncul otomatis setelah Anda menyelesaikan minimal satu permainan atau materi pembelajaran.
              </p>
            )}
          </section>

          {/* Pencapaian & Aktivitas Pembelajaran Terakhir */}
          <div className="grid gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-amber-600" />
                  <h2 className="font-serif text-lg font-bold text-[#0F294A]">Pencapaian &amp; Lencana</h2>
                </div>
                <span className="text-xs font-semibold text-slate-500 tabular-nums">
                  {userProfile.badges.length} terbuka
                </span>
              </div>
              {userProfile.badges.length > 0 ? (
                <ul className="mt-4 space-y-2.5">
                  {userProfile.badges.map((b) => (
                    <li key={b.code} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-[#0F294A]">{b.title}</p>
                        {b.awardedAt && (
                          <span className="text-[11px] text-slate-500">
                            {formatIndonesianDateTime(b.awardedAt)}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-600">{b.description}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-slate-600">
                  Belum ada pencapaian terbuka. Mainkan kuis atau selesaikan modul untuk membuka lencana pertama Anda.
                </p>
              )}
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-blue-700" />
                <h2 className="font-serif text-lg font-bold text-[#0F294A]">
                  Aktivitas Pembelajaran Terakhir
                </h2>
              </div>
              {recentLearningActivities.length > 0 ? (
                <ul className="mt-4 divide-y divide-slate-100">
                  {recentLearningActivities.map((act) => (
                    <li key={`${act.kind}-${act.id}`} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded border border-blue-200 bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-800">
                            {act.kind === 'module'
                              ? act.moduleCode
                                ? `Modul ${act.moduleCode}`
                                : 'Modul'
                              : 'Bank Kosakata'}
                          </span>
                          <span className="font-semibold text-slate-800 truncate">{act.title}</span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {act.status}
                          {act.difficulty ? ` · ${act.difficulty}` : ''} ·{' '}
                          {formatIndonesianDateTime(act.updatedAt, true)}
                        </p>
                      </div>
                      <span className="shrink-0 font-mono text-xs font-semibold text-emerald-700 tabular-nums">
                        {act.quizScore}%
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-slate-600">
                  Belum ada aktivitas pembelajaran tercatat. Buka menu Pembelajaran atau Bank Kosakata untuk mulai belajar.
                </p>
              )}
            </section>
          </div>

          {/* Riwayat Permainan Terperinci */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Gamepad2 className="h-5 w-5 text-blue-700" />
                <h2 className="font-serif text-lg font-bold text-[#0F294A]">Riwayat Permainan</h2>
              </div>
              <span className="text-xs font-semibold text-slate-500 tabular-nums">
                {totalGamesPlayed} sesi
              </span>
            </div>
            {userProfile.recentGames.length > 0 ? (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs text-slate-500">
                      <th className="py-2 pr-3">Jenis Permainan</th>
                      <th className="py-2 pr-3">Tingkat</th>
                      <th className="py-2 pr-3 text-right">Skor</th>
                      <th className="py-2 pr-3 text-right">Benar / Salah</th>
                      <th className="py-2 pr-3 text-right">Akurasi</th>
                      <th className="py-2 pr-3 text-right">XP</th>
                      <th className="py-2 text-right">Waktu</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {userProfile.recentGames.map((g) => {
                      const gameTitle = getGameConfig(g.gameType)?.title || g.gameType.replace(/_/g, ' ');
                      return (
                        <tr key={g.id}>
                          <td className="py-2.5 pr-3 font-semibold text-[#0F294A]">{gameTitle}</td>
                          <td className="py-2.5 pr-3 text-xs text-slate-600">{g.difficulty}</td>
                          <td className="py-2.5 pr-3 text-right font-mono font-semibold text-[#0F294A] tabular-nums">
                            {g.score}
                          </td>
                          <td className="py-2.5 pr-3 text-right text-xs text-slate-600 tabular-nums">
                            {typeof g.correctCount === 'number' && typeof g.totalQuestions === 'number'
                              ? `${g.correctCount} benar · ${g.wrongCount ?? Math.max(0, g.totalQuestions - g.correctCount)} salah`
                              : '-'}
                          </td>
                          <td className="py-2.5 pr-3 text-right text-xs text-slate-700 tabular-nums">
                            {g.accuracyPercent}%
                          </td>
                          <td className="py-2.5 pr-3 text-right font-mono text-xs font-semibold text-emerald-700 tabular-nums">
                            +{g.xpEarned} XP
                          </td>
                          <td className="py-2.5 text-right text-xs text-slate-500">
                            {formatIndonesianDateTime(g.completedAt, true)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="mt-3 text-sm text-slate-600">
                Belum ada riwayat permainan. Cobalah salah satu permainan di menu Permainan.
              </p>
            )}
          </section>
        </div>
      )}

      {/* Riwayat Pencarian Kata */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-blue-700" />
            <h2 className="font-serif text-lg font-bold text-[#0F294A]">Riwayat Pencarian Kata</h2>
          </div>
          {searchHistory.length > 0 && onClearHistory && (
            <button
              type="button"
              onClick={onClearHistory}
              className="text-xs font-semibold text-red-700 hover:underline"
            >
              Hapus Semua Riwayat
            </button>
          )}
        </div>
        {searchHistory.length > 0 ? (
          <ul className="mt-4 divide-y divide-slate-100">
            {searchHistory.map((item, idx) => (
              <li
                key={`${item.query}-${item.searchedAt}-${idx}`}
                className="flex items-center justify-between gap-3 py-2.5"
              >
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={() => onSelectHistoryTerm?.(item.query)}
                    className="font-semibold text-sm text-[#0F294A] hover:text-blue-700 hover:underline"
                  >
                    {item.query}
                  </button>
                  <span className="text-xs text-slate-400">
                    {formatIndonesianDateTime(item.searchedAt, true)}
                  </span>
                </div>
                {onRemoveHistoryItem && (
                  <button
                    type="button"
                    aria-label={`Hapus riwayat pencarian ${item.query}`}
                    onClick={() => onRemoveHistoryItem(item.query)}
                    className="rounded-lg border border-red-200 p-1.5 text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-slate-600">
            Belum ada riwayat pencarian kata. Cari kata di menu Kamus untuk mulai mencatat.
          </p>
        )}
      </section>

      <ConfirmDialog
        open={confirmResetXp}
        title="Reset XP ke 0?"
        message="Apakah Anda yakin ingin mengatur ulang nilai XP Anda menjadi 0? Perubahan ini langsung disimpan ke profil Anda."
        confirmLabel={resetXpBusy ? 'Mereset...' : 'Ya, Reset XP'}
        cancelLabel="Batal"
        tone="danger"
        onCancel={() => {
          if (!resetXpBusy) setConfirmResetXp(false);
        }}
        onConfirm={handleConfirmResetXp}
      />
    </div>
  );
};

interface ResetPasswordViewProps {
  hasRecoverySession: boolean;
  recoveryVerifyError?: string | null;
  onSuccessRedirect: () => void;
  onBackToProfile: () => void;
}

export const ResetPasswordView: React.FC<ResetPasswordViewProps> = ({
  hasRecoverySession,
  recoveryVerifyError = null,
  onSuccessRedirect,
  onBackToProfile,
}) => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [completed, setCompleted] = useState(false);

  const urlError = useMemo(
    () => parseRecoveryUrlError(window.location.hash, window.location.search),
    []
  );

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || !supabase) return;
    setStatusMsg(null);

    const passCheck = validatePasswordStrength(newPassword, { requireComplexity: true });
    if (!passCheck.valid) {
      setStatusMsg({ type: 'err', text: passCheck.error || 'Kata sandi belum memenuhi syarat.' });
      return;
    }
    const confirmCheck = validatePasswordConfirmation(newPassword, confirmPassword);
    if (!confirmCheck.valid) {
      setStatusMsg({ type: 'err', text: confirmCheck.error || 'Konfirmasi kata sandi tidak cocok.' });
      return;
    }

    setBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      setCompleted(true);
      setNewPassword('');
      setConfirmPassword('');
      setStatusMsg({
        type: 'ok',
        text: 'Kata sandi baru Anda berhasil disimpan. Anda kini dapat masuk menggunakan kata sandi baru tersebut.',
      });
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: mapSupabaseAuthErrorToIndonesian((err as Error).message),
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg space-y-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold text-blue-700">
          <KeyRound className="h-4 w-4" />
          <span>Pemulihan Keamanan Akun</span>
        </div>
        <h1 className="mt-1 font-serif text-2xl font-bold text-[#0F294A]">
          Buat Kata Sandi Baru
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Masukkan kata sandi baru untuk akun EduZone KAMUS Anda. Demi keamanan, kata sandi lama tidak pernah ditampilkan.
        </p>
      </div>

      {urlError.hasError ? (
        <div className="space-y-4">
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
          >
            {urlError.message}
          </div>
          <button
            type="button"
            onClick={onBackToProfile}
            className="rounded-xl bg-[#0F294A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#163A6B]"
          >
            Kembali ke Menu Lupa Sandi
          </button>
        </div>
      ) : !isSupabaseConfigured ? (
        <div className="space-y-4">
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            Fitur pemulihan kata sandi memerlukan konfigurasi Supabase Authentication yang aktif.
          </div>
          <button
            type="button"
            onClick={onBackToProfile}
            className="rounded-xl bg-[#0F294A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#163A6B]"
          >
            Kembali ke Profil
          </button>
        </div>
      ) : completed ? (
        <div className="space-y-4">
          <div
            role="status"
            className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"
          >
            {statusMsg?.text}
          </div>
          <button
            type="button"
            onClick={onSuccessRedirect}
            className="rounded-xl bg-[#0F294A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#163A6B]"
          >
            Lanjutkan ke Profil Saya
          </button>
        </div>
      ) : !hasRecoverySession ? (
        <div className="space-y-4">
          <div
            role="alert"
            className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
          >
            {recoveryVerifyError ||
              'Sesi pemulihan kata sandi tidak ditemukan atau tautan sudah kedaluwarsa. Silakan ajukan permintaan baru melalui menu Lupa Sandi di halaman Profil Saya.'}
          </div>
          <button
            type="button"
            onClick={onBackToProfile}
            className="rounded-xl bg-[#0F294A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#163A6B]"
          >
            Ajukan Pemulihan di Profil Saya
          </button>
        </div>
      ) : (
        <form onSubmit={handleUpdatePassword} noValidate className="space-y-4">
          <div>
            <label htmlFor="reset-new-password" className="block text-xs font-semibold text-slate-700">
              Kata Sandi Baru
            </label>
            <input
              id="reset-new-password"
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
            />
            <p className="mt-1 text-[11px] text-slate-500">
              Minimal 8 karakter dengan kombinasi huruf dan angka.
            </p>
          </div>
          <div>
            <label
              htmlFor="reset-confirm-password"
              className="block text-xs font-semibold text-slate-700"
            >
              Konfirmasi Kata Sandi Baru
            </label>
            <input
              id="reset-confirm-password"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-[#0F294A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#163A6B] disabled:opacity-50"
          >
            {busy ? 'Menyimpan Kata Sandi...' : 'Simpan Kata Sandi Baru'}
          </button>
          {statusMsg && (
            <p
              role={statusMsg.type === 'err' ? 'alert' : 'status'}
              className={`rounded-xl border p-3 text-sm ${
                statusMsg.type === 'ok'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-red-200 bg-red-50 text-red-800'
              }`}
            >
              {statusMsg.text}
            </p>
          )}
        </form>
      )}
    </div>
  );
};
