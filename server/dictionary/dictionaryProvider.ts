import type {
  DictionaryEntry,
  DictionaryErrorCode,
  DictionarySearchItem,
  DictionarySource,
  ExternalProviderId,
} from '../../src/types/kamus';
import {
  normalizeKamusDaringEntryResponse,
  normalizeKamusDaringSearchResponse,
  normalizeSearchQuery,
  normalizeWordSlug,
} from './dictionaryNormalizer.js';

export class DictionaryError extends Error {
  readonly code: DictionaryErrorCode;
  readonly statusCode?: number;
  readonly retryAfterSeconds?: number;

  constructor(
    code: DictionaryErrorCode,
    message: string,
    opts?: { statusCode?: number; retryAfterSeconds?: number }
  ) {
    super(message);
    this.name = 'DictionaryError';
    this.code = code;
    this.statusCode = opts?.statusCode;
    this.retryAfterSeconds = opts?.retryAfterSeconds;
  }
}

export interface ProviderRateInfo {
  retryAfterSeconds?: number;
  rateLimitRemaining?: number | null;
  rateLimitLimit?: number | null;
  rateLimitResetAt?: string | null;
}

export interface ProviderSearchResponse extends ProviderRateInfo {
  kind: 'ok' | 'rate_limited' | 'error';
  items: DictionarySearchItem[];
  statusCode?: number;
  errorCode?: DictionaryErrorCode;
  message?: string;
}

export interface ProviderDetailResponse extends ProviderRateInfo {
  kind: 'found' | 'not_modified' | 'not_found' | 'rate_limited' | 'error';
  entry?: DictionaryEntry;
  etag?: string;
  maxAgeSeconds?: number;
  statusCode?: number;
  errorCode?: DictionaryErrorCode;
  message?: string;
}

export interface DictionaryProviderConfig {
  id: ExternalProviderId | 'official_kbbi';
  name: string;
  displayLabel: string;
  baseUrl: string;
  docsUrl: string;
  isOfficialBadanBahasa: boolean;
  allowsPermanentImport: boolean;
  disclaimer: string;
  rateLimitPerMinute: number;
  enabled: boolean;
}

export interface DictionaryProvider {
  readonly config: DictionaryProviderConfig;
  getSourceMeta(): DictionarySource;
  search(
    query: string,
    opts?: { limit?: number; timeoutMs?: number }
  ): Promise<ProviderSearchResponse>;
  getWord(
    slug: string,
    opts?: { etag?: string; timeoutMs?: number }
  ): Promise<ProviderDetailResponse>;
}

export function resolveDictionaryApiBaseUrl(override?: string): string {
  const raw = (override || process.env.DICTIONARY_API_BASE_URL || 'https://kamusdaring.web.id/v1').trim();
  const withoutTrailing = raw.replace(/\/+$/, '');
  try {
    const parsed = new URL(withoutTrailing);
    if (!parsed.pathname || parsed.pathname === '/') {
      return `${withoutTrailing}/v1`;
    }
    return withoutTrailing;
  } catch {
    return withoutTrailing.endsWith('/v1') ? withoutTrailing : `${withoutTrailing}/v1`;
  }
}

