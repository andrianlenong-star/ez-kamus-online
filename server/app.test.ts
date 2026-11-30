import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'http';
import { EventEmitter } from 'events';
import fs from 'fs';
import path from 'path';
import { ThinkingLevel } from '@google/genai';
import { createApp } from './app';
import apiIndexHandler from '../api/index';
import catchAllHandler, { normalizeVercelCatchAllUrl } from '../api/[...slug]';
import {
  buildGeminiThinkingConfig,
  extractCandidateLookupTerms,
  resolveFastDictionaryGrounding,
} from './aiPerformance';
import {
  extractGoogleVerificationToken,
  resolveCanonicalBaseUrl,
} from './seoHelpers';
import { formatHttpErrorMessage } from '../src/services/apiClient';

function createMockRes() {
  const emitter = new EventEmitter() as EventEmitter & {
    statusCode: number;
    headers: Record<string, string>;
    body: string;
    headersSent: boolean;
    setHeader: (name: string, val: string) => void;
    getHeader: (name: string) => string | undefined;
    end: (chunk?: unknown) => void;
    writeHead: (code: number, headers?: Record<string, string>) => void;
    status: (code: number) => unknown;
    json: (data: unknown) => void;
  };
  emitter.statusCode = 200;
  emitter.headers = {};
  emitter.body = '';
  emitter.headersSent = false;
  emitter.setHeader = (name: string, val: string) => {
    emitter.headers[name.toLowerCase()] = String(val);
  };
  emitter.getHeader = (name: string) => emitter.headers[name.toLowerCase()];
  emitter.writeHead = (code: number, headers?: Record<string, string>) => {
    emitter.statusCode = code;
    if (headers) {
      for (const [k, v] of Object.entries(headers)) {
        emitter.setHeader(k, v);
      }
    }
  };
  emitter.end = (chunk?: unknown) => {
    if (chunk !== undefined) {
      emitter.body += Buffer.isBuffer(chunk) ? chunk.toString('utf8') : String(chunk);
    }
    emitter.headersSent = true;
    emitter.emit('finish');
  };
  emitter.status = (code: number) => {
    emitter.statusCode = code;
    return emitter;
  };
  emitter.json = (data: unknown) => {
    emitter.setHeader('content-type', 'application/json; charset=utf-8');
    emitter.end(JSON.stringify(data));
  };
  return emitter;
}

test('normalizeVercelCatchAllUrl handles Vercel slug arrays, placeholder paths, and preserves real query params', () => {
  assert.equal(
    normalizeVercelCatchAllUrl({
      url: '/api/[...slug]?slug=vocabulary&type=sinonim',
      query: { slug: ['vocabulary'], type: 'sinonim' },
    } as never),
    '/api/vocabulary?type=sinonim'
  );

  assert.equal(
    normalizeVercelCatchAllUrl({
      url: '/api/games/sessions/start',
      query: { slug: ['games', 'sessions', 'start'] },
    } as never),
    '/api/games/sessions/start'
  );

  assert.equal(
    normalizeVercelCatchAllUrl({
      url: '/api/[...slug]?slug=learning&moduleCode=A&difficulty=Pemula',
      query: { slug: 'learning', moduleCode: 'A', difficulty: 'Pemula' },
    } as never),
    '/api/learning?moduleCode=A&difficulty=Pemula'
  );
});

