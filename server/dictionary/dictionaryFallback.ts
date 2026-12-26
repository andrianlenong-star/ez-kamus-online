import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type {
  DictionaryEntry,
  DictionaryRelation,
  DictionarySearchItem,
  DictionarySense,
  DictionarySource,
} from '../../src/types/kamus.js';
import { SEED_VOCABULARY_BANK } from '../../src/data/seedVocabularyBank.js';
import { slugifyWord } from '../../src/utils/dictionaryEngine.js';
import { isSupabaseCircuitOpen, markSupabaseUnreachable } from '../supabaseAdmin.js';
import { normalizeSearchQuery, normalizeWordSlug, stripHtmlTags } from './dictionaryNormalizer.js';

const GEMINI_FALLBACK_SOURCE: DictionarySource = {
  providerId: 'kamusdaring',
  providerName: 'EduZone AI Kamus (Gemini Fallback)',
  displayName: 'EduZone AI Kamus (Rujukan KBBI/EYD)',
  sourceUrl: 'https://kbbi.kemdikbud.go.id',
  apiUrl: 'https://kamusdaring.web.id/v1',
  docsUrl: 'https://kamusdaring.web.id/v1/docs',
  isOfficialBadanBahasa: false,
  disclaimer:
    'Entri dihasilkan oleh asisten AI EduZone KAMUS sesuai kaidah KBBI/EYD karena layanan kamus eksternal atau basis data lokal tidak tersedia.',
};

const SUPABASE_LOCAL_SOURCE: DictionarySource = {
  providerId: 'kamusdaring',
  providerName: 'Supabase Local Dictionary',
  displayName: 'Basis Data Kamus EduZone KAMUS',
  sourceUrl: 'https://kamusdaring.web.id',
  apiUrl: 'https://kamusdaring.web.id/v1',
  docsUrl: 'https://kamusdaring.web.id/v1/docs',
  isOfficialBadanBahasa: false,
  disclaimer:
    'Disajikan dari basis data kamus terkurasi EduZone KAMUS di Supabase.',
};

interface CachedFallbackRecord {
  entry: DictionaryEntry | null;
  suggestions: DictionarySearchItem[];
  expiresAtMs: number;
}

const geminiFallbackCache = new Map<string, CachedFallbackRecord>();
const inflightGeminiFallbacks = new Map<string, Promise<DictionaryEntry | null>>();
const MAX_FALLBACK_CACHE = 200;
const FALLBACK_CACHE_TTL_MS = 60 * 60_000;