function parseRateLimitHeaders(headers: Headers, nowMs: number): ProviderRateInfo {
  const limitRaw = headers.get('ratelimit-limit');
  const remainingRaw = headers.get('ratelimit-remaining');
  const resetRaw = headers.get('ratelimit-reset');
  const retryRaw = headers.get('retry-after');

  const rateLimitLimit =
    limitRaw !== null && !Number.isNaN(Number(limitRaw)) ? Number(limitRaw) : null;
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

export class KamusDaringProvider implements DictionaryProvider {
  readonly config: DictionaryProviderConfig;
  private readonly fetchFn: typeof fetch;
  private readonly nowFn: () => number;

  constructor(deps?: {
    baseUrl?: string;
    fetchFn?: typeof fetch;
    nowFn?: () => number;
  }) {
    const apiBase = resolveDictionaryApiBaseUrl(deps?.baseUrl);
    const webBase = apiBase.replace(/\/v1$/, '');
    this.config = {
      id: 'kamusdaring',
      name: 'KamusDaringProvider',
      displayLabel: 'KamusDaring (kamusdaring.web.id)',
      baseUrl: apiBase,
      docsUrl: `${apiBase}/docs`,
      isOfficialBadanBahasa: false,
      allowsPermanentImport: false,
      disclaimer:
        'Sumber kamus langsung dari kamusdaring.web.id (bukan API resmi Badan Pengembangan dan Pembinaan Bahasa / Kemendikdasmen).',
      rateLimitPerMinute: 60,
      enabled: true,
    };
    void webBase;
    this.fetchFn = deps?.fetchFn || fetch;
    this.nowFn = deps?.nowFn || Date.now;
  }

  getSourceMeta(): DictionarySource {
    const webBase = this.config.baseUrl.replace(/\/v1$/, '');
    return {
      providerId: 'kamusdaring',
      providerName: this.config.name,
      displayName: this.config.displayLabel,
      sourceUrl: webBase,
      apiUrl: this.config.baseUrl,
      docsUrl: this.config.docsUrl,
      isOfficialBadanBahasa: false,
      disclaimer: this.config.disclaimer,
    };
  }

  async search(
    query: string,
    opts?: { limit?: number; timeoutMs?: number }
  ): Promise<ProviderSearchResponse> {
    const clean = normalizeSearchQuery(query);
    if (!clean) {
      return { kind: 'ok', items: [] };
    }

    const safeLimit = Math.max(1, Math.min(12, opts?.limit ?? 8));
    const endpoint = `${this.config.baseUrl}/search?q=${encodeURIComponent(clean)}&limit=${safeLimit}`;
    const timeoutMs = opts?.timeoutMs ?? 5000;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const res = await this.fetchFn(endpoint, {
        method: 'GET',
        headers: {
          Accept: 'application/json, text/plain;q=0.9',
          'User-Agent': 'EduZoneKAMUS/2.0 (Live Dictionary Client)',
        },
        signal: controller.signal,
      });

      const nowMs = this.nowFn();
      const rateInfo = parseRateLimitHeaders(res.headers, nowMs);

      if (res.status === 429) {
        const waitSec = rateInfo.retryAfterSeconds ?? 60;
        return {
          kind: 'rate_limited',
          items: [],
          statusCode: 429,
          errorCode: 'rate_limited',
          message: `Layanan kamus sedang mencapai batas permintaan. Coba kembali dalam ${waitSec} detik.`,
          ...rateInfo,
        };
      }

      if (!res.ok) {
        return {
          kind: 'error',
          items: [],
          statusCode: res.status,
          errorCode: res.status >= 500 ? 'provider_unavailable' : 'upstream_error',
          message: 'Layanan kamus sedang tidak dapat dihubungi. Silakan coba kembali.',
          ...rateInfo,
        };
      }

      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      if (contentType && !contentType.includes('application/json')) {
        return {
          kind: 'error',
          items: [],
          statusCode: res.status,
          errorCode: 'invalid_response',
          message: 'Layanan kamus sedang tidak dapat dihubungi. Silakan coba kembali.',
          ...rateInfo,
        };
      }

      let body: unknown;
      try {
        const rawText = await res.text();
        if (!rawText || rawText.trimStart().startsWith('<')) {
          throw new Error('Non-JSON payload');
        }
        body = JSON.parse(rawText);
      } catch {
        return {
          kind: 'error',
          items: [],
          statusCode: res.status,
          errorCode: 'invalid_response',
          message: 'Layanan kamus sedang tidak dapat dihubungi. Silakan coba kembali.',
          ...rateInfo,
        };
      }

      const items = normalizeKamusDaringSearchResponse(body, safeLimit);
      if (!items) {
        return {
          kind: 'error',
          items: [],
          statusCode: res.status,
          errorCode: 'invalid_response',
          message: 'Layanan kamus sedang tidak dapat dihubungi. Silakan coba kembali.',
          ...rateInfo,
        };
      }

      return {
        kind: 'ok',
        items,
        statusCode: res.status,
        ...rateInfo,
      };
    } catch (err) {
      const isTimeout = (err as Error)?.name === 'AbortError';
      return {
        kind: 'error',
        items: [],
        errorCode: isTimeout ? 'timeout' : 'network_error',
        message: 'Layanan kamus sedang tidak dapat dihubungi. Silakan coba kembali.',
      };
    } finally {
      clearTimeout(timer);
    }
  }

  async getWord(
    slug: string,
    opts?: { etag?: string; timeoutMs?: number }
  ): Promise<ProviderDetailResponse> {
    const cleanSlug = normalizeWordSlug(slug);
    if (!cleanSlug) {
      return {
        kind: 'error',
        errorCode: 'invalid_query',
        message: 'Kata pencarian tidak valid.',
      };
    }

    const endpoint = `${this.config.baseUrl}/words/${encodeURIComponent(cleanSlug)}`;
    const timeoutMs = opts?.timeoutMs ?? 5000;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const headers: Record<string, string> = {
        Accept: 'application/json, text/plain;q=0.9',
        'User-Agent': 'EduZoneKAMUS/2.0 (Live Dictionary Client)',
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
          message: 'Tidak ditemukan entri untuk kata ini pada sumber kamus yang sedang digunakan.',
          ...rateInfo,
        };
      }

      if (res.status === 429) {
        const waitSec = rateInfo.retryAfterSeconds ?? 60;
        return {
          kind: 'rate_limited',
          statusCode: 429,
          errorCode: 'rate_limited',
          message: `Layanan kamus sedang mencapai batas permintaan. Silakan coba lagi dalam ${waitSec} detik.`,
          ...rateInfo,
        };
      }

      if (!res.ok) {
        return {
          kind: 'error',
          statusCode: res.status,
          errorCode: res.status >= 500 ? 'provider_unavailable' : 'upstream_error',
          message: 'Layanan kamus sedang tidak dapat dihubungi. Silakan coba kembali.',
          ...rateInfo,
        };
      }

      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      if (contentType && !contentType.includes('application/json')) {
        return {
          kind: 'error',
          statusCode: res.status,
          errorCode: 'invalid_response',
          message: 'Layanan kamus sedang tidak dapat dihubungi. Silakan coba kembali.',
          ...rateInfo,
        };
      }

      let body: unknown;
      try {
        const rawText = await res.text();
        if (!rawText || rawText.trimStart().startsWith('<')) {
          throw new Error('Non-JSON payload');
        }
        body = JSON.parse(rawText);
      } catch {
        return {
          kind: 'error',
          statusCode: res.status,
          errorCode: 'invalid_response',
          message: 'Layanan kamus sedang tidak dapat dihubungi. Silakan coba kembali.',
          ...rateInfo,
        };
      }

      const retrievedAt = new Date(nowMs).toISOString();
      const entry = normalizeKamusDaringEntryResponse(
        body,
        cleanSlug,
        this.getSourceMeta(),
        retrievedAt,
        this.config.baseUrl.replace(/\/v1$/, '')
      );

      if (!entry) {
        return {
          kind: 'error',
          statusCode: res.status,
          errorCode: 'invalid_response',
          message: 'Layanan kamus sedang tidak dapat dihubungi. Silakan coba kembali.',
          ...rateInfo,
        };
      }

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
        message: 'Layanan kamus sedang tidak dapat dihubungi. Silakan coba kembali.',
      };
    } finally {
      clearTimeout(timer);
    }
  }
}

