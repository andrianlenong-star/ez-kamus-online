import { slugifyWord } from '../src/utils/dictionaryEngine.js';
import type {
  ExternalCacheMetadataRecord,
  ExternalCacheStatus,
  ExternalDictionaryLookupEntry,
  ExternalDictionarySettings,
  ExternalDictionaryStats,
  ExternalLicensePermission,
  ExternalLookupMatch,
  ExternalLookupResponse,
  ExternalProviderId,
} from '../src/types/kamus.js';

export interface ExternalProviderConfig {
  id: ExternalProviderId;
  name: string;
  displayLabel: string;
  baseUrl: string;
  docsUrl: string;
  licensePermission: ExternalLicensePermission;
  allowsPermanentImport: boolean;
  licenseNote: string;
  disclaimer: string;
  rateLimitPerMinute: number;
}

export interface ProviderWordFetchResult {
  kind: 'found' | 'not_modified' | 'not_found' | 'rate_limited' | 'error';
  entry?: ExternalDictionaryLookupEntry;
  etag?: string;
  maxAgeSeconds?: number;
  statusCode?: number;
  errorCode?: string;
  message?: string;
  retryAfterSeconds?: number;
  rateLimitRemaining?: number | null;
  rateLimitLimit?: number | null;
  rateLimitResetAt?: string | null;
}

export interface ProviderSearchFetchResult {
  kind: 'ok' | 'rate_limited' | 'error';
  matches: ExternalLookupMatch[];
  statusCode?: number;
  errorCode?: string;
  message?: string;
  retryAfterSeconds?: number;
  rateLimitRemaining?: number | null;
  rateLimitLimit?: number | null;
  rateLimitResetAt?: string | null;
}

export interface ExternalDictionaryProvider {
  readonly config: ExternalProviderConfig;
  getWord(
    slug: string,
    opts?: { etag?: string; timeoutMs?: number }
  ): Promise<ProviderWordFetchResult>;
  search(
    query: string,
    opts?: { limit?: number; timeoutMs?: number }
  ): Promise<ProviderSearchFetchResult>;
}

export interface ExternalCacheMetadataStore {
  getMetadata(providerName: string, wordSlug: string): Promise<ExternalCacheMetadataRecord | null>;
  upsertMetadata(record: Omit<ExternalCacheMetadataRecord, 'id'>): Promise<ExternalCacheMetadataRecord>;
  listMetadata(limit?: number): Promise<ExternalCacheMetadataRecord[]>;
  clearMetadata(providerName?: string): Promise<void>;
}

export const KAMUS_DARING_CONFIG: ExternalProviderConfig = {
  id: 'kamusdaring',
  name: 'KamusDaringProvider',
  displayLabel: 'KamusDaring (kamusdaring.web.id — cermin independen)',
  baseUrl: 'https://kamusdaring.web.id',
  docsUrl: 'https://kamusdaring.web.id/v1/docs',
  licensePermission: 'lookup_only',
  allowsPermanentImport: false,
  licenseNote:
    'Izin sumber hanya untuk penelusuran langsung (lookup-only). Penyimpanan permanen definisi penuh ke basis data lokal dinonaktifkan sampai tersedia penyedia berlisensi resmi.',
  disclaimer:
    'Sumber eksternal independen (kamusdaring.web.id), bukan layanan resmi KBBI Badan Pengembangan dan Pembinaan Bahasa.',
  rateLimitPerMinute: 60,
};

export function normalizeExternalQueryToSlug(input: string): string {
  return slugifyWord(input).slice(0, 64);
}

function parseRateLimitHeaders(headers: Headers, nowMs: number) {
  const limitRaw = headers.get('ratelimit-limit');
  const remainingRaw = headers.get('ratelimit-remaining');
  const resetRaw = headers.get('ratelimit-reset');
  const retryRaw = headers.get('retry-after');

  const rateLimitLimit = limitRaw !== null && !Number.isNaN(Number(limitRaw)) ? Number(limitRaw) : null;
  const rateLimitRemaining =
    remainingRaw !== null && !Number.isNaN(Number(remainingRaw)) ? Number(remainingRaw) : null;

  let retryAfterSeconds: number | undefined;
  if (retryRaw !== null && !Number.isNaN(Number(retryRaw))) {
    retryAfterSeconds = Math.max(1, Number(retryRaw));
  } else if (resetRaw !== null && !Number.isNaN(Number(resetRaw))) {
    retryAfterSeconds = Math.max(1, Number(resetRaw));
  }

  const rateLimitResetAt =
    resetRaw !== null && !Number.isNaN(Number(resetRaw))
      ? new Date(nowMs + Math.max(0, Number(resetRaw)) * 1000).toISOString()
      : null;

  return {
    rateLimitLimit,
    rateLimitRemaining,
    rateLimitResetAt,
    retryAfterSeconds,
  };
}

