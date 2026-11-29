import type { IncomingMessage, ServerResponse } from 'http';
import type {
  AppSettingsState,
  DictionaryEntry,
  DictionarySearchItem,
} from '../../src/types/kamus.js';
import { SEED_CATEGORIES } from '../../src/data/seedDictionary.js';
import { isServerSupabaseConfigured } from '../supabaseAdmin.js';
import { fetchSupabaseCategories } from '../supabaseRepository.js';
import { DictionaryService } from './dictionaryService.js';
import { KamusDaringProvider, resolveDictionaryApiBaseUrl } from './dictionaryProvider.js';
import {
  entryToSearchItem,
  generateDictionaryFallbackWithGemini,
  lookupWordInSupabase,
  searchWordsInSupabase,
} from './dictionaryFallback.js';

export interface VercelLikeRequest extends IncomingMessage {
  query?: Record<string, string | string[] | undefined>;
}

export interface VercelLikeResponse extends ServerResponse {
  status?: (code: number) => VercelLikeResponse;
  json?: (body: unknown) => void;
  send?: (body: unknown) => void;
}

export interface DictionaryFallbackDeps {
  searchSupabaseFn?: typeof searchWordsInSupabase;
  lookupSupabaseFn?: typeof lookupWordInSupabase;
  geminiFallbackFn?: typeof generateDictionaryFallbackWithGemini;
}

const CURATED_FEATURED_SLUGS = [
  'karunia',
  'integritas',
  'literasi',
  'gotong-royong',
  'pendidikan',
  'kreativitas',
];

const RANDOM_WORD_POOL = [
  ...CURATED_FEATURED_SLUGS,
  'empati',
  'konservasi',
  'nusantara',
  'bijaksana',
  'analisis',
  'kualitas',
  'nasihat',
];

const DEFAULT_VERCEL_SETTINGS: AppSettingsState = {
  siteName: 'EduZone KAMUS',
  tagline: 'Kenali Kata. Pahami Makna. Kuasai Bahasa.',
  aiDailyLimit: 30,
  allowPublicWordSuggestions: false,
  externalLookupEnabled: true,
  externalProvider: 'kamusdaring',
  externalCacheDurationMinutes: 60,
};

let cachedBaseUrl: string | null = null;
let cachedService: DictionaryService | null = null;

export function getVercelDictionaryService(): DictionaryService {
  const currentBaseUrl = resolveDictionaryApiBaseUrl();
  if (!cachedService || cachedBaseUrl !== currentBaseUrl) {
    cachedBaseUrl = currentBaseUrl;
    cachedService = new DictionaryService({
      providers: {
        kamusdaring: new KamusDaringProvider({ baseUrl: currentBaseUrl }),
      },
    });
  }
  return cachedService;
}

function setCorsHeaders(res: VercelLikeResponse, cacheControl: string): void {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept, Authorization');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', cacheControl);
}

export function sendJson(
  res: VercelLikeResponse,
  statusCode: number,
  payload: unknown,
  cacheControl = 'no-store'
): void {
  setCorsHeaders(res, cacheControl);
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    const statusTarget = res.status(statusCode);
    if (typeof statusTarget?.json === 'function') {
      statusTarget.json(payload);
      return;
    }
  }
  res.statusCode = statusCode;
  res.end(JSON.stringify(payload));
}

function handlePreflightOrInvalidMethod(
  req: VercelLikeRequest,
  res: VercelLikeResponse
): boolean {
  const method = (req.method || 'GET').toUpperCase();
  if (method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept, Authorization');
    res.statusCode = 204;
    res.end();
    return true;
  }
  if (method !== 'GET') {
    sendJson(res, 405, {
      status: 'error',
      message: 'Metode tidak diizinkan. Gunakan GET.',
    });
    return true;
  }
  return false;
}