/**
 * Modular placeholder adapter for a future official KBBI API from Badan Bahasa.
 * Strictly inactive by default; contains zero scraping, zero CAPTCHA bypass, and zero fake data.
 */
export class OfficialKBBIProvider implements DictionaryProvider {
  readonly config: DictionaryProviderConfig = {
    id: 'official_kbbi',
    name: 'OfficialKBBIProvider',
    displayLabel: 'API Resmi KBBI (Belum Diaktifkan)',
    baseUrl: process.env.OFFICIAL_KBBI_API_BASE_URL || '',
    docsUrl: 'https://kbbi.kemdikbud.go.id',
    isOfficialBadanBahasa: true,
    allowsPermanentImport: false,
    disclaimer:
      'Penyedia API Resmi KBBI belum dikonfigurasi. Memerlukan kerja sama dan kredensial resmi Badan Pengembangan dan Pembinaan Bahasa.',
    rateLimitPerMinute: 60,
    enabled: false,
  };

  getSourceMeta(): DictionarySource {
    return {
      providerId: 'official_kbbi',
      providerName: this.config.name,
      displayName: this.config.displayLabel,
      sourceUrl: this.config.docsUrl,
      apiUrl: this.config.baseUrl,
      docsUrl: this.config.docsUrl,
      isOfficialBadanBahasa: true,
      disclaimer: this.config.disclaimer,
    };
  }

  async search(): Promise<ProviderSearchResponse> {
    return {
      kind: 'error',
      items: [],
      errorCode: 'provider_disabled',
      message: 'Penyedia API Resmi KBBI belum diaktifkan.',
    };
  }

  async getWord(): Promise<ProviderDetailResponse> {
    return {
      kind: 'error',
      errorCode: 'provider_disabled',
      message: 'Penyedia API Resmi KBBI belum diaktifkan.',
    };
  }
}
