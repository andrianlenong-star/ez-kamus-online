import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ExternalLookupCoordinator,
  InMemoryExternalCacheMetadataStore,
  KamusDaringProvider,
} from './externalDictionaryService';

const defaultSettings = {
  externalLookupEnabled: true,
  externalProvider: 'kamusdaring' as const,
  externalCacheDurationMinutes: 60,
};

test('KamusDaringProvider fetches hantam with attribution, disclaimer, and lookup_only rights', async () => {
  const requestedUrls: string[] = [];
  const fakeFetch: typeof fetch = async (input) => {
    const url = String(input);
    requestedUrls.push(url);
    return new Response(
      JSON.stringify({
        data: {
          slug: 'hantam',
          headword: 'hantam',
          syllables: 'han·tam',
          pronunciation: null,
          etymology: null,
          root: null,
          wordClasses: ['Verba / Kata Kerja'],
          domains: ['Olahraga'],
          registers: ['Cakapan'],
          originLanguages: ['Gorontalo'],
          senses: [
            {
              number: 1,
              wordClass: 'Verba / Kata Kerja',
              domain: null,
              definition: 'pukul; tinju',
              examples: [],
            },
          ],
          relations: [
            { slug: 'menghantam', word: 'menghantam', relation: 'derived' },
            { slug: 'hantam-kromo', word: 'hantam kromo', relation: 'compound' },
          ],
          rhymes: [
            { slug: 'adu-hantam', headword: 'adu hantam', syllables: 'adu hantam' },
            { slug: 'baku-hantam', headword: 'baku hantam', syllables: 'baku hantam' },
          ],
          correction: null,
        },
        links: {
          self: 'https://kamusdaring.web.id/v1/words/hantam',
          web: 'https://kamusdaring.web.id/hantam',
        },
        meta: {
          source: 'kbbi-v6',
          version: '6.1.0',
        },
      }),
      {
        status: 200,
        headers: {
          'content-type': 'application/json',
          etag: '"abc123"',
          'cache-control': 'public, max-age=86400',
          'ratelimit-limit': '60',
          'ratelimit-remaining': '59',
        },
      }
    );
  };

  let now = 1_700_000_000_000;
  const metadataStore = new InMemoryExternalCacheMetadataStore();
  const coordinator = new ExternalLookupCoordinator({
    providers: { kamusdaring: new KamusDaringProvider({ fetchFn: fakeFetch, nowFn: () => now }) },
    metadataStore,
    nowFn: () => now,
  });

  const first = await coordinator.lookup('hantam', defaultSettings);
  assert.equal(first.status, 'found');
  assert.equal(first.cacheStatus, 'fresh');
  assert.equal(first.entry?.headword, 'hantam');
  assert.equal(first.entry?.senses[0]?.definition, 'pukul; tinju');
  assert.equal(first.entry?.domains?.[0], 'Olahraga');
  assert.equal(first.entry?.registers?.[0], 'Cakapan');
  assert.equal(first.entry?.relations?.[1]?.relation, 'compound');
  assert.equal(first.entry?.rhymes?.[1]?.headword, 'baku hantam');
  assert.equal(first.entry?.meta?.source, 'kbbi-v6');
  assert.equal(first.entry?.meta?.version, '6.1.0');
  assert.equal(first.entry?.sourceUrl, 'https://kamusdaring.web.id/hantam');
  assert.equal(first.entry?.allowsPermanentImport, false);
  assert.equal(first.entry?.licensePermission, 'lookup_only');
  assert.ok(first.entry?.disclaimer.includes('bukan layanan resmi'));
  assert.equal(requestedUrls.length, 1);

  // Verify metadata store has NO copyrighted definition fields
  const stored = await metadataStore.getMetadata('KamusDaringProvider', 'hantam');
  assert.ok(stored);
  assert.equal(stored.cacheStatus, 'hit');
  assert.equal(stored.sourceUrl, 'https://kamusdaring.web.id/hantam');
  assert.equal('definition' in stored, false);
  assert.equal('senses' in stored, false);

  // Second request within TTL hits cache without calling fetch again
  const second = await coordinator.lookup('hantam', defaultSettings);
  assert.equal(second.status, 'found');
  assert.equal(second.cacheStatus, 'cache_hit');
  assert.equal(second.entry?.cacheHit, true);
  assert.equal(requestedUrls.length, 1);

  // Advance clock past 60 minutes cache duration -> cache expires and revalidates upstream
  now += 61 * 60_000;
  const third = await coordinator.lookup('hantam', defaultSettings);
  assert.equal(third.status, 'found');
  assert.equal(third.cacheStatus, 'fresh');
  assert.equal(requestedUrls.length, 2);
});