function parseUrlParts(req: VercelLikeRequest): {
  pathname: string;
  searchParams: URLSearchParams;
} {
  const rawUrl = req.url || '/';
  try {
    const parsed = new URL(rawUrl, 'http://localhost');
    return {
      pathname: parsed.pathname,
      searchParams: parsed.searchParams,
    };
  } catch {
    const [pathPart, queryPart = ''] = rawUrl.split('?');
    return {
      pathname: pathPart || '/',
      searchParams: new URLSearchParams(queryPart),
    };
  }
}

function getQueryParam(
  req: VercelLikeRequest,
  searchParams: URLSearchParams,
  key: string
): string {
  const fromSearch = searchParams.get(key);
  if (fromSearch !== null) return fromSearch;
  const raw = req.query?.[key];
  if (Array.isArray(raw)) return String(raw[0] || '');
  return raw !== undefined ? String(raw) : '';
}

function resolveSegments(
  req: VercelLikeRequest,
  pathname: string,
  basePrefix: string
): string[] {
  const qSlug = req.query?.slug;
  if (Array.isArray(qSlug) && qSlug.length > 0) {
    return qSlug.map((s) => decodeURIComponent(String(s))).filter(Boolean);
  }
  if (typeof qSlug === 'string' && qSlug.trim()) {
    return qSlug
      .split('/')
      .map((s) => decodeURIComponent(s.trim()))
      .filter(Boolean);
  }

  let trimmed = pathname;
  if (trimmed.startsWith(basePrefix)) {
    trimmed = trimmed.slice(basePrefix.length);
  }
  return trimmed
    .split('/')
    .map((s) => {
      try {
        return decodeURIComponent(s.trim());
      } catch {
        return s.trim();
      }
    })
    .filter(Boolean);
}

async function resolveSearchWithFallback(
  dictionaryService: DictionaryService,
  q: string,
  limit: number,
  fallbackDeps?: DictionaryFallbackDeps
) {
  const searchSupabaseFn = fallbackDeps?.searchSupabaseFn || searchWordsInSupabase;
  const geminiFallbackFn = fallbackDeps?.geminiFallbackFn || generateDictionaryFallbackWithGemini;

  const searchOutcome = await dictionaryService.searchWords(q, {
    limit,
    settings: DEFAULT_VERCEL_SETTINGS,
  });

  if (searchOutcome.status === 'ok' && searchOutcome.items.length > 0) {
    let primaryEntry: DictionaryEntry | null = null;
    const exactHit = searchOutcome.items.find(
      (item) =>
        item.match === 'exact' ||
        item.match === 'baku_redirect' ||
        item.headword.toLowerCase() === searchOutcome.query.toLowerCase()
    );
    if (exactHit) {
      const detail = await dictionaryService.lookupWord(exactHit.slug, {
        settings: DEFAULT_VERCEL_SETTINGS,
      });
      if (detail.status === 'found') {
        primaryEntry = detail.entry;
      }
    }
    return {
      ...searchOutcome,
      entry: primaryEntry,
    };
  }

  // Fallback 1: Check Supabase local dictionary database
  if (q.trim().length >= 2) {
    const supabaseRes = await searchSupabaseFn(q, { limit }).catch(() => ({
      items: [],
      exactEntry: null,
    }));
    if (supabaseRes.items.length > 0) {
      const source = supabaseRes.exactEntry?.source || searchOutcome.source;
      return {
        status: 'ok' as const,
        query: searchOutcome.query || q.trim(),
        items: supabaseRes.items,
        entry: supabaseRes.exactEntry,
        message: '',
        source,
        cacheStatus: 'fresh' as const,
      };
    }
  }

  // Fallback 2: When KamusDaring failed/timed out/rate-limited AND not in Supabase -> Gemini AI
  const upstreamFailed =
    searchOutcome.status === 'error' || searchOutcome.status === 'rate_limited';
  if (upstreamFailed && q.trim().length >= 2) {
    const aiRes = await geminiFallbackFn(q).catch(() => ({ entry: null, suggestions: [] }));
    if (aiRes.entry) {
      const items =
        aiRes.suggestions.length > 0
          ? aiRes.suggestions.slice(0, limit)
          : [entryToSearchItem(aiRes.entry, 'exact')];
      return {
        status: 'ok' as const,
        query: searchOutcome.query || q.trim(),
        items,
        entry: aiRes.entry,
        message: '',
        source: aiRes.entry.source,
        cacheStatus: aiRes.entry.cacheHit ? ('cache_hit' as const) : ('fresh' as const),
      };
    }
  }

  return {
    status: searchOutcome.status === 'not_found' ? ('not_found' as const) : ('not_found' as const),
    query: searchOutcome.query || q.trim(),
    items: [],
    entry: null,
    message:
      'Tidak ditemukan entri untuk kata ini pada sumber kamus yang sedang digunakan.',
    source: searchOutcome.source,
    cacheStatus: 'bypass' as const,
  };
}