function resolveSafeGeminiModel(raw?: string): string {
  const trimmed = (raw || '').trim();
  if (
    !trimmed ||
    trimmed.startsWith('AQ.') ||
    trimmed.startsWith('AIza') ||
    trimmed.startsWith('sk-') ||
    !/^(models\/)?gemini-[a-z0-9.-]+$/i.test(trimmed)
  ) {
    return 'gemini-3.5-flash-lite';
  }
  return trimmed.replace(/^models\//i, '');
}

function parseJsonSafely<T>(rawText: string): T | null {
  try {
    return JSON.parse(rawText) as T;
  } catch {
    const cleaned = rawText
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
    if (!cleaned || cleaned === rawText) return null;
    try {
      return JSON.parse(cleaned) as T;
    } catch {
      return null;
    }
  }
}

function getSupabaseRestConfig(): { url: string; key: string } | null {
  const url = (process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const key = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    ''
  ).trim();
  if (!url || !url.startsWith('http') || key.length <= 20) {
    return null;
  }
  return { url, key };
}

function mapSupabaseRestRowToEntry(row: Record<string, unknown>): DictionaryEntry | null {
  const headword = typeof row.word === 'string' ? stripHtmlTags(row.word) : '';
  const slug = typeof row.slug === 'string' && row.slug.trim() ? row.slug.trim() : slugifyWord(headword);
  if (!headword || !slug) return null;

  const rawDefs = Array.isArray(row.word_definitions)
    ? (row.word_definitions as Array<Record<string, unknown>>)
    : [];
  const rawExs = Array.isArray(row.word_examples)
    ? (row.word_examples as Array<Record<string, unknown>>)
    : [];
  const rawRels = Array.isArray(row.word_relations)
    ? (row.word_relations as Array<Record<string, unknown>>)
    : [];
  const rawEty = Array.isArray(row.word_etymologies)
    ? (row.word_etymologies[0] as Record<string, unknown> | undefined)
    : (row.word_etymologies as Record<string, unknown> | undefined);

  const examples = rawExs
    .filter((e) => typeof e?.sentence === 'string' && e.sentence.trim().length > 0)
    .slice(0, 4)
    .map((e) => stripHtmlTags(String(e.sentence)));

  const senses: DictionarySense[] = rawDefs
    .filter((d) => typeof d?.definition_text === 'string' && d.definition_text.trim().length > 0)
    .sort((a, b) => Number(a.definition_order || 0) - Number(b.definition_order || 0))
    .slice(0, 10)
    .map((d, idx) => ({
      number: typeof d.definition_order === 'number' ? d.definition_order : idx + 1,
      wordClass:
        typeof d.part_of_speech === 'string' && d.part_of_speech.trim()
          ? stripHtmlTags(d.part_of_speech)
          : typeof row.part_of_speech === 'string' && row.part_of_speech.trim()
            ? stripHtmlTags(row.part_of_speech)
            : null,
      domain:
        typeof d.usage_label === 'string' && d.usage_label.trim()
          ? stripHtmlTags(d.usage_label)
          : null,
      definition: stripHtmlTags(String(d.definition_text)),
      examples: idx === 0 ? examples : [],
    }));

  if (senses.length === 0) return null;

  const relations: DictionaryRelation[] = [];
  const synonyms: string[] = [];

  for (const r of rawRels) {
    const targetWord = typeof r?.target_word === 'string' ? stripHtmlTags(r.target_word) : '';
    const relType = typeof r?.relation_type === 'string' ? r.relation_type : 'related';
    if (!targetWord) continue;
    if (relType === 'synonym') synonyms.push(targetWord);
    relations.push({
      slug: slugifyWord(targetWord),
      word: targetWord,
      relation: relType,
    });
  }

  if (Array.isArray(row.derived_words)) {
    for (const dw of row.derived_words) {
      if (typeof dw === 'string' && dw.trim()) {
        const cleanDw = stripHtmlTags(dw);
        relations.push({
          slug: slugifyWord(cleanDw),
          word: cleanDw,
          relation: 'derived',
        });
      }
    }
  }

  const nowIso = new Date().toISOString();
  const wordClassStr = typeof row.part_of_speech === 'string' ? stripHtmlTags(row.part_of_speech) : '';
  const etymologyStr =
    rawEty && typeof rawEty.historical_note === 'string' && rawEty.historical_note.trim()
      ? stripHtmlTags(rawEty.historical_note)
      : null;

  return {
    slug,
    headword,
    syllables:
      typeof row.syllables === 'string' && row.syllables.trim()
        ? stripHtmlTags(row.syllables)
        : headword,
    pronunciation:
      typeof row.pronunciation === 'string' && row.pronunciation.trim()
        ? stripHtmlTags(row.pronunciation)
        : null,
    etymology: etymologyStr,
    rootWord: typeof row.root_word === 'string' && row.root_word.trim() ? stripHtmlTags(row.root_word) : null,
    wordClasses: wordClassStr ? [wordClassStr] : [],
    domains: typeof row.category_name === 'string' && row.category_name.trim() ? [stripHtmlTags(row.category_name)] : [],
    registers: [],
    originLanguages:
      rawEty && typeof rawEty.origin_language === 'string' && rawEty.origin_language.trim()
        ? [stripHtmlTags(rawEty.origin_language)]
        : [],
    senses,
    relations: relations.slice(0, 20),
    rhymes: [],
    synonyms,
    correction: null,
    meta: { source: 'EduZone KAMUS (Supabase)', version: null },
    source: {
      ...SUPABASE_LOCAL_SOURCE,
      sourceUrl: `https://kamusdaring.web.id/${encodeURIComponent(slug)}`,
    },
    retrievedAt: nowIso,
    expiresAt: new Date(Date.now() + 60 * 60_000).toISOString(),
    cacheHit: false,
  };
}

export async function lookupWordInSupabase(
  rawQueryOrSlug: string,
  opts?: { fetchFn?: typeof fetch; timeoutMs?: number }
): Promise<DictionaryEntry | null> {
  if (!opts?.fetchFn && isSupabaseCircuitOpen()) return null;
  const cfg = getSupabaseRestConfig();
  if (!cfg) return null;

  const clean = normalizeSearchQuery(rawQueryOrSlug);
  const slug = normalizeWordSlug(clean);
  if (clean.length < 2 || !slug) return null;

  const fetchFn = opts?.fetchFn || fetch;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), opts?.timeoutMs ?? 1200);

  try {
    const safeClean = clean.replace(/[(),*]/g, '');
    const selectCols =
      'id,word,slug,pronunciation,syllables,part_of_speech,root_word,derived_words,category_name,verification_status,' +
      'word_definitions(definition_order,part_of_speech,definition_text,usage_label),' +
      'word_relations(relation_type,target_word),' +
      'word_examples(sentence,context_label),' +
      'word_etymologies(origin_language,historical_note)';
    const params = new URLSearchParams({
      select: selectCols,
      verification_status: 'in.(published,verified)',
      or: `(slug.eq.${slug},word.ilike.${safeClean})`,
      limit: '1',
    });

    const res = await fetchFn(`${cfg.url}/rest/v1/words?${params.toString()}`, {
      method: 'GET',
      headers: {
        apikey: cfg.key,
        Authorization: `Bearer ${cfg.key}`,
        Accept: 'application/json',
      },
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const rawText = await res.text();
    const rows = parseJsonSafely<Array<Record<string, unknown>>>(rawText);
    if (!Array.isArray(rows) || rows.length === 0) return null;
    return mapSupabaseRestRowToEntry(rows[0]);
  } catch {
    if (!opts?.fetchFn) markSupabaseUnreachable();
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function searchWordsInSupabase(
  rawQuery: string,
  opts?: { limit?: number; fetchFn?: typeof fetch; timeoutMs?: number }
): Promise<{ items: DictionarySearchItem[]; exactEntry: DictionaryEntry | null }> {
  if (!opts?.fetchFn && isSupabaseCircuitOpen()) return { items: [], exactEntry: null };
  const cfg = getSupabaseRestConfig();
  if (!cfg) return { items: [], exactEntry: null };

  const clean = normalizeSearchQuery(rawQuery);
  const slug = normalizeWordSlug(clean);
  if (clean.length < 2) return { items: [], exactEntry: null };

  const limit = Math.max(1, Math.min(12, opts?.limit ?? 8));
  const fetchFn = opts?.fetchFn || fetch;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), opts?.timeoutMs ?? 1200);

  try {
    const safePattern = clean.replace(/[(),*%]/g, '');
    const safeSlugPattern = slug.replace(/[(),*%]/g, '');
    const selectCols =
      'id,word,slug,pronunciation,syllables,part_of_speech,root_word,derived_words,category_name,verification_status,' +
      'word_definitions(definition_order,part_of_speech,definition_text,usage_label),' +
      'word_relations(relation_type,target_word),' +
      'word_examples(sentence,context_label),' +
      'word_etymologies(origin_language,historical_note)';
    const params = new URLSearchParams({
      select: selectCols,
      verification_status: 'in.(published,verified)',
      or: `(word.ilike.*${safePattern}*,slug.ilike.*${safeSlugPattern}*)`,
      order: 'search_count.desc',
      limit: String(limit),
    });

    const res = await fetchFn(`${cfg.url}/rest/v1/words?${params.toString()}`, {
      method: 'GET',
      headers: {
        apikey: cfg.key,
        Authorization: `Bearer ${cfg.key}`,
        Accept: 'application/json',
      },
      signal: controller.signal,
    });
    if (!res.ok) return { items: [], exactEntry: null };
    const rawText = await res.text();
    const rows = parseJsonSafely<Array<Record<string, unknown>>>(rawText);
    if (!Array.isArray(rows) || rows.length === 0) return { items: [], exactEntry: null };

    const entries = rows
      .map((row) => mapSupabaseRestRowToEntry(row))
      .filter((e): e is DictionaryEntry => e !== null);

    const lowerClean = clean.toLowerCase();
    const items: DictionarySearchItem[] = entries.map((e) => ({
      slug: e.slug,
      headword: e.headword,
      syllables: e.syllables,
      match: e.headword.toLowerCase() === lowerClean || e.slug === slug ? 'exact' : 'prefix',
      note: e.wordClasses[0] || null,
      preview: e.senses[0]?.definition || '',
    }));

    const exactEntry =
      entries.find((e) => e.headword.toLowerCase() === lowerClean || e.slug === slug) ||
      (items.length === 1 ? entries[0] : null);

    return { items, exactEntry };
  } catch {
    if (!opts?.fetchFn) markSupabaseUnreachable();
    return { items: [], exactEntry: null };
  } finally {
    clearTimeout(timer);
  }
}

interface GeminiDictionaryPayload {
  isValidIndonesianTerm?: boolean;
  headword?: string;
  syllables?: string;
  pronunciation?: string;
  wordClass?: string;
  rootWord?: string;
  senses?: Array<{
    wordClass?: string;
    definition?: string;
    example?: string;
  }>;
  synonyms?: string[];
  antonyms?: string[];
  derivedWords?: string[];
  relatedSuggestions?: Array<{
    headword?: string;
    syllables?: string;
    wordClass?: string;
    preview?: string;
  }>;
}

export async function generateDictionaryFallbackWithGemini(
  rawQuery: string,
  opts?: {
    timeoutMs?: number;
    apiKey?: string;
    generateFn?: (prompt: string) => Promise<string | undefined>;
  }
): Promise<{
  entry: DictionaryEntry | null;
  suggestions: DictionarySearchItem[];
}> {
  const clean = normalizeSearchQuery(rawQuery);
  const slug = normalizeWordSlug(clean);
  if (clean.length < 2 || !slug) {
    return { entry: null, suggestions: [] };
  }

  const cacheKey = slug.toLowerCase();
  const cached = geminiFallbackCache.get(cacheKey);
  if (cached && cached.expiresAtMs > Date.now()) {
    return {
      entry: cached.entry ? { ...cached.entry, cacheHit: true } : null,
      suggestions: cached.suggestions,
    };
  }

  const apiKey = (opts?.apiKey ?? process.env.GEMINI_API_KEY ?? '').trim();
  if (!opts?.generateFn && (!apiKey || apiKey === 'MY_GEMINI_API_KEY')) {
    return { entry: null, suggestions: [] };
  }

  const existingInflight = inflightGeminiFallbacks.get(cacheKey);
  if (existingInflight) {
    const entry = await existingInflight;
    const afterCached = geminiFallbackCache.get(cacheKey);
    return {
      entry,
      suggestions: afterCached?.suggestions || [],
    };
  }

  const runPromise = (async (): Promise<DictionaryEntry | null> => {
    const prompt = `Analisis kata atau frasa Bahasa Indonesia berikut: "${clean}".
Berikan entri kamus Bahasa Indonesia yang akurat sesuai kaidah KBBI dan EYD V dalam format JSON terstruktur:
- isValidIndonesianTerm: true jika kata/istilah baku atau dikenal dalam Bahasa Indonesia (atau bentuk berimbuhan/typo ringan dari kata Bahasa Indonesia yang dapat dirujuk ke kata bakunya), false jika hanya rangkaian huruf acak tak bermakna.
- headword: kata baku atau lema utama Bahasa Indonesia.
- syllables: pemenggalan suku kata dengan tanda titik tengah (contoh: "in·teg·ri·tas").
- pronunciation: pelafalan fonetik singkat (contoh: "/in.teg.ri.tas/").
- wordClass: kelas kata utama (misal "Nomina (n)", "Verba (v)", "Adjektiva (a)", "Adverbia (adv)", "Frasa").
- rootWord: kata dasar (kosongkan jika headword sudah berupa kata dasar).
- senses: 1 hingga 3 makna utama sesuai KBBI, masing-masing berisi wordClass, definition (definisi singkat, padat, jelas dalam Bahasa Indonesia baku), dan example (1 contoh kalimat alami dalam Bahasa Indonesia).
- synonyms: 0 hingga 5 sinonim relevan.
- antonyms: 0 hingga 5 antonim relevan.
- derivedWords: 0 hingga 4 kata turunan umum.
- relatedSuggestions: 1 hingga 4 kata terkait atau saran ejaan jika relevan (berisi headword, syllables, wordClass, preview singkat).`;

    let rawJsonText: string | undefined;

    if (opts?.generateFn) {
      rawJsonText = await opts.generateFn(prompt);
    } else {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
      const primaryModel = resolveSafeGeminiModel(process.env.GEMINI_MODEL);
      const models =
        primaryModel === 'gemini-3.5-flash-lite'
          ? ['gemini-3.5-flash-lite', 'gemini-helium']
          : [primaryModel, 'gemini-3.5-flash-lite'];

      const timeoutMs = opts?.timeoutMs ?? 6000;

      for (let i = 0; i < models.length; i++) {
        try {
          const modelName = models[i];
          const thinkingLevel =
            /^gemini-helium/i.test(modelName) || /^gemini-3/i.test(modelName)
              ? ThinkingLevel.MINIMAL
              : ThinkingLevel.LOW;
          const genPromise = ai.models.generateContent({
            model: modelName,
            contents: prompt,
            config: {
              thinkingConfig: { thinkingLevel },
              maxOutputTokens: 700,
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  isValidIndonesianTerm: { type: Type.BOOLEAN },
                  headword: { type: Type.STRING },
                  syllables: { type: Type.STRING },
                  pronunciation: { type: Type.STRING },
                  wordClass: { type: Type.STRING },
                  rootWord: { type: Type.STRING },
                  senses: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        wordClass: { type: Type.STRING },
                        definition: { type: Type.STRING },
                        example: { type: Type.STRING },
                      },
                    },
                  },
                  synonyms: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  antonyms: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  derivedWords: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  relatedSuggestions: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        headword: { type: Type.STRING },
                        syllables: { type: Type.STRING },
                        wordClass: { type: Type.STRING },
                        preview: { type: Type.STRING },
                      },
                    },
                  },
                },
              },
            },
          });

          const response = await Promise.race([
            genPromise,
            new Promise<never>((_, reject) =>
              setTimeout(() => reject(new Error('Gemini timeout')), timeoutMs)
            ),
          ]);
          rawJsonText = response?.text?.trim();
          if (rawJsonText) break;
        } catch (err) {
          const msg = String((err as Error)?.message || err || '');
          if (!/503|UNAVAILABLE|429|RESOURCE_EXHAUSTED|timeout/i.test(msg)) {
            break;
          }
        }
      }
    }

    if (!rawJsonText) return null;
    const parsed = parseJsonSafely<GeminiDictionaryPayload>(rawJsonText);
    if (!parsed || parsed.isValidIndonesianTerm === false) {
      return null;
    }

    const headword = stripHtmlTags(String(parsed.headword || clean)).trim() || clean;
    const entrySlug = slugifyWord(headword) || slug;
    const wordClass = stripHtmlTags(String(parsed.wordClass || '')).trim();
    const syllables = stripHtmlTags(String(parsed.syllables || headword)).trim() || headword;
    const pronunciation = stripHtmlTags(String(parsed.pronunciation || '')).trim() || null;
    const rootWord = stripHtmlTags(String(parsed.rootWord || '')).trim() || null;

    const rawSenses = Array.isArray(parsed.senses) ? parsed.senses : [];
    const senses: DictionarySense[] = rawSenses
      .filter((s) => typeof s?.definition === 'string' && s.definition.trim().length > 0)
      .slice(0, 5)
      .map((s, idx) => ({
        number: idx + 1,
        wordClass: stripHtmlTags(String(s.wordClass || wordClass || '')).trim() || null,
        domain: null,
        definition: stripHtmlTags(String(s.definition)),
        examples:
          typeof s.example === 'string' && s.example.trim()
            ? [stripHtmlTags(s.example)]
            : [],
      }));

    if (senses.length === 0) return null;

    const synonyms = Array.isArray(parsed.synonyms)
      ? parsed.synonyms
          .filter((w): w is string => typeof w === 'string' && w.trim().length > 0)
          .map((w) => stripHtmlTags(w))
          .slice(0, 6)
      : [];

    const antonyms = Array.isArray(parsed.antonyms)
      ? parsed.antonyms
          .filter((w): w is string => typeof w === 'string' && w.trim().length > 0)
          .map((w) => stripHtmlTags(w))
          .slice(0, 6)
      : [];

    const derivedWords = Array.isArray(parsed.derivedWords)
      ? parsed.derivedWords
          .filter((w): w is string => typeof w === 'string' && w.trim().length > 0)
          .map((w) => stripHtmlTags(w))
          .slice(0, 6)
      : [];

    const relations: DictionaryRelation[] = [
      ...synonyms.map((w) => ({ slug: slugifyWord(w), word: w, relation: 'synonym' })),
      ...antonyms.map((w) => ({ slug: slugifyWord(w), word: w, relation: 'antonym' })),
      ...derivedWords.map((w) => ({ slug: slugifyWord(w), word: w, relation: 'derived' })),
    ].filter((r) => Boolean(r.slug && r.word));

    const nowIso = new Date().toISOString();
    const entry: DictionaryEntry = {
      slug: entrySlug,
      headword,
      syllables,
      pronunciation,
      etymology: null,
      rootWord: rootWord && rootWord.toLowerCase() !== headword.toLowerCase() ? rootWord : null,
      wordClasses: wordClass ? [wordClass] : [],
      domains: [],
      registers: [],
      originLanguages: [],
      senses,
      relations,
      rhymes: [],
      synonyms,
      correction:
        headword.toLowerCase() !== clean.toLowerCase()
          ? { type: 'baku', input: clean, canonical: headword }
          : null,
      meta: { source: 'EduZone AI Kamus (Gemini)', version: null },
      source: {
        ...GEMINI_FALLBACK_SOURCE,
        sourceUrl: `https://kbbi.kemdikbud.go.id/entri/${encodeURIComponent(headword)}`,
      },
      retrievedAt: nowIso,
      expiresAt: new Date(Date.now() + FALLBACK_CACHE_TTL_MS).toISOString(),
      cacheHit: false,
    };

    const extraSuggestions: DictionarySearchItem[] = Array.isArray(parsed.relatedSuggestions)
      ? parsed.relatedSuggestions
          .filter((r) => typeof r?.headword === 'string' && r.headword.trim().length > 0)
          .slice(0, 5)
          .map((r) => {
            const hw = stripHtmlTags(String(r.headword));
            return {
              slug: slugifyWord(hw),
              headword: hw,
              syllables: stripHtmlTags(String(r.syllables || hw)) || hw,
              match: 'related',
              note: typeof r.wordClass === 'string' && r.wordClass.trim() ? stripHtmlTags(r.wordClass) : null,
              preview: typeof r.preview === 'string' ? stripHtmlTags(r.preview) : '',
            };
          })
          .filter((r) => Boolean(r.slug && r.slug !== entry.slug))
      : [];

    const primarySuggestion: DictionarySearchItem = {
      slug: entry.slug,
      headword: entry.headword,
      syllables: entry.syllables,
      match: 'exact',
      note: entry.wordClasses[0] || 'Rujukan AI',
      preview: entry.senses[0]?.definition || '',
    };

    const allSuggestions = [primarySuggestion, ...extraSuggestions];

    if (geminiFallbackCache.size >= MAX_FALLBACK_CACHE) {
      const oldestKey = geminiFallbackCache.keys().next().value;
      if (oldestKey) geminiFallbackCache.delete(oldestKey);
    }
    geminiFallbackCache.set(cacheKey, {
      entry,
      suggestions: allSuggestions,
      expiresAtMs: Date.now() + FALLBACK_CACHE_TTL_MS,
    });
    if (entry.slug !== cacheKey) {
      geminiFallbackCache.set(entry.slug, {
        entry,
        suggestions: allSuggestions,
        expiresAtMs: Date.now() + FALLBACK_CACHE_TTL_MS,
      });
    }

    return entry;
  })()
    .catch(() => null)
    .finally(() => {
      inflightGeminiFallbacks.delete(cacheKey);
    });

  inflightGeminiFallbacks.set(cacheKey, runPromise);
  const entry = await runPromise;
  const cachedAfter = geminiFallbackCache.get(cacheKey);
  return {
    entry,
    suggestions: cachedAfter?.suggestions || [],
  };
}

