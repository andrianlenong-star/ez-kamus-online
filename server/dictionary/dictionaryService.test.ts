import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeKamusDaringEntryResponse,
  normalizeKamusDaringSearchResponse,
  normalizeSearchQuery,
  normalizeWordSlug,
  stripHtmlTags,
} from './dictionaryNormalizer';
import { KamusDaringProvider, OfficialKBBIProvider } from './dictionaryProvider';
import { DictionaryService } from './dictionaryService';

function jsonResponse(body: unknown, status = 200, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
  });
}

test('dictionaryNormalizer strips HTML tags and normalizes whitespace & slugs', () => {
  assert.equal(stripHtmlTags('membawa <u>karunia</u> &amp; berkah'), 'membawa karunia & berkah');
  assert.equal(normalizeSearchQuery('  GOTONG   ROYONG \n '), 'GOTONG ROYONG');
  assert.equal(normalizeWordSlug('Gotong Royong!'), 'gotong-royong');

  const items = normalizeKamusDaringSearchResponse({
    data: [
      {
        slug: 'gotong-royong',
        headword: 'gotong royong',
        syllables: 'go·tong ro·yong',
        match: 'exact',
        note: null,
        preview: 'bekerja bersama-sama',
      },
    ],
  });
  assert.ok(items && items.length === 1);
  assert.equal(items[0].slug, 'gotong-royong');
});

test('DictionaryService resolves live words (karunia, hantam) and caches subsequent requests', async () => {
  let fetchCount = 0;
  const mockFetch: typeof fetch = async (input) => {
    fetchCount += 1;
    const url = String(input);
    if (url.endsWith('/words/hantam')) {
      return jsonResponse({
        data: {
          slug: 'hantam',
          headword: 'hantam',
          syllables: 'han·tam',
          wordClasses: ['Verba / Kata Kerja'],
          originLanguages: ['Gorontalo'],
          senses: [
            {
              number: 1,
              wordClass: 'Verba / Kata Kerja',
              domain: null,
              definition: 'pukul; tinju',
              examples: ['Ia <u>menghantam</u> sasaran dengan keras'],
            },
          ],
          relations: [{ slug: 'menghantam', word: 'menghantam', relation: 'derived' }],
          rhymes: [{ slug: 'ketam', headword: 'ketam', syllables: 'ke·tam' }],
        },
        links: {
          web: 'https://kamusdaring.web.id/hantam',
          self: 'https://kamusdaring.web.id/v1/words/hantam',
        },
      });
    }
    return jsonResponse({}, 404);
  };

  let nowMs = 1_700_000_000_000;
  const provider = new KamusDaringProvider({
    baseUrl: 'https://kamusdaring.web.id/v1',
    fetchFn: mockFetch,
    nowFn: () => nowMs,
  });
  const service = new DictionaryService({
    providers: { kamusdaring: provider },
    nowFn: () => nowMs,
  });

  const first = await service.lookupWord('HANTAM');
  assert.equal(first.status, 'found');
  assert.equal(first.cacheStatus, 'fresh');
  assert.ok(first.entry);
  assert.equal(first.entry.headword, 'hantam');
  assert.equal(first.entry.senses[0].definition, 'pukul; tinju');
  assert.equal(first.entry.senses[0].examples[0], 'Ia menghantam sasaran dengan keras');
  assert.equal(first.entry.source.isOfficialBadanBahasa, false);
  assert.equal(first.entry.source.sourceUrl, 'https://kamusdaring.web.id/hantam');
  assert.equal(fetchCount, 1);

  nowMs += 5000;
  const second = await service.lookupWord('hantam');
  assert.equal(second.status, 'found');
  assert.equal(second.cacheStatus, 'cache_hit');
  assert.equal(fetchCount, 1);
});

test('DictionaryService resolves multi-word query via search fallback when direct slug returns 404', async () => {
  const calls: string[] = [];
  const mockFetch: typeof fetch = async (input) => {
    const url = String(input);
    calls.push(url);
    if (url.endsWith('/words/gotong-royong')) {
      return jsonResponse({ error: 'not found' }, 404);
    }
    if (url.includes('/search?q=gotong%20royong')) {
      return jsonResponse({
        data: [
          {
            slug: 'gotong-royong-1',
            headword: 'gotong royong',
            syllables: 'go·tong ro·yong',
            match: 'exact',
            note: null,
            preview: 'bekerja bersama-sama',
          },
        ],
      });
    }
    if (url.endsWith('/words/gotong-royong-1')) {
      return jsonResponse({
        data: {
          slug: 'gotong-royong-1',
          headword: 'gotong royong',
          syllables: 'go·tong ro·yong',
          wordClasses: ['Verba / Kata Kerja'],
          senses: [
            {
              number: 1,
              wordClass: 'Verba / Kata Kerja',
              domain: null,
              definition: 'bekerja bersama-sama (tolong-menolong, bantu-membantu)',
              examples: [],
            },
          ],
          relations: [],
        },
      });
    }
    return jsonResponse({}, 404);
  };

  const provider = new KamusDaringProvider({ fetchFn: mockFetch });
  const service = new DictionaryService({ providers: { kamusdaring: provider } });

  const outcome = await service.lookupWord('  gotong   royong ');
  assert.equal(outcome.status, 'found');
  assert.equal(outcome.entry?.slug, 'gotong-royong-1');
  assert.equal(outcome.entry?.headword, 'gotong royong');
  assert.equal(calls.length, 3);
});