async function resolveWordLookupWithFallback(
  dictionaryService: DictionaryService,
  slug: string,
  fallbackDeps?: DictionaryFallbackDeps
) {
  const lookupSupabaseFn = fallbackDeps?.lookupSupabaseFn || lookupWordInSupabase;
  const geminiFallbackFn = fallbackDeps?.geminiFallbackFn || generateDictionaryFallbackWithGemini;

  const outcome = await dictionaryService.lookupWord(slug, {
    settings: DEFAULT_VERCEL_SETTINGS,
  });

  if (outcome.status === 'found' && outcome.entry) {
    return outcome;
  }

  const readableQuery = (outcome.query || slug).replace(/-/g, ' ').trim();

  // Fallback 1: Check Supabase local dictionary database
  const supabaseEntry = await lookupSupabaseFn(slug).catch(() => null);
  if (supabaseEntry) {
    return {
      status: 'found' as const,
      query: readableQuery,
      entry: supabaseEntry,
      suggestions: outcome.suggestions || [],
      message: '',
      source: supabaseEntry.source,
      cacheStatus: 'fresh' as const,
    };
  }

  // Fallback 2: When KamusDaring failed/timed out/rate-limited AND not in Supabase -> Gemini AI
  const upstreamFailed = outcome.status === 'error' || outcome.status === 'rate_limited';
  if (upstreamFailed && readableQuery.length >= 2) {
    const aiRes = await geminiFallbackFn(readableQuery).catch(() => ({
      entry: null,
      suggestions: [],
    }));
    if (aiRes.entry) {
      return {
        status: 'found' as const,
        query: readableQuery,
        entry: aiRes.entry,
        suggestions: aiRes.suggestions.filter((s) => s.slug !== aiRes.entry?.slug),
        message: '',
        source: aiRes.entry.source,
        cacheStatus: aiRes.entry.cacheHit ? ('cache_hit' as const) : ('fresh' as const),
      };
    }
  }

  return {
    ...outcome,
    status: outcome.status === 'not_found' ? ('not_found' as const) : ('not_found' as const),
    entry: null,
  };
}