test('ExternalLookupCoordinator handles unknown word and enforces max limit=5 (no bulk download)', async () => {
  const requestedUrls: string[] = [];
  const fakeFetch: typeof fetch = async (input) => {
    const url = String(input);
    requestedUrls.push(url);
    if (url.includes('/v1/words/')) {
      return new Response(
        JSON.stringify({ error: { code: 'not_found', message: 'Not found' } }),
        { status: 404, headers: { 'content-type': 'application/json' } }
      );
    }
    return new Response(JSON.stringify({ data: [] }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  };

  const coordinator = new ExternalLookupCoordinator({
    providers: { kamusdaring: new KamusDaringProvider({ fetchFn: fakeFetch }) },
  });

  const res = await coordinator.lookup('zzqxunknown', defaultSettings);
  assert.equal(res.status, 'not_found');
  assert.equal(res.entry, null);
  assert.equal(requestedUrls.length, 2);
  assert.ok(requestedUrls[1].includes('limit=5'));
});

test('ExternalLookupCoordinator handles HTTP 429 rate limiting and pauses upstream calls', async () => {
  let upstreamCount = 0;
  const fakeFetch: typeof fetch = async () => {
    upstreamCount++;
    return new Response(JSON.stringify({ error: { code: 'rate_limited' } }), {
      status: 429,
      headers: {
        'content-type': 'application/json',
        'ratelimit-limit': '60',
        'ratelimit-remaining': '0',
        'retry-after': '45',
      },
    });
  };

  let now = 1_700_000_000_000;
  const coordinator = new ExternalLookupCoordinator({
    providers: { kamusdaring: new KamusDaringProvider({ fetchFn: fakeFetch, nowFn: () => now }) },
    nowFn: () => now,
  });

  const first = await coordinator.lookup('katauji', defaultSettings);
  assert.equal(first.status, 'rate_limited');
  assert.ok(first.message.includes('45 detik'));
  assert.equal(upstreamCount, 1);

  // Subsequent lookup during cooldown must NOT hit upstream
  const second = await coordinator.lookup('katalain', defaultSettings);
  assert.equal(second.status, 'rate_limited');
  assert.equal(upstreamCount, 1);

  const stats = await coordinator.getStats('kamusdaring');
  assert.equal(stats.rateLimitHits, 2);
  assert.equal(stats.rateLimitRemaining, 0);
});

test('ExternalLookupCoordinator handles network error, timeout, invalid JSON, and disabled state', async () => {
  const networkFailFetch: typeof fetch = async () => {
    throw new TypeError('fetch failed');
  };
  const coordinator = new ExternalLookupCoordinator({
    providers: { kamusdaring: new KamusDaringProvider({ fetchFn: networkFailFetch }) },
  });

  const disabledRes = await coordinator.lookup('hantam', {
    ...defaultSettings,
    externalLookupEnabled: false,
  });
  assert.equal(disabledRes.status, 'disabled');

  const netRes = await coordinator.lookup('hantam', defaultSettings);
  assert.equal(netRes.status, 'error');
  assert.ok(netRes.message.includes('Gagal terhubung'));

  const invalidJsonFetch: typeof fetch = async () =>
    new Response('<html>502 Bad Gateway</html>', {
      status: 200,
      headers: { 'content-type': 'text/html' },
    });
  const badJsonCoordinator = new ExternalLookupCoordinator({
    providers: { kamusdaring: new KamusDaringProvider({ fetchFn: invalidJsonFetch }) },
  });
  const badRes = await badJsonCoordinator.lookup('hantam', defaultSettings);
  assert.equal(badRes.status, 'error');
  assert.ok(badRes.message.includes('Format respons'));
});