test('createApp serves health, vocabulary (all 4 types > 0), learning (120 modules A-L), and 8 games', async () => {
  const app = createApp();
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));

  try {
    const addr = server.address() as { port: number };
    const base = `http://127.0.0.1:${addr.port}`;

    const healthRes = await fetch(`${base}/api/health`);
    assert.equal(healthRes.status, 200);
    const healthJson = (await healthRes.json()) as { ok: boolean };
    assert.equal(healthJson.ok, true);

    const vocabRes = await fetch(`${base}/api/vocabulary?type=sinonim`);
    assert.equal(vocabRes.status, 200);
    const vocabJson = (await vocabRes.json()) as {
      entries: Array<{ entryType: string }>;
      counts: { synonym: number; antonym: number; proverb: number; idiom: number; total: number };
    };
    assert.ok(vocabJson.counts.synonym > 0, 'Sinonim count must be > 0');
    assert.ok(vocabJson.counts.antonym > 0, 'Antonim count must be > 0');
    assert.ok(vocabJson.counts.proverb > 0, 'Peribahasa count must be > 0');
    assert.ok(vocabJson.counts.idiom > 0, 'Idiom count must be > 0');
    assert.ok(vocabJson.entries.every((e) => e.entryType === 'synonym'));

    const learningRes = await fetch(`${base}/api/learning`);
    assert.equal(learningRes.status, 200);
    const learningJson = (await learningRes.json()) as {
      modules: Array<{ moduleCode: string }>;
      catalog: Array<{ code: string }>;
    };
    assert.equal(learningJson.catalog.length, 12);
    assert.ok(learningJson.modules.length >= 120);

    const catRes = await fetch(`${base}/api/categories`);
    assert.equal(catRes.status, 200);
    const catJson = (await catRes.json()) as { categories: unknown[] };
    assert.ok(catJson.categories.length > 0);

    const catalogRes = await fetch(`${base}/api/games/catalog`);
    assert.equal(catalogRes.status, 200);
    const catalogJson = (await catalogRes.json()) as { games: unknown[] };
    assert.equal(catalogJson.games.length, 8);

    const adminRes = await fetch(`${base}/api/admin/analytics`);
    assert.ok(adminRes.status === 401 || adminRes.status === 403);

    const missingApiRes = await fetch(`${base}/api/non-existent-endpoint`);
    assert.equal(missingApiRes.status, 404);
    const missingJson = (await missingApiRes.json()) as { code?: string };
    assert.equal(missingJson.code, 'API_ROUTE_NOT_FOUND');
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

test('Vercel catch-all handler works across separate containers (stateless game session fallback + pre-parsed req.body)', async () => {
  // Start game session via first Vercel invocation
  const startReq = Object.assign(new EventEmitter(), {
    method: 'POST',
    url: '/api/[...slug]?slug=games&slug=sessions&slug=start',
    query: { slug: ['games', 'sessions', 'start'] },
    headers: { 'content-type': 'application/json' },
    body: { gameType: 'tebak_arti', difficulty: 'Pemula', questionCount: 5 },
  });
  const startRes = createMockRes();
  await catchAllHandler(startReq as never, startRes as never);
  assert.equal(startRes.statusCode, 200);
  const started = JSON.parse(startRes.body) as {
    sessionId: string;
    questions: Array<{ id: string }>;
  };
  assert.ok(started.sessionId.startsWith('sess-'));
  assert.ok(started.questions.length > 0);

  // Simulate another serverless container evaluating an answer for an uncached sessionId
  const secondApp = createApp();
  const server = http.createServer(secondApp);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));

  try {
    const addr = server.address() as { port: number };
    const ansRes = await fetch(`http://127.0.0.1:${addr.port}/api/games/sessions/answer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId: 'sess-remote-cold-container',
        questionId: started.questions[0].id,
        answer: 'jawaban-uji',
      }),
    });
    assert.equal(ansRes.status, 200);
    const ansJson = (await ansRes.json()) as {
      questionId: string;
      isCorrect: boolean;
      correctAnswer: string;
    };
    assert.equal(ansJson.questionId, started.questions[0].id);
    assert.equal(typeof ansJson.isCorrect, 'boolean');
    assert.ok(ansJson.correctAnswer.length > 0);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

test('formatHttpErrorMessage returns distinct Bahasa Indonesia diagnostics for status codes', () => {
  assert.match(formatHttpErrorMessage(400), /tidak valid/i);
  assert.match(formatHttpErrorMessage(401), /kedaluwarsa|masuk kembali/i);
  assert.match(formatHttpErrorMessage(403), /izin akses/i);
  assert.match(formatHttpErrorMessage(404), /404/);
  assert.match(formatHttpErrorMessage(429), /Terlalu banyak permintaan/i);
  assert.match(formatHttpErrorMessage(503), /tidak tersedia/i);
  assert.equal(formatHttpErrorMessage(404, 'Kata tidak ditemukan'), 'Kata tidak ditemukan');
});

test('Word suggestions routes return 410 Gone and game questions omit correctAnswer', async () => {
  const app = createApp();
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));

  try {
    const addr = server.address() as { port: number };
    const base = `http://127.0.0.1:${addr.port}`;

    // Public word suggestion endpoint disabled
    const pubSug = await fetch(`${base}/api/words/suggestions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ suggestedWord: 'uji' }),
    });
    assert.equal(pubSug.status, 410);

    // Admin suggestion moderation disabled (410 Gone with dev admin token)
    const devAdminRes = await fetch(`${base}/api/dev/admin-session`, { method: 'POST' });
    assert.equal(devAdminRes.status, 200);
    const { token } = (await devAdminRes.json()) as { token: string };
    const adminSug = await fetch(`${base}/api/admin/suggestions/test-id`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'X-Dev-Admin-Token': token },
      body: JSON.stringify({ status: 'approved' }),
    });
    assert.equal(adminSug.status, 410);

    // Public game questions do NOT expose correctAnswer
    const qRes = await fetch(`${base}/api/games/questions?gameType=tebak_arti&difficulty=Pemula`);
    assert.equal(qRes.status, 200);
    const qJson = (await qRes.json()) as {
      questions: Array<Record<string, unknown>>;
    };
    assert.ok(qJson.questions.length > 0);
    for (const q of qJson.questions) {
      assert.equal('correctAnswer' in q, false, 'Public question payload must not leak correctAnswer');
    }

    // Profile & XP reset flow in local dev mode
    const profRes = await fetch(`${base}/api/profile`);
    assert.equal(profRes.status, 200);
    const resetRes = await fetch(`${base}/api/profile/reset-xp`, { method: 'POST' });
    assert.equal(resetRes.status, 200);
    const resetJson = (await resetRes.json()) as { ok: boolean; profile: { xp: number; level: number } };
    assert.equal(resetJson.ok, true);
    assert.equal(resetJson.profile.xp, 0);
    assert.equal(resetJson.profile.level, 1);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

test('api/index handles Vercel __vercel_path rewrites and vercel.json routes all /api/* traffic to /api/index', async () => {
  const vercelJsonRaw = fs.readFileSync(path.resolve(process.cwd(), 'vercel.json'), 'utf8');
  const vercelConfig = JSON.parse(vercelJsonRaw) as {
    rewrites: Array<{ source: string; destination: string }>;
  };
  assert.ok(
    vercelConfig.rewrites.some(
      (r) => r.source === '/api/(.*)' && r.destination === '/api/index?__vercel_path=$1'
    ),
    'vercel.json must rewrite /api/(.*) to /api/index?__vercel_path=$1'
  );
  assert.ok(
    vercelConfig.rewrites.some((r) => r.destination === '/index.html' && r.source.includes('?!api')),
    'vercel.json SPA fallback must exclude /api'
  );

  for (const [rawUrl, query] of [
    ['/api/index?__vercel_path=status', { __vercel_path: 'status' }],
    ['/api/index?__vercel_path=vocabulary&type=sinonim', { __vercel_path: 'vocabulary', type: 'sinonim' }],
    ['/api/index?__vercel_path=learning&moduleCode=A', { __vercel_path: 'learning', moduleCode: 'A' }],
    ['/api/index?__vercel_path=games/leaderboard', { __vercel_path: 'games/leaderboard' }],
    ['/api/index?__vercel_path=categories', { __vercel_path: 'categories' }],
  ] as const) {
    const req = Object.assign(new EventEmitter(), {
      method: 'GET',
      url: rawUrl,
      query,
      headers: {},
    });
    const res = createMockRes();
    await apiIndexHandler(req as never, res as never);
    assert.equal(res.statusCode, 200, `Expected 200 for ${rawUrl}, got ${res.statusCode}: ${res.body}`);
    assert.doesNotThrow(() => JSON.parse(res.body));
  }
});

test('AI grounding helpers prioritize real target words, enforce time budget, and set low-latency thinkingLevel', async () => {
  const candidates = extractCandidateLookupTerms(
    'Apa perbedaan sinonim kata "pintar" dan "bijaksana" beserta contohnya?'
  );
  assert.deepEqual(candidates, ['pintar', 'bijaksana']);

  // Verify slow external lookups are strictly capped by maxBudgetMs without stalling
  const startedAt = Date.now();
  const slowResult = await resolveFastDictionaryGrounding(
    ['lambat'],
    () =>
      new Promise((resolve) => {
        const t = setTimeout(() => resolve(null), 400);
        t.unref();
      }),
    80
  );
  const elapsed = Date.now() - startedAt;
  assert.equal(slowResult, null);
  assert.ok(elapsed < 250, `Expected time-capped grounding (<250ms), got ${elapsed}ms`);

  // Verify parallel lookup returns the found entry promptly even when the other candidate fails slowly
  const parallelFound = await resolveFastDictionaryGrounding(
    ['tidak-ada', 'karunia'],
    async (word) => {
      if (word === 'tidak-ada') {
        return {
          status: 'not_found',
          query: word,
          entry: null,
          suggestions: [],
          message: '',
          source: {
            providerId: 'kamusdaring',
            providerName: 'KamusDaringProvider',
            displayName: 'KamusDaring',
            sourceUrl: 'https://kamusdaring.web.id',
            apiUrl: 'https://kamusdaring.web.id/v1',
            docsUrl: 'https://kamusdaring.web.id/v1/docs',
            isOfficialBadanBahasa: false,
            disclaimer: '',
          },
          cacheStatus: 'fresh',
        };
      }
      return {
        status: 'found',
        query: word,
        entry: {
          headword: 'karunia',
          slug: 'karunia',
          syllables: 'ka·ru·ni·a',
          pronunciation: null,
          etymology: null,
          rootWord: null,
          wordClasses: ['nomina'],
          domains: [],
          registers: [],
          originLanguages: [],
          senses: [
            {
              number: 1,
              wordClass: 'nomina',
              domain: null,
              definition: 'pemberian dari Tuhan',
              examples: [],
            },
          ],
          relations: [],
          rhymes: [],
          synonyms: [],
          correction: null,
          meta: null,
          source: {
            providerId: 'kamusdaring',
            providerName: 'KamusDaringProvider',
            displayName: 'KamusDaring',
            sourceUrl: 'https://kamusdaring.web.id',
            apiUrl: 'https://kamusdaring.web.id/v1',
            docsUrl: 'https://kamusdaring.web.id/v1/docs',
            isOfficialBadanBahasa: false,
            disclaimer: '',
          },
          retrievedAt: new Date().toISOString(),
          expiresAt: new Date(Date.now() + 60_000).toISOString(),
          cacheHit: false,
        },
        suggestions: [],
        message: '',
        source: {
          providerId: 'kamusdaring',
          providerName: 'KamusDaringProvider',
          displayName: 'KamusDaring',
          sourceUrl: 'https://kamusdaring.web.id',
          apiUrl: 'https://kamusdaring.web.id/v1',
          docsUrl: 'https://kamusdaring.web.id/v1/docs',
          isOfficialBadanBahasa: false,
          disclaimer: '',
        },
        cacheStatus: 'fresh',
      };
    },
    300
  );
  assert.equal(parallelFound?.headword, 'karunia');

  assert.deepEqual(buildGeminiThinkingConfig('gemini-4-hydrogen'), {
    thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
  });
  assert.deepEqual(buildGeminiThinkingConfig('gemini-3.1-flash-lite'), {
    thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
  });
});

test('SEO routes (sitemap.xml, robots.txt, Google Search Console verification) work via Vercel rewrites and ignore localhost APP_URL in prod', async () => {
  assert.equal(
    resolveCanonicalBaseUrl(
      {
        headers: {
          'x-forwarded-proto': 'https',
          'x-forwarded-host': 'eduzone-kamus.vercel.app',
        },
      },
      'http://localhost:3000'
    ),
    'https://eduzone-kamus.vercel.app'
  );

  assert.deepEqual(
    extractGoogleVerificationToken('<meta name="google-site-verification" content="AbCdEfGh123456" />'),
    { metaToken: 'AbCdEfGh123456', htmlFilename: null }
  );
  assert.deepEqual(extractGoogleVerificationToken('google1234abcd5678.html'), {
    metaToken: null,
    htmlFilename: 'google1234abcd5678.html',
  });

  const vercelConfig = JSON.parse(
    fs.readFileSync(path.resolve(process.cwd(), 'vercel.json'), 'utf8')
  ) as { rewrites: Array<{ source: string; destination: string }> };

  assert.ok(
    vercelConfig.rewrites.some(
      (r) => r.source === '/sitemap.xml' && r.destination === '/api/index?__vercel_path=sitemap.xml'
    )
  );
  assert.ok(
    vercelConfig.rewrites.some(
      (r) => r.source === '/robots.txt' && r.destination === '/api/index?__vercel_path=robots.txt'
    )
  );
  const spaFallback = vercelConfig.rewrites.find((r) => r.destination === '/index.html');
  assert.ok(spaFallback?.source.includes('sitemap\\.xml'));
  assert.ok(spaFallback?.source.includes('robots\\.txt'));

  // Test robots.txt and sitemap.xml served through api/index Vercel handler
  const robotsReq = Object.assign(new EventEmitter(), {
    method: 'GET',
    url: '/api/index?__vercel_path=robots.txt',
    query: { __vercel_path: 'robots.txt' },
    headers: {
      'x-forwarded-proto': 'https',
      'x-forwarded-host': 'eduzone-kamus.vercel.app',
    },
  });
  const robotsRes = createMockRes();
  await apiIndexHandler(robotsReq as never, robotsRes as never);
  assert.equal(robotsRes.statusCode, 200);
  assert.match(robotsRes.body, /Sitemap:\s*https:\/\/eduzone-kamus\.vercel\.app\/sitemap\.xml/);

  const sitemapReq = Object.assign(new EventEmitter(), {
    method: 'GET',
    url: '/api/index?__vercel_path=sitemap.xml',
    query: { __vercel_path: 'sitemap.xml' },
    headers: {
      'x-forwarded-proto': 'https',
      'x-forwarded-host': 'eduzone-kamus.vercel.app',
    },
  });
  const sitemapRes = createMockRes();
  await apiIndexHandler(sitemapReq as never, sitemapRes as never);
  assert.equal(sitemapRes.statusCode, 200);
  assert.match(sitemapRes.headers['content-type'] || '', /application\/xml/);
  assert.match(sitemapRes.body, /<loc>https:\/\/eduzone-kamus\.vercel\.app\/bank-kosakata<\/loc>/);
  assert.match(sitemapRes.body, /<loc>https:\/\/eduzone-kamus\.vercel\.app\/kamus\/karunia<\/loc>/);

  // Test dynamic HTML verification file via GOOGLE_SITE_VERIFICATION env var
  const prevVerif = process.env.GOOGLE_SITE_VERIFICATION;
  process.env.GOOGLE_SITE_VERIFICATION = 'google99887766aabb.html';
  try {
    const verifReq = Object.assign(new EventEmitter(), {
      method: 'GET',
      url: '/api/index?__vercel_path=google99887766aabb.html',
      query: { __vercel_path: 'google99887766aabb.html' },
      headers: {},
    });
    const verifRes = createMockRes();
    await apiIndexHandler(verifReq as never, verifRes as never);
    assert.equal(verifRes.statusCode, 200);
    assert.equal(verifRes.body, 'google-site-verification: google99887766aabb.html');
  } finally {
    if (prevVerif === undefined) {
      delete process.env.GOOGLE_SITE_VERIFICATION;
    } else {
      process.env.GOOGLE_SITE_VERIFICATION = prevVerif;
    }
  }
});