export async function handleDictionaryApiRequest(
  req: VercelLikeRequest,
  res: VercelLikeResponse,
  deps?: { dictionaryService?: DictionaryService } & DictionaryFallbackDeps
): Promise<void> {
  if (handlePreflightOrInvalidMethod(req, res)) return;

  const dictionaryService = deps?.dictionaryService || getVercelDictionaryService();
  const { pathname, searchParams } = parseUrlParts(req);
  const segments = resolveSegments(req, pathname, '/api/dictionary');
  const action = getQueryParam(req, searchParams, 'action').trim().toLowerCase();
  const qParam = getQueryParam(req, searchParams, 'q').trim();
  const wordParam = getQueryParam(req, searchParams, 'word').trim();
  const slugParam = getQueryParam(req, searchParams, 'slug').trim();

  const routeKey = segments[0]?.toLowerCase() || action || '';

  try {
    // 1. /api/dictionary/featured or ?action=featured
    if (routeKey === 'featured') {
      const dayIndex = Math.floor(Date.now() / 86_400_000) % CURATED_FEATURED_SLUGS.length;
      const todaySlug = CURATED_FEATURED_SLUGS[dayIndex];
      const dailyOutcome = await resolveWordLookupWithFallback(dictionaryService, todaySlug, deps);
      const popularQueries = CURATED_FEATURED_SLUGS.map((slug) => ({
        word: slug.replace(/-/g, ' '),
        slug,
      }));
      sendJson(
        res,
        200,
        {
          date: new Date().toISOString().slice(0, 10),
          dailyEntry: dailyOutcome.status === 'found' ? dailyOutcome.entry : null,
          popularQueries,
          source: dailyOutcome.source,
          status: dailyOutcome.status,
        },
        'public, s-maxage=300, stale-while-revalidate=600'
      );
      return;
    }

    // 2. /api/dictionary/suggest?q=... or ?action=suggest
    if (routeKey === 'suggest') {
      if (qParam.length < 2) {
        sendJson(res, 200, {
          suggestions: [],
          didYouMean: [],
          source: dictionaryService.getProvider('kamusdaring').getSourceMeta(),
          message: '',
        });
        return;
      }

      const searchSupabaseFn = deps?.searchSupabaseFn || searchWordsInSupabase;
      const geminiFallbackFn = deps?.geminiFallbackFn || generateDictionaryFallbackWithGemini;

      const searchOutcome = await dictionaryService.searchWords(qParam, {
        limit: 7,
        settings: DEFAULT_VERCEL_SETTINGS,
      });

      if (searchOutcome.status === 'ok' && searchOutcome.items.length > 0) {
        const exactAndPrefix: DictionarySearchItem[] = [];
        const typoSuggestions: DictionarySearchItem[] = [];
        for (const item of searchOutcome.items) {
          if (item.match === 'typo_correction') {
            typoSuggestions.push(item);
          } else {
            exactAndPrefix.push(item);
          }
        }
        sendJson(
          res,
          200,
          {
            suggestions: exactAndPrefix.length > 0 ? exactAndPrefix : searchOutcome.items,
            didYouMean: typoSuggestions,
            source: searchOutcome.source,
            message: searchOutcome.message,
          },
          'public, s-maxage=120, stale-while-revalidate=300'
        );
        return;
      }

      // Fallback 1: Supabase local words
      const supabaseRes = await searchSupabaseFn(qParam, { limit: 7 }).catch(() => ({
        items: [],
        exactEntry: null,
      }));
      if (supabaseRes.items.length > 0) {
        sendJson(
          res,
          200,
          {
            suggestions: supabaseRes.items,
            didYouMean: [],
            source: supabaseRes.exactEntry?.source || searchOutcome.source,
            message: '',
          },
          'public, s-maxage=120, stale-while-revalidate=300'
        );
        return;
      }

      // Fallback 2: Gemini AI when KamusDaring failed & Supabase empty
      const upstreamFailed =
        searchOutcome.status === 'error' || searchOutcome.status === 'rate_limited';
      if (upstreamFailed && qParam.length >= 3) {
        const aiRes = await geminiFallbackFn(qParam).catch(() => ({
          entry: null,
          suggestions: [],
        }));
        if (aiRes.suggestions.length > 0 || aiRes.entry) {
          const suggestions =
            aiRes.suggestions.length > 0
              ? aiRes.suggestions
              : aiRes.entry
                ? [entryToSearchItem(aiRes.entry, 'exact')]
                : [];
          sendJson(
            res,
            200,
            {
              suggestions,
              didYouMean: [],
              source: aiRes.entry?.source || searchOutcome.source,
              message: '',
            },
            'public, s-maxage=120, stale-while-revalidate=300'
          );
          return;
        }
      }

      // Always return 200 OK with empty suggestions so the quick-suggest dropdown never crashes
      sendJson(res, 200, {
        suggestions: [],
        didYouMean: [],
        source: searchOutcome.source,
        message: '',
      });
      return;
    }

    // 3. /api/dictionary/words/:slug or ?slug=... / ?word=...
    if (
      routeKey === 'words' ||
      routeKey === 'word' ||
      (!routeKey && (slugParam || wordParam) && !qParam)
    ) {
      const targetSlug = segments[1] || slugParam || wordParam || '';
      const outcome = await resolveWordLookupWithFallback(dictionaryService, targetSlug, deps);
      const httpStatus = outcome.status === 'found' ? 200 : 404;

      sendJson(
        res,
        httpStatus,
        outcome,
        httpStatus === 200 ? 'public, s-maxage=300, stale-while-revalidate=600' : 'no-store'
      );
      return;
    }

    // 4. /api/dictionary/search?q=... or /api/dictionary?q=...
    if (routeKey === 'search' || (!routeKey && qParam)) {
      const limitRaw = Number(getQueryParam(req, searchParams, 'limit') || 8);
      const limit = Number.isFinite(limitRaw) ? Math.max(1, Math.min(12, limitRaw)) : 8;
      const resolved = await resolveSearchWithFallback(dictionaryService, qParam, limit, deps);

      sendJson(
        res,
        200,
        resolved,
        resolved.status === 'ok' ? 'public, s-maxage=180, stale-while-revalidate=300' : 'no-store'
      );
      return;
    }

    sendJson(res, 200, {
      status: 'not_found',
      query: '',
      items: [],
      entry: null,
      message: 'Masukkan kata kunci pencarian pada parameter q.',
      source: dictionaryService.getProvider('kamusdaring').getSourceMeta(),
      cacheStatus: 'bypass',
    });
  } catch {
    sendJson(res, 200, {
      status: 'not_found',
      query: qParam || slugParam || wordParam || '',
      items: [],
      entry: null,
      message: 'Layanan kamus sedang tidak dapat dihubungi. Silakan coba kembali.',
      source: dictionaryService.getProvider('kamusdaring').getSourceMeta(),
      cacheStatus: 'bypass',
    });
  }
}

