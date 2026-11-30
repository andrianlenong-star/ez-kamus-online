import { GAME_CATALOG } from '../src/data/seedGames.js';

export interface CanonicalRequestLike {
  protocol?: string;
  headers?: Record<string, string | string[] | undefined>;
  get?: (name: string) => string | undefined;
}

function readHeader(req: CanonicalRequestLike, name: string): string {
  const fromGet = typeof req.get === 'function' ? req.get(name) : undefined;
  if (typeof fromGet === 'string' && fromGet.trim()) {
    return fromGet.trim();
  }
  const raw = req.headers?.[name.toLowerCase()];
  if (Array.isArray(raw)) return String(raw[0] || '').trim();
  return typeof raw === 'string' ? raw.trim() : '';
}

function isLocalHostname(urlOrHost: string): boolean {
  return /\b(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?\b/i.test(urlOrHost);
}

export function resolveCanonicalBaseUrl(
  req: CanonicalRequestLike,
  appUrlEnv = process.env.APP_URL
): string {
  const forwardedHost = readHeader(req, 'x-forwarded-host').split(',')[0]?.trim();
  const host = forwardedHost || readHeader(req, 'host');
  const forwardedProto = readHeader(req, 'x-forwarded-proto').split(',')[0]?.trim();
  const proto = forwardedProto || req.protocol || (host && !isLocalHostname(host) ? 'https' : 'http');

  // Always match the actual public host requested by Search Console / Googlebot
  if (host && !isLocalHostname(host)) {
    return `${proto}://${host}`.replace(/\/+$/, '');
  }

  const trimmedEnv = (appUrlEnv || '').trim().replace(/\/+$/, '');
  if (trimmedEnv && /^https?:\/\//i.test(trimmedEnv) && !isLocalHostname(trimmedEnv)) {
    return trimmedEnv;
  }

  if (host) {
    return `${proto}://${host}`.replace(/\/+$/, '');
  }

  if (trimmedEnv && /^https?:\/\//i.test(trimmedEnv)) {
    return trimmedEnv;
  }

  return 'http://localhost:3000';
}

export function extractGoogleVerificationToken(rawInput?: string | null): {
  metaToken: string | null;
  htmlFilename: string | null;
} {
  const raw = (rawInput || '').trim().replace(/^["']+|["']+$/g, '').trim();
  if (!raw) {
    return { metaToken: null, htmlFilename: null };
  }

  // Case 1: Full HTML meta tag pasted, e.g. <meta name="google-site-verification" content="XYZ" />
  const metaMatch = raw.match(/content\s*=\s*["']([a-zA-Z0-9_=-]{8,128})["']/i);
  if (metaMatch?.[1]) {
    return { metaToken: metaMatch[1], htmlFilename: null };
  }

  // Case 2: HTML verification file name or content, e.g. "google1234abcd.html" or "google-site-verification: google1234abcd.html"
  const fileMatch = raw.match(/\b(google[a-zA-Z0-9_-]{4,80}\.html)\b/i);
  if (fileMatch?.[1]) {
    return { metaToken: null, htmlFilename: fileMatch[1] };
  }

  // Case 3: DNS TXT prefix pasted accidentally, e.g. "google-site-verification=XYZ"
  const dnsMatch = raw.match(/^google-site-verification\s*=\s*([a-zA-Z0-9_=-]{8,128})$/i);
  if (dnsMatch?.[1]) {
    return { metaToken: dnsMatch[1], htmlFilename: null };
  }

  // Case 4: Plain verification token (no spaces/HTML tags)
  if (/^[a-zA-Z0-9_=-]{8,128}$/.test(raw)) {
    return { metaToken: raw, htmlFilename: null };
  }

  return { metaToken: null, htmlFilename: null };
}

export function buildRobotsTxt(baseUrl: string): string {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /profil',
    'Disallow: /reset-password',
    'Disallow: /favorit',
    'Disallow: /api/',
    `Sitemap: ${cleanBase}/sitemap.xml`,
    '',
  ].join('\n');
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function buildSitemapXml(
  baseUrl: string,
  popularSlugs: readonly string[]
): string {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const todayIso = new Date().toISOString().slice(0, 10);

  const staticRoutes: Array<{ path: string; changefreq: string; priority: string }> = [
    { path: '/', changefreq: 'daily', priority: '1.0' },
    { path: '/kamus', changefreq: 'daily', priority: '0.9' },
    { path: '/jelajahi', changefreq: 'weekly', priority: '0.8' },
    { path: '/bank-kosakata', changefreq: 'weekly', priority: '0.9' },
    { path: '/bank-kosakata/sinonim', changefreq: 'weekly', priority: '0.8' },
    { path: '/bank-kosakata/antonim', changefreq: 'weekly', priority: '0.8' },
    { path: '/bank-kosakata/peribahasa', changefreq: 'weekly', priority: '0.8' },
    { path: '/bank-kosakata/idiom', changefreq: 'weekly', priority: '0.8' },
    { path: '/pembelajaran', changefreq: 'weekly', priority: '0.8' },
    { path: '/permainan', changefreq: 'weekly', priority: '0.8' },
    ...GAME_CATALOG.map((g) => ({
      path: `/permainan/${encodeURIComponent(g.gameType)}`,
      changefreq: 'monthly',
      priority: '0.7',
    })),
    ...popularSlugs.map((slug) => ({
      path: `/kamus/${encodeURIComponent(slug)}`,
      changefreq: 'monthly',
      priority: '0.7',
    })),
  ];

  const urlNodes = staticRoutes
    .map(
      (item) =>
        `<url><loc>${escapeXml(`${cleanBase}${item.path}`)}</loc><lastmod>${todayIso}</lastmod><changefreq>${item.changefreq}</changefreq><priority>${item.priority}</priority></url>`
    )
    .join('');

  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urlNodes}</urlset>`;
}