test('DictionaryService returns exact Indonesian not-found message for nonexistent words', async () => {
  const mockFetch: typeof fetch = async (input) => {
    const url = String(input);
    if (url.includes('/search?')) {
      return jsonResponse({ data: [] });
    }
    return jsonResponse({ error: 'Not Found' }, 404);
  };

  const provider = new KamusDaringProvider({ fetchFn: mockFetch });
  const service = new DictionaryService({ providers: { kamusdaring: provider } });

  const outcome = await service.lookupWord('katatidakadaxxx');
  assert.equal(outcome.status, 'not_found');
  assert.equal(outcome.entry, null);
  assert.equal(
    outcome.message,
    'Tidak ditemukan entri untuk kata ini pada sumber kamus yang sedang digunakan.'
  );
});

test('DictionaryService returns exact Indonesian unavailable message on network error, 503, and invalid JSON', async () => {
  const expectedMsg = 'Layanan kamus sedang tidak dapat dihubungi. Silakan coba kembali.';

  // 1. 503 response
  const service503 = new DictionaryService({
    providers: {
      kamusdaring: new KamusDaringProvider({
        fetchFn: async () => jsonResponse({ error: 'down' }, 503),
      }),
    },
  });
  const res503 = await service503.lookupWord('karunia');
  assert.equal(res503.status, 'error');
  assert.equal(res503.message, expectedMsg);

  // 2. HTML/non-JSON response
  const serviceHtml = new DictionaryService({
    providers: {
      kamusdaring: new KamusDaringProvider({
        fetchFn: async () =>
          new Response('<html>502 Bad Gateway</html>', {
            status: 200,
            headers: { 'Content-Type': 'text/html' },
          }),
      }),
    },
  });
  const resHtml = await serviceHtml.searchWords('karunia');
  assert.equal(resHtml.status, 'error');
  assert.equal(resHtml.message, expectedMsg);

  // 3. Timeout / network rejection
  const serviceNet = new DictionaryService({
    providers: {
      kamusdaring: new KamusDaringProvider({
        fetchFn: async () => {
          const err = new Error('The operation was aborted');
          err.name = 'AbortError';
          throw err;
        },
      }),
    },
  });
  const resNet = await serviceNet.lookupWord('karunia');
  assert.equal(resNet.status, 'error');
  assert.equal(resNet.message, expectedMsg);
});

test('DictionaryService respects 429 rate-limit cooldown and deduplicates concurrent requests', async () => {
  let calls = 0;
  const mockFetch: typeof fetch = async () => {
    calls += 1;
    if (calls === 1) {
      return jsonResponse(
        { error: 'Too many requests' },
        429,
        { 'Retry-After': '30', 'RateLimit-Remaining': '0' }
      );
    }
    return jsonResponse({}, 200);
  };

  let nowMs = 1_700_000_000_000;
  const provider = new KamusDaringProvider({ fetchFn: mockFetch, nowFn: () => nowMs });
  const service = new DictionaryService({ providers: { kamusdaring: provider }, nowFn: () => nowMs });

  const first = await service.lookupWord('karunia');
  assert.equal(first.status, 'rate_limited');
  assert.equal(calls, 1);

  // During 30s cooldown, second request should be blocked without calling fetch again
  nowMs += 5000;
  const second = await service.lookupWord('integritas');
  assert.equal(second.status, 'rate_limited');
  assert.equal(calls, 1);

  // Deduplication check
  let slowCalls = 0;
  const slowService = new DictionaryService({
    providers: {
      kamusdaring: new KamusDaringProvider({
        fetchFn: async () => {
          slowCalls += 1;
          await new Promise((r) => setTimeout(r, 20));
          return jsonResponse({ data: [] });
        },
      }),
    },
  });
  const [s1, s2] = await Promise.all([
    slowService.searchWords('pendidikan'),
    slowService.searchWords('pendidikan'),
  ]);
  assert.equal(slowCalls, 1);
  assert.equal(s1.status, s2.status);
});

test('OfficialKBBIProvider remains safely disabled placeholder', async () => {
  const kbbi = new OfficialKBBIProvider();
  assert.equal(kbbi.config.enabled, false);
  const res = await kbbi.getWord();
  assert.equal(res.kind, 'error');
  assert.equal(res.errorCode, 'provider_disabled');
});

test('normalizeKamusDaringEntryResponse handles invalid payload cleanly', () => {
  const kbbi = new OfficialKBBIProvider();
  const bad = normalizeKamusDaringEntryResponse({ invalid: true }, 'x', kbbi.getSourceMeta(), '2026-01-01T00:00:00Z');
  assert.equal(bad, null);
});

test('KamusDaringProvider reads DICTIONARY_API_BASE_URL cleanly without double slashes', async () => {
  const prev = process.env.DICTIONARY_API_BASE_URL;
  process.env.DICTIONARY_API_BASE_URL = 'https://contoh-kamus.example.id/v1///';
  try {
    let seenUrl = '';
    const provider = new KamusDaringProvider({
      fetchFn: async (input) => {
        seenUrl = String(input);
        return jsonResponse({ data: [] });
      },
    });
    assert.equal(provider.config.baseUrl, 'https://contoh-kamus.example.id/v1');
    await provider.search('gotong royong');
    assert.equal(
      seenUrl,
      'https://contoh-kamus.example.id/v1/search?q=gotong%20royong&limit=8'
    );
  } finally {
    if (prev === undefined) delete process.env.DICTIONARY_API_BASE_URL;
    else process.env.DICTIONARY_API_BASE_URL = prev;
  }
});