export function entryToSearchItem(
  entry: DictionaryEntry,
  match = 'exact'
): DictionarySearchItem {
  return {
    slug: entry.slug,
    headword: entry.headword,
    syllables: entry.syllables,
    match,
    note: entry.wordClasses[0] || null,
    preview: entry.senses[0]?.definition || '',
  };
}

export function searchInstantFallbackSuggestions(
  rawQuery: string,
  limit = 7
): DictionarySearchItem[] {
  const clean = normalizeSearchQuery(rawQuery).toLowerCase();
  if (clean.length < 2) return [];

  const results: DictionarySearchItem[] = [];
  const seenSlugs = new Set<string>();
  const now = Date.now();

  const pushItem = (item: DictionarySearchItem) => {
    if (!item.slug || seenSlugs.has(item.slug)) return;
    seenSlugs.add(item.slug);
    results.push(item);
  };

  // 1. Check cached Gemini dictionary fallback entries (exact & prefix)
  for (const record of geminiFallbackCache.values()) {
    if (record.expiresAtMs <= now || !record.entry) continue;
    const hw = record.entry.headword.toLowerCase();
    if (hw === clean || hw.startsWith(clean) || hw.includes(clean)) {
      pushItem(entryToSearchItem(record.entry, hw === clean ? 'exact' : 'prefix'));
      if (results.length >= limit) return results;
    }
  }

  // 2. Match curated Vocabulary Bank headwords instantaneously (0ms)
  const prefixMatches: DictionarySearchItem[] = [];
  const containsMatches: DictionarySearchItem[] = [];

  for (const v of SEED_VOCABULARY_BANK) {
    if (!v.isPublished) continue;
    const hw = v.headword.trim();
    const hwLower = hw.toLowerCase();
    if (hwLower === clean || hwLower.startsWith(clean)) {
      prefixMatches.push({
        slug: slugifyWord(hw),
        headword: hw,
        syllables: hw,
        match: hwLower === clean ? 'exact' : 'prefix',
        note: v.category || v.entryType,
        preview: v.meaning,
      });
    } else if (hwLower.includes(clean)) {
      containsMatches.push({
        slug: slugifyWord(hw),
        headword: hw,
        syllables: hw,
        match: 'related',
        note: v.category || v.entryType,
        preview: v.meaning,
      });
    }
  }

  for (const item of [...prefixMatches, ...containsMatches]) {
    pushItem(item);
    if (results.length >= limit) break;
  }

  return results;
}

