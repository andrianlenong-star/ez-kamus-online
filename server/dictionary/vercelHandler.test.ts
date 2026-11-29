import test from 'node:test';
import assert from 'node:assert/strict';
import { PassThrough } from 'node:stream';
import {
  getVercelDictionaryService,
  handleCategoriesApiRequest,
  handleDictionaryApiRequest,
  handleWordsApiRequest,
  type VercelLikeRequest,
  type VercelLikeResponse,
} from './vercelHandler.js';
import { DictionaryService } from './dictionaryService.js';
import { KamusDaringProvider } from './dictionaryProvider.js';
import { generateDictionaryFallbackWithGemini } from './dictionaryFallback.js';

function createMockReq(opts: {
  method?: string;
  url?: string;
  query?: Record<string, string | string[]>;
}): VercelLikeRequest {
  const req = new PassThrough() as unknown as VercelLikeRequest;
  req.method = opts.method || 'GET';
  req.url = opts.url || '/';
  req.query = opts.query;
  req.headers = {};
  return req;
}

function createMockRes() {
  const headers = new Map<string, string>();
  let bodyText = '';
  const res = {
    statusCode: 200,
    setHeader(name: string, value: string) {
      headers.set(name.toLowerCase(), String(value));
    },
    getHeader(name: string) {
      return headers.get(name.toLowerCase());
    },
    end(chunk?: string | Buffer) {
      if (chunk) bodyText += chunk.toString();
    },
  } as unknown as VercelLikeResponse;

  return {
    res,
    headers,
    getJson: () => JSON.parse(bodyText),
    getBodyText: () => bodyText,
  };
}

function createStubDictionaryService(capturedHeaders: Array<Record<string, string>>) {
  const fetchFn: typeof fetch = async (input, init) => {
    const url = String(input);
    const reqHeaders = new Headers(init?.headers);
    capturedHeaders.push({
      url,
      userAgent: reqHeaders.get('user-agent') || '',
      accept: reqHeaders.get('accept') || '',
    });

    if (url.includes('/v1/search')) {
      return new Response(
        JSON.stringify({
          data: [
            {
              slug: 'hantam',
              headword: 'hantam',
              syllables: 'han·tam',
              match: 'exact',
              note: null,
              preview: 'pukul atau tinju keras',
            },
          ],
        }),
        { status: 200, headers: { 'content-type': 'application/json' } }
      );
    }

    if (url.includes('/v1/words/')) {
      const slug = url.split('/v1/words/')[1]?.split('?')[0] || 'hantam';
      return new Response(
        JSON.stringify({
          data: {
            slug,
            headword: slug.replace(/-/g, ' '),
            syllables: slug,
            wordClasses: ['Verba'],
            senses: [{ number: 1, wordClass: 'Verba', definition: 'memukul dengan keras' }],
            relations: [],
            rhymes: [],
          },
          links: {
            web: `https://kamusdaring.web.id/${slug}`,
            self: `https://kamusdaring.web.id/v1/words/${slug}`,
          },
        }),
        { status: 200, headers: { 'content-type': 'application/json' } }
      );
    }

    return new Response(JSON.stringify({ error: 'not found' }), {
      status: 404,
      headers: { 'content-type': 'application/json' },
    });
  };

  return new DictionaryService({
    providers: {
      kamusdaring: new KamusDaringProvider({ fetchFn }),
    },
  });
}

function createFailingHtmlDictionaryService() {
  const fetchFn: typeof fetch = async () =>
    new Response('<!DOCTYPE html><html><body>403 Forbidden by Edge</body></html>', {
      status: 403,
      headers: { 'content-type': 'text/html' },
    });

  return new DictionaryService({
    providers: {
      kamusdaring: new KamusDaringProvider({ fetchFn }),
    },
  });
}

