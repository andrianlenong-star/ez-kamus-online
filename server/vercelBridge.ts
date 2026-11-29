import type { IncomingMessage, ServerResponse } from 'http';
import type { Request, Response } from 'express';
import { createApp } from './app.js';

export interface VercelBridgeRequest extends IncomingMessage {
  query?: Record<string, string | string[] | undefined>;
  body?: unknown;
}

export interface VercelBridgeResponse extends ServerResponse {
  status?: (code: number) => VercelBridgeResponse;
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

function parsePathSegments(raw: string | string[] | undefined): string[] {
  if (Array.isArray(raw)) {
    return raw
      .flatMap((part) => String(part || '').split('/'))
      .map((s) => s.trim())
      .filter(Boolean);
  }
  if (typeof raw === 'string' && raw.trim()) {
    return raw
      .split('/')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

export function normalizeVercelRequestUrl(req: VercelBridgeRequest): string {
  const rawUrl = req.url || '/api';
  let parsed: URL;
  try {
    parsed = new URL(rawUrl, 'http://localhost');
  } catch {
    const [pathPart, queryPart = ''] = rawUrl.split('?');
    parsed = new URL(
      `http://localhost${pathPart?.startsWith('/') ? pathPart : `/${pathPart || 'api'}`}`
    );
    if (queryPart) {
      parsed.search = `?${queryPart}`;
    }
  }

  let pathname = parsed.pathname || '/api';

  const vercelPathQuery = parsePathSegments(req.query?.__vercel_path);
  const vercelPathSearch = parsed.searchParams.getAll('__vercel_path');
  const vercelPathSegments =
    vercelPathQuery.length > 0 ? vercelPathQuery : parsePathSegments(vercelPathSearch);

  const querySlug = parsePathSegments(req.query?.slug);
  const urlSlugParam = parsed.searchParams.getAll('slug');
  const slugSegments = querySlug.length > 0 ? querySlug : parsePathSegments(urlSlugParam);

  const isPlaceholderPath =
    pathname === '/api' ||
    pathname === '/api/' ||
    pathname === '/api/index' ||
    pathname === '/api/index.ts' ||
    pathname === '/api/[...slug]' ||
    pathname === '/api/%5B...slug%5D' ||
    pathname === '/[...slug]' ||
    pathname === '/%5B...slug%5D';

  if (vercelPathSegments.length > 0 && (isPlaceholderPath || pathname === '/')) {
    pathname = `/api/${vercelPathSegments.map((seg) => encodeURIComponent(seg)).join('/')}`;
  } else if (isPlaceholderPath && slugSegments.length > 0) {
    pathname = `/api/${slugSegments.map((seg) => encodeURIComponent(seg)).join('/')}`;
  } else if (isPlaceholderPath) {
    pathname = '/api';
  } else if (!pathname.startsWith('/api')) {
    pathname = pathname.startsWith('/') ? `/api${pathname}` : `/api/${pathname}`;
  }

  // Strip synthetic rewrite query params while preserving all real query params
  if (req.query?.__vercel_path !== undefined || parsed.searchParams.has('__vercel_path')) {
    parsed.searchParams.delete('__vercel_path');
  }
  if (req.query?.slug !== undefined || isPlaceholderPath) {
    parsed.searchParams.delete('slug');
  }

  const remainingQuery = parsed.searchParams.toString();
  return remainingQuery ? `${pathname}?${remainingQuery}` : pathname;
}

export function createVercelExpressHandler() {
  return function handler(
    req: VercelBridgeRequest,
    res: VercelBridgeResponse
  ): Promise<void> {
    const app = getExpressApp();
    req.url = normalizeVercelRequestUrl(req);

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
  };
}