function parseMaxAgeSeconds(headers: Headers): number | undefined {
  const cc = headers.get('cache-control');
  if (!cc) return undefined;
  const match = cc.match(/max-age=(\d+)/i);
  if (!match) return undefined;
  const parsed = Number(match[1]);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
}

export class KamusDaringProvider implements ExternalDictionaryProvider {
  readonly config = KAMUS_DARING_CONFIG;
  private readonly fetchFn: typeof fetch;
  private readonly nowFn: () => number;

  constructor(deps?: { fetchFn?: typeof fetch; nowFn?: () => number }) {
    this.fetchFn = deps?.fetchFn || fetch;
    this.nowFn = deps?.nowFn || Date.now;
  }

  async getWord(
    slug: string,
    opts?: { etag?: string; timeoutMs?: number }
  ): Promise<ProviderWordFetchResult> {
    const cleanSlug = normalizeExternalQueryToSlug(slug);
    if (!cleanSlug) {
      return {
        kind: 'error',
        errorCode: 'invalid_query',
        message: 'Kata pencarian tidak valid untuk penelusuran eksternal.',
      };
    }

    const endpoint = `${this.config.baseUrl}/v1/words/${encodeURIComponent(cleanSlug)}`;
    const timeoutMs = opts?.timeoutMs ?? 8000;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const headers: Record<string, string> = {
        Accept: 'application/json',
        'User-Agent': 'EduZoneKAMUS/1.0 (https://eduzone.local)',
      };
      if (opts?.etag) {
        headers['If-None-Match'] = opts.etag;
      }

      const res = await this.fetchFn(endpoint, {
        method: 'GET',
        headers,
        signal: controller.signal,
      });

      const nowMs = this.nowFn();
      const rateInfo = parseRateLimitHeaders(res.headers, nowMs);
      const etag = res.headers.get('etag') || undefined;
      const maxAgeSeconds = parseMaxAgeSeconds(res.headers);

      if (res.status === 304) {
        return {
          kind: 'not_modified',
          etag,
          maxAgeSeconds,
          statusCode: 304,
          ...rateInfo,
        };
      }

      if (res.status === 404) {
        return {
          kind: 'not_found',
          statusCode: 404,
          errorCode: 'not_found',
          message: 'Kata tidak ditemukan pada sumber kamus eksternal.',
          ...rateInfo,
        };
      }

      if (res.status === 429) {
        const waitSec = rateInfo.retryAfterSeconds ?? 60;
        return {
          kind: 'rate_limited',
          statusCode: 429,
          errorCode: 'rate_limited',
          message: `Batas permintaan ke sumber kamus eksternal tercapai. Silakan coba lagi dalam ${waitSec} detik.`,
          ...rateInfo,
        };
      }

      if (!res.ok) {
        return {
          kind: 'error',
          statusCode: res.status,
          errorCode: res.status >= 500 ? 'provider_unavailable' : 'upstream_error',
          message:
            res.status >= 500
              ? 'Layanan kamus eksternal sedang mengalami gangguan sementara.'
              : `Permintaan kamus eksternal ditolak (HTTP ${res.status}).`,
          ...rateInfo,
        };
      }

      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      if (contentType && !contentType.includes('application/json')) {
        return {
          kind: 'error',
          statusCode: res.status,
          errorCode: 'invalid_response',
          message: 'Format respons dari penyedia kamus eksternal tidak valid (bukan JSON).',
          ...rateInfo,
        };
      }

      let body: unknown;
      try {
        body = await res.json();
      } catch {
        return {
          kind: 'error',
          statusCode: res.status,
          errorCode: 'invalid_response',
          message: 'Gagal menguraikan data JSON dari penyedia kamus eksternal.',
          ...rateInfo,
        };
      }

      const payload = body as {
        data?: {
          slug?: unknown;
          headword?: unknown;
          syllables?: unknown;
          pronunciation?: unknown;
          etymology?: unknown;
          root?: { word?: unknown } | null;
          wordClasses?: unknown;
          domains?: unknown;
          registers?: unknown;
          originLanguages?: unknown;
          senses?: Array<{
            number?: unknown;
            wordClass?: unknown;
            domain?: unknown;
            definition?: unknown;
            examples?: unknown;
          }>;
          relations?: Array<{ slug?: unknown; word?: unknown; relation?: unknown }>;
          rhymes?: Array<{ slug?: unknown; headword?: unknown; syllables?: unknown }>;
          correction?: { type?: unknown; input?: unknown; canonical?: unknown } | null;
        };
        links?: { web?: unknown; self?: unknown };
        meta?: { source?: unknown; version?: unknown } | null;
      };

      if (!payload?.data || typeof payload.data.headword !== 'string' || !Array.isArray(payload.data.senses)) {
        return {
          kind: 'error',
          statusCode: res.status,
          errorCode: 'invalid_response',
          message: 'Struktur entri dari penyedia kamus eksternal tidak sesuai spesifikasi.',
          ...rateInfo,
        };
      }

      const d = payload.data;
      const headword = payload.data.headword;
      const resolvedSlug = typeof d.slug === 'string' && d.slug ? d.slug : cleanSlug;
      const webUrl =
        typeof payload.links?.web === 'string' && payload.links.web.startsWith('http')
          ? payload.links.web
          : `${this.config.baseUrl}/${encodeURIComponent(resolvedSlug)}`;
      const apiUrl =
        typeof payload.links?.self === 'string' && payload.links.self.startsWith('http')
          ? payload.links.self
          : endpoint;

      const rawSenses = Array.isArray(d.senses) ? d.senses : [];
      const correctionObj =
        d.correction &&
        typeof d.correction.canonical === 'string' &&
        typeof d.correction.input === 'string'
          ? {
              type: typeof d.correction.type === 'string' ? d.correction.type : 'correction',
              input: d.correction.input,
              canonical: d.correction.canonical,
            }
          : null;

      const metaObj =
        payload.meta &&
        (typeof payload.meta.source === 'string' || typeof payload.meta.version === 'string')
          ? {
              source: typeof payload.meta.source === 'string' ? payload.meta.source : null,
              version: typeof payload.meta.version === 'string' ? payload.meta.version : null,
            }
          : null;

      const retrievedAt = new Date(nowMs).toISOString();
      const entry: ExternalDictionaryLookupEntry = {
        providerId: this.config.id,
        providerName: this.config.name,
        providerDisplayLabel: this.config.displayLabel,
        licensePermission: this.config.licensePermission,
        allowsPermanentImport: this.config.allowsPermanentImport,
        licenseNote: this.config.licenseNote,
        disclaimer: this.config.disclaimer,
        slug: resolvedSlug,
        headword,
        syllables: typeof d.syllables === 'string' ? d.syllables : headword,
        pronunciation: typeof d.pronunciation === 'string' ? d.pronunciation : null,
        etymology: typeof d.etymology === 'string' ? d.etymology : null,
        rootWord: d.root && typeof d.root.word === 'string' ? d.root.word : null,
        wordClasses: Array.isArray(d.wordClasses)
          ? d.wordClasses.filter((x): x is string => typeof x === 'string')
          : [],
        domains: Array.isArray(d.domains)
          ? d.domains.filter((x): x is string => typeof x === 'string')
          : [],
        registers: Array.isArray(d.registers)
          ? d.registers.filter((x): x is string => typeof x === 'string')
          : [],
        originLanguages: Array.isArray(d.originLanguages)
          ? d.originLanguages.filter((x): x is string => typeof x === 'string')
          : [],
        senses: rawSenses
          .filter((s) => typeof s?.definition === 'string' && s.definition.trim().length > 0)
          .slice(0, 10)
          .map((s, idx) => ({
            number: typeof s.number === 'number' ? s.number : idx + 1,
            wordClass: typeof s.wordClass === 'string' ? s.wordClass : null,
            domain: typeof s.domain === 'string' ? s.domain : null,
            definition: String(s.definition).trim(),
            examples: Array.isArray(s.examples)
              ? s.examples.filter((ex): ex is string => typeof ex === 'string').slice(0, 3)
              : [],
          })),
        relations: Array.isArray(d.relations)
          ? d.relations
              .filter((r) => typeof r?.word === 'string' && typeof r?.slug === 'string')
              .slice(0, 16)
              .map((r) => ({
                slug: String(r.slug),
                word: String(r.word),
                relation: typeof r.relation === 'string' ? r.relation : 'related',
              }))
          : [],
        rhymes: Array.isArray(d.rhymes)
          ? d.rhymes
              .filter((r) => typeof r?.headword === 'string' && typeof r?.slug === 'string')
              .slice(0, 10)
              .map((r) => ({
                slug: String(r.slug),
                headword: String(r.headword),
                syllables: typeof r.syllables === 'string' ? r.syllables : String(r.headword),
              }))
          : [],
        correction: correctionObj,
        meta: metaObj,
        sourceUrl: webUrl,
        apiUrl,
        retrievedAt,
        expiresAt: retrievedAt,
        cacheHit: false,
      };

      return {
        kind: 'found',
        entry,
        etag,
        maxAgeSeconds,
        statusCode: res.status,
        ...rateInfo,
      };
    } catch (err) {
      const isTimeout = (err as Error)?.name === 'AbortError';
      return {
        kind: 'error',
        errorCode: isTimeout ? 'timeout' : 'network_error',
        message: isTimeout
          ? 'Permintaan ke kamus eksternal melebihi batas waktu (timeout). Kamus lokal EduZone tetap dapat digunakan.'
          : 'Gagal terhubung ke layanan kamus eksternal. Periksa koneksi jaringan atau coba beberapa saat lagi.',
      };
    } finally {
      clearTimeout(timer);
    }
  }

  async search(
    query: string,
    opts?: { limit?: number; timeoutMs?: number }
  ): Promise<ProviderSearchFetchResult> {
    const clean = query.trim().slice(0, 64);
    if (!clean) {
      return { kind: 'ok', matches: [] };
    }
    // Never request bulk pages; hard-cap limit to 5 per lookup
    const safeLimit = Math.max(1, Math.min(5, opts?.limit ?? 5));
    const endpoint = `${this.config.baseUrl}/v1/search?q=${encodeURIComponent(clean)}&limit=${safeLimit}`;
    const timeoutMs = opts?.timeoutMs ?? 8000;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const res = await this.fetchFn(endpoint, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          'User-Agent': 'EduZoneKAMUS/1.0 (https://eduzone.local)',
        },
        signal: controller.signal,
      });

      const nowMs = this.nowFn();
      const rateInfo = parseRateLimitHeaders(res.headers, nowMs);

      if (res.status === 429) {
        const waitSec = rateInfo.retryAfterSeconds ?? 60;
        return {
          kind: 'rate_limited',
          matches: [],
          statusCode: 429,
          errorCode: 'rate_limited',
          message: `Batas permintaan pencarian kamus eksternal tercapai. Coba lagi dalam ${waitSec} detik.`,
          ...rateInfo,
        };
      }

      if (!res.ok) {
        return {
          kind: 'error',
          matches: [],
          statusCode: res.status,
          errorCode: res.status >= 500 ? 'provider_unavailable' : 'upstream_error',
          message: 'Layanan pencarian kamus eksternal sedang tidak tersedia.',
          ...rateInfo,
        };
      }

      let body: unknown;
      try {
        body = await res.json();
      } catch {
        return {
          kind: 'error',
          matches: [],
          statusCode: res.status,
          errorCode: 'invalid_response',
          message: 'Respons pencarian kamus eksternal bukan JSON yang valid.',
          ...rateInfo,
        };
      }

      const rawItems = (body as { data?: unknown })?.data;
      if (!Array.isArray(rawItems)) {
        return {
          kind: 'error',
          matches: [],
          statusCode: res.status,
          errorCode: 'invalid_response',
          message: 'Format daftar hasil kamus eksternal tidak valid.',
          ...rateInfo,
        };
      }

      const matches: ExternalLookupMatch[] = rawItems
        .filter((item) => typeof item?.slug === 'string' && typeof item?.headword === 'string')
        .slice(0, safeLimit)
        .map((item) => ({
          slug: String(item.slug),
          headword: String(item.headword),
          syllables: typeof item.syllables === 'string' ? item.syllables : String(item.headword),
          match: typeof item.match === 'string' ? item.match : 'exact',
          note: typeof item.note === 'string' ? item.note : null,
          preview: typeof item.preview === 'string' ? item.preview : '',
        }));

      return {
        kind: 'ok',
        matches,
        statusCode: res.status,
        ...rateInfo,
      };
    } catch (err) {
      const isTimeout = (err as Error)?.name === 'AbortError';
      return {
        kind: 'error',
        matches: [],
        errorCode: isTimeout ? 'timeout' : 'network_error',
        message: isTimeout
          ? 'Pencarian ke sumber kamus eksternal kehabisan waktu (timeout).'
          : 'Tidak dapat menghubungi penyedia kamus eksternal.',
      };
    } finally {
      clearTimeout(timer);
    }
  }
}

