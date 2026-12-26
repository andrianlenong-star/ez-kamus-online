import type {
  DictionaryEntry,
  DictionaryLookupOutcome,
  DictionarySearchItem,
  DictionarySearchResult,
  ExternalDictionarySettings,
  ExternalDictionaryStats,
  ExternalProviderId,
} from '../../src/types/kamus';
import { DictionaryCache, type ExternalCacheMetadataStore } from './dictionaryCache.js';
import { normalizeSearchQuery, normalizeWordSlug } from './dictionaryNormalizer.js';
import {
  type DictionaryProvider,
  KamusDaringProvider,
  OfficialKBBIProvider,
} from './dictionaryProvider.js';

const NOT_FOUND_MESSAGE =
  'Tidak ditemukan entri untuk kata ini pada sumber kamus yang sedang digunakan.';
const SERVICE_UNAVAILABLE_MESSAGE =
  'Layanan kamus sedang tidak dapat dihubungi. Silakan coba kembali.';

export class DictionaryService {
  private readonly providers: Record<string, DictionaryProvider>;
  private readonly cache: DictionaryCache;
  private readonly nowFn: () => number;
  private readonly upstreamCallTimestamps: number[] = [];
  private readonly inflightLookups = new Map<string, Promise<DictionaryLookupOutcome>>();
  private readonly inflightSearches = new Map<string, Promise<DictionarySearchResult>>();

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
  private upstreamBlockedUntilMs = 0;
  private consecutiveUpstreamFailures = 0;
  private readonly recentErrors: ExternalDictionaryStats['recentErrors'] = [];

  constructor(options?: {
    providers?: Partial<Record<'kamusdaring' | 'official_kbbi', DictionaryProvider>>;
    metadataStore?: ExternalCacheMetadataStore;
    cache?: DictionaryCache;
    nowFn?: () => number;
  }) {
    this.nowFn = options?.nowFn || Date.now;
    this.cache =
      options?.cache ||
      new DictionaryCache({
        nowFn: this.nowFn,
        metadataStore: options?.metadataStore,
      });
    this.providers = {
      kamusdaring:
        options?.providers?.kamusdaring ||
        new KamusDaringProvider({ nowFn: this.nowFn }),
      official_kbbi:
        options?.providers?.official_kbbi || new OfficialKBBIProvider(),
    };
  }

  getProvider(providerId: ExternalProviderId | 'official_kbbi' = 'kamusdaring'): DictionaryProvider {
    const selected = this.providers[providerId];
    if (selected && selected.config.enabled) {
      return selected;
    }
    return this.providers.kamusdaring;
  }

