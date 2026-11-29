import type { ExternalLookupResponse } from '../types/kamus';

const DEFAULT_TIMEOUT_MS = 10_000;
const CLIENT_DEDUP_TTL_MS = 60_000;
const MAX_CLIENT_CACHE_ENTRIES = 50;

interface ClientCacheEntry {
  response: ExternalLookupResponse;
  expiresAtMs: number;
}

const clientCache = new Map<string, ClientCacheEntry>();
const inflightRequests = new Map<string, Promise<ExternalLookupResponse>>();

function pruneClientCache(nowMs: number) {
  for (const [k, v] of clientCache.entries()) {
    if (v.expiresAtMs <= nowMs) {
      clientCache.delete(k);
    }
  }
  while (clientCache.size > MAX_CLIENT_CACHE_ENTRIES) {
    const oldestKey = clientCache.keys().next().value;
    if (!oldestKey) break;
    clientCache.delete(oldestKey);
  }
}

function buildFallbackError(message: string): ExternalLookupResponse {
  return {
    status: 'error',
    entry: null,
    suggestions: [],
    message,
    providerName: 'KamusDaringProvider',
    sourceDocsUrl: 'https://kamusdaring.web.id/v1/docs',
    cacheStatus: 'bypass',
  };
}

/**
 * Dedicated client-side service for external dictionary lookup via backend proxy
 * (`/api/words/external-lookup` -> `https://kamusdaring.web.id/v1`),
 * separated cleanly from Supabase/local dictionary services in `kamusService.ts`.
 */
export const externalDictionaryService = {
  clearClientCache(): void {
    clientCache.clear();
  },

  async lookupWord(
    rawQuery: string,
    options?: { signal?: AbortSignal; timeoutMs?: number }
  ): Promise<ExternalLookupResponse> {
    const clean = rawQuery.trim();
    if (clean.length < 2) {
      return {
        status: 'not_found',
        entry: null,
        suggestions: [],
        message: 'Masukkan kata minimal 2 huruf untuk menelusuri kamus eksternal.',
        providerName: 'KamusDaringProvider',
        sourceDocsUrl: 'https://kamusdaring.web.id/v1/docs',
        cacheStatus: 'bypass',
      };
    }

    const cacheKey = clean.toLowerCase();
    const nowMs = Date.now();
    const cached = clientCache.get(cacheKey);
    if (cached && cached.expiresAtMs > nowMs) {
      return cached.response;
    }

    const existingInflight = inflightRequests.get(cacheKey);
    if (existingInflight && !options?.signal) {
      return existingInflight;
    }

    const timeoutMs = options?.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(new Error('TIMEOUT')), timeoutMs);

    const onCallerAbort = () => controller.abort(options?.signal?.reason);
    if (options?.signal) {
      if (options.signal.aborted) {
        clearTimeout(timer);
        throw new DOMException('Pencarian eksternal dibatalkan.', 'AbortError');
      }
      options.signal.addEventListener('abort', onCallerAbort, { once: true });
    }

    const reqPromise = (async (): Promise<ExternalLookupResponse> => {
      try {
        const res = await fetch(
          `/api/words/external-lookup?q=${encodeURIComponent(clean)}`,
          {
            method: 'GET',
            headers: { Accept: 'application/json' },
            signal: controller.signal,
          }
        );

        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
          return buildFallbackError(
            'Respons layanan kamus eksternal tidak valid. Pencarian kamus lokal tetap tersedia.'
          );
        }

        const payload = (await res.json()) as Partial<ExternalLookupResponse> & { error?: string };
        if (!res.ok) {
          return buildFallbackError(
            payload.error ||
              payload.message ||
              'Gagal mengakses layanan kamus eksternal. Pencarian kamus lokal tetap berjalan normal.'
          );
        }

        const normalized: ExternalLookupResponse = {
          status: payload.status || 'error',
          entry: payload.entry ?? null,
          suggestions: Array.isArray(payload.suggestions) ? payload.suggestions : [],
          message: payload.message || '',
          providerName: payload.providerName || 'KamusDaringProvider',
          sourceDocsUrl: payload.sourceDocsUrl || 'https://kamusdaring.web.id/v1/docs',
          cacheStatus: payload.cacheStatus || 'fresh',
        };

        if (normalized.status === 'found' || normalized.status === 'not_found') {
          pruneClientCache(Date.now());
          clientCache.set(cacheKey, {
            response: normalized,
            expiresAtMs: Date.now() + CLIENT_DEDUP_TTL_MS,
          });
        }

        return normalized;
      } catch (err) {
        if (options?.signal?.aborted) {
          throw err;
        }
        const isTimeout =
          (err as Error)?.name === 'AbortError' ||
          String((err as Error)?.message || '').includes('TIMEOUT');
        return buildFallbackError(
          isTimeout
            ? 'Permintaan ke kamus eksternal melebihi batas waktu. Pencarian kamus lokal EduZone tetap aman digunakan.'
            : 'Tidak dapat terhubung ke layanan kamus eksternal saat ini. Fitur kamus lokal tetap aktif.'
        );
      } finally {
        clearTimeout(timer);
        if (options?.signal) {
          options.signal.removeEventListener('abort', onCallerAbort);
        }
        inflightRequests.delete(cacheKey);
      }
    })();

    if (!options?.signal) {
      inflightRequests.set(cacheKey, reqPromise);
    }

    return reqPromise;
  },
};