test('handleDictionaryApiRequest handles search, word lookup, suggest, featured, CORS, and User-Agent', async () => {
  const captured: Array<Record<string, string>> = [];
  const service = createStubDictionaryService(captured);

  {
    const req = createMockReq({
      url: '/api/dictionary/search?q=hantam&limit=5',
      query: { slug: ['search'], q: 'hantam', limit: '5' },
    });
    const mock = createMockRes();
    await handleDictionaryApiRequest(req, mock.res, { dictionaryService: service });
    assert.equal(mock.res.statusCode, 200);
    assert.equal(mock.headers.get('access-control-allow-origin'), '*');
    const data = mock.getJson();
    assert.equal(data.status, 'ok');
    assert.equal(data.items[0].slug, 'hantam');
    assert.equal(data.entry.headword, 'hantam');
    assert.ok(captured[0].userAgent.includes('EduZoneKAMUS'));
  }

  {
    const req = createMockReq({
      url: '/api/dictionary/words/hantam',
      query: { slug: ['words', 'hantam'] },
    });
    const mock = createMockRes();
    await handleDictionaryApiRequest(req, mock.res, { dictionaryService: service });
    assert.equal(mock.res.statusCode, 200);
    assert.equal(mock.getJson().status, 'found');
  }

  {
    const req = createMockReq({ url: '/api/dictionary?q=hantam', query: { q: 'hantam' } });
    const mock = createMockRes();
    await handleDictionaryApiRequest(req, mock.res, { dictionaryService: service });
    assert.equal(mock.res.statusCode, 200);
    assert.equal(mock.getJson().items[0].slug, 'hantam');
  }

  {
    const req = createMockReq({
      url: '/api/dictionary/suggest?q=hantam',
      query: { slug: ['suggest'], q: 'hantam' },
    });
    const mock = createMockRes();
    await handleDictionaryApiRequest(req, mock.res, { dictionaryService: service });
    assert.equal(mock.res.statusCode, 200);
    assert.ok(Array.isArray(mock.getJson().suggestions));
  }

  {
    const req = createMockReq({
      url: '/api/dictionary/featured',
      query: { slug: ['featured'] },
    });
    const mock = createMockRes();
    await handleDictionaryApiRequest(req, mock.res, { dictionaryService: service });
    assert.equal(mock.res.statusCode, 200);
    assert.ok(mock.getJson().dailyEntry);
    assert.ok(mock.getJson().popularQueries.length > 0);
  }

  {
    const req = createMockReq({ method: 'OPTIONS', url: '/api/dictionary/search' });
    const mock = createMockRes();
    await handleDictionaryApiRequest(req, mock.res, { dictionaryService: service });
    assert.equal(mock.res.statusCode, 204);
    assert.equal(mock.headers.get('access-control-allow-origin'), '*');
  }

  {
    const req = createMockReq({ method: 'POST', url: '/api/dictionary/search' });
    const mock = createMockRes();
    await handleDictionaryApiRequest(req, mock.res, { dictionaryService: service });
    assert.equal(mock.res.statusCode, 405);
  }
});

test('KamusDaring HTML/403 failure safely falls back to Supabase then Gemini and returns 200 OK', async () => {
  const failingService = createFailingHtmlDictionaryService();

  // 1. Supabase fallback hit when KamusDaring returns 403 HTML
  {
    const req = createMockReq({
      url: '/api/dictionary/search?q=lestari',
      query: { slug: ['search'], q: 'lestari' },
    });
    const mock = createMockRes();
    await handleDictionaryApiRequest(req, mock.res, {
      dictionaryService: failingService,
      searchSupabaseFn: async () => ({
        items: [
          {
            slug: 'lestari',
            headword: 'lestari',
            syllables: 'les·ta·ri',
            match: 'exact',
            note: 'Adjektiva (a)',
            preview: 'tetap seperti keadaannya semula; tidak berubah; bertahan',
          },
        ],
        exactEntry: {
          slug: 'lestari',
          headword: 'lestari',
          syllables: 'les·ta·ri',
          pronunciation: '/les.ta.ri/',
          etymology: null,
          rootWord: null,
          wordClasses: ['Adjektiva (a)'],
          domains: ['Lingkungan'],
          registers: [],
          originLanguages: [],
          senses: [
            {
              number: 1,
              wordClass: 'Adjektiva (a)',
              domain: null,
              definition: 'tetap seperti keadaannya semula; bertahan; kekal',
              examples: ['Hutan lindung harus dijaga agar tetap lestari.'],
            },
          ],
          relations: [{ slug: 'kekal', word: 'kekal', relation: 'synonym' }],
          rhymes: [],
          synonyms: ['kekal'],
          correction: null,
          meta: null,
          source: {
            providerId: 'kamusdaring',
            providerName: 'Supabase Local Dictionary',
            displayName: 'Basis Data Kamus EduZone KAMUS',
            sourceUrl: 'https://kamusdaring.web.id/lestari',
            apiUrl: 'https://kamusdaring.web.id/v1',
            docsUrl: 'https://kamusdaring.web.id/v1/docs',
            isOfficialBadanBahasa: false,
            disclaimer: 'Basis data Supabase',
          },
          retrievedAt: new Date().toISOString(),
          expiresAt: new Date().toISOString(),
          cacheHit: false,
        },
      }),
    });
    assert.equal(mock.res.statusCode, 200);
    const body = mock.getJson();
    assert.equal(body.status, 'ok');
    assert.equal(body.entry.headword, 'lestari');
  }

  // 2. Gemini fallback when KamusDaring fails AND Supabase returns empty
  {
    const geminiResult = await generateDictionaryFallbackWithGemini('merdeka', {
      generateFn: async () =>
        JSON.stringify({
          isValidIndonesianTerm: true,
          headword: 'merdeka',
          syllables: 'mer·de·ka',
          pronunciation: '/mer.de.ka/',
          wordClass: 'Adjektiva (a)',
          rootWord: '',
          senses: [
            {
              wordClass: 'Adjektiva (a)',
              definition: 'bebas dari perhambaan, penjajahan, dan sebagainya; berdiri sendiri.',
              example: 'Bangsa Indonesia menjadi negara yang merdeka sejak tahun 1945.',
            },
          ],
          synonyms: ['bebas', 'berdaulat'],
          antonyms: ['terjajah', 'terikat'],
          derivedWords: ['kemerdekaan', 'memerdekakan'],
          relatedSuggestions: [
            {
              headword: 'kemerdekaan',
              syllables: 'ke·mer·de·ka·an',
              wordClass: 'Nomina (n)',
              preview: 'keadaan (hal) berdiri sendiri (bebas, lepas, tidak terjajah lagi)',
            },
          ],
        }),
    });

    assert.ok(geminiResult.entry);
    assert.equal(geminiResult.entry.headword, 'merdeka');
    assert.equal(geminiResult.entry.pronunciation, '/mer.de.ka/');
    assert.deepEqual(geminiResult.entry.synonyms, ['bebas', 'berdaulat']);
    assert.ok(
      geminiResult.entry.relations.some((r) => r.relation === 'antonym' && r.word === 'terjajah')
    );

    const req = createMockReq({
      url: '/api/dictionary/suggest?q=merdeka',
      query: { slug: ['suggest'], q: 'merdeka' },
    });
    const mock = createMockRes();
    await handleDictionaryApiRequest(req, mock.res, {
      dictionaryService: failingService,
      searchSupabaseFn: async () => ({ items: [], exactEntry: null }),
      geminiFallbackFn: async () => geminiResult,
    });
    assert.equal(mock.res.statusCode, 200);
    const suggestBody = mock.getJson();
    assert.ok(suggestBody.suggestions.length >= 1);
    assert.equal(suggestBody.suggestions[0].headword, 'merdeka');
  }

  // 3. Even when all providers fail and no Gemini key is provided, returns 200 OK gracefully (never 500)
  {
    const req = createMockReq({
      url: '/api/dictionary/search?q=katalis',
      query: { slug: ['search'], q: 'katalis' },
    });
    const mock = createMockRes();
    await handleDictionaryApiRequest(req, mock.res, {
      dictionaryService: failingService,
      searchSupabaseFn: async () => ({ items: [], exactEntry: null }),
      geminiFallbackFn: async () => ({ entry: null, suggestions: [] }),
    });
    assert.equal(mock.res.statusCode, 200);
    assert.equal(mock.getJson().status, 'not_found');
  }
});