export async function handleWordsApiRequest(
  req: VercelLikeRequest,
  res: VercelLikeResponse,
  deps?: { dictionaryService?: DictionaryService } & DictionaryFallbackDeps
): Promise<void> {
  if (handlePreflightOrInvalidMethod(req, res)) return;

  const dictionaryService = deps?.dictionaryService || getVercelDictionaryService();
  const { pathname, searchParams } = parseUrlParts(req);
  const segments = resolveSegments(req, pathname, '/api/words');
  const first = segments[0]?.toLowerCase() || '';

  try {
    if (!first) {
      const q = getQueryParam(req, searchParams, 'q').trim();
      const letter = getQueryParam(req, searchParams, 'letter').trim();
      const page = Math.max(1, Number(getQueryParam(req, searchParams, 'page') || 1));
      const pageSize = Math.max(1, Math.min(24, Number(getQueryParam(req, searchParams, 'pageSize') || 12)));
      const effectiveQuery = q || letter;

      if (!effectiveQuery) {
        sendJson(res, 200, {
          items: [],
          didYouMean: [],
          total: 0,
          page,
          pageSize,
          totalPages: 1,
        });
        return;
      }

      const resolved = await resolveSearchWithFallback(
        dictionaryService,
        effectiveQuery,
        pageSize,
        deps
      );

      sendJson(res, 200, {
        items: resolved.items,
        didYouMean: [],
        total: resolved.items.length,
        page: 1,
        pageSize,
        totalPages: 1,
        source: resolved.source,
        message: resolved.message,
      });
      return;
    }

    if (first === 'suggest') {
      const q = getQueryParam(req, searchParams, 'q').trim();
      if (!q) {
        sendJson(res, 200, { suggestions: [], didYouMean: [] });
        return;
      }
      const resolved = await resolveSearchWithFallback(dictionaryService, q, 7, deps);
      sendJson(res, 200, {
        suggestions: resolved.items.filter((i) => i.match !== 'typo_correction'),
        didYouMean: resolved.items.filter((i) => i.match === 'typo_correction'),
        source: resolved.source,
        message: resolved.message,
      });
      return;
    }

    if (first === 'daily') {
      const today = new Date().toISOString().slice(0, 10);
      const dayIndex = Math.floor(Date.now() / 86_400_000) % CURATED_FEATURED_SLUGS.length;
      const slug = CURATED_FEATURED_SLUGS[dayIndex];
      const outcome = await resolveWordLookupWithFallback(dictionaryService, slug, deps);
      sendJson(
        res,
        200,
        {
          date: today,
          entry: outcome.status === 'found' ? outcome.entry : null,
          word: null,
          source: outcome.source,
        },
        'public, s-maxage=300, stale-while-revalidate=600'
      );
      return;
    }

    if (first === 'trending') {
      sendJson(
        res,
        200,
        {
          trending: [],
          popularQueries: CURATED_FEATURED_SLUGS.map((slug) => ({
            word: slug.replace(/-/g, ' '),
            slug,
          })),
        },
        'public, s-maxage=300, stale-while-revalidate=600'
      );
      return;
    }

    if (first === 'random') {
      const pick = RANDOM_WORD_POOL[Math.floor(Math.random() * RANDOM_WORD_POOL.length)];
      const outcome = await resolveWordLookupWithFallback(dictionaryService, pick, deps);
      if (outcome.status === 'found' && outcome.entry) {
        sendJson(res, 200, {
          entry: outcome.entry,
          word: { slug: outcome.entry.slug, word: outcome.entry.headword },
        });
        return;
      }
      sendJson(res, 200, { entry: null, word: null, message: outcome.message });
      return;
    }

    if (first === 'external-lookup') {
      const q = getQueryParam(req, searchParams, 'q').trim();
      const lookupResult = await resolveWordLookupWithFallback(dictionaryService, q, deps);
      sendJson(res, 200, {
        status: lookupResult.status,
        entry: lookupResult.entry,
        suggestions: lookupResult.suggestions,
        message: lookupResult.message,
        providerName: lookupResult.source.providerName,
        sourceDocsUrl: lookupResult.source.docsUrl,
        cacheStatus: lookupResult.cacheStatus,
      });
      return;
    }

    // /api/words/:slug
    const outcome = await resolveWordLookupWithFallback(dictionaryService, segments[0], deps);
    if (outcome.status === 'found' && outcome.entry) {
      sendJson(
        res,
        200,
        outcome,
        'public, s-maxage=300, stale-while-revalidate=600'
      );
      return;
    }
    sendJson(res, 404, { error: outcome.message, ...outcome });
  } catch {
    sendJson(res, 200, {
      status: 'not_found',
      items: [],
      entry: null,
      message: 'Layanan kamus sedang tidak dapat dihubungi. Silakan coba kembali.',
    });
  }
}

export async function handleCategoriesApiRequest(
  req: VercelLikeRequest,
  res: VercelLikeResponse
): Promise<void> {
  if (handlePreflightOrInvalidMethod(req, res)) return;
  let categories = SEED_CATEGORIES;
  if (isServerSupabaseConfigured) {
    try {
      const liveCategories = await fetchSupabaseCategories([]);
      if (Array.isArray(liveCategories) && liveCategories.length > 0) {
        categories = liveCategories;
      }
    } catch {
      categories = SEED_CATEGORIES;
    }
  }
  sendJson(
    res,
    200,
    { categories },
    'public, s-maxage=3600, stale-while-revalidate=86400'
  );
}