export class InMemoryExternalCacheMetadataStore implements ExternalCacheMetadataStore {
  private readonly records = new Map<string, ExternalCacheMetadataRecord>();

  private key(providerName: string, wordSlug: string): string {
    return `${providerName}::${wordSlug}`;
  }

  async getMetadata(
    providerName: string,
    wordSlug: string
  ): Promise<ExternalCacheMetadataRecord | null> {
    return this.records.get(this.key(providerName, wordSlug)) || null;
  }

  async upsertMetadata(
    record: Omit<ExternalCacheMetadataRecord, 'id'>
  ): Promise<ExternalCacheMetadataRecord> {
    const k = this.key(record.providerName, record.wordSlug);
    const existing = this.records.get(k);
    const saved: ExternalCacheMetadataRecord = {
      id: existing?.id || `ext-cache-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      ...record,
    };
    this.records.set(k, saved);
    return saved;
  }

  async listMetadata(limit = 50): Promise<ExternalCacheMetadataRecord[]> {
    return [...this.records.values()]
      .sort((a, b) => b.retrievedAt.localeCompare(a.retrievedAt))
      .slice(0, limit);
  }

  async clearMetadata(providerName?: string): Promise<void> {
    if (!providerName) {
      this.records.clear();
      return;
    }
    for (const [k, v] of this.records.entries()) {
      if (v.providerName === providerName) {
        this.records.delete(k);
      }
    }
  }
}

interface TransientMemoryEntry {
  entry: ExternalDictionaryLookupEntry | null;
  suggestions: ExternalLookupMatch[];
  etag?: string;
  expiresAtMs: number;
  status: 'found' | 'not_found';
}

export class ExternalLookupCoordinator {
  private readonly providers: Record<ExternalProviderId, ExternalDictionaryProvider>;
  private readonly metadataStore: ExternalCacheMetadataStore;
  private readonly nowFn: () => number;
  private readonly transientCache = new Map<string, TransientMemoryEntry>();
  private readonly upstreamCallTimestamps: number[] = [];

  private totalRequests = 0;
  private upstreamCalls = 0;
  private cacheHits = 0;
  private notFoundCount = 0;
  private errorCount = 0;
  private rateLimitHits = 0;
  private rateLimitRemaining: number | null = null;
  private rateLimitLimit: number | null = null;
  private rateLimitResetAt: string | null = null;
  private rateLimitedUntilMs = 0;
  private readonly recentErrors: ExternalDictionaryStats['recentErrors'] = [];

  constructor(options?: {
    providers?: Partial<Record<ExternalProviderId, ExternalDictionaryProvider>>;
    metadataStore?: ExternalCacheMetadataStore;
    nowFn?: () => number;
  }) {
    this.nowFn = options?.nowFn || Date.now;
    this.metadataStore = options?.metadataStore || new InMemoryExternalCacheMetadataStore();
    this.providers = {
      kamusdaring:
        options?.providers?.kamusdaring ||
        new KamusDaringProvider({ nowFn: this.nowFn }),
    };
  }

  getProvider(providerId: ExternalProviderId): ExternalDictionaryProvider {
    return this.providers[providerId] || this.providers.kamusdaring;
  }

  private checkAndRecordLocalRateLimit(limitPerMinute: number): { allowed: boolean; retryAfterSec: number } {
    const now = this.nowFn();
    if (this.rateLimitedUntilMs > now) {
      return {
        allowed: false,
        retryAfterSec: Math.max(1, Math.ceil((this.rateLimitedUntilMs - now) / 1000)),
      };
    }

    // Keep safety buffer under provider's published limit (50/min vs 60/min)
    const conservativeCap = Math.max(5, Math.min(limitPerMinute - 5, 50));
    while (
      this.upstreamCallTimestamps.length > 0 &&
      now - this.upstreamCallTimestamps[0] >= 60_000
    ) {
      this.upstreamCallTimestamps.shift();
    }

    if (this.upstreamCallTimestamps.length >= conservativeCap) {
      const waitMs = 60_000 - (now - this.upstreamCallTimestamps[0]);
      return { allowed: false, retryAfterSec: Math.max(1, Math.ceil(waitMs / 1000)) };
    }

    this.upstreamCallTimestamps.push(now);
    return { allowed: true, retryAfterSec: 0 };
  }

  private recordError(query: string, code: string, message: string, statusCode?: number) {
    this.errorCount += 1;
    if (code === 'rate_limited') {
      this.rateLimitHits += 1;
    }
    this.recentErrors.unshift({
      id: `ext-err-${this.nowFn()}-${Math.random().toString(36).slice(2, 6)}`,
      query,
      statusCode,
      code,
      message,
      occurredAt: new Date(this.nowFn()).toISOString(),
    });
    if (this.recentErrors.length > 25) {
      this.recentErrors.length = 25;
    }
  }

  private updateRateState(info: {
    rateLimitLimit?: number | null;
    rateLimitRemaining?: number | null;
    rateLimitResetAt?: string | null;
    retryAfterSeconds?: number;
  }) {
    if (info.rateLimitLimit !== undefined && info.rateLimitLimit !== null) {
      this.rateLimitLimit = info.rateLimitLimit;
    }
    if (info.rateLimitRemaining !== undefined && info.rateLimitRemaining !== null) {
      this.rateLimitRemaining = info.rateLimitRemaining;
    }
    if (info.rateLimitResetAt !== undefined && info.rateLimitResetAt !== null) {
      this.rateLimitResetAt = info.rateLimitResetAt;
    }
    if (info.retryAfterSeconds && info.rateLimitRemaining === 0) {
      this.rateLimitedUntilMs = this.nowFn() + info.retryAfterSeconds * 1000;
    }
  }

  async clearCache(providerId?: ExternalProviderId): Promise<void> {
    if (!providerId) {
      this.transientCache.clear();
      await this.metadataStore.clearMetadata();
      return;
    }
    const provider = this.getProvider(providerId);
    for (const key of this.transientCache.keys()) {
      if (key.startsWith(`${provider.config.name}::`)) {
        this.transientCache.delete(key);
      }
    }
    await this.metadataStore.clearMetadata(provider.config.name);
  }

  async lookup(
    rawQuery: string,
    settings: Pick<
      ExternalDictionarySettings,
      'externalLookupEnabled' | 'externalProvider' | 'externalCacheDurationMinutes'
    >
  ): Promise<ExternalLookupResponse> {
    const provider = this.getProvider(settings.externalProvider);
    const cleanQuery = rawQuery.trim();
    const slug = normalizeExternalQueryToSlug(cleanQuery);

    if (!settings.externalLookupEnabled) {
      return {
        status: 'disabled',
        entry: null,
        suggestions: [],
        message: 'Penelusuran kamus eksternal saat ini dinonaktifkan oleh administrator.',
        providerName: provider.config.name,
        sourceDocsUrl: provider.config.docsUrl,
        cacheStatus: 'bypass',
      };
    }

    if (cleanQuery.length < 2 || !slug) {
      return {
        status: 'not_found',
        entry: null,
        suggestions: [],
        message: 'Masukkan kata minimal 2 huruf untuk menelusuri kamus eksternal.',
        providerName: provider.config.name,
        sourceDocsUrl: provider.config.docsUrl,
        cacheStatus: 'bypass',
      };
    }

    this.totalRequests += 1;
    const nowMs = this.nowFn();
    const cacheKey = `${provider.config.name}::${slug}`;
    const ttlMinutes = Math.max(5, Math.min(1440, settings.externalCacheDurationMinutes || 1440));
    const configuredTtlMs = ttlMinutes * 60_000;

    // 1. Check transient in-memory display cache (strictly obeys expiration)
    const memCached = this.transientCache.get(cacheKey);
    if (memCached && memCached.expiresAtMs > nowMs) {
      this.cacheHits += 1;
      if (memCached.status === 'found' && memCached.entry) {
        return {
          status: 'found',
          entry: { ...memCached.entry, cacheHit: true },
          suggestions: memCached.suggestions,
          message: `Menampilkan hasil penelusuran eksternal dari cache (${provider.config.displayLabel}).`,
          providerName: provider.config.name,
          sourceDocsUrl: provider.config.docsUrl,
          cacheStatus: 'cache_hit',
        };
      }
      this.notFoundCount += 1;
      return {
        status: 'not_found',
        entry: null,
        suggestions: memCached.suggestions,
        message: `Kata "${cleanQuery}" tidak ditemukan di kamus lokal maupun sumber eksternal.`,
        providerName: provider.config.name,
        sourceDocsUrl: provider.config.docsUrl,
        cacheStatus: 'cache_hit',
      };
    }

    // 2. Check persistent DB metadata cache for fresh not_found (saves upstream requests without storing definitions)
    const dbMeta = await this.metadataStore.getMetadata(provider.config.name, slug).catch(() => null);
    if (dbMeta && dbMeta.cacheStatus === 'not_found') {
      const dbExpiresMs = Date.parse(dbMeta.expiresAt);
      if (!Number.isNaN(dbExpiresMs) && dbExpiresMs > nowMs) {
        this.cacheHits += 1;
        this.notFoundCount += 1;
        return {
          status: 'not_found',
          entry: null,
          suggestions: [],
          message: `Kata "${cleanQuery}" belum tersedia di kamus lokal maupun sumber eksternal.`,
          providerName: provider.config.name,
          sourceDocsUrl: provider.config.docsUrl,
          cacheStatus: 'cache_hit',
        };
      }
    }

    // 3. Respect rate limit before calling external API
    const rateGate = this.checkAndRecordLocalRateLimit(provider.config.rateLimitPerMinute);
    if (!rateGate.allowed) {
      const msg = `Batas permintaan kamus eksternal tercapai. Silakan coba lagi dalam ${rateGate.retryAfterSec} detik.`;
      this.recordError(cleanQuery, 'rate_limited', msg, 429);
      return {
        status: 'rate_limited',
        entry: null,
        suggestions: [],
        message: msg,
        providerName: provider.config.name,
        sourceDocsUrl: provider.config.docsUrl,
        cacheStatus: 'bypass',
      };
    }

    this.upstreamCalls += 1;
    const wordRes = await provider.getWord(slug, { etag: memCached?.etag });
    this.updateRateState(wordRes);

    const recordDbMeta = async (
      targetSlug: string,
      sourceUrl: string,
      cacheStatus: ExternalCacheStatus,
      expiresAtIso: string
    ) => {
      // Strictly save ONLY permitted metadata (NEVER copyrighted definition texts)
      await this.metadataStore
        .upsertMetadata({
          providerName: provider.config.name,
          wordSlug: targetSlug,
          sourceUrl,
          retrievedAt: new Date(nowMs).toISOString(),
          expiresAt: expiresAtIso,
          cacheStatus,
          licensePermission: provider.config.licensePermission,
        })
        .catch(() => {});
    };

    if (wordRes.kind === 'not_modified' && memCached?.entry) {
      const expiresAtMs = nowMs + Math.min(configuredTtlMs, (wordRes.maxAgeSeconds || ttlMinutes * 60) * 1000);
      const expiresAtIso = new Date(expiresAtMs).toISOString();
      const refreshedEntry: ExternalDictionaryLookupEntry = {
        ...memCached.entry,
        retrievedAt: new Date(nowMs).toISOString(),
        expiresAt: expiresAtIso,
        cacheHit: true,
      };
      this.transientCache.set(cacheKey, {
        ...memCached,
        entry: refreshedEntry,
        expiresAtMs,
      });
      await recordDbMeta(slug, refreshedEntry.sourceUrl, 'hit', expiresAtIso);
      return {
        status: 'found',
        entry: refreshedEntry,
        suggestions: memCached.suggestions,
        message: `Entri eksternal tervalidasi ulang dari ${provider.config.displayLabel}.`,
        providerName: provider.config.name,
        sourceDocsUrl: provider.config.docsUrl,
        cacheStatus: 'cache_hit',
      };
    }

    if (wordRes.kind === 'found' && wordRes.entry) {
      const maxAgeMs = wordRes.maxAgeSeconds ? wordRes.maxAgeSeconds * 1000 : configuredTtlMs;
      const effectiveTtlMs = Math.min(configuredTtlMs, maxAgeMs);
      const expiresAtMs = nowMs + effectiveTtlMs;
      const expiresAtIso = new Date(expiresAtMs).toISOString();
      const entryWithExpiry: ExternalDictionaryLookupEntry = {
        ...wordRes.entry,
        expiresAt: expiresAtIso,
        cacheHit: false,
      };

      this.transientCache.set(cacheKey, {
        entry: entryWithExpiry,
        suggestions: [],
        etag: wordRes.etag,
        expiresAtMs,
        status: 'found',
      });
      await recordDbMeta(slug, entryWithExpiry.sourceUrl, 'hit', expiresAtIso);

      return {
        status: 'found',
        entry: entryWithExpiry,
        suggestions: [],
        message: `Ditemukan melalui penelusuran eksternal (${provider.config.displayLabel}).`,
        providerName: provider.config.name,
        sourceDocsUrl: provider.config.docsUrl,
        cacheStatus: 'fresh',
      };
    }

    if (wordRes.kind === 'rate_limited') {
      this.rateLimitedUntilMs = nowMs + (wordRes.retryAfterSeconds || 60) * 1000;
      const msg = wordRes.message || 'Batas permintaan kamus eksternal terlampaui.';
      this.recordError(cleanQuery, 'rate_limited', msg, 429);
      return {
        status: 'rate_limited',
        entry: null,
        suggestions: [],
        message: msg,
        providerName: provider.config.name,
        sourceDocsUrl: provider.config.docsUrl,
        cacheStatus: 'bypass',
      };
    }

    if (wordRes.kind === 'error') {
      const msg = wordRes.message || 'Sumber kamus eksternal sedang tidak tersedia.';
      this.recordError(cleanQuery, wordRes.errorCode || 'upstream_error', msg, wordRes.statusCode);
      await recordDbMeta(
        slug,
        `${provider.config.baseUrl}/${encodeURIComponent(slug)}`,
        'error',
        new Date(nowMs + 60_000).toISOString()
      );
      return {
        status: 'error',
        entry: null,
        suggestions: [],
        message: msg,
        providerName: provider.config.name,
        sourceDocsUrl: provider.config.docsUrl,
        cacheStatus: 'bypass',
      };
    }

    // 4. Not found by exact slug -> fallback once to /v1/search?q=...&limit=5
    const searchGate = this.checkAndRecordLocalRateLimit(provider.config.rateLimitPerMinute);
    let suggestions: ExternalLookupMatch[] = [];
    if (searchGate.allowed) {
      this.upstreamCalls += 1;
      const searchRes = await provider.search(cleanQuery, { limit: 5 });
      this.updateRateState(searchRes);
      if (searchRes.kind === 'ok') {
        suggestions = searchRes.matches;
        const topMatch = suggestions[0];
        // If search returned an exact/baku_redirect match whose slug differs (e.g. non-standard or spaced), fetch its detail once
        if (
          topMatch &&
          (topMatch.match === 'exact' || topMatch.match === 'baku_redirect') &&
          topMatch.slug !== slug
        ) {
          const detailGate = this.checkAndRecordLocalRateLimit(provider.config.rateLimitPerMinute);
          if (detailGate.allowed) {
            this.upstreamCalls += 1;
            const detailRes = await provider.getWord(topMatch.slug);
            this.updateRateState(detailRes);
            if (detailRes.kind === 'found' && detailRes.entry) {
              const expiresAtMs = nowMs + configuredTtlMs;
              const expiresAtIso = new Date(expiresAtMs).toISOString();
              const resolvedEntry: ExternalDictionaryLookupEntry = {
                ...detailRes.entry,
                expiresAt: expiresAtIso,
                cacheHit: false,
              };
              this.transientCache.set(cacheKey, {
                entry: resolvedEntry,
                suggestions: suggestions.slice(1),
                etag: detailRes.etag,
                expiresAtMs,
                status: 'found',
              });
              await recordDbMeta(slug, resolvedEntry.sourceUrl, 'hit', expiresAtIso);
              return {
                status: 'found',
                entry: resolvedEntry,
                suggestions: suggestions.slice(1),
                message: `Ditemukan melalui penelusuran eksternal (${provider.config.displayLabel}).`,
                providerName: provider.config.name,
                sourceDocsUrl: provider.config.docsUrl,
                cacheStatus: 'fresh',
              };
            }
          }
        }
      } else if (searchRes.kind === 'rate_limited') {
        this.recordError(cleanQuery, 'rate_limited', searchRes.message || 'Rate limit tercapai', 429);
      } else if (searchRes.kind === 'error') {
        this.recordError(
          cleanQuery,
          searchRes.errorCode || 'search_error',
          searchRes.message || 'Kesalahan pencarian eksternal',
          searchRes.statusCode
        );
      }
    }

    this.notFoundCount += 1;
    const notFoundExpiryMs = nowMs + Math.min(configuredTtlMs, 30 * 60_000);
    const notFoundExpiryIso = new Date(notFoundExpiryMs).toISOString();
    this.transientCache.set(cacheKey, {
      entry: null,
      suggestions,
      expiresAtMs: notFoundExpiryMs,
      status: 'not_found',
    });
    await recordDbMeta(
      slug,
      `${provider.config.baseUrl}/v1/search?q=${encodeURIComponent(cleanQuery)}`,
      'not_found',
      notFoundExpiryIso
    );

    return {
      status: 'not_found',
      entry: null,
      suggestions,
      message:
        suggestions.length > 0
          ? `Entri persis "${cleanQuery}" tidak ditemukan, tetapi sumber eksternal menemukan kata yang mirip.`
          : `Kata "${cleanQuery}" tidak ditemukan di kamus lokal EduZone maupun di sumber eksternal.`,
      providerName: provider.config.name,
      sourceDocsUrl: provider.config.docsUrl,
      cacheStatus: 'fresh',
    };
  }

  async getStats(providerId: ExternalProviderId): Promise<ExternalDictionaryStats> {
    const provider = this.getProvider(providerId);
    const cacheEntries = await this.metadataStore.listMetadata(50).catch(() => []);
    return {
      providerId: provider.config.id,
      providerName: provider.config.name,
      providerDisplayLabel: provider.config.displayLabel,
      docsUrl: provider.config.docsUrl,
      licensePermission: provider.config.licensePermission,
      allowsPermanentImport: provider.config.allowsPermanentImport,
      licenseNote: provider.config.licenseNote,
      totalRequests: this.totalRequests,
      upstreamCalls: this.upstreamCalls,
      cacheHits: this.cacheHits,
      notFoundCount: this.notFoundCount,
      errorCount: this.errorCount,
      rateLimitHits: this.rateLimitHits,
      rateLimitRemaining: this.rateLimitRemaining,
      rateLimitLimit: this.rateLimitLimit,
      rateLimitResetAt: this.rateLimitResetAt,
      recentErrors: [...this.recentErrors],
      cacheEntries,
    };
  }
}
