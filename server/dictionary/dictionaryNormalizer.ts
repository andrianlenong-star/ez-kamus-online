import { slugifyWord } from '../../src/utils/dictionaryEngine.js';
import type {
  DictionaryEntry,
  DictionaryRelation,
  DictionaryRhyme,
  DictionarySearchItem,
  DictionarySense,
  DictionarySource,
} from '../../src/types/kamus';

export function stripHtmlTags(input: string): string {
  return input
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeSearchQuery(rawQuery: string): string {
  // Collapse whitespace, strip ASCII control chars, keep letters/digits/spaces/hyphens/apostrophes
  const collapsed = rawQuery
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return collapsed.slice(0, 80);
}

export function normalizeWordSlug(rawInput: string): string {
  const clean = normalizeSearchQuery(rawInput);
  if (!clean) return '';
  return slugifyWord(clean).slice(0, 80);
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    .map((item) => stripHtmlTags(item));
}

export function normalizeKamusDaringSearchResponse(
  rawBody: unknown,
  limit = 10
): DictionarySearchItem[] | null {
  const rawItems = (rawBody as { data?: unknown })?.data;
  if (!Array.isArray(rawItems)) return null;

  return rawItems
    .filter(
      (item): item is Record<string, unknown> =>
        Boolean(item) &&
        typeof (item as Record<string, unknown>).slug === 'string' &&
        typeof (item as Record<string, unknown>).headword === 'string'
    )
    .slice(0, Math.max(1, Math.min(15, limit)))
    .map((item) => ({
      slug: String(item.slug).trim(),
      headword: stripHtmlTags(String(item.headword)),
      syllables:
        typeof item.syllables === 'string' && item.syllables.trim()
          ? stripHtmlTags(item.syllables)
          : stripHtmlTags(String(item.headword)),
      match: typeof item.match === 'string' ? item.match : 'exact',
      note: typeof item.note === 'string' && item.note.trim() ? stripHtmlTags(item.note) : null,
      preview: typeof item.preview === 'string' ? stripHtmlTags(item.preview) : '',
    }));
}

export function normalizeKamusDaringEntryResponse(
  rawBody: unknown,
  requestedSlug: string,
  source: DictionarySource,
  retrievedAt: string,
  baseWebUrl = 'https://kamusdaring.web.id'
): DictionaryEntry | null {
  const payload = rawBody as {
    data?: Record<string, unknown>;
    links?: { web?: unknown; self?: unknown };
    meta?: { source?: unknown; version?: unknown } | null;
  };

  const d = payload?.data;
  if (!d || typeof d.headword !== 'string' || !Array.isArray(d.senses)) {
    return null;
  }

  const headword = stripHtmlTags(d.headword);
  const resolvedSlug =
    typeof d.slug === 'string' && d.slug.trim() ? d.slug.trim() : requestedSlug;

  const cleanBaseWeb = baseWebUrl.replace(/\/v1\/?$/, '').replace(/\/$/, '');
  const sourceUrl =
    typeof payload.links?.web === 'string' && payload.links.web.startsWith('http')
      ? payload.links.web
      : `${cleanBaseWeb}/${encodeURIComponent(resolvedSlug)}`;
  const apiUrl =
    typeof payload.links?.self === 'string' && payload.links.self.startsWith('http')
      ? payload.links.self
      : `${cleanBaseWeb}/v1/words/${encodeURIComponent(resolvedSlug)}`;

  const wordClasses = asStringArray(d.wordClasses);
  const domains = asStringArray(d.domains);
  const registers = asStringArray(d.registers);
  const originLanguages = asStringArray(d.originLanguages);

  const senses: DictionarySense[] = (d.senses as Array<Record<string, unknown>>)
    .filter((s) => typeof s?.definition === 'string' && s.definition.trim().length > 0)
    .slice(0, 15)
    .map((s, idx) => ({
      number: typeof s.number === 'number' ? s.number : idx + 1,
      wordClass: typeof s.wordClass === 'string' && s.wordClass.trim() ? stripHtmlTags(s.wordClass) : null,
      domain: typeof s.domain === 'string' && s.domain.trim() ? stripHtmlTags(s.domain) : null,
      definition: stripHtmlTags(String(s.definition)),
      examples: Array.isArray(s.examples)
        ? s.examples
            .filter((ex): ex is string => typeof ex === 'string' && ex.trim().length > 0)
            .slice(0, 4)
            .map((ex) => stripHtmlTags(ex))
        : [],
    }));

  const relations: DictionaryRelation[] = Array.isArray(d.relations)
    ? (d.relations as Array<Record<string, unknown>>)
        .filter((r) => typeof r?.word === 'string' && typeof r?.slug === 'string')
        .slice(0, 20)
        .map((r) => ({
          slug: String(r.slug).trim(),
          word: stripHtmlTags(String(r.word)),
          relation: typeof r.relation === 'string' ? r.relation : 'related',
        }))
    : [];

  const rhymes: DictionaryRhyme[] = Array.isArray(d.rhymes)
    ? (d.rhymes as Array<Record<string, unknown>>)
        .filter((r) => typeof r?.headword === 'string' && typeof r?.slug === 'string')
        .slice(0, 12)
        .map((r) => ({
          slug: String(r.slug).trim(),
          headword: stripHtmlTags(String(r.headword)),
          syllables:
            typeof r.syllables === 'string' && r.syllables.trim()
              ? stripHtmlTags(r.syllables)
              : stripHtmlTags(String(r.headword)),
        }))
    : [];

  const rootObj = d.root as { word?: unknown } | string | null | undefined;
  const rootWord =
    typeof rootObj === 'string' && rootObj.trim()
      ? stripHtmlTags(rootObj)
      : rootObj && typeof rootObj === 'object' && typeof rootObj.word === 'string' && rootObj.word.trim()
        ? stripHtmlTags(rootObj.word)
        : null;

  const rawCorr = d.correction as Record<string, unknown> | null | undefined;
  const correction =
    rawCorr && typeof rawCorr.canonical === 'string' && typeof rawCorr.input === 'string'
      ? {
          type: typeof rawCorr.type === 'string' ? rawCorr.type : 'correction',
          input: stripHtmlTags(rawCorr.input),
          canonical: stripHtmlTags(rawCorr.canonical),
        }
      : null;

  const meta =
    payload.meta &&
    (typeof payload.meta.source === 'string' || typeof payload.meta.version === 'string')
      ? {
          source: typeof payload.meta.source === 'string' ? payload.meta.source : null,
          version: typeof payload.meta.version === 'string' ? payload.meta.version : null,
        }
      : null;

  return {
    slug: resolvedSlug,
    headword,
    syllables:
      typeof d.syllables === 'string' && d.syllables.trim()
        ? stripHtmlTags(d.syllables)
        : headword,
    pronunciation:
      typeof d.pronunciation === 'string' && d.pronunciation.trim()
        ? stripHtmlTags(d.pronunciation)
        : null,
    etymology:
      typeof d.etymology === 'string' && d.etymology.trim()
        ? stripHtmlTags(d.etymology)
        : null,
    rootWord,
    wordClasses,
    domains,
    registers,
    originLanguages,
    senses,
    relations,
    rhymes,
    synonyms: relations
      .filter((r) => r.relation === 'synonym' || r.relation === 'variant')
      .map((r) => r.word),
    correction,
    meta,
    source: {
      ...source,
      sourceUrl,
      apiUrl,
    },
    retrievedAt,
    expiresAt: retrievedAt,
    cacheHit: false,
  };
}