test('handleWordsApiRequest handles daily, trending, random, external-lookup, and slug lookup', async () => {
  const captured: Array<Record<string, string>> = [];
  const service = createStubDictionaryService(captured);

  {
    const req = createMockReq({ url: '/api/words/daily', query: { slug: ['daily'] } });
    const mock = createMockRes();
    await handleWordsApiRequest(req, mock.res, { dictionaryService: service });
    assert.equal(mock.res.statusCode, 200);
    assert.ok(mock.getJson().entry);
  }

  {
    const req = createMockReq({ url: '/api/words/trending', query: { slug: ['trending'] } });
    const mock = createMockRes();
    await handleWordsApiRequest(req, mock.res, { dictionaryService: service });
    assert.equal(mock.res.statusCode, 200);
    assert.ok(mock.getJson().popularQueries.length > 0);
  }

  {
    const req = createMockReq({ url: '/api/words/random', query: { slug: ['random'] } });
    const mock = createMockRes();
    await handleWordsApiRequest(req, mock.res, { dictionaryService: service });
    assert.equal(mock.res.statusCode, 200);
    assert.ok(mock.getJson().entry);
  }

  {
    const req = createMockReq({
      url: '/api/words/external-lookup?q=hantam',
      query: { slug: ['external-lookup'], q: 'hantam' },
    });
    const mock = createMockRes();
    await handleWordsApiRequest(req, mock.res, { dictionaryService: service });
    assert.equal(mock.res.statusCode, 200);
    assert.equal(mock.getJson().status, 'found');
  }
});

test('handleCategoriesApiRequest returns curated categories and getVercelDictionaryService honors DICTIONARY_API_BASE_URL', async () => {
  const req = createMockReq({ url: '/api/categories' });
  const mock = createMockRes();
  await handleCategoriesApiRequest(req, mock.res);
  assert.equal(mock.res.statusCode, 200);
  assert.ok(mock.getJson().categories.length > 0);

  const prev = process.env.DICTIONARY_API_BASE_URL;
  process.env.DICTIONARY_API_BASE_URL = 'https://custom-kamus.example.id';
  try {
    const svc = getVercelDictionaryService();
    assert.equal(svc.getProvider('kamusdaring').config.baseUrl, 'https://custom-kamus.example.id/v1');
  } finally {
    if (prev === undefined) delete process.env.DICTIONARY_API_BASE_URL;
    else process.env.DICTIONARY_API_BASE_URL = prev;
    getVercelDictionaryService();
  }
});