  private checkAndRecordRateLimit(limitPerMinute: number): { allowed: boolean; retryAfterSec: number } {
    const now = this.nowFn();
    if (this.rateLimitedUntilMs > now) {
      return {
        allowed: false,
        retryAfterSec: Math.max(1, Math.ceil((this.rateLimitedUntilMs - now) / 1000)),
      };
    }

    const cap = Math.max(5, Math.min(limitPerMinute - 4, 52));
    while (
      this.upstreamCallTimestamps.length > 0 &&
      now - this.upstreamCallTimestamps[0] >= 60_000
    ) {
      this.upstreamCallTimestamps.shift();
    }

    if (this.upstreamCallTimestamps.length >= cap) {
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
      id: `dict-err-${this.nowFn()}-${Math.random().toString(36).slice(2, 6)}`,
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

  private isUpstreamCircuitOpen(): boolean {
    return this.nowFn() < this.upstreamBlockedUntilMs;
  }

  private recordUpstreamSuccess(): void {
    this.consecutiveUpstreamFailures = 0;
    this.upstreamBlockedUntilMs = 0;
  }

  private recordUpstreamFailure(statusCode?: number, errorCode?: string): void {
    this.consecutiveUpstreamFailures += 1;
    // Immediately cool down on edge blocks (403) so searches fall back fast instead of stalling
    if (statusCode === 403) {
      this.upstreamBlockedUntilMs = this.nowFn() + 60_000;
      return;
    }
    if (
      this.consecutiveUpstreamFailures >= 2 &&
      (errorCode === 'timeout' ||
        errorCode === 'network_error' ||
        errorCode === 'provider_unavailable' ||
        (typeof statusCode === 'number' && statusCode >= 500))
    ) {
      this.upstreamBlockedUntilMs = this.nowFn() + 30_000;
    }
  }

  async clearCache(providerId?: ExternalProviderId): Promise<void> {
    if (!providerId) {
      await this.cache.clear();
      return;
    }
    const provider = this.getProvider(providerId);
    await this.cache.clear(provider.config.name);
  }

  async searchWords(
    rawQuery: string,
    opts?: {
      limit?: number;
      settings?: Partial<ExternalDictionarySettings>;
    }
  ): Promise<DictionarySearchResult> {
    const cleanQuery = normalizeSearchQuery(rawQuery);
    const provider = this.getProvider(opts?.settings?.externalProvider || 'kamusdaring');
    const source = provider.getSourceMeta();
    const limit = Math.max(1, Math.min(12, opts?.limit ?? 8));

    if (opts?.settings?.externalLookupEnabled === false) {
      return {
        status: 'error',
        query: cleanQuery,
        items: [],
        message: 'Layanan kamus daring sementara dinonaktifkan oleh administrator.',
        source,
        cacheStatus: 'bypass',
      };
    }

    if (cleanQuery.length < 2) {
      return {
        status: 'not_found',
        query: cleanQuery,
        items: [],
        message: 'Masukkan minimal 2 karakter untuk mencari kata di kamus.',
        source,
        cacheStatus: 'bypass',
      };
    }

    const dedupKey = `${provider.config.name}::search::${cleanQuery.toLowerCase()}::${limit}`;
    const inflight = this.inflightSearches.get(dedupKey);
    if (inflight) return inflight;

    const promise = (async (): Promise<DictionarySearchResult> => {
      this.totalRequests += 1;
      const ttlMinutes = Math.max(
        5,
        Math.min(1440, opts?.settings?.externalCacheDurationMinutes ?? 60)
      );
      const searchTtlMs = Math.min(ttlMinutes * 60_000, 30 * 60_000);

      const cached = this.cache.getSearch(provider.config.name, cleanQuery, limit);
      if (cached) {
        this.cacheHits += 1;
        return {
          status: cached.length > 0 ? 'ok' : 'not_found',
          query: cleanQuery,
          items: cached,
          message: cached.length > 0 ? '' : NOT_FOUND_MESSAGE,
          source,
          cacheStatus: 'cache_hit',
        };
      }

      if (this.isUpstreamCircuitOpen()) {
        return {
          status: 'error',
          query: cleanQuery,
          items: [],
          message: SERVICE_UNAVAILABLE_MESSAGE,
          source,
          cacheStatus: 'bypass',
        };
      }

      const gate = this.checkAndRecordRateLimit(provider.config.rateLimitPerMinute);
      if (!gate.allowed) {
        const msg = `Layanan kamus sedang sibuk. Silakan coba lagi dalam ${gate.retryAfterSec} detik.`;
        this.recordError(cleanQuery, 'rate_limited', msg, 429);
        return {
          status: 'rate_limited',
          query: cleanQuery,
          items: [],
          message: msg,
          source,
          cacheStatus: 'bypass',
        };
      }

      this.upstreamCalls += 1;
      const searchRes = await provider.search(cleanQuery, { limit });
      this.updateRateState(searchRes);

      if (searchRes.kind === 'rate_limited') {
        this.rateLimitedUntilMs = this.nowFn() + (searchRes.retryAfterSeconds || 60) * 1000;
        const msg =
          searchRes.message || 'Layanan kamus sedang mencapai batas permintaan. Silakan coba kembali.';
        this.recordError(cleanQuery, 'rate_limited', msg, 429);
        return {
          status: 'rate_limited',
          query: cleanQuery,
          items: [],
          message: msg,
          source,
          cacheStatus: 'bypass',
        };
      }

      if (searchRes.kind === 'error') {
        this.recordUpstreamFailure(searchRes.statusCode, searchRes.errorCode);
        const msg = searchRes.message || SERVICE_UNAVAILABLE_MESSAGE;
        this.recordError(cleanQuery, searchRes.errorCode || 'upstream_error', msg, searchRes.statusCode);
        return {
          status: 'error',
          query: cleanQuery,
          items: [],
          message: SERVICE_UNAVAILABLE_MESSAGE,
          source,
          cacheStatus: 'bypass',
        };
      }

      this.recordUpstreamSuccess();
      this.cache.setSearch(provider.config.name, cleanQuery, limit, searchRes.items, searchTtlMs);
      if (searchRes.items.length === 0) {
        this.notFoundCount += 1;
      }

      return {
        status: searchRes.items.length > 0 ? 'ok' : 'not_found',
        query: cleanQuery,
        items: searchRes.items,
        message: searchRes.items.length > 0 ? '' : NOT_FOUND_MESSAGE,
        source,
        cacheStatus: 'fresh',
      };
    })().finally(() => {
      this.inflightSearches.delete(dedupKey);
    });

    this.inflightSearches.set(dedupKey, promise);
    return promise;
  }

  async lookupWord(
    rawQueryOrSlug: string,
    opts?: {
      settings?: Partial<ExternalDictionarySettings>;
      timeoutMs?: number;
    }
  ): Promise<DictionaryLookupOutcome> {
    const cleanQuery = normalizeSearchQuery(rawQueryOrSlug);
    const slug = normalizeWordSlug(cleanQuery);
    const provider = this.getProvider(opts?.settings?.externalProvider || 'kamusdaring');
    const source = provider.getSourceMeta();

    if (opts?.settings?.externalLookupEnabled === false) {
      return {
        status: 'disabled',
        query: cleanQuery,
        entry: null,
        suggestions: [],
        message: 'Layanan kamus daring sementara dinonaktifkan oleh administrator.',
        source,
        cacheStatus: 'bypass',
      };
    }

    if (cleanQuery.length < 2 || !slug) {
      return {
        status: 'not_found',
        query: cleanQuery,
        entry: null,
        suggestions: [],
        message: 'Masukkan kata minimal 2 huruf untuk mencari di kamus.',
        source,
        cacheStatus: 'bypass',
      };
    }

    const dedupKey = `${provider.config.name}::lookup::${slug}`;
    const inflight = this.inflightLookups.get(dedupKey);
    if (inflight) return inflight;

    const promise = (async (): Promise<DictionaryLookupOutcome> => {
      this.totalRequests += 1;
      const nowMs = this.nowFn();
      const ttlMinutes = Math.max(
        5,
        Math.min(1440, opts?.settings?.externalCacheDurationMinutes ?? 1440)
      );
      const configuredTtlMs = ttlMinutes * 60_000;

      // 1. Fresh in-memory cache check
      const cached = this.cache.getEntry(provider.config.name, slug);
      if (cached) {
        this.cacheHits += 1;
        if (cached.status === 'found' && cached.entry) {
          return {
            status: 'found',
            query: cleanQuery,
            entry: { ...cached.entry, cacheHit: true },
            suggestions: cached.suggestions,
            message: '',
            source: cached.entry.source,
            cacheStatus: 'cache_hit',
          };
        }
        this.notFoundCount += 1;
        return {
          status: 'not_found',
          query: cleanQuery,
          entry: null,
          suggestions: cached.suggestions,
          message: NOT_FOUND_MESSAGE,
          source,
          cacheStatus: 'cache_hit',
        };
      }

      // 2. Check persisted metadata-only not_found cache
      const staleCached = this.cache.getStaleEntryForEtag(provider.config.name, slug);
      const dbMeta = await this.cache.getPersistedMetadata(provider.config.name, slug);
      if (!staleCached && dbMeta && dbMeta.cacheStatus === 'not_found') {
        const dbExpiresMs = Date.parse(dbMeta.expiresAt);
        if (!Number.isNaN(dbExpiresMs) && dbExpiresMs > nowMs) {
          // Still avoid hammering upstream for clearly absent slugs unless suggestions needed
          this.cacheHits += 1;
          this.notFoundCount += 1;
          return {
            status: 'not_found',
            query: cleanQuery,
            entry: null,
            suggestions: [],
            message: NOT_FOUND_MESSAGE,
            source,
            cacheStatus: 'cache_hit',
          };
        }
      }

      // 3. Skip immediately if upstream circuit breaker is open (e.g. edge 403 block or outage)
      if (this.isUpstreamCircuitOpen()) {
        return {
          status: 'error',
          query: cleanQuery,
          entry: null,
          suggestions: [],
          message: SERVICE_UNAVAILABLE_MESSAGE,
          source,
          cacheStatus: 'bypass',
        };
      }

      // 4. Rate limit check before hitting provider
      const gate = this.checkAndRecordRateLimit(provider.config.rateLimitPerMinute);
      if (!gate.allowed) {
        const msg = `Layanan kamus sedang mencapai batas permintaan. Silakan coba lagi dalam ${gate.retryAfterSec} detik.`;
        this.recordError(cleanQuery, 'rate_limited', msg, 429);
        return {
          status: 'rate_limited',
          query: cleanQuery,
          entry: null,
          suggestions: [],
          message: msg,
          source,
          cacheStatus: 'bypass',
        };
      }

      this.upstreamCalls += 1;
      const wordRes = await provider.getWord(slug, {
        etag: staleCached?.etag,
        timeoutMs: opts?.timeoutMs,
      });
      this.updateRateState(wordRes);

      if (wordRes.kind === 'not_modified' && staleCached?.entry) {
        this.recordUpstreamSuccess();
        const expiresAtMs =
          nowMs + Math.min(configuredTtlMs, (wordRes.maxAgeSeconds || ttlMinutes * 60) * 1000);
        const expiresAtIso = new Date(expiresAtMs).toISOString();
        const refreshedEntry: DictionaryEntry = {
          ...staleCached.entry,
          retrievedAt: new Date(nowMs).toISOString(),
          expiresAt: expiresAtIso,
          cacheHit: true,
        };
        this.cache.setEntry(provider.config.name, slug, {
          status: 'found',
          entry: refreshedEntry,
          suggestions: staleCached.suggestions,
          etag: wordRes.etag || staleCached.etag,
          expiresAtMs,
        });
        void this.cache
          .recordMetadata(
            provider.config.name,
            slug,
            refreshedEntry.source.sourceUrl,
            'hit',
            expiresAtIso
          )
          .catch(() => {});
        return {
          status: 'found',
          query: cleanQuery,
          entry: refreshedEntry,
          suggestions: staleCached.suggestions,
          message: '',
          source: refreshedEntry.source,
          cacheStatus: 'cache_hit',
        };
      }

      if (wordRes.kind === 'found' && wordRes.entry) {
        this.recordUpstreamSuccess();
        const maxAgeMs = wordRes.maxAgeSeconds ? wordRes.maxAgeSeconds * 1000 : configuredTtlMs;
        const expiresAtMs = nowMs + Math.min(configuredTtlMs, maxAgeMs);
        const expiresAtIso = new Date(expiresAtMs).toISOString();
        const finalEntry: DictionaryEntry = {
          ...wordRes.entry,
          expiresAt: expiresAtIso,
          cacheHit: false,
        };
        this.cache.setEntry(provider.config.name, slug, {
          status: 'found',
          entry: finalEntry,
          suggestions: [],
          etag: wordRes.etag,
          expiresAtMs,
        });
        void this.cache
          .recordMetadata(
            provider.config.name,
            slug,
            finalEntry.source.sourceUrl,
            'hit',
            expiresAtIso
          )
          .catch(() => {});
        return {
          status: 'found',
          query: cleanQuery,
          entry: finalEntry,
          suggestions: [],
          message: '',
          source: finalEntry.source,
          cacheStatus: 'fresh',
        };
      }

      if (wordRes.kind === 'rate_limited') {
        this.rateLimitedUntilMs = nowMs + (wordRes.retryAfterSeconds || 60) * 1000;
        const msg =
          wordRes.message || 'Layanan kamus sedang mencapai batas permintaan. Silakan coba kembali.';
        this.recordError(cleanQuery, 'rate_limited', msg, 429);
        return {
          status: 'rate_limited',
          query: cleanQuery,
          entry: null,
          suggestions: [],
          message: msg,
          source,
          cacheStatus: 'bypass',
        };
      }

      if (wordRes.kind === 'error') {
        this.recordUpstreamFailure(wordRes.statusCode, wordRes.errorCode);
        this.recordError(
          cleanQuery,
          wordRes.errorCode || 'upstream_error',
          wordRes.message || SERVICE_UNAVAILABLE_MESSAGE,
          wordRes.statusCode
        );
        void this.cache
          .recordMetadata(
            provider.config.name,
            slug,
            `${source.sourceUrl}/${encodeURIComponent(slug)}`,
            'error',
            new Date(nowMs + 60_000).toISOString()
          )
          .catch(() => {});
        return {
          status: 'error',
          query: cleanQuery,
          entry: null,
          suggestions: [],
          message: SERVICE_UNAVAILABLE_MESSAGE,
          source,
          cacheStatus: 'bypass',
        };
      }

      // 4. Exact slug was 404 -> query search endpoint once for suggestions or canonical/exact match
      const searchGate = this.checkAndRecordRateLimit(provider.config.rateLimitPerMinute);
      let suggestions: DictionarySearchItem[] = [];
      if (searchGate.allowed) {
        this.upstreamCalls += 1;
        const searchRes = await provider.search(cleanQuery, {
          limit: 6,
          timeoutMs: opts?.timeoutMs,
        });
        this.updateRateState(searchRes);
        if (searchRes.kind === 'ok') {
          suggestions = searchRes.items;
          const exactCandidate = suggestions.find(
            (m) =>
              m.match === 'exact' ||
              m.match === 'baku_redirect' ||
              m.headword.toLowerCase() === cleanQuery.toLowerCase() ||
              m.slug.toLowerCase() === slug.toLowerCase()
          );
          if (exactCandidate && exactCandidate.slug !== slug) {
            const detailGate = this.checkAndRecordRateLimit(provider.config.rateLimitPerMinute);
            if (detailGate.allowed) {
              this.upstreamCalls += 1;
              const detailRes = await provider.getWord(exactCandidate.slug, {
                timeoutMs: opts?.timeoutMs,
              });
              this.updateRateState(detailRes);
              if (detailRes.kind === 'found' && detailRes.entry) {
                const expiresAtMs = nowMs + configuredTtlMs;
                const expiresAtIso = new Date(expiresAtMs).toISOString();
                const resolvedEntry: DictionaryEntry = {
                  ...detailRes.entry,
                  expiresAt: expiresAtIso,
                  cacheHit: false,
                };
                const remainingSuggestions = suggestions.filter(
                  (s) => s.slug !== exactCandidate.slug
                );
                this.cache.setEntry(provider.config.name, slug, {
                  status: 'found',
                  entry: resolvedEntry,
                  suggestions: remainingSuggestions,
                  etag: detailRes.etag,
                  expiresAtMs,
                });
                void this.cache
                  .recordMetadata(
                    provider.config.name,
                    slug,
                    resolvedEntry.source.sourceUrl,
                    'hit',
                    expiresAtIso
                  )
                  .catch(() => {});
                return {
                  status: 'found',
                  query: cleanQuery,
                  entry: resolvedEntry,
                  suggestions: remainingSuggestions,
                  message: '',
                  source: resolvedEntry.source,
                  cacheStatus: 'fresh',
                };
              }
            }
          }
        } else if (searchRes.kind === 'error') {
          this.recordError(
            cleanQuery,
            searchRes.errorCode || 'search_error',
            searchRes.message || SERVICE_UNAVAILABLE_MESSAGE,
            searchRes.statusCode
          );
        }
      }

      this.notFoundCount += 1;
      const notFoundExpiryMs = nowMs + Math.min(configuredTtlMs, 15 * 60_000);
      const notFoundExpiryIso = new Date(notFoundExpiryMs).toISOString();
      this.cache.setEntry(provider.config.name, slug, {
        status: 'not_found',
        entry: null,
        suggestions,
        expiresAtMs: notFoundExpiryMs,
      });
      void this.cache
        .recordMetadata(
          provider.config.name,
          slug,
          `${provider.config.baseUrl}/search?q=${encodeURIComponent(cleanQuery)}`,
          'not_found',
          notFoundExpiryIso
        )
        .catch(() => {});

      return {
        status: 'not_found',
        query: cleanQuery,
        entry: null,
        suggestions,
        message: NOT_FOUND_MESSAGE,
        source,
        cacheStatus: 'fresh',
      };
    })().finally(() => {
      this.inflightLookups.delete(dedupKey);
    });

    this.inflightLookups.set(dedupKey, promise);
    return promise;
  }

  async getStats(providerId: ExternalProviderId = 'kamusdaring'): Promise<ExternalDictionaryStats> {
    const provider = this.getProvider(providerId);
    const cacheEntries = await this.cache.listMetadata(50);
    return {
      providerId: provider.config.id === 'official_kbbi' ? 'kamusdaring' : provider.config.id,
      providerName: provider.config.name,
      providerDisplayLabel: provider.config.displayLabel,
      docsUrl: provider.config.docsUrl,
      licensePermission: 'lookup_only',
      allowsPermanentImport: provider.config.allowsPermanentImport,
      licenseNote: provider.config.disclaimer,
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
