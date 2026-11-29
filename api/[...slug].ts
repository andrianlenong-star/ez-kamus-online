import type { IncomingMessage, ServerResponse } from 'http';
import type { Request, Response } from 'express';
import { createApp } from '../server/app.js';

export interface VercelCatchAllRequest extends IncomingMessage {
  query?: Record<string, string | string[] | undefined>;
  body?: unknown;
}

export interface VercelCatchAllResponse extends ServerResponse {
  status?: (code: number) => VercelCatchAllResponse;
  json?: (body: unknown) => void;
  send?: (body: unknown) => void;
}

let cachedApp: ReturnType<typeof createApp> | null = null;

function getExpressApp(): ReturnType<typeof createApp> {
  if (!cachedApp) {
    cachedApp = createApp();
  }
  return cachedApp;
}

function parseSlugSegments(rawSlug: string | string[] | undefined): string[] {
  if (Array.isArray(rawSlug)) {
    return rawSlug
      .flatMap((part) => String(part || '').split('/'))
      .map((s) => s.trim())
      .filter(Boolean);
  }
  if (typeof rawSlug === 'string' && rawSlug.trim()) {
    return rawSlug
      .split('/')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

export function normalizeVercelCatchAllUrl(req: VercelCatchAllRequest): string {
  const rawUrl = req.url || '/api';
  let parsed: URL;
  try {
    parsed = new URL(rawUrl, 'http://localhost');
  } catch {
    const [pathPart, queryPart = ''] = rawUrl.split('?');
    parsed = new URL(`http://localhost${pathPart?.startsWith('/') ? pathPart : `/${pathPart || 'api'}`}`);
    if (queryPart) {
      parsed.search = `?${queryPart}`;
    }
  }

  let pathname = parsed.pathname || '/api';
  const querySlug = parseSlugSegments(req.query?.slug);
  const urlSlugParam = parsed.searchParams.getAll('slug');
  const paramSlug = urlSlugParam.length > 0 ? parseSlugSegments(urlSlugParam) : [];
  const slugSegments = querySlug.length > 0 ? querySlug : paramSlug;

  const isPlaceholderPath =
    pathname === '/api' ||
    pathname === '/api/' ||
    pathname === '/api/[...slug]' ||
    pathname === '/api/%5B...slug%5D' ||
    pathname === '/[...slug]' ||
    pathname === '/%5B...slug%5D';

  if (isPlaceholderPath && slugSegments.length > 0) {
    pathname = `/api/${slugSegments.map((seg) => encodeURIComponent(seg)).join('/')}`;
  } else if (!pathname.startsWith('/api')) {
    pathname = pathname.startsWith('/') ? `/api${pathname}` : `/api/${pathname}`;
  }

  // Strip Vercel's synthetic catch-all `slug` query param while preserving all real query params
  if (req.query?.slug !== undefined || isPlaceholderPath) {
    parsed.searchParams.delete('slug');
  }

  const remainingQuery = parsed.searchParams.toString();
  return remainingQuery ? `${pathname}?${remainingQuery}` : pathname;
}

export default function handler(
  req: VercelCatchAllRequest,
  res: VercelCatchAllResponse
): Promise<void> {
  const app = getExpressApp();
  req.url = normalizeVercelCatchAllUrl(req);

  return new Promise<void>((resolve) => {
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      resolve();
    };

    res.once('finish', done);
    res.once('close', done);

    try {
      app(req as unknown as Request, res as unknown as Response, (err?: unknown) => {
        if (!res.headersSent) {
          if (err) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(
              JSON.stringify({
                error: (err as Error)?.message || 'Terjadi kesalahan internal pada server API.',
              })
            );
          } else {
            res.statusCode = 404;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(
              JSON.stringify({
                error: `Endpoint API tidak ditemukan (${req.method || 'GET'} ${req.url}).`,
                code: 'API_ROUTE_NOT_FOUND',
              })
            );
          }
        }
        done();
      });
    } catch (err) {
      if (!res.headersSent) {
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(
          JSON.stringify({
            error: (err as Error)?.message || 'Terjadi kesalahan internal pada server API.',
          })
        );
      }
      done();
    }
  });
}
