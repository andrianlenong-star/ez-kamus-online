import { Router, type Request, type Response } from 'express';
import type { AppSettingsState, DictionaryEntry, DictionarySearchItem } from '../../src/types/kamus.js';
import { DictionaryService } from './dictionaryService.js';
import {
  entryToSearchItem,
  generateDictionaryFallbackWithGemini,
  lookupWordInSupabase,
  searchInstantFallbackSuggestions,
  searchWordsInSupabase,
} from './dictionaryFallback.js';

interface DictionaryControllerDeps {
  dictionaryService: DictionaryService;
  getSettings: () => Promise<AppSettingsState>;
  recordSearchTerm?: (req: Request, term: string) => Promise<void>;
}

const CURATED_FEATURED_SLUGS = [
  'karunia',
  'integritas',
  'literasi',
  'gotong-royong',
  'pendidikan',
  'kreativitas',
];

export function createDictionaryRouter(deps: DictionaryControllerDeps): Router {
  const router = Router();
  const { dictionaryService, getSettings, recordSearchTerm } = deps;

  router.get('/', async (req: Request, res: Response) => {
    const action = String(req.query.action || '').trim().toLowerCase();
    const q = String(req.query.q || '').trim();
    const slugOrWord = String(req.query.slug || req.query.word || '').trim();

    if (action === 'featured') {
      req.url = '/featured';
      router(req, res, () => {
        res.status(200).json({ popularQueries: [], dailyEntry: null, status: 'not_found' });
      });
      return;
    }
    if (action === 'suggest') {
      req.url = `/suggest?q=${encodeURIComponent(q)}`;
      router(req, res, () => {
        res.status(200).json({ suggestions: [], didYouMean: [] });
      });
      return;
    }
    if (slugOrWord && !q) {
      req.url = `/words/${encodeURIComponent(slugOrWord)}`;
      router(req, res, () => {
        res.status(404).json({ status: 'not_found', entry: null });
      });
      return;
    }
    if (q) {
      const limit = String(req.query.limit || '8');
      req.url = `/search?q=${encodeURIComponent(q)}&limit=${encodeURIComponent(limit)}`;
      router(req, res, () => {
        res.status(200).json({ status: 'not_found', query: q, items: [], entry: null });
      });
      return;
    }

    res.status(200).json({
      status: 'not_found',
      query: '',
      items: [],
      entry: null,
      message: 'Masukkan kata kunci pencarian pada parameter q.',
    });
  });

  router.get('/search', async (req: Request, res: Response) => {
    try {
      const q = String(req.query.q || '');
      const limit = Math.max(1, Math.min(12, Number(req.query.limit || 8)));
      const settings = await getSettings();

      const searchOutcome = await dictionaryService.searchWords(q, {
        limit,
        settings,
      });

      if (q.trim().length >= 2 && recordSearchTerm) {
        recordSearchTerm(req, q.trim()).catch(() => {});
      }

      if (searchOutcome.status === 'ok' && searchOutcome.items.length > 0) {
        let primaryEntry: DictionaryEntry | null = null;
        const exactHit = searchOutcome.items.find(
          (item) =>
            item.match === 'exact' ||
            item.match === 'baku_redirect' ||
            item.headword.toLowerCase() === searchOutcome.query.toLowerCase()
        );
        if (exactHit) {
          const detail = await dictionaryService.lookupWord(exactHit.slug, { settings });
          if (detail.status === 'found') {
            primaryEntry = detail.entry;
          }
        }

        res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
        res.status(200).json({
          ...searchOutcome,
          entry: primaryEntry,
        });
        return;
      }

      // Fallback 1: Supabase local dictionary database
      if (q.trim().length >= 2) {
        const supabaseRes = await searchWordsInSupabase(q, { limit }).catch(() => ({
          items: [],
          exactEntry: null,
        }));
        if (supabaseRes.items.length > 0) {
          res.status(200).json({
            status: 'ok',
            query: searchOutcome.query || q.trim(),
            items: supabaseRes.items,
            entry: supabaseRes.exactEntry,
            message: '',
            source: supabaseRes.exactEntry?.source || searchOutcome.source,
            cacheStatus: 'fresh',
          });
          return;
        }
      }

      // Fallback 2: Gemini AI when KamusDaring failed/timed out/rate-limited
      const upstreamFailed =
        searchOutcome.status === 'error' || searchOutcome.status === 'rate_limited';
      if (upstreamFailed && q.trim().length >= 2) {
        const aiRes = await generateDictionaryFallbackWithGemini(q).catch(() => ({
          entry: null,
          suggestions: [],
        }));
        if (aiRes.entry) {
          const items =
            aiRes.suggestions.length > 0
              ? aiRes.suggestions.slice(0, limit)
              : [entryToSearchItem(aiRes.entry, 'exact')];
          res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
          res.status(200).json({
            status: 'ok',
            query: searchOutcome.query || q.trim(),
            items,
            entry: aiRes.entry,
            message: '',
            source: aiRes.entry.source,
            cacheStatus: aiRes.entry.cacheHit ? 'cache_hit' : 'fresh',
          });
          return;
        }
      }

      res.status(200).json({
        ...searchOutcome,
        status: searchOutcome.status === 'not_found' ? 'not_found' : 'not_found',
        entry: null,
      });
    } catch {
      res.status(200).json({
        status: 'not_found',
        query: String(req.query.q || ''),
        items: [],
        entry: null,
        message: 'Layanan kamus sedang tidak dapat dihubungi. Silakan coba kembali.',
      });
    }
  });

  router.get('/suggest', async (req: Request, res: Response) => {
    try {
      const q = String(req.query.q || '').trim();
      if (q.length < 2) {
        res.status(200).json({ suggestions: [], didYouMean: [] });
        return;
      }

      const settings = await getSettings();
      const searchOutcome = await dictionaryService.searchWords(q, {
        limit: 7,
        settings,
      });

      if (searchOutcome.status === 'ok' && searchOutcome.items.length > 0) {
        const exactAndPrefix: DictionarySearchItem[] = [];
        const typoSuggestions: DictionarySearchItem[] = [];
        for (const item of searchOutcome.items) {
          if (item.match === 'typo_correction') {
            typoSuggestions.push(item);
          } else {
            exactAndPrefix.push(item);
          }
        }
        res.status(200).json({
          suggestions: exactAndPrefix.length > 0 ? exactAndPrefix : searchOutcome.items,
          didYouMean: typoSuggestions,
          source: searchOutcome.source,
          message: searchOutcome.message,
        });
        return;
      }

      // Fast fallback for autocomplete: never block typing on multi-second LLM calls
      const instantItems = searchInstantFallbackSuggestions(q, 7);
      if (instantItems.length > 0) {
        res.setHeader('Cache-Control', 'public, s-maxage=1800, stale-while-revalidate=86400');
        res.status(200).json({
          suggestions: instantItems,
          didYouMean: [],
          source: searchOutcome.source,
          message: '',
        });
        return;
      }

      const supabaseRes = await searchWordsInSupabase(q, { limit: 7 }).catch(() => ({
        items: [],
        exactEntry: null,
      }));
      if (supabaseRes.items.length > 0) {
        res.status(200).json({
          suggestions: supabaseRes.items,
          didYouMean: [],
          source: supabaseRes.exactEntry?.source || searchOutcome.source,
          message: '',
        });
        return;
      }

      res.status(200).json({
        suggestions: [],
        didYouMean: [],
        source: searchOutcome.source,
        message: '',
      });
    } catch {
      res.status(200).json({
        suggestions: [],
        didYouMean: [],
        message: '',
      });
    }
  });

  router.get('/words/:slug', async (req: Request, res: Response) => {
    try {
      const slug = String(req.params.slug || '');
      const settings = await getSettings();
      const outcome = await dictionaryService.lookupWord(slug, { settings });

      if (outcome.status === 'found' && outcome.entry) {
        if (recordSearchTerm) {
          recordSearchTerm(req, outcome.entry.headword).catch(() => {});
        }
        res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
        res.status(200).json(outcome);
        return;
      }

      const supabaseEntry = await lookupWordInSupabase(slug).catch(() => null);
      if (supabaseEntry) {
        if (recordSearchTerm) {
          recordSearchTerm(req, supabaseEntry.headword).catch(() => {});
        }
        res.status(200).json({
          status: 'found',
          query: outcome.query || slug.replace(/-/g, ' '),
          entry: supabaseEntry,
          suggestions: outcome.suggestions || [],
          message: '',
          source: supabaseEntry.source,
          cacheStatus: 'fresh',
        });
        return;
      }

      const readableQuery = (outcome.query || slug).replace(/-/g, ' ').trim();
      const upstreamFailed = outcome.status === 'error' || outcome.status === 'rate_limited';
      if (upstreamFailed && readableQuery.length >= 2) {
        const aiRes = await generateDictionaryFallbackWithGemini(readableQuery).catch(() => ({
          entry: null,
          suggestions: [],
        }));
        if (aiRes.entry) {
          if (recordSearchTerm) {
            recordSearchTerm(req, aiRes.entry.headword).catch(() => {});
          }
          res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
          res.status(200).json({
            status: 'found',
            query: readableQuery,
            entry: aiRes.entry,
            suggestions: aiRes.suggestions.filter((s) => s.slug !== aiRes.entry?.slug),
            message: '',
            source: aiRes.entry.source,
            cacheStatus: aiRes.entry.cacheHit ? 'cache_hit' : 'fresh',
          });
          return;
        }
      }

      res.status(404).json({
        ...outcome,
        status: 'not_found',
        entry: null,
      });
    } catch {
      res.status(200).json({
        status: 'not_found',
        query: String(req.params.slug || ''),
        entry: null,
        suggestions: [],
        message: 'Layanan kamus sedang tidak dapat dihubungi. Silakan coba kembali.',
      });
    }
  });

  router.get('/featured', async (_req: Request, res: Response) => {
    try {
      const settings = await getSettings();
      const dayIndex = Math.floor(Date.now() / 86_400_000) % CURATED_FEATURED_SLUGS.length;
      const todaySlug = CURATED_FEATURED_SLUGS[dayIndex];

      let dailyOutcome = await dictionaryService.lookupWord(todaySlug, { settings });
      if (dailyOutcome.status !== 'found') {
        const sbEntry = await lookupWordInSupabase(todaySlug).catch(() => null);
        if (sbEntry) {
          dailyOutcome = {
            status: 'found',
            query: todaySlug,
            entry: sbEntry,
            suggestions: [],
            message: '',
            source: sbEntry.source,
            cacheStatus: 'fresh',
          };
        }
      }

      const popularQueries = CURATED_FEATURED_SLUGS.map((slug) => ({
        word: slug.replace(/-/g, ' '),
        slug,
      }));

      res.json({
        date: new Date().toISOString().slice(0, 10),
        dailyEntry: dailyOutcome.status === 'found' ? dailyOutcome.entry : null,
        popularQueries,
        source: dailyOutcome.source,
        status: dailyOutcome.status,
      });
    } catch {
      res.json({
        date: new Date().toISOString().slice(0, 10),
        dailyEntry: null,
        popularQueries: CURATED_FEATURED_SLUGS.map((slug) => ({
          word: slug.replace(/-/g, ' '),
          slug,
        })),
        status: 'not_found',
      });
    }
  });

  return router;
}
