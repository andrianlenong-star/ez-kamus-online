import type { SupabaseClient } from '@supabase/supabase-js';
import {
  getSupabaseAdmin,
  isSupabaseCircuitOpen,
  isSupabaseNetworkError,
} from './supabaseAdmin.js';
import { SEED_CATEGORIES } from '../src/data/seedDictionary.js';
import { SEED_LEARNING_MODULES } from '../src/data/seedLearning.js';
import { SEED_GAME_QUESTIONS } from '../src/data/seedGames.js';
import { SEED_VOCABULARY_BANK } from '../src/data/seedVocabularyBank.js';
import { slugifyWord } from '../src/utils/dictionaryEngine.js';
import { calculateLevelFromXp } from '../src/utils/gameEngine.js';
import { sortLearningMaterials } from '../src/utils/learningEngine.js';
import { normalizeHeadword } from '../src/utils/vocabularyEngine.js';
import { GAME_LIST } from '../src/engine/GameRegistry.js';
import {
  buildLearningTrendSeries,
  computeGameCounts,
  resolveUserRoleFromProfileRow,
} from '../src/utils/profileProgressEngine.js';
import type {
  AiExplanationMode,
  AppSettingsState,
  DailyWordScheduleItem,
  DifficultyLevel,
  ExternalCacheMetadataRecord,
  ExternalCacheStatus,
  ExternalLicensePermission,
  FavoriteWordSnapshot,
  GameDifficultyOption,
  GameHistoryEntry,
  GameQuestionFull,
  GameSubmissionResult,
  GameType,
  LearningActivitySummaryItem,
  LearningModuleContent,
  SearchHistoryItem,
  UserProfileState,
  VerificationStatus,
  VocabularyEntry,
  VocabularyEntryType,
  VocabularyLearningProgress,
  VocabularyRelationItem,
  WordCategory,
  WordEntry,
  WordSuggestionItem,
} from '../src/types/kamus.js';
import type { ExternalCacheMetadataStore } from './dictionary/dictionaryCache.js';

export class SupabaseSchemaError extends Error {
  code = 'SUPABASE_SCHEMA_MISSING';
  constructor(message: string) {
    super(message);
    this.name = 'SupabaseSchemaError';
  }
}

export function isMissingTableError(err: { code?: string; message?: string } | null | undefined): boolean {
  if (!err) return false;
  const msg = (err.message || '').toLowerCase();
  return (
    err.code === 'PGRST205' ||
    err.code === '42P01' ||
    msg.includes('could not find the table') ||
    (msg.includes('relation') && msg.includes('does not exist'))
  );
}

export function isMissingColumnError(err: { code?: string; message?: string } | null | undefined): boolean {
  if (!err) return false;
  const msg = (err.message || '').toLowerCase();
  return (
    err.code === 'PGRST204' ||
    err.code === '42703' ||
    (msg.includes('could not find') && msg.includes('column')) ||
    (msg.includes('column') && msg.includes('does not exist'))
  );
}

function throwIfSupabaseError(err: { code?: string; message: string } | null, context: string): void {
  if (!err) return;
  if (isMissingTableError(err)) {
    throw new SupabaseSchemaError(
      'Tabel basis data Supabase belum lengkap. Jalankan /supabase/migrations/009_production_schema_completeness.sql di SQL Editor Supabase terlebih dahulu.'
    );
  }
  throw new Error(`${context}: ${err.message}`);
}

function requireClient(): SupabaseClient {
  const sb = getSupabaseAdmin();
  if (!sb) {
    throw new Error('Klien admin Supabase belum dikonfigurasi.');
  }
  return sb;
}

export async function checkSupabaseSchemaReady(): Promise<{
  ready: boolean;
  error?: string;
  unreachable?: boolean;
}> {
  const sb = getSupabaseAdmin();
  if (!sb) return { ready: false, error: 'Supabase belum dikonfigurasi.' };
  if (isSupabaseCircuitOpen()) {
    return { ready: true, unreachable: true };
  }
  try {
    const checks = await Promise.all([
      sb.from('user_profiles').select('id').limit(1),
      sb.from('learning_contents').select('id').limit(1),
      sb.from('game_questions').select('id').limit(1),
      sb.from('vocabulary_entries').select('id').limit(1),
    ]);
    for (const res of checks) {
      if (res.error || res.status >= 400) {
        if (isSupabaseNetworkError(res.error?.message)) {
          return { ready: true, unreachable: true };
        }
        if (isMissingTableError(res.error) || res.status === 404) {
          return {
            ready: false,
            error:
              'Skema tabel Supabase belum dimigrasi lengkap. Jalankan /supabase/migrations/009_production_schema_completeness.sql di SQL Editor Supabase.',
          };
        }
        return {
          ready: false,
          error: res.error?.message || `Gagal memeriksa tabel Supabase (HTTP ${res.status}).`,
        };
      }
    }
    return { ready: true };
  } catch (err) {
    if (isSupabaseNetworkError(err)) {
      return { ready: true, unreachable: true };
    }
    return {
      ready: false,
      error: (err as Error)?.message || 'Gagal memeriksa tabel Supabase.',
    };
  }
}

function mapSupabaseWordRow(row: Record<string, unknown>): WordEntry {
  const defs = Array.isArray(row.word_definitions) ? row.word_definitions : [];
  const rels = Array.isArray(row.word_relations) ? row.word_relations : [];
  const exs = Array.isArray(row.word_examples) ? row.word_examples : [];
  const etyArr = Array.isArray(row.word_etymologies)
    ? row.word_etymologies
    : row.word_etymologies
      ? [row.word_etymologies]
      : [];
  const ety = etyArr[0] as Record<string, string> | undefined;

  return {
    id: String(row.id),
    word: String(row.word),
    slug: String(row.slug),
    pronunciation: String(row.pronunciation || ''),
    syllables: String(row.syllables || ''),
    audioUrl: row.audio_url ? String(row.audio_url) : null,
    partOfSpeech: String(row.part_of_speech),
    definitions: defs
      .map((d: Record<string, unknown>) => ({
        id: String(d.id),
        order: Number(d.definition_order || 1),
        partOfSpeech: String(d.part_of_speech || row.part_of_speech),
        text: String(d.definition_text),
        usageLabel: d.usage_label ? String(d.usage_label) : undefined,
        sourceAttribution: String(
          d.source_attribution || row.source_name || 'Tim Redaksi EduZone KAMUS'
        ),
        sourceType: (row.source_type as WordEntry['sourceType']) || 'editorial',
        isVerified: Boolean(d.is_verified),
      }))
      .sort((a, b) => a.order - b.order),
    synonyms: rels
      .filter((r: Record<string, unknown>) => r.relation_type === 'synonym')
      .map((r: Record<string, unknown>) => String(r.target_word)),
    antonyms: rels
      .filter((r: Record<string, unknown>) => r.relation_type === 'antonym')
      .map((r: Record<string, unknown>) => String(r.target_word)),
    relatedWords: rels
      .filter((r: Record<string, unknown>) => r.relation_type === 'related')
      .map((r: Record<string, unknown>) => String(r.target_word)),
    rootWord: row.root_word ? String(row.root_word) : null,
    derivedWords: Array.isArray(row.derived_words) ? (row.derived_words as string[]) : [],
    examples: exs.map((e: Record<string, unknown>) => ({
      id: String(e.id),
      sentence: String(e.sentence),
      contextLabel: String(e.context_label || 'Umum'),
    })),
    figurativeMeanings: Array.isArray(row.figurative_meanings)
      ? (row.figurative_meanings as string[])
      : [],
    idioms: Array.isArray(row.idioms) ? (row.idioms as string[]) : [],
    etymology: ety
      ? {
          originLanguage: ety.origin_language || '',
          rootForm: ety.root_form || '',
          historicalNote: ety.historical_note || '',
          sourceNote: ety.source_note || '',
        }
      : null,
    category: String(row.category_name || 'Umum'),
    sourceAttribution: String(row.source_name || 'Tim Redaksi EduZone KAMUS'),
    sourceType: (row.source_type as WordEntry['sourceType']) || 'editorial',
    verificationStatus: (row.verification_status as VerificationStatus) || 'draft',
    isStandard: Boolean(row.is_standard),
    nonStandardForms: Array.isArray(row.non_standard_forms)
      ? (row.non_standard_forms as string[])
      : [],
    searchCount: Number(row.search_count || 0),
    updatedAt: String(row.updated_at || new Date().toISOString()),
  };
}

const WORD_SELECT = `
  id, word, slug, pronunciation, syllables, audio_url, part_of_speech,
  root_word, derived_words, idioms, figurative_meanings, category_name,
  source_name, source_type, verification_status, is_standard, non_standard_forms,
  search_count, updated_at,
  word_definitions ( id, definition_order, part_of_speech, definition_text, usage_label, source_attribution, is_verified ),
  word_relations ( relation_type, target_word ),
  word_examples ( id, sentence, context_label ),
  word_etymologies ( origin_language, root_form, historical_note, source_note )
`;

export async function fetchSupabaseWords(includeUnpublished = false): Promise<WordEntry[]> {
  const sb = requireClient();
  let query = sb.from('words').select(WORD_SELECT).order('word', { ascending: true });
  if (!includeUnpublished) {
    query = query.in('verification_status', ['published', 'verified']);
  }
  const { data, error } = await query;
  if (error && isMissingTableError(error)) {
    return [];
  }
  throwIfSupabaseError(error, 'Gagal mengambil data kamus dari Supabase');
  return (data || []).map((row) => mapSupabaseWordRow(row as Record<string, unknown>));
}

export async function incrementSupabaseWordSearchCount(wordId: string, currentCount: number): Promise<void> {
  const sb = requireClient();
  const { error } = await sb.rpc('increment_word_search_count', { target_word_id: wordId });
  if (error) {
    await sb.from('words').update({ search_count: currentCount + 1 }).eq('id', wordId);
  }
}

export async function fetchSupabaseCategories(publishedWords: WordEntry[]): Promise<WordCategory[]> {
  const sb = requireClient();
  const { data, error } = await sb
    .from('word_categories')
    .select('id, slug, name, description, display_order')
    .order('display_order', { ascending: true })
    .order('name', { ascending: true });

  if (error && isMissingTableError(error)) {
    return [];
  }
  throwIfSupabaseError(error, 'Gagal mengambil kategori dari Supabase');

  return (data || []).map((cat) => ({
    id: String(cat.id),
    slug: String(cat.slug),
    name: String(cat.name),
    description: String(cat.description || ''),
    wordCount: publishedWords.filter(
      (w) => w.category.toLowerCase() === String(cat.name).toLowerCase()
    ).length,
  }));
}

export async function fetchSupabaseDailyWord(publishedWords: WordEntry[]): Promise<{
  date: string;
  word: WordEntry | null;
  editorialHighlight?: string;
}> {
  const sb = requireClient();
  const today = new Date().toISOString().slice(0, 10);

  const { data: todayRow, error } = await sb
    .from('daily_words')
    .select('id, word_id, featured_date, editorial_highlight')
    .lte('featured_date', today)
    .order('featured_date', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error && !isMissingTableError(error)) {
    throw new Error(`Gagal memuat kosakata hari ini: ${error.message}`);
  }

  if (todayRow) {
    const matched = publishedWords.find((w) => w.id === todayRow.word_id);
    if (matched) {
      return {
        date: String(todayRow.featured_date),
        word: matched,
        editorialHighlight: String(todayRow.editorial_highlight || ''),
      };
    }
  }

  if (publishedWords.length === 0) {
    return { date: today, word: null };
  }

  const dayIndex = Math.floor(Date.now() / 86_400_000) % publishedWords.length;
  return { date: today, word: publishedWords[dayIndex] };
}

export async function fetchSupabaseSettings(): Promise<AppSettingsState> {
  const sb = requireClient();
  const { data, error } = await sb
    .from('app_settings')
    .select('value')
    .eq('key', 'site_config')
    .maybeSingle();

  throwIfSupabaseError(error, 'Gagal mengambil pengaturan aplikasi');

  const val = (data?.value || {}) as Partial<AppSettingsState>;
  return {
    siteName: val.siteName || 'EduZone KAMUS',
    tagline: val.tagline || 'Kenali Kata. Pahami Makna. Kuasai Bahasa.',
    aiDailyLimit: typeof val.aiDailyLimit === 'number' ? val.aiDailyLimit : 40,
    allowPublicWordSuggestions:
      typeof val.allowPublicWordSuggestions === 'boolean' ? val.allowPublicWordSuggestions : true,
    externalLookupEnabled:
      typeof val.externalLookupEnabled === 'boolean' ? val.externalLookupEnabled : true,
    externalProvider: val.externalProvider === 'kamusdaring' ? 'kamusdaring' : 'kamusdaring',
    externalCacheDurationMinutes:
      typeof val.externalCacheDurationMinutes === 'number' && val.externalCacheDurationMinutes >= 5
        ? Math.min(1440, val.externalCacheDurationMinutes)
        : 1440,
  };
}

export async function saveSupabaseSettings(
  settings: Partial<AppSettingsState>,
  updatedBy?: string
): Promise<AppSettingsState> {
  const sb = requireClient();
  const current = await fetchSupabaseSettings();
  const next: AppSettingsState = {
    siteName: settings.siteName || current.siteName,
    tagline: settings.tagline || current.tagline,
    aiDailyLimit:
      typeof settings.aiDailyLimit === 'number' ? settings.aiDailyLimit : current.aiDailyLimit,
    allowPublicWordSuggestions:
      typeof settings.allowPublicWordSuggestions === 'boolean'
        ? settings.allowPublicWordSuggestions
        : current.allowPublicWordSuggestions,
    externalLookupEnabled:
      typeof settings.externalLookupEnabled === 'boolean'
        ? settings.externalLookupEnabled
        : current.externalLookupEnabled,
    externalProvider:
      settings.externalProvider === 'kamusdaring' ? 'kamusdaring' : current.externalProvider,
    externalCacheDurationMinutes:
      typeof settings.externalCacheDurationMinutes === 'number' &&
      settings.externalCacheDurationMinutes >= 5
        ? Math.min(1440, settings.externalCacheDurationMinutes)
        : current.externalCacheDurationMinutes,
  };

  const { error } = await sb.from('app_settings').upsert({
    key: 'site_config',
    value: next,
    updated_by: updatedBy || null,
    updated_at: new Date().toISOString(),
  });
  throwIfSupabaseError(error, 'Gagal menyimpan pengaturan aplikasi');
  return next;
}

export class SupabaseExternalCacheStore implements ExternalCacheMetadataStore {
  async getMetadata(
    providerName: string,
    wordSlug: string
  ): Promise<ExternalCacheMetadataRecord | null> {
    if (isSupabaseCircuitOpen()) return null;
    const sb = requireClient();
    const { data, error } = await sb
      .from('external_dictionary_cache')
      .select('id, provider_name, word_slug, source_url, retrieved_at, expires_at, cache_status, license_permission')
      .eq('provider_name', providerName)
      .eq('word_slug', wordSlug)
      .maybeSingle();

    if (error || !data) return null;
    return {
      id: String(data.id),
      providerName: String(data.provider_name),
      wordSlug: String(data.word_slug),
      sourceUrl: String(data.source_url),
      retrievedAt: String(data.retrieved_at),
      expiresAt: String(data.expires_at),
      cacheStatus: (data.cache_status as ExternalCacheStatus) || 'hit',
      licensePermission:
        (data.license_permission as ExternalLicensePermission) || 'lookup_only',
    };
  }

  async upsertMetadata(
    record: Omit<ExternalCacheMetadataRecord, 'id'>
  ): Promise<ExternalCacheMetadataRecord> {
    if (isSupabaseCircuitOpen()) {
      return { id: `mem-${Date.now()}`, ...record };
    }
    const sb = requireClient();
    const { data, error } = await sb
      .from('external_dictionary_cache')
      .upsert(
        {
          provider_name: record.providerName,
          word_slug: record.wordSlug,
          source_url: record.sourceUrl,
          retrieved_at: record.retrievedAt,
          expires_at: record.expiresAt,
          cache_status: record.cacheStatus,
          license_permission: record.licensePermission,
        },
        { onConflict: 'provider_name,word_slug' }
      )
      .select('id, provider_name, word_slug, source_url, retrieved_at, expires_at, cache_status, license_permission')
      .single();

    if (error || !data) {
      return { id: `mem-${Date.now()}`, ...record };
    }
    return {
      id: String(data.id),
      providerName: String(data.provider_name),
      wordSlug: String(data.word_slug),
      sourceUrl: String(data.source_url),
      retrievedAt: String(data.retrieved_at),
      expiresAt: String(data.expires_at),
      cacheStatus: (data.cache_status as ExternalCacheStatus) || record.cacheStatus,
      licensePermission:
        (data.license_permission as ExternalLicensePermission) || record.licensePermission,
    };
  }

  async listMetadata(limit = 50): Promise<ExternalCacheMetadataRecord[]> {
    if (isSupabaseCircuitOpen()) return [];
    const sb = requireClient();
    const { data, error } = await sb
      .from('external_dictionary_cache')
      .select('id, provider_name, word_slug, source_url, retrieved_at, expires_at, cache_status, license_permission')
      .order('retrieved_at', { ascending: false })
      .limit(limit);

    if (error || !data) return [];
    return data.map((row) => ({
      id: String(row.id),
      providerName: String(row.provider_name),
      wordSlug: String(row.word_slug),
      sourceUrl: String(row.source_url),
      retrievedAt: String(row.retrieved_at),
      expiresAt: String(row.expires_at),
      cacheStatus: (row.cache_status as ExternalCacheStatus) || 'hit',
      licensePermission:
        (row.license_permission as ExternalLicensePermission) || 'lookup_only',
    }));
  }

  async clearMetadata(providerName?: string): Promise<void> {
    if (isSupabaseCircuitOpen()) return;
    const sb = requireClient();
    let query = sb.from('external_dictionary_cache').delete();
    if (providerName) {
      query = query.eq('provider_name', providerName);
    } else {
      query = query.neq('provider_name', '');
    }
    await query;
  }
}

const SEED_LEARNING_BY_KEY = new Map<string, LearningModuleContent>(
  SEED_LEARNING_MODULES.map((m) => [`${m.moduleCode}::${m.title.trim().toLowerCase()}`, m])
);

let learningSyncPromise: Promise<{ learningInserted: number; totalAfterSync: number }> | null = null;
let initialLearningSyncCompleted = false;

function mapLearningRow(row: Record<string, unknown>): LearningModuleContent {
  const moduleCode = row.module_code as LearningModuleContent['moduleCode'];
  const title = String(row.title || '');
  const seedMeta = SEED_LEARNING_BY_KEY.get(`${moduleCode}::${title.trim().toLowerCase()}`);

  return {
    id: String(row.id),
    materialCode:
      typeof row.material_code === 'string' && row.material_code.trim()
        ? row.material_code
        : seedMeta?.materialCode,
    moduleCode,
    moduleName: String(row.module_name),
    title,
    difficulty: row.difficulty as DifficultyLevel,
    targetAudience: String(row.target_audience || 'Umum'),
    learningObjectives: Array.isArray(row.learning_objectives)
      ? (row.learning_objectives as string[])
      : [],
    explanation: String(row.explanation || ''),
    learningActivity:
      typeof row.learning_activity === 'string' && row.learning_activity.trim()
        ? row.learning_activity
        : seedMeta?.learningActivity || '',
    examples: Array.isArray(row.examples) ? (row.examples as LearningModuleContent['examples']) : [],
    relatedWords:
      Array.isArray(row.related_words) && row.related_words.length > 0
        ? (row.related_words as string[])
        : seedMeta?.relatedWords || [],
    practiceQuestions: Array.isArray(row.practice_questions)
      ? (row.practice_questions as LearningModuleContent['practiceQuestions'])
      : [],
    displayOrder:
      typeof row.display_order === 'number'
        ? row.display_order
        : seedMeta?.displayOrder ?? 100,
    isPublished: row.is_published !== false,
  };
}

function buildLearningDbPayload(
  m: {
    materialCode?: string;
    moduleCode: LearningModuleContent['moduleCode'];
    moduleName: string;
    title: string;
    difficulty: DifficultyLevel;
    targetAudience: string;
    learningObjectives: string[];
    explanation: string;
    learningActivity?: string;
    examples: LearningModuleContent['examples'];
    relatedWords?: string[];
    practiceQuestions: LearningModuleContent['practiceQuestions'];
    displayOrder?: number;
    isPublished?: boolean;
  },
  includeExtended006Columns: boolean
): Record<string, unknown> {
  const base: Record<string, unknown> = {
    module_code: m.moduleCode,
    module_name: m.moduleName,
    title: m.title,
    difficulty: m.difficulty,
    target_audience: m.targetAudience,
    learning_objectives: m.learningObjectives,
    explanation: m.explanation,
    examples: m.examples,
    practice_questions: m.practiceQuestions,
    is_published: m.isPublished !== false,
  };
  if (!includeExtended006Columns) {
    return base;
  }
  return {
    ...base,
    material_code: m.materialCode || null,
    learning_activity: m.learningActivity || '',
    related_words: Array.isArray(m.relatedWords) ? m.relatedWords : [],
    display_order: typeof m.displayOrder === 'number' ? m.displayOrder : 100,
  };
}

export async function syncLearningModulesToSupabase(): Promise<{
  learningInserted: number;
  totalAfterSync: number;
}> {
  if (learningSyncPromise) {
    return learningSyncPromise;
  }

  learningSyncPromise = (async () => {
    const sb = requireClient();
    const { data: existingRows, error: fetchErr } = await sb
      .from('learning_contents')
      .select('id, module_code, title');
    throwIfSupabaseError(fetchErr, 'Gagal memeriksa materi pembelajaran di Supabase');

    const existingKeys = new Set(
      (existingRows || []).map(
        (r: Record<string, unknown>) =>
          `${String(r.module_code || '').trim()}::${String(r.title || '').trim().toLowerCase()}`
      )
    );

    const missing = SEED_LEARNING_MODULES.filter(
      (m) => !existingKeys.has(`${m.moduleCode}::${m.title.trim().toLowerCase()}`)
    );

    let learningInserted = 0;
    let hadError = false;
    if (missing.length > 0) {
      let useExtended = true;
      const chunkSize = 40;
      for (let i = 0; i < missing.length; i += chunkSize) {
        const chunk = missing.slice(i, i + chunkSize);
        let payload = chunk.map((m) => buildLearningDbPayload(m, useExtended));
        let res = useExtended
          ? await sb
              .from('learning_contents')
              .upsert(payload, { onConflict: 'material_code', ignoreDuplicates: true })
          : await sb.from('learning_contents').insert(payload);

        if (res.error && useExtended && isMissingColumnError(res.error)) {
          useExtended = false;
          payload = chunk.map((m) => buildLearningDbPayload(m, false));
          res = await sb.from('learning_contents').insert(payload);
        }

        if (res.error) {
          if (res.error.code === '23505') {
            for (const row of payload) {
              const single = await sb.from('learning_contents').insert(row);
              if (!single.error) learningInserted += 1;
            }
          } else {
            hadError = true;
            throwIfSupabaseError(res.error, 'Gagal menyinkronkan bank materi pembelajaran ke Supabase');
          }
        } else {
          learningInserted += chunk.length;
        }
      }
    }

    if (!hadError) {
      initialLearningSyncCompleted = true;
    }
    return {
      learningInserted,
      totalAfterSync: (existingRows?.length || 0) + learningInserted,
    };
  })();

  try {
    return await learningSyncPromise;
  } finally {
    learningSyncPromise = null;
  }
}

export async function ensureLearningModulesSynced(): Promise<void> {
  if (initialLearningSyncCompleted) return;
  await syncLearningModulesToSupabase();
}

export async function fetchSupabaseLearningModules(options?: {
  moduleCode?: string;
  difficulty?: string;
  includeUnpublished?: boolean;
}): Promise<LearningModuleContent[]> {
  await ensureLearningModulesSynced();

  const sb = requireClient();
  let query = sb
    .from('learning_contents')
    .select('*')
    .order('module_code', { ascending: true })
    .order('created_at', { ascending: true });

  if (!options?.includeUnpublished) {
    query = query.eq('is_published', true);
  }
  if (options?.moduleCode) {
    query = query.eq('module_code', options.moduleCode);
  }
  if (options?.difficulty && options.difficulty !== 'Semua') {
    query = query.eq('difficulty', options.difficulty);
  }

  const { data, error } = await query;
  throwIfSupabaseError(error, 'Gagal mengambil materi pembelajaran dari Supabase');
  const mapped = (data || []).map((r) => mapLearningRow(r as Record<string, unknown>));
  return sortLearningMaterials(mapped);
}

export async function createSupabaseLearningModule(payload: {
  materialCode?: string;
  moduleCode: LearningModuleContent['moduleCode'];
  moduleName: string;
  title: string;
  difficulty: DifficultyLevel;
  targetAudience: string;
  learningObjectives: string[];
  explanation: string;
  learningActivity?: string;
  examples: LearningModuleContent['examples'];
  relatedWords?: string[];
  practiceQuestions: LearningModuleContent['practiceQuestions'];
  displayOrder?: number;
  isPublished?: boolean;
}): Promise<LearningModuleContent> {
  const sb = requireClient();
  let dbPayload = buildLearningDbPayload(payload, true);
  let { data, error } = await sb.from('learning_contents').insert(dbPayload).select().single();

  if (error && isMissingColumnError(error)) {
    dbPayload = buildLearningDbPayload(payload, false);
    const retry = await sb.from('learning_contents').insert(dbPayload).select().single();
    data = retry.data;
    error = retry.error;
  }
  throwIfSupabaseError(error, 'Gagal menambah materi pembelajaran ke Supabase');
  return mapLearningRow(data as Record<string, unknown>);
}

export async function updateSupabaseLearningModule(
  id: string,
  patch: Partial<{
    moduleCode: LearningModuleContent['moduleCode'];
    moduleName: string;
    title: string;
    difficulty: DifficultyLevel;
    targetAudience: string;
    learningObjectives: string[];
    explanation: string;
    learningActivity: string;
    examples: LearningModuleContent['examples'];
    relatedWords: string[];
    practiceQuestions: LearningModuleContent['practiceQuestions'];
    displayOrder: number;
    isPublished: boolean;
  }>
): Promise<LearningModuleContent | null> {
  const sb = requireClient();
  const basePatch: Record<string, unknown> = {};
  const extPatch: Record<string, unknown> = {};

  if (patch.moduleCode !== undefined) basePatch.module_code = patch.moduleCode;
  if (patch.moduleName !== undefined) basePatch.module_name = patch.moduleName;
  if (patch.title !== undefined) basePatch.title = patch.title;
  if (patch.difficulty !== undefined) basePatch.difficulty = patch.difficulty;
  if (patch.targetAudience !== undefined) basePatch.target_audience = patch.targetAudience;
  if (patch.learningObjectives !== undefined) basePatch.learning_objectives = patch.learningObjectives;
  if (patch.explanation !== undefined) basePatch.explanation = patch.explanation;
  if (patch.examples !== undefined) basePatch.examples = patch.examples;
  if (patch.practiceQuestions !== undefined) basePatch.practice_questions = patch.practiceQuestions;
  if (patch.isPublished !== undefined) basePatch.is_published = patch.isPublished;

  if (patch.learningActivity !== undefined) extPatch.learning_activity = patch.learningActivity;
  if (patch.relatedWords !== undefined) extPatch.related_words = patch.relatedWords;
  if (patch.displayOrder !== undefined) extPatch.display_order = patch.displayOrder;

  let { data, error } = await sb
    .from('learning_contents')
    .update({ ...basePatch, ...extPatch })
    .eq('id', id)
    .select()
    .maybeSingle();

  if (error && isMissingColumnError(error)) {
    if (Object.keys(basePatch).length === 0) {
      const { data: current } = await sb
        .from('learning_contents')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      return current ? mapLearningRow(current as Record<string, unknown>) : null;
    }
    const retry = await sb
      .from('learning_contents')
      .update(basePatch)
      .eq('id', id)
      .select()
      .maybeSingle();
    data = retry.data;
    error = retry.error;
  }

  throwIfSupabaseError(error, 'Gagal memperbarui materi pembelajaran di Supabase');
  return data ? mapLearningRow(data as Record<string, unknown>) : null;
}

export async function recordSupabaseLearningCompletion(
  userId: string,
  moduleId: string,
  score: number
): Promise<{ completedModules: string[]; xp: number; level: number; newlyAwardedXp: number }> {
  const sb = requireClient();

  const { data: modExists, error: modErr } = await sb
    .from('learning_contents')
    .select('id')
    .eq('id', moduleId)
    .maybeSingle();
  throwIfSupabaseError(modErr, 'Gagal memverifikasi modul pembelajaran');
  if (!modExists) {
    throw new Error('Modul pembelajaran tidak ditemukan di basis data.');
  }

  const { data: prevProg } = await sb
    .from('user_learning_progress')
    .select('id, completed')
    .eq('user_id', userId)
    .eq('learning_content_id', moduleId)
    .maybeSingle();

  const alreadyCompleted = Boolean(prevProg?.completed);

  const { error: upErr } = await sb.from('user_learning_progress').upsert(
    {
      user_id: userId,
      learning_content_id: moduleId,
      completed: true,
      quiz_score: Math.max(0, Math.min(100, Math.round(score))),
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id,learning_content_id' }
  );
  throwIfSupabaseError(upErr, 'Gagal menyimpan progres pembelajaran');

  const profile = await ensureSupabaseUserProfile(userId);
  let nextXp = profile.xp;
  let newlyAwardedXp = 0;
  if (!alreadyCompleted) {
    newlyAwardedXp = 30;
    nextXp += newlyAwardedXp;
    const nextLevel = calculateLevelFromXp(nextXp);
    const today = new Date().toISOString().slice(0, 10);
    const { error: profErr } = await sb
      .from('user_profiles')
      .update({
        xp: nextXp,
        level: nextLevel,
        streak_days: Math.max(1, profile.streak_days),
        last_active_date: today,
      })
      .eq('id', userId);
    throwIfSupabaseError(profErr, 'Gagal memperbarui XP pembelajaran');
  }

  const { data: completedRows } = await sb
    .from('user_learning_progress')
    .select('learning_content_id')
    .eq('user_id', userId)
    .eq('completed', true);

  return {
    completedModules: (completedRows || []).map((r) => String(r.learning_content_id)),
    xp: nextXp,
    level: calculateLevelFromXp(nextXp),
    newlyAwardedXp,
  };
}

// ----------------------------------------------------------------------------
// GAMES, SESSIONS, HISTORY, STORAGE & LEADERBOARD
// ----------------------------------------------------------------------------
const SEED_META_BY_KEY = new Map<string, GameQuestionFull>(
  SEED_GAME_QUESTIONS.map((q) => [`${q.gameType}::${q.prompt.trim().toLowerCase()}`, q])
);

let gameSyncPromise: Promise<{ questionsInserted: number; totalAfterSync: number }> | null = null;
let initialGameSyncCompleted = false;

function buildQuestionDbPayload(
  q: {
    questionCode?: string;
    gameType: GameType;
    difficulty: DifficultyLevel;
    prompt: string;
    contextText?: string;
    highlightedWord?: string;
    imageUrl?: string;
    storagePath?: string;
    imageAltText?: string;
    hintText?: string;
    options: string[];
    correctAnswer: string;
    explanation: string;
    xpReward: number;
    complexityOrder?: number;
    sourceProvenance?: string;
    isActive?: boolean;
    isPublished?: boolean;
  },
  includeExtended004Columns: boolean
): Record<string, unknown> {
  const base: Record<string, unknown> = {
    game_type: q.gameType,
    difficulty: q.difficulty,
    prompt: q.prompt,
    context_text: q.contextText || null,
    image_url: q.imageUrl || null,
    options: q.options,
    correct_answer: q.correctAnswer,
    explanation: q.explanation,
    xp_reward: q.xpReward,
    is_active: q.isActive !== false,
  };
  if (!includeExtended004Columns) {
    return base;
  }
  return {
    ...base,
    question_code: q.questionCode || null,
    storage_path: q.storagePath || null,
    image_alt_text: q.imageAltText || null,
    source_provenance: q.sourceProvenance || 'editorial_curated',
    hint_text: q.hintText || null,
    highlighted_word: q.highlightedWord || null,
    is_published: q.isPublished !== false,
    complexity_order: q.complexityOrder ?? 0,
  };
}

export async function syncGameQuestionBankToSupabase(): Promise<{
  questionsInserted: number;
  totalAfterSync: number;
}> {
  if (gameSyncPromise) return gameSyncPromise;

  gameSyncPromise = (async () => {
    const sb = requireClient();

    // Best-effort sync game_categories if 004 migration is present
    try {
      await sb.from('game_categories').upsert(
        GAME_LIST.map((g, i) => ({
          game_type: g.gameType,
          title: g.title,
          subtitle: g.subtitle,
          instructions: g.instructions,
          has_timer: g.hasTimer,
          timer_seconds: g.timerSeconds,
          questions_per_session: g.questionsPerSession,
          points_per_correct: g.pointsPerCorrect,
          max_score: g.maxScore,
          supports_difficulty: g.supportsDifficulty,
          gameplay_mode: g.gameplayMode,
          display_order: i + 1,
          is_active: true,
        })),
        { onConflict: 'game_type' }
      );
    } catch {
      // Optional 004 table
    }

    const { data: existingRows, error: exErr } = await sb
      .from('game_questions')
      .select('game_type, prompt');
    throwIfSupabaseError(exErr, 'Gagal memeriksa bank soal permainan di Supabase');

    const existingKeys = new Set(
      (existingRows || []).map(
        (r) => `${String(r.game_type)}::${String(r.prompt || '').trim().toLowerCase()}`
      )
    );

    const missing = SEED_GAME_QUESTIONS.filter(
      (q) => !existingKeys.has(`${q.gameType}::${q.prompt.trim().toLowerCase()}`)
    );

    let questionsInserted = 0;
    let useExtendedColumns = true;
    let hadError = false;
    const chunkSize = 60;

    for (let i = 0; i < missing.length; i += chunkSize) {
      const batch = missing.slice(i, i + chunkSize);
      let rows = batch.map((q) => buildQuestionDbPayload(q, useExtendedColumns));
      let res = useExtendedColumns
        ? await sb
            .from('game_questions')
            .upsert(rows, { onConflict: 'question_code', ignoreDuplicates: true })
        : await sb.from('game_questions').insert(rows);

      if (res.error && useExtendedColumns && isMissingColumnError(res.error)) {
        useExtendedColumns = false;
        rows = batch.map((q) => buildQuestionDbPayload(q, false));
        res = await sb.from('game_questions').insert(rows);
      }

      if (res.error) {
        hadError = true;
        console.warn('Warning inserting game question batch:', res.error.message);
      } else {
        questionsInserted += batch.length;
      }
    }

    if (!hadError) {
      initialGameSyncCompleted = true;
    }
    return {
      questionsInserted,
      totalAfterSync: existingKeys.size + questionsInserted,
    };
  })().finally(() => {
    gameSyncPromise = null;
  });

  return gameSyncPromise;
}

function mapGameQuestionRow(row: Record<string, unknown>): GameQuestionFull {
  const gameType = row.game_type as GameType;
  const prompt = String(row.prompt || '');
  const seedMeta = SEED_META_BY_KEY.get(`${gameType}::${prompt.trim().toLowerCase()}`);

  return {
    id: String(row.id),
    questionCode: row.question_code ? String(row.question_code) : seedMeta?.questionCode,
    gameType,
    difficulty: row.difficulty as DifficultyLevel,
    prompt,
    contextText: row.context_text ? String(row.context_text) : undefined,
    highlightedWord: row.highlighted_word
      ? String(row.highlighted_word)
      : seedMeta?.highlightedWord,
    imageUrl: row.image_url ? String(row.image_url) : undefined,
    storagePath: row.storage_path ? String(row.storage_path) : undefined,
    imageAltText: row.image_alt_text ? String(row.image_alt_text) : seedMeta?.imageAltText,
    hintText: row.hint_text ? String(row.hint_text) : seedMeta?.hintText,
    options: Array.isArray(row.options) ? (row.options as string[]) : [],
    correctAnswer: String(row.correct_answer),
    explanation: String(row.explanation),
    xpReward: Number(row.xp_reward || 20),
    complexityOrder:
      typeof row.complexity_order === 'number'
        ? row.complexity_order
        : seedMeta?.complexityOrder,
    sourceProvenance: row.source_provenance
      ? String(row.source_provenance)
      : seedMeta?.sourceProvenance,
    isActive: row.is_active !== false,
    isPublished: row.is_published !== false,
  };
}

export async function fetchSupabaseGameQuestions(options?: {
  gameType?: string;
  difficulty?: string;
  includeInactive?: boolean;
  skipAutoSync?: boolean;
}): Promise<GameQuestionFull[]> {
  const sb = requireClient();

  if (!options?.skipAutoSync && !initialGameSyncCompleted) {
    try {
      const { count } = await sb
        .from('game_questions')
        .select('id', { count: 'exact', head: true });
      if ((count ?? 0) < SEED_GAME_QUESTIONS.length) {
        await syncGameQuestionBankToSupabase();
      } else {
        initialGameSyncCompleted = true;
      }
    } catch {
      // Continue querying existing rows if sync check fails
    }
  }

  let query = sb.from('game_questions').select('*').order('created_at', { ascending: false });

  if (!options?.includeInactive) {
    query = query.eq('is_active', true);
  }
  if (options?.gameType) {
    query = query.eq('game_type', options.gameType);
  }
  if (options?.difficulty && options.difficulty !== 'Semua' && options.difficulty !== 'Progresif') {
    query = query.eq('difficulty', options.difficulty);
  }

  const { data, error } = await query;
  throwIfSupabaseError(error, 'Gagal mengambil soal permainan dari Supabase');
  return (data || []).map((r) => mapGameQuestionRow(r as Record<string, unknown>));
}

export async function createSupabaseGameQuestion(
  input: Omit<GameQuestionFull, 'id'>
): Promise<GameQuestionFull> {
  const sb = requireClient();
  let payload = buildQuestionDbPayload(input, true);
  let res = await sb.from('game_questions').insert(payload).select('*').single();
  if (res.error && isMissingColumnError(res.error)) {
    payload = buildQuestionDbPayload(input, false);
    res = await sb.from('game_questions').insert(payload).select('*').single();
  }
  throwIfSupabaseError(res.error, 'Gagal menambah soal permainan ke Supabase');
  return mapGameQuestionRow(res.data as Record<string, unknown>);
}

export async function updateSupabaseGameQuestion(
  id: string,
  b: Record<string, unknown>
): Promise<void> {
  const sb = requireClient();
  const basePatch: Record<string, unknown> = {};
  if (typeof b.gameType === 'string') basePatch.game_type = b.gameType;
  if (typeof b.prompt === 'string') basePatch.prompt = b.prompt.trim();
  if (typeof b.contextText === 'string') basePatch.context_text = b.contextText.trim() || null;
  if (typeof b.imageUrl === 'string') basePatch.image_url = b.imageUrl.trim() || null;
  if (typeof b.difficulty === 'string') basePatch.difficulty = b.difficulty;
  if (Array.isArray(b.options)) basePatch.options = b.options;
  if (typeof b.correctAnswer === 'string') basePatch.correct_answer = b.correctAnswer.trim();
  if (typeof b.explanation === 'string') basePatch.explanation = b.explanation.trim();
  if (typeof b.xpReward === 'number') basePatch.xp_reward = b.xpReward;
  if (typeof b.isActive === 'boolean') basePatch.is_active = b.isActive;

  const extendedPatch: Record<string, unknown> = { ...basePatch };
  if (typeof b.imageAltText === 'string') extendedPatch.image_alt_text = b.imageAltText.trim() || null;
  if (typeof b.storagePath === 'string') extendedPatch.storage_path = b.storagePath.trim() || null;
  if (typeof b.hintText === 'string') extendedPatch.hint_text = b.hintText.trim() || null;
  if (typeof b.highlightedWord === 'string') extendedPatch.highlighted_word = b.highlightedWord.trim() || null;
  if (typeof b.isPublished === 'boolean') extendedPatch.is_published = b.isPublished;

  let { error } = await sb.from('game_questions').update(extendedPatch).eq('id', id);
  if (error && isMissingColumnError(error)) {
    const retry = await sb.from('game_questions').update(basePatch).eq('id', id);
    error = retry.error;
  }
  throwIfSupabaseError(error, 'Gagal memperbarui soal permainan di Supabase');
}

export async function uploadSupabaseGameImage(
  buffer: Buffer,
  fileName: string,
  contentType: string
): Promise<{ publicUrl: string; storagePath: string } | null> {
  const sb = getSupabaseAdmin();
  if (!sb) return null;
  const cleanName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storagePath = `questions/${Date.now()}-${cleanName}`;
  const { error } = await sb.storage.from('game-images').upload(storagePath, buffer, {
    contentType,
    upsert: false,
  });
  if (error) {
    return null;
  }
  const { data } = sb.storage.from('game-images').getPublicUrl(storagePath);
  return {
    publicUrl: data.publicUrl,
    storagePath,
  };
}

export async function isSubmissionTokenUsedInSupabase(submissionToken: string): Promise<boolean> {
  const sb = requireClient();
  const { data, error } = await sb
    .from('game_sessions')
    .select('id')
    .eq('submission_token', submissionToken)
    .maybeSingle();
  throwIfSupabaseError(error, 'Gagal memeriksa duplikasi pengiriman skor');
  return Boolean(data);
}

export async function persistSupabaseGameResult(
  userId: string,
  result: GameSubmissionResult
): Promise<void> {
  const sb = requireClient();
  const counts = computeGameCounts(result.totalQuestions, result.correctCount);
  const baseSessionRow = {
    user_id: userId,
    submission_token: result.submissionId,
    game_type: result.gameType,
    difficulty: result.difficulty,
    score: result.score,
    total_questions: counts.totalQuestions || result.totalQuestions,
    correct_count: counts.correctCount,
    xp_earned: result.xpEarned,
    duration_seconds: result.durationSeconds ?? 0,
  };

  let sessionRes = await sb
    .from('game_sessions')
    .insert({
      ...baseSessionRow,
      wrong_count: counts.wrongCount,
      status: 'completed',
      question_ids: result.evaluatedAnswers.map((e) => e.questionId),
    })
    .select('id')
    .single();

  if (sessionRes.error && isMissingColumnError(sessionRes.error)) {
    sessionRes = await sb
      .from('game_sessions')
      .insert(baseSessionRow)
      .select('id')
      .single();
  }
  throwIfSupabaseError(sessionRes.error, 'Gagal menyimpan sesi permainan ke Supabase');

  const sessionRow = sessionRes.data;

  if (result.evaluatedAnswers.length > 0 && sessionRow) {
    const answerRows = result.evaluatedAnswers.map((ev) => ({
      session_id: sessionRow.id,
      question_id: ev.questionId,
      submitted_answer: ev.submittedAnswer || '',
      is_correct: ev.isCorrect,
    }));
    const { error: aErr } = await sb.from('game_answers').insert(answerRows);
    if (aErr && !isMissingTableError(aErr)) {
      console.warn('Warning saving game_answers:', aErr.message);
    }

    // Best-effort persist normalized game_results when 004 migration is present
    try {
      await sb.from('game_results').insert({
        session_id: sessionRow.id,
        user_id: userId,
        game_type: result.gameType,
        difficulty: result.difficulty,
        total_questions: result.totalQuestions,
        correct_count: result.correctCount,
        score: result.score,
        max_score: result.maxScore ?? result.totalQuestions * 10,
        accuracy_percent: result.accuracyPercent,
        xp_earned: result.xpEarned,
        duration_seconds: result.durationSeconds ?? 0,
        summary_json: {
          wrongCount: counts.wrongCount,
          badges: result.newlyUnlockedBadges.map((b) => b.code),
        },
      });
    } catch {
      // Optional 004 table
    }
  }

  if (result.newlyUnlockedBadges.length > 0) {
    await upsertUserAchievementRows(sb, userId, result.newlyUnlockedBadges);
  }

  const today = new Date().toISOString().slice(0, 10);
  const { error: pErr } = await sb
    .from('user_profiles')
    .update({
      xp: result.totalXp,
      level: result.level,
      streak_days: result.streakDays,
      last_active_date: today,
    })
    .eq('id', userId);
  throwIfSupabaseError(pErr, 'Gagal memperbarui XP profil pengguna');
}

export async function fetchSupabaseGameHistory(userId: string, limit = 25): Promise<GameHistoryEntry[]> {
  const sb = requireClient();
  const { data, error } = await sb
    .from('game_sessions')
    .select(
      'id, game_type, difficulty, score, total_questions, correct_count, xp_earned, duration_seconds, completed_at'
    )
    .eq('user_id', userId)
    .order('completed_at', { ascending: false })
    .limit(limit);

  throwIfSupabaseError(error, 'Gagal mengambil riwayat permainan dari Supabase');
  return (data || []).map((row) => {
    const totalQ = Number(row.total_questions || 10);
    const correctC = Number(row.correct_count || 0);
    return {
      id: String(row.id),
      gameType: row.game_type as GameType,
      difficulty: row.difficulty as GameDifficultyOption,
      score: Number(row.score || 0),
      maxScore: totalQ * 10,
      accuracyPercent: Math.round((correctC / Math.max(1, totalQ)) * 100),
      correctCount: correctC,
      totalQuestions: totalQ,
      xpEarned: Number(row.xp_earned || 0),
      durationSeconds: Number(row.duration_seconds || 0),
      completedAt: String(row.completed_at),
      source: 'supabase',
    };
  });
}

export async function fetchSupabaseLeaderboard(): Promise<
  Array<{ rank: number; displayName: string; level: number; xp: number; streakDays: number }>
> {
  const sb = requireClient();
  const { data, error } = await sb
    .from('user_profiles')
    .select('display_name, level, xp, streak_days')
    .gt('xp', 0)
    .order('xp', { ascending: false })
    .limit(15);

  throwIfSupabaseError(error, 'Gagal mengambil papan peringkat dari Supabase');
  return (data || []).map((row, idx) => ({
    rank: idx + 1,
    displayName: String(row.display_name || 'Pembelajar'),
    level: Number(row.level || 1),
    xp: Number(row.xp || 0),
    streakDays: Number(row.streak_days || 0),
  }));
}

// ----------------------------------------------------------------------------
// USER PROFILE, ACHIEVEMENTS (SINGULAR/PLURAL SAFE) & PROGRESS DASHBOARD
// ----------------------------------------------------------------------------
async function fetchUserAchievementRows(
  sb: SupabaseClient,
  userId: string
): Promise<Array<{ code: string; title: string; description: string; awardedAt?: string }>> {
  for (const table of ['user_achievement', 'user_achievements'] as const) {
    const res = await sb
      .from(table)
      .select('*')
      .eq('user_id', userId);

    if (!res.error && Array.isArray(res.data)) {
      return res.data
        .map((a: Record<string, unknown>) => ({
          code: String(a.badge_code || a.code || a.id || ''),
          title: String(a.badge_title || a.title || a.name || 'Pencapaian'),
          description: String(a.badge_description || a.description || ''),
          awardedAt: a.awarded_at
            ? String(a.awarded_at)
            : a.created_at
              ? String(a.created_at)
              : undefined,
        }))
        .sort((x, y) => String(y.awardedAt || '').localeCompare(String(x.awardedAt || '')));
    }
    if (res.error && !isMissingTableError(res.error)) {
      console.warn(`Warning reading ${table}:`, res.error.message);
    }
  }
  return [];
}

async function upsertUserAchievementRows(
  sb: SupabaseClient,
  userId: string,
  badges: Array<{ code: string; title: string; description: string; awardedAt?: string }>
): Promise<void> {
  if (badges.length === 0) return;
  for (const table of ['user_achievement', 'user_achievements'] as const) {
    let hitMissingTable = false;
    for (const badge of badges) {
      const { error } = await sb.from(table).upsert(
        {
          user_id: userId,
          badge_code: badge.code,
          badge_title: badge.title,
          badge_description: badge.description,
          awarded_at: badge.awardedAt || new Date().toISOString(),
        },
        { onConflict: 'user_id,badge_code' }
      );
      if (error) {
        if (isMissingTableError(error)) {
          hitMissingTable = true;
          break;
        }
        console.warn(`Warning upserting ${table}:`, error.message);
      }
    }
    if (!hitMissingTable) {
      return;
    }
  }
}

export async function ensureSupabaseUserProfile(
  userId: string,
  fallbackName = 'Pembelajar Bahasa',
  avatarUrl?: string | null
) {
  const sb = requireClient();
  const { data, error } = await sb
    .from('user_profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  throwIfSupabaseError(error, 'Gagal memuat profil pengguna');
  if (data) {
    const cleanFallback = fallbackName.trim();
    if (
      cleanFallback &&
      cleanFallback !== 'Pembelajar Bahasa' &&
      (!data.display_name || data.display_name === 'Pembelajar Bahasa')
    ) {
      await sb.from('user_profiles').update({ display_name: cleanFallback }).eq('id', userId);
      data.display_name = cleanFallback;
    }
    return data;
  }

  const fullInsert: Record<string, unknown> = {
    id: userId,
    display_name: fallbackName.trim() || 'Pembelajar Bahasa',
    education_level: 'Umum',
    role: 'user',
    xp: 0,
    level: 1,
    streak_days: 0,
  };
  if (avatarUrl) {
    fullInsert.avatar_url = avatarUrl;
  }

  let createdRes = await sb.from('user_profiles').insert(fullInsert).select('*').single();
  if (createdRes.error && isMissingColumnError(createdRes.error)) {
    createdRes = await sb
      .from('user_profiles')
      .insert({
        id: userId,
        display_name: fallbackName.trim() || 'Pembelajar Bahasa',
      })
      .select('*')
      .single();
  }
  throwIfSupabaseError(createdRes.error, 'Gagal membuat profil awal pengguna');
  return createdRes.data;
}

export async function fetchFullSupabaseUserProfile(
  userId: string,
  email: string,
  authMeta?: {
    displayName?: string;
    avatarUrl?: string | null;
    createdAt?: string;
    emailConfirmed?: boolean;
  }
): Promise<UserProfileState> {
  const sb = requireClient();
  const preferredName =
    authMeta?.displayName?.trim() || email.split('@')[0] || 'Pembelajar Bahasa';
  const profileRow = await ensureSupabaseUserProfile(
    userId,
    preferredName,
    authMeta?.avatarUrl || null
  );

  const [
    badges,
    progRes,
    gameHistoryRes,
    favRes,
    vocabFavRes,
    vocabProgRes,
  ] = await Promise.all([
    fetchUserAchievementRows(sb, userId),
    sb
      .from('user_learning_progress')
      .select(
        'learning_content_id, completed, quiz_score, updated_at, learning_contents(title, module_code, difficulty)'
      )
      .eq('user_id', userId)
      .order('updated_at', { ascending: false }),
    sb
      .from('game_sessions')
      .select('*')
      .eq('user_id', userId)
      .order('completed_at', { ascending: false })
      .limit(100),
    sb
      .from('user_favorites')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId),
    sb
      .from('vocabulary_favorites')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId),
    sb
      .from('vocabulary_learning_progress')
      .select('entry_id, status, mastery_level, last_reviewed_at')
      .eq('user_id', userId)
      .order('last_reviewed_at', { ascending: false }),
  ]);

  let favCount = favRes.count || 0;
  if (favCount === 0) {
    try {
      const { data: fallbackRow } = await sb
        .from('app_settings')
        .select('value')
        .eq('key', `secret_user_favorites_${userId}`)
        .maybeSingle();
      if (Array.isArray(fallbackRow?.value)) {
        favCount = fallbackRow.value.length;
      }
    } catch {
      // Ignore optional fallback count
    }
  }
  const vocabFavCount = !vocabFavRes.error && vocabFavRes.count ? vocabFavRes.count : 0;

  // Learning module progress & recent activity items
  let learningRows: Array<Record<string, unknown>> = Array.isArray(progRes.data)
    ? (progRes.data as Array<Record<string, unknown>>)
    : [];
  if (progRes.error) {
    // Retry without relational join in case FK alias differs
    const retryProg = await sb
      .from('user_learning_progress')
      .select('learning_content_id, completed, quiz_score, updated_at')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false });
    learningRows = Array.isArray(retryProg.data)
      ? (retryProg.data as Array<Record<string, unknown>>)
      : [];
  }

  const completedModuleIds = learningRows
    .filter((p: Record<string, unknown>) => p.completed !== false)
    .map((p: Record<string, unknown>) => String(p.learning_content_id));

  const moduleActivities: LearningActivitySummaryItem[] = learningRows
    .slice(0, 12)
    .map((row: Record<string, unknown>) => {
      const joined = (Array.isArray(row.learning_contents)
        ? row.learning_contents[0]
        : row.learning_contents) as Record<string, unknown> | undefined;
      return {
        id: String(row.learning_content_id),
        title: joined?.title ? String(joined.title) : 'Materi Pembelajaran',
        moduleCode: joined?.module_code ? String(joined.module_code) : undefined,
        difficulty: joined?.difficulty ? String(joined.difficulty) : undefined,
        kind: 'module',
        status: row.completed !== false ? 'Selesai' : 'Sedang Dipelajari',
        quizScore: Number(row.quiz_score || 0),
        updatedAt: String(row.updated_at || new Date().toISOString()),
      };
    });

  // Vocabulary Bank learning progress
  let vocabProgressRows: Array<{
    entryId: string;
    status: string;
    masteryLevel: number;
    lastReviewedAt: string;
  }> = [];
  if (!vocabProgRes.error && Array.isArray(vocabProgRes.data)) {
    vocabProgressRows = vocabProgRes.data.map((r: Record<string, unknown>) => ({
      entryId: String(r.entry_id),
      status: String(r.status || 'learning'),
      masteryLevel: Number(r.mastery_level || 0),
      lastReviewedAt: String(r.last_reviewed_at || new Date().toISOString()),
    }));
  } else {
    vocabProgressRows = await readPrivateAppSettingList<{
      entryId: string;
      status: string;
      masteryLevel: number;
      lastReviewedAt: string;
    }>(sb, `secret_user_vocab_prog_${userId}`).catch(() => []);
  }

  const learnedVocabEntryIds = new Set(
    vocabProgressRows
      .filter((r) => r.status === 'learning' || r.status === 'mastered')
      .map((r) => r.entryId)
  );

  const vocabActivities: LearningActivitySummaryItem[] = [];
  if (vocabProgressRows.length > 0) {
    const topIds = vocabProgressRows.slice(0, 8).map((r) => r.entryId);
    const { data: vocabEntriesMeta } = await sb
      .from('vocabulary_entries')
      .select('id, headword, entry_type, difficulty')
      .in('id', topIds);
    const metaById = new Map(
      (vocabEntriesMeta || []).map((m: Record<string, unknown>) => [String(m.id), m])
    );
    for (const vp of vocabProgressRows.slice(0, 8)) {
      const meta = metaById.get(vp.entryId);
      vocabActivities.push({
        id: vp.entryId,
        title: meta?.headword ? String(meta.headword) : 'Entri Bank Kosakata',
        difficulty: meta?.difficulty ? String(meta.difficulty) : undefined,
        kind: 'vocabulary',
        status: vp.status === 'mastered' ? 'Dikuasai' : 'Sedang Dipelajari',
        quizScore: vp.masteryLevel,
        updatedAt: vp.lastReviewedAt,
      });
    }
  }

  const recentLearningActivities = [...moduleActivities, ...vocabActivities]
    .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)))
    .slice(0, 12);

  // Game sessions stats + recent 15 games
  const allGames = !gameHistoryRes.error && Array.isArray(gameHistoryRes.data)
    ? gameHistoryRes.data
    : [];
  const totalGamesPlayed = allGames.length;
  const totalGameScore = allGames.reduce((sum, g) => sum + Number(g.score || 0), 0);

  const recentGames = allGames.slice(0, 15).map((g: Record<string, unknown>) => {
    const rawTotal = Number(g.total_questions || 0);
    const rawCorrect = Number(g.correct_count || 0);
    const counts = computeGameCounts(rawTotal, rawCorrect);
    const wrongCount =
      typeof g.wrong_count === 'number' && Number.isFinite(g.wrong_count)
        ? Math.max(0, Number(g.wrong_count))
        : counts.wrongCount;
    return {
      id: String(g.id),
      gameType: g.game_type as GameType,
      difficulty: g.difficulty as DifficultyLevel,
      score: Number(g.score || 0),
      totalQuestions: counts.totalQuestions,
      correctCount: counts.correctCount,
      wrongCount,
      durationSeconds: Number(g.duration_seconds || 0),
      accuracyPercent:
        counts.totalQuestions > 0
          ? Math.round((counts.correctCount / counts.totalQuestions) * 100)
          : 0,
      xpEarned: Number(g.xp_earned || 0),
      completedAt: String(g.completed_at),
    };
  });

  const learningTrend = buildLearningTrendSeries(
    allGames.map((g: Record<string, unknown>) => {
      const rawTotal = Number(g.total_questions || 0);
      const rawCorrect = Number(g.correct_count || 0);
      return {
        score: Number(g.score || 0),
        accuracyPercent: rawTotal > 0 ? Math.round((rawCorrect / rawTotal) * 100) : 0,
        xpEarned: Number(g.xp_earned || 0),
        completedAt: String(g.completed_at || ''),
      };
    }),
    learningRows.map((l: Record<string, unknown>) => ({
      quizScore: Number(l.quiz_score || 0),
      updatedAt: String(l.updated_at || ''),
    }))
  );

  const profileAvatar =
    typeof profileRow.avatar_url === 'string' && profileRow.avatar_url.trim()
      ? profileRow.avatar_url.trim()
      : authMeta?.avatarUrl || null;

  return {
    id: String(profileRow.id),
    email,
    displayName: String(profileRow.display_name || preferredName || 'Pembelajar Bahasa'),
    educationLevel: String(profileRow.education_level || 'Umum'),
    avatarUrl: profileAvatar,
    role: resolveUserRoleFromProfileRow(
      profileRow as { role?: unknown; admin?: unknown }
    ),
    isGuest: false,
    createdAt: authMeta?.createdAt || (profileRow.created_at ? String(profileRow.created_at) : undefined),
    emailConfirmed: authMeta?.emailConfirmed,
    xp: Number(profileRow.xp || 0),
    level: Number(profileRow.level || 1),
    streakDays: Number(profileRow.streak_days || 0),
    favoritesCount: favCount + vocabFavCount,
    learnedVocabCount: completedModuleIds.length + learnedVocabEntryIds.size,
    totalGamesPlayed,
    totalGameScore,
    badges,
    completedModules: completedModuleIds,
    recentLearningActivities,
    learningTrend,
    recentGames,
  };
}

export async function updateSupabaseUserProfileFields(
  userId: string,
  displayName: string,
  educationLevel: string,
  avatarUrl?: string | null
): Promise<void> {
  const sb = requireClient();
  const patch: Record<string, unknown> = {
    display_name: displayName,
    education_level: educationLevel,
  };
  if (avatarUrl !== undefined) {
    patch.avatar_url = avatarUrl;
  }

  let { error } = await sb.from('user_profiles').update(patch).eq('id', userId);
  if (error && isMissingColumnError(error)) {
    const retryPatch: Record<string, unknown> = { display_name: displayName };
    if (!error.message.includes('education_level')) {
      retryPatch.education_level = educationLevel;
    }
    const retry = await sb.from('user_profiles').update(retryPatch).eq('id', userId);
    error = retry.error;
  }
  throwIfSupabaseError(error, 'Gagal memperbarui profil pengguna');

  // Keep Supabase Auth user_metadata synchronized safely
  await sb.auth.admin
    .updateUserById(userId, {
      user_metadata: {
        display_name: displayName,
        ...(avatarUrl !== undefined ? { avatar_url: avatarUrl } : {}),
      },
    })
    .catch(() => {});
}

export async function resetSupabaseUserXp(userId: string): Promise<boolean> {
  const sb = requireClient();
  let { data, error } = await sb
    .from('user_profiles')
    .update({
      xp: 0,
      level: 1,
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId)
    .select('id')
    .maybeSingle();

  if (error && isMissingColumnError(error)) {
    const retry = await sb
      .from('user_profiles')
      .update({ xp: 0, level: 1 })
      .eq('id', userId)
      .select('id')
      .maybeSingle();
    data = retry.data;
    error = retry.error;
    if (error && isMissingColumnError(error)) {
      const retryMin = await sb
        .from('user_profiles')
        .update({ xp: 0 })
        .eq('id', userId)
        .select('id')
        .maybeSingle();
      data = retryMin.data;
      error = retryMin.error;
    }
  }

  throwIfSupabaseError(error, 'Gagal mereset XP pengguna');
  return Boolean(data?.id);
}

export async function uploadSupabaseUserAvatar(
  userId: string,
  buffer: Buffer,
  fileName: string,
  contentType: string
): Promise<{ publicUrl: string; storagePath: string }> {
  const sb = requireClient();
  const ext =
    contentType === 'image/png'
      ? 'png'
      : contentType === 'image/webp'
        ? 'webp'
        : 'jpg';
  const safeBase = fileName.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 40) || 'avatar';
  const storagePath = `${userId}/${Date.now()}-${safeBase}.${ext}`;

  // Ensure bucket exists when using service_role
  await sb.storage
    .createBucket('avatars', {
      public: true,
      fileSizeLimit: 2097152,
      allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    })
    .catch(() => {});

  const { error } = await sb.storage.from('avatars').upload(storagePath, buffer, {
    contentType,
    upsert: true,
  });
  if (error) {
    throw new Error(`Gagal mengunggah foto profil: ${error.message}`);
  }
  const { data } = sb.storage.from('avatars').getPublicUrl(storagePath);

  // Best-effort update avatar_url on user_profiles and user_metadata
  await sb
    .from('user_profiles')
    .update({ avatar_url: data.publicUrl })
    .eq('id', userId)
    .then(() => {}, () => {});
  await sb.auth.admin
    .updateUserById(userId, { user_metadata: { avatar_url: data.publicUrl } })
    .catch(() => {});

  return { publicUrl: data.publicUrl, storagePath };
}

async function readPrivateAppSettingList<T>(sb: SupabaseClient, key: string): Promise<T[]> {
  const { data } = await sb.from('app_settings').select('value').eq('key', key).maybeSingle();
  return Array.isArray(data?.value) ? (data.value as T[]) : [];
}

async function writePrivateAppSettingList<T>(
  sb: SupabaseClient,
  key: string,
  items: T[],
  userId: string
): Promise<void> {
  const { error } = await sb.from('app_settings').upsert({
    key,
    value: items,
    updated_by: userId,
    updated_at: new Date().toISOString(),
  });
  throwIfSupabaseError(error, 'Gagal menyimpan daftar pengguna ke Supabase');
}

export async function fetchSupabaseFavoriteSnapshots(
  userId: string
): Promise<FavoriteWordSnapshot[]> {
  const sb = requireClient();
  const snapshots: FavoriteWordSnapshot[] = [];
  const seenSlugs = new Set<string>();

  // 1. Try 005 snapshot columns directly on user_favorites
  const snapRes = await sb
    .from('user_favorites')
    .select(
      'word_id, word_slug, word_text, part_of_speech, short_definition, source_name, source_url, created_at'
    )
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (!snapRes.error && Array.isArray(snapRes.data)) {
    const legacyWordIds: string[] = [];
    for (const row of snapRes.data) {
      const slug = row.word_slug ? String(row.word_slug) : '';
      if (slug && row.word_text) {
        if (!seenSlugs.has(slug)) {
          seenSlugs.add(slug);
          snapshots.push({
            slug,
            word: String(row.word_text),
            partOfSpeech: String(row.part_of_speech || ''),
            shortDefinition: String(row.short_definition || ''),
            sourceName: String(row.source_name || 'KamusDaring (kamusdaring.web.id)'),
            sourceUrl: String(row.source_url || `https://kamusdaring.web.id/${encodeURIComponent(slug)}`),
            savedAt: String(row.created_at || new Date().toISOString()),
          });
        }
      } else if (row.word_id) {
        legacyWordIds.push(String(row.word_id));
      }
    }

    if (legacyWordIds.length > 0) {
      const { data: legacyWords, error: legacyWordsErr } = await sb
        .from('words')
        .select('id, word, slug, part_of_speech, source_name, word_definitions(definition_text, definition_order)')
        .in('id', legacyWordIds);
      if (!legacyWordsErr) {
        for (const w of legacyWords || []) {
          const s = String(w.slug);
          if (!seenSlugs.has(s)) {
            seenSlugs.add(s);
            const defs = Array.isArray(w.word_definitions) ? w.word_definitions : [];
            const firstDef = defs[0] as Record<string, unknown> | undefined;
            snapshots.push({
              slug: s,
              word: String(w.word),
              partOfSpeech: String(w.part_of_speech || ''),
              shortDefinition: firstDef ? String(firstDef.definition_text || '') : '',
              sourceName: String(w.source_name || 'KamusDaring (kamusdaring.web.id)'),
              sourceUrl: `https://kamusdaring.web.id/${encodeURIComponent(s)}`,
              savedAt: new Date().toISOString(),
            });
          }
        }
      }
    }
  } else if (snapRes.error && !isMissingColumnError(snapRes.error)) {
    throwIfSupabaseError(snapRes.error, 'Gagal memuat kata favorit dari Supabase');
  }

  // 2. Include private snapshot list (used automatically if 005 columns aren't migrated yet)
  const fallbackList = await readPrivateAppSettingList<FavoriteWordSnapshot>(
    sb,
    `secret_user_favorites_${userId}`
  ).catch(() => [] as FavoriteWordSnapshot[]);
  for (const item of fallbackList) {
    if (item?.slug && !seenSlugs.has(item.slug)) {
      seenSlugs.add(item.slug);
      snapshots.push(item);
    }
  }

  return snapshots;
}

export async function addSupabaseFavoriteSnapshot(
  userId: string,
  input: Omit<FavoriteWordSnapshot, 'savedAt'>
): Promise<void> {
  const sb = requireClient();
  const cleanSlug = input.slug.trim();
  if (!cleanSlug) throw new Error('Slug kata wajib diisi.');

  const { data: existingRow } = await sb
    .from('user_favorites')
    .select('id')
    .eq('user_id', userId)
    .eq('word_slug', cleanSlug)
    .maybeSingle();

  if (existingRow) {
    await sb
      .from('user_favorites')
      .update({
        word_text: input.word,
        part_of_speech: input.partOfSpeech,
        short_definition: input.shortDefinition.slice(0, 280),
        source_name: input.sourceName,
        source_url: input.sourceUrl,
      })
      .eq('id', existingRow.id);
    return;
  }

  const { error } = await sb.from('user_favorites').insert({
    user_id: userId,
    word_id: null,
    word_slug: cleanSlug,
    word_text: input.word,
    part_of_speech: input.partOfSpeech,
    short_definition: input.shortDefinition.slice(0, 280),
    source_name: input.sourceName,
    source_url: input.sourceUrl,
  });

  if (!error) return;

  // If 005 migration isn't applied yet (missing word_slug column or word_id NOT NULL constraint),
  // persist cleanly into user-scoped private app_settings key.
  const isSchemaNotMigrated =
    isMissingColumnError(error) ||
    error.code === '23502' ||
    (error.message || '').toLowerCase().includes('null value in column "word_id"');

  if (!isSchemaNotMigrated) {
    throwIfSupabaseError(error, 'Gagal menyimpan kata favorit ke Supabase');
    return;
  }

  const key = `secret_user_favorites_${userId}`;
  const existingList = await readPrivateAppSettingList<FavoriteWordSnapshot>(sb, key);
  const nextList: FavoriteWordSnapshot[] = [
    {
      ...input,
      slug: cleanSlug,
      shortDefinition: input.shortDefinition.slice(0, 280),
      savedAt: new Date().toISOString(),
    },
    ...existingList.filter((item) => item.slug !== cleanSlug),
  ].slice(0, 150);
  await writePrivateAppSettingList(sb, key, nextList, userId);
}

export async function removeSupabaseFavoriteBySlug(userId: string, slug: string): Promise<void> {
  const sb = requireClient();
  const delBySlug = await sb
    .from('user_favorites')
    .delete()
    .eq('user_id', userId)
    .eq('word_slug', slug);

  if (delBySlug.error && isMissingColumnError(delBySlug.error)) {
    const { data: wordRow } = await sb.from('words').select('id').eq('slug', slug).maybeSingle();
    if (wordRow) {
      await sb
        .from('user_favorites')
        .delete()
        .eq('user_id', userId)
        .eq('word_id', wordRow.id);
    }
  }

  const key = `secret_user_favorites_${userId}`;
  const existingList = await readPrivateAppSettingList<FavoriteWordSnapshot>(sb, key).catch(
    () => [] as FavoriteWordSnapshot[]
  );
  if (existingList.some((item) => item.slug === slug)) {
    await writePrivateAppSettingList(
      sb,
      key,
      existingList.filter((item) => item.slug !== slug),
      userId
    ).catch(() => {});
  }
}

export async function fetchSupabaseSearchHistory(
  userId: string,
  limit = 15
): Promise<SearchHistoryItem[]> {
  const sb = requireClient();
  const { data, error } = await sb
    .from('user_search_history')
    .select('query_text, word_slug, searched_at')
    .eq('user_id', userId)
    .order('searched_at', { ascending: false })
    .limit(limit);

  if (!error && Array.isArray(data)) {
    return data.map((row) => ({
      query: String(row.query_text),
      slug: row.word_slug ? String(row.word_slug) : undefined,
      searchedAt: String(row.searched_at),
    }));
  }

  const fallback = await readPrivateAppSettingList<SearchHistoryItem>(
    sb,
    `secret_user_search_history_${userId}`
  ).catch(() => [] as SearchHistoryItem[]);
  return fallback.slice(0, limit);
}

export async function recordSupabaseSearchHistory(
  userId: string,
  query: string,
  slug?: string
): Promise<void> {
  const clean = query.trim();
  if (clean.length < 2) return;
  const sb = requireClient();

  const { error } = await sb.from('user_search_history').upsert(
    {
      user_id: userId,
      query_text: clean,
      word_slug: slug || null,
      searched_at: new Date().toISOString(),
    },
    { onConflict: 'user_id,query_text' }
  );

  if (!error) return;
  if (!isMissingTableError(error)) return;

  const key = `secret_user_search_history_${userId}`;
  const existing = await readPrivateAppSettingList<SearchHistoryItem>(sb, key).catch(
    () => [] as SearchHistoryItem[]
  );
  const next: SearchHistoryItem[] = [
    { query: clean, slug, searchedAt: new Date().toISOString() },
    ...existing.filter((item) => item.query.toLowerCase() !== clean.toLowerCase()),
  ].slice(0, 20);
  await writePrivateAppSettingList(sb, key, next, userId).catch(() => {});
}

export async function clearSupabaseSearchHistory(userId: string): Promise<void> {
  const sb = requireClient();
  const { error } = await sb.from('user_search_history').delete().eq('user_id', userId);
  if (error && isMissingTableError(error)) {
    await writePrivateAppSettingList(sb, `secret_user_search_history_${userId}`, [], userId).catch(
      () => {}
    );
  }
}

export async function deleteSupabaseSearchHistoryItem(
  userId: string,
  queryText: string
): Promise<void> {
  const clean = queryText.trim();
  if (!clean) return;
  const sb = requireClient();
  const { error } = await sb
    .from('user_search_history')
    .delete()
    .eq('user_id', userId)
    .ilike('query_text', clean);
  if (error && isMissingTableError(error)) {
    const key = `secret_user_search_history_${userId}`;
    const existing = await readPrivateAppSettingList<SearchHistoryItem>(sb, key).catch(
      () => [] as SearchHistoryItem[]
    );
    await writePrivateAppSettingList(
      sb,
      key,
      existing.filter((item) => item.query.toLowerCase() !== clean.toLowerCase()),
      userId
    ).catch(() => {});
  }
}

export async function fetchSupabaseUserFavorites(userId: string): Promise<WordEntry[]> {
  const snaps = await fetchSupabaseFavoriteSnapshots(userId);
  return snaps.map((s) => ({
    id: `fav-${s.slug}`,
    word: s.word,
    slug: s.slug,
    pronunciation: '',
    syllables: s.word,
    audioUrl: null,
    partOfSpeech: s.partOfSpeech || 'Kata',
    definitions: [
      {
        id: `fav-def-${s.slug}`,
        order: 1,
        partOfSpeech: s.partOfSpeech || 'Kata',
        text: s.shortDefinition,
        sourceAttribution: s.sourceName,
        sourceType: 'editorial',
        isVerified: false,
      },
    ],
    synonyms: [],
    antonyms: [],
    derivedWords: [],
    examples: [],
    figurativeMeanings: [],
    idioms: [],
    etymology: null,
    relatedWords: [],
    category: 'Favorit',
    sourceAttribution: s.sourceName,
    sourceType: 'editorial',
    verificationStatus: 'published',
    isStandard: true,
    nonStandardForms: [],
    searchCount: 0,
    updatedAt: s.savedAt,
  }));
}

export async function addSupabaseFavoriteBySlug(userId: string, slug: string): Promise<void> {
  await addSupabaseFavoriteSnapshot(userId, {
    slug,
    word: slug.replace(/-/g, ' '),
    partOfSpeech: 'Kata',
    shortDefinition: '',
    sourceName: 'KamusDaring (kamusdaring.web.id)',
    sourceUrl: `https://kamusdaring.web.id/${encodeURIComponent(slug)}`,
  });
}

// ----------------------------------------------------------------------------
// AI CONVERSATIONS & DAILY QUOTA
// ----------------------------------------------------------------------------
export async function countTodaySupabaseAiRequests(userId: string | null, sessionKey: string): Promise<number> {
  const sb = requireClient();
  const startOfDay = new Date();
  startOfDay.setUTCHours(0, 0, 0, 0);

  let query = sb
    .from('ai_conversations')
    .select('id', { count: 'exact', head: true })
    .gte('created_at', startOfDay.toISOString());

  if (userId) {
    query = query.eq('user_id', userId);
  } else {
    query = query.eq('session_key', sessionKey);
  }

  const { count, error } = await query;
  if (error && !isMissingTableError(error)) {
    return 0;
  }
  return count || 0;
}

export async function saveSupabaseAiConversation(entry: {
  userId: string | null;
  sessionKey: string;
  mode: AiExplanationMode;
  userMessage: string;
  assistantResponse: string;
}): Promise<string> {
  const sb = requireClient();
  const { data, error } = await sb
    .from('ai_conversations')
    .insert({
      user_id: entry.userId,
      session_key: entry.sessionKey,
      explanation_mode: entry.mode,
      user_message: entry.userMessage,
      assistant_response: entry.assistantResponse,
    })
    .select('id')
    .single();
  throwIfSupabaseError(error, 'Gagal menyimpan riwayat percakapan AI');
  return String(data?.id || `ai-${Date.now()}`);
}

export async function fetchSupabaseAiHistory(userId: string): Promise<
  Array<{
    id: string;
    mode: AiExplanationMode;
    userMessage: string;
    assistantResponse: string;
    feedback?: 'helpful' | 'needs_improvement';
    createdAt: string;
  }>
> {
  const sb = requireClient();
  const { data, error } = await sb
    .from('ai_conversations')
    .select('id, explanation_mode, user_message, assistant_response, feedback, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: true })
    .limit(30);
  throwIfSupabaseError(error, 'Gagal mengambil riwayat EduZone AI Bahasa');
  return (data || []).map((r) => ({
    id: String(r.id),
    mode: r.explanation_mode as AiExplanationMode,
    userMessage: String(r.user_message),
    assistantResponse: String(r.assistant_response),
    feedback: r.feedback ? (r.feedback as 'helpful' | 'needs_improvement') : undefined,
    createdAt: String(r.created_at),
  }));
}

export async function clearSupabaseAiHistory(userId: string): Promise<void> {
  const sb = requireClient();
  const { error } = await sb.from('ai_conversations').delete().eq('user_id', userId);
  throwIfSupabaseError(error, 'Gagal menghapus riwayat percakapan AI');
}

export async function updateSupabaseAiFeedback(
  id: string,
  feedback: 'helpful' | 'needs_improvement',
  userId: string | null
): Promise<void> {
  const sb = requireClient();
  let query = sb.from('ai_conversations').update({ feedback }).eq('id', id);
  if (userId) {
    query = query.eq('user_id', userId);
  }
  const { error } = await query;
  throwIfSupabaseError(error, 'Gagal menyimpan umpan balik AI');
}

// ----------------------------------------------------------------------------
// ADMIN FULL CRUD & SEEDING HELPERS
// ----------------------------------------------------------------------------
export async function createSupabaseWordFull(input: {
  word: string;
  slug: string;
  partOfSpeech: string;
  category: string;
  definition: string;
  pronunciation?: string;
  syllables?: string;
  synonyms?: string[];
  antonyms?: string[];
  relatedWords?: string[];
  example?: string;
  rootWord?: string;
  derivedWords?: string[];
  nonStandardForms?: string[];
  isStandard?: boolean;
  usageLabel?: string;
  sourceAttribution?: string;
  sourceType?: WordEntry['sourceType'];
  verificationStatus: VerificationStatus;
  createdBy?: string;
}): Promise<{ id: string; slug: string }> {
  const sb = requireClient();
  const { data: catRow } = await sb
    .from('word_categories')
    .select('id')
    .eq('name', input.category)
    .maybeSingle();

  const { data: wordRow, error: wErr } = await sb
    .from('words')
    .insert({
      word: input.word,
      slug: input.slug,
      pronunciation: input.pronunciation || `/${input.word.toLowerCase()}/`,
      syllables: input.syllables || input.word.toLowerCase(),
      part_of_speech: input.partOfSpeech,
      root_word: input.rootWord || input.word,
      derived_words: input.derivedWords || [],
      category_id: catRow?.id || null,
      category_name: input.category,
      source_name: input.sourceAttribution || 'Tim Redaksi EduZone KAMUS',
      source_type: input.sourceType || 'editorial',
      verification_status: input.verificationStatus,
      is_standard: input.isStandard !== false,
      non_standard_forms: input.nonStandardForms || [],
      created_by: input.createdBy || null,
    })
    .select('id, slug')
    .single();
  throwIfSupabaseError(wErr, 'Gagal menyimpan entri kata ke Supabase');

  const wordId = String(wordRow!.id);

  const { error: defErr } = await sb.from('word_definitions').insert({
    word_id: wordId,
    definition_order: 1,
    part_of_speech: input.partOfSpeech,
    definition_text: input.definition,
    usage_label: input.usageLabel || null,
    source_attribution: input.sourceAttribution || 'Tim Redaksi EduZone KAMUS',
    is_verified:
      input.verificationStatus === 'verified' || input.verificationStatus === 'published',
  });
  throwIfSupabaseError(defErr, 'Gagal menyimpan definisi kata');

  const relationRows = [
    ...(input.synonyms || []).map((target) => ({
      word_id: wordId,
      relation_type: 'synonym',
      target_word: target,
      target_slug: slugifyWord(target),
    })),
    ...(input.antonyms || []).map((target) => ({
      word_id: wordId,
      relation_type: 'antonym',
      target_word: target,
      target_slug: slugifyWord(target),
    })),
    ...(input.relatedWords || []).map((target) => ({
      word_id: wordId,
      relation_type: 'related',
      target_word: target,
      target_slug: slugifyWord(target),
    })),
  ];
  if (relationRows.length > 0) {
    await sb.from('word_relations').insert(relationRows);
  }

  if (input.example && input.example.trim()) {
    await sb.from('word_examples').insert({
      word_id: wordId,
      sentence: input.example.trim(),
      context_label: input.category,
    });
  }

  return { id: wordId, slug: String(wordRow!.slug) };
}

export async function updateSupabaseWordFull(
  id: string,
  body: Record<string, unknown>
): Promise<void> {
  const sb = requireClient();
  const patch: Record<string, unknown> = {};

  if (typeof body.word === 'string' && body.word.trim()) {
    patch.word = body.word.trim();
    patch.slug = slugifyWord(body.word.trim());
  }
  if (typeof body.partOfSpeech === 'string') patch.part_of_speech = body.partOfSpeech;
  if (typeof body.category === 'string') {
    patch.category_name = body.category;
    const { data: catRow } = await sb
      .from('word_categories')
      .select('id')
      .eq('name', body.category)
      .maybeSingle();
    if (catRow) patch.category_id = catRow.id;
  }
  if (typeof body.verificationStatus === 'string') {
    patch.verification_status = body.verificationStatus;
  }
  if (typeof body.pronunciation === 'string') patch.pronunciation = body.pronunciation;
  if (typeof body.syllables === 'string') patch.syllables = body.syllables;
  if (typeof body.isStandard === 'boolean') patch.is_standard = body.isStandard;
  if (Array.isArray(body.nonStandardForms)) patch.non_standard_forms = body.nonStandardForms;

  if (Object.keys(patch).length > 0) {
    const { error } = await sb.from('words').update(patch).eq('id', id);
    throwIfSupabaseError(error, 'Gagal memperbarui kata');
  }

  if (typeof body.definition === 'string' && body.definition.trim()) {
    const { data: existingDef } = await sb
      .from('word_definitions')
      .select('id')
      .eq('word_id', id)
      .order('definition_order', { ascending: true })
      .limit(1)
      .maybeSingle();

    const isVerified =
      body.verificationStatus === 'verified' || body.verificationStatus === 'published';

    if (existingDef) {
      await sb
        .from('word_definitions')
        .update({
          definition_text: body.definition.trim(),
          part_of_speech:
            typeof body.partOfSpeech === 'string' ? body.partOfSpeech : undefined,
          is_verified: typeof body.verificationStatus === 'string' ? isVerified : undefined,
        })
        .eq('id', existingDef.id);
    } else {
      await sb.from('word_definitions').insert({
        word_id: id,
        definition_order: 1,
        part_of_speech: String(body.partOfSpeech || 'Nomina (n)'),
        definition_text: body.definition.trim(),
        is_verified: isVerified,
      });
    }
  }

  if (Array.isArray(body.synonyms) || Array.isArray(body.antonyms)) {
    if (Array.isArray(body.synonyms)) {
      await sb.from('word_relations').delete().eq('word_id', id).eq('relation_type', 'synonym');
      const rows = (body.synonyms as string[]).filter(Boolean).map((s) => ({
        word_id: id,
        relation_type: 'synonym',
        target_word: s.trim(),
        target_slug: slugifyWord(s.trim()),
      }));
      if (rows.length > 0) await sb.from('word_relations').insert(rows);
    }
    if (Array.isArray(body.antonyms)) {
      await sb.from('word_relations').delete().eq('word_id', id).eq('relation_type', 'antonym');
      const rows = (body.antonyms as string[]).filter(Boolean).map((s) => ({
        word_id: id,
        relation_type: 'antonym',
        target_word: s.trim(),
        target_slug: slugifyWord(s.trim()),
      }));
      if (rows.length > 0) await sb.from('word_relations').insert(rows);
    }
  }

  if (typeof body.example === 'string' && body.example.trim()) {
    const { data: existingEx } = await sb
      .from('word_examples')
      .select('id')
      .eq('word_id', id)
      .limit(1)
      .maybeSingle();
    if (existingEx) {
      await sb
        .from('word_examples')
        .update({ sentence: body.example.trim() })
        .eq('id', existingEx.id);
    } else {
      await sb.from('word_examples').insert({
        word_id: id,
        sentence: body.example.trim(),
        context_label: String(body.category || 'Umum'),
      });
    }
  }
}

export async function fetchSupabaseAdminAnalytics(): Promise<{
  usersCount: number;
  synonymCount: number;
  antonymCount: number;
  proverbCount: number;
  idiomCount: number;
  vocabularyMigrationReady: boolean;
  learningModulesCount: number;
  gameQuestionsCount: number;
  aiRequestsCount: number;
  pendingSuggestionsCount: number;
  aiLogs: Array<{
    id: string;
    mode: string;
    userPrompt: string;
    groundedWord?: string;
    feedback?: string;
    createdAt: string;
  }>;
  suggestions: WordSuggestionItem[];
  users: UserProfileState[];
  settings: AppSettingsState;
}> {
  const sb = requireClient();

  await Promise.allSettled([
    initialLearningSyncCompleted ? Promise.resolve() : syncLearningModulesToSupabase(),
    initialGameSyncCompleted ? Promise.resolve() : syncGameQuestionBankToSupabase(),
    initialVocabSyncCompleted ? Promise.resolve() : syncVocabularyEntriesToSupabase(),
  ]);

  const [
    learnRes,
    qRes,
    aiCountRes,
    aiLogsRes,
    usersCountRes,
    usersRes,
    authUsersRes,
    synCountRes,
    antCountRes,
    prvCountRes,
    idmCountRes,
    settings,
  ] = await Promise.all([
    sb.from('learning_contents').select('id', { count: 'exact', head: true }),
    sb.from('game_questions').select('id', { count: 'exact', head: true }),
    sb.from('ai_conversations').select('id', { count: 'exact', head: true }),
    sb
      .from('ai_conversations')
      .select('id, explanation_mode, user_message, feedback, created_at')
      .order('created_at', { ascending: false })
      .limit(25),
    sb.from('user_profiles').select('id', { count: 'exact', head: true }),
    sb.from('user_profiles').select('*').order('xp', { ascending: false }).limit(100),
    sb.auth.admin.listUsers({ perPage: 200 }).catch(() => ({ data: { users: [] }, error: null })),
    sb.from('vocabulary_entries').select('id', { count: 'exact', head: true }).eq('entry_type', 'synonym'),
    sb.from('vocabulary_entries').select('id', { count: 'exact', head: true }).eq('entry_type', 'antonym'),
    sb.from('vocabulary_entries').select('id', { count: 'exact', head: true }).eq('entry_type', 'proverb'),
    sb.from('vocabulary_entries').select('id', { count: 'exact', head: true }).eq('entry_type', 'idiom'),
    fetchSupabaseSettings().catch(() => ({
      siteName: 'EduZone KAMUS',
      tagline: 'Kenali Kata. Pahami Makna. Kuasai Bahasa.',
      aiDailyLimit: 40,
      allowPublicWordSuggestions: false,
      externalLookupEnabled: true,
      externalProvider: 'kamusdaring' as const,
      externalCacheDurationMinutes: 1440,
    })),
  ]);

  const emailById = new Map<string, string>();
  const authUsersList = authUsersRes?.data?.users || [];
  for (const au of authUsersList) {
    if (au?.id && au?.email) {
      emailById.set(String(au.id), String(au.email));
    }
  }

  const vocabMissing = isMissingTableError(synCountRes.error);

  const users: UserProfileState[] = (usersRes.data || []).map((u) => ({
    id: String(u.id),
    email: emailById.get(String(u.id)) || '',
    displayName: String(u.display_name || 'Pengguna'),
    educationLevel: String(u.education_level || 'Umum'),
    avatarUrl: typeof u.avatar_url === 'string' ? u.avatar_url : null,
    role: resolveUserRoleFromProfileRow(u as { role?: unknown; admin?: unknown }),
    xp: Number(u.xp || 0),
    level: Number(u.level || 1),
    streakDays: Number(u.streak_days || 0),
    badges: [],
    completedModules: [],
    recentGames: [],
  }));

  return {
    usersCount: usersCountRes.count ?? users.length,
    synonymCount: vocabMissing ? 0 : synCountRes.count || 0,
    antonymCount: vocabMissing ? 0 : antCountRes.count || 0,
    proverbCount: vocabMissing ? 0 : prvCountRes.count || 0,
    idiomCount: vocabMissing ? 0 : idmCountRes.count || 0,
    vocabularyMigrationReady: !vocabMissing,
    learningModulesCount: isMissingTableError(learnRes.error) ? 0 : learnRes.count || 0,
    gameQuestionsCount: isMissingTableError(qRes.error) ? 0 : qRes.count || 0,
    aiRequestsCount: isMissingTableError(aiCountRes.error) ? 0 : aiCountRes.count || 0,
    pendingSuggestionsCount: 0,
    aiLogs: (aiLogsRes.data || []).map((a) => ({
      id: String(a.id),
      mode: String(a.explanation_mode),
      userPrompt: String(a.user_message),
      feedback: a.feedback ? String(a.feedback) : undefined,
      createdAt: String(a.created_at),
    })),
    suggestions: [],
    users,
    settings,
  };
}

export async function fetchSupabaseDailySchedule(): Promise<DailyWordScheduleItem[]> {
  const sb = requireClient();
  const { data, error } = await sb
    .from('daily_words')
    .select('id, word_id, featured_date, editorial_highlight, words(word, slug)')
    .order('featured_date', { ascending: false })
    .limit(30);
  if (error && isMissingTableError(error)) {
    return [];
  }
  throwIfSupabaseError(error, 'Gagal mengambil jadwal kata harian');

  return (data || []).map((r: Record<string, unknown>) => {
    const w = (Array.isArray(r.words) ? r.words[0] : r.words) as
      | { word?: string; slug?: string }
      | undefined;
    return {
      id: String(r.id),
      wordId: String(r.word_id),
      word: String(w?.word || ''),
      slug: String(w?.slug || ''),
      featuredDate: String(r.featured_date),
      editorialHighlight: String(r.editorial_highlight || ''),
    };
  });
}

export async function seedEditorialContentToSupabase(_adminUserId?: string): Promise<{
  categoriesInserted: number;
  wordsInserted: number;
  learningInserted: number;
  questionsInserted: number;
}> {
  const sb = requireClient();

  let categoriesInserted = 0;
  for (let i = 0; i < SEED_CATEGORIES.length; i++) {
    const cat = SEED_CATEGORIES[i];
    const { data: exists } = await sb
      .from('word_categories')
      .select('id')
      .eq('slug', cat.slug)
      .maybeSingle();
    if (!exists) {
      const { error } = await sb.from('word_categories').insert({
        slug: cat.slug,
        name: cat.name,
        description: cat.description,
        display_order: i + 1,
      });
      if (!error) categoriesInserted++;
    }
  }

  const syncedLearning = await syncLearningModulesToSupabase();
  const learningInserted = syncedLearning.learningInserted;

  const syncedGames = await syncGameQuestionBankToSupabase();
  const questionsInserted = syncedGames.questionsInserted;

  await syncVocabularyEntriesToSupabase().catch(() => {});

  return {
    categoriesInserted,
    wordsInserted: 0,
    learningInserted,
    questionsInserted,
  };
}

// ============================================================================
// BANK KOSAKATA & UNGKAPAN (SINONIM, ANTONIM, PERIBAHASA, IDIOM)
// ============================================================================
export class VocabularyDuplicateError extends Error {
  code = 'VOCABULARY_DUPLICATE';
  constructor(message: string) {
    super(message);
    this.name = 'VocabularyDuplicateError';
  }
}

let vocabSyncPromise: Promise<{ inserted: number; totalAfterSync: number; tableReady: boolean }> | null =
  null;
let initialVocabSyncCompleted = false;

function mapVocabularyRow(row: Record<string, unknown>): VocabularyEntry {
  const rawRelations = Array.isArray(row.vocabulary_relations) ? row.vocabulary_relations : [];
  const relations: VocabularyRelationItem[] = rawRelations.map((r: Record<string, unknown>) => ({
    id: r.id ? String(r.id) : undefined,
    relatedWord: String(r.related_word || ''),
    relationType: r.relation_type === 'antonym' ? 'antonym' : 'synonym',
    explanation: r.explanation ? String(r.explanation) : '',
  }));

  return {
    id: String(row.id),
    entryType: row.entry_type as VocabularyEntryType,
    headword: String(row.headword),
    normalizedHeadword: String(row.normalized_headword || normalizeHeadword(String(row.headword || ''))),
    meaning: String(row.meaning || ''),
    explanation: String(row.explanation || ''),
    exampleSentence: String(row.example_sentence || ''),
    literalMeaning: row.literal_meaning ? String(row.literal_meaning) : '',
    difficulty: (row.difficulty as DifficultyLevel) || 'Pemula',
    category: String(row.category || 'Umum'),
    theme: String(row.theme || row.category || 'Umum'),
    sourceName: String(row.source_name || 'Tim Redaksi EduZone KAMUS'),
    sourceUrl: row.source_url ? String(row.source_url) : null,
    isPublished: row.is_published !== false,
    relations,
    createdBy: row.created_by ? String(row.created_by) : null,
    createdAt: row.created_at ? String(row.created_at) : undefined,
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}

export async function syncVocabularyEntriesToSupabase(): Promise<{
  inserted: number;
  totalAfterSync: number;
  tableReady: boolean;
}> {
  if (vocabSyncPromise) return vocabSyncPromise;

  vocabSyncPromise = (async () => {
    const sb = requireClient();
    const { data: existingRows, error } = await sb
      .from('vocabulary_entries')
      .select('id, entry_type, normalized_headword');

    if (error) {
      if (isMissingTableError(error)) {
        return { inserted: 0, totalAfterSync: 0, tableReady: false };
      }
      throw new Error(`Gagal memeriksa Bank Kosakata di Supabase: ${error.message}`);
    }

    const existingKeys = new Set(
      (existingRows || []).map(
        (r: Record<string, unknown>) => `${String(r.entry_type)}::${String(r.normalized_headword)}`
      )
    );

    const missing = SEED_VOCABULARY_BANK.filter(
      (e) => !existingKeys.has(`${e.entryType}::${e.normalizedHeadword}`)
    );

    let inserted = 0;
    let hadError = false;
    const chunkSize = 50;
    for (let i = 0; i < missing.length; i += chunkSize) {
      const batch = missing.slice(i, i + chunkSize);
      const { data: insertedRows, error: insErr } = await sb
        .from('vocabulary_entries')
        .upsert(
          batch.map((e) => ({
            entry_type: e.entryType,
            headword: e.headword,
            normalized_headword: e.normalizedHeadword,
            meaning: e.meaning,
            explanation: e.explanation,
            example_sentence: e.exampleSentence,
            literal_meaning: e.literalMeaning || '',
            difficulty: e.difficulty,
            category: e.category,
            theme: e.theme,
            source_name: e.sourceName,
            source_url: e.sourceUrl || null,
            is_published: e.isPublished,
          })),
          { onConflict: 'entry_type,normalized_headword', ignoreDuplicates: true }
        )
        .select('id, entry_type, normalized_headword');

      if (insErr) {
        hadError = true;
        console.warn('Warning auto-syncing vocabulary_entries batch:', insErr.message);
        continue;
      }

      const idByKey = new Map(
        (insertedRows || []).map((r: Record<string, unknown>) => [
          `${String(r.entry_type)}::${String(r.normalized_headword)}`,
          String(r.id),
        ])
      );

      const relRows: Array<{
        entry_id: string;
        related_word: string;
        relation_type: 'synonym' | 'antonym';
        explanation: string;
      }> = [];
      for (const item of batch) {
        const eid = idByKey.get(`${item.entryType}::${item.normalizedHeadword}`);
        if (!eid || item.relations.length === 0) continue;
        for (const rel of item.relations) {
          relRows.push({
            entry_id: eid,
            related_word: rel.relatedWord,
            relation_type: rel.relationType,
            explanation: rel.explanation || '',
          });
        }
      }
      if (relRows.length > 0) {
        await sb
          .from('vocabulary_relations')
          .upsert(relRows, { onConflict: 'entry_id,relation_type,related_word', ignoreDuplicates: true });
      }
      inserted += insertedRows?.length || batch.length;
    }

    if (!hadError) {
      initialVocabSyncCompleted = true;
    }
    return {
      inserted,
      totalAfterSync: existingKeys.size + inserted,
      tableReady: true,
    };
  })().finally(() => {
    vocabSyncPromise = null;
  });

  return vocabSyncPromise;
}

export async function fetchSupabaseVocabularyEntries(options?: {
  includeUnpublished?: boolean;
}): Promise<{ entries: VocabularyEntry[]; tableReady: boolean }> {
  const sb = requireClient();
  if (!initialVocabSyncCompleted) {
    const syncRes = await syncVocabularyEntriesToSupabase();
    if (!syncRes.tableReady) {
      return { entries: [], tableReady: false };
    }
  }

  let query = sb
    .from('vocabulary_entries')
    .select(
      '*, vocabulary_relations ( id, related_word, relation_type, explanation )'
    )
    .order('headword', { ascending: true });

  if (!options?.includeUnpublished) {
    query = query.eq('is_published', true);
  }

  const { data, error } = await query;
  if (error) {
    if (isMissingTableError(error)) {
      return { entries: [], tableReady: false };
    }
    throw new Error(`Gagal memuat Bank Kosakata dari Supabase: ${error.message}`);
  }

  return {
    entries: (data || []).map((r) => mapVocabularyRow(r as Record<string, unknown>)),
    tableReady: true,
  };
}

export async function createSupabaseVocabularyEntry(
  input: {
    entryType: VocabularyEntryType;
    headword: string;
    normalizedHeadword: string;
    meaning: string;
    explanation: string;
    exampleSentence: string;
    literalMeaning: string;
    difficulty: DifficultyLevel;
    category: string;
    theme: string;
    sourceName: string;
    sourceUrl: string | null;
    isPublished: boolean;
    relations: VocabularyRelationItem[];
  },
  createdBy?: string
): Promise<VocabularyEntry> {
  const sb = requireClient();
  const { data: existing } = await sb
    .from('vocabulary_entries')
    .select('id')
    .eq('entry_type', input.entryType)
    .eq('normalized_headword', input.normalizedHeadword)
    .maybeSingle();

  if (existing) {
    throw new VocabularyDuplicateError(
      `Entri "${input.headword}" sudah terdaftar pada kategori ${input.entryType}.`
    );
  }

  const { data, error } = await sb
    .from('vocabulary_entries')
    .insert({
      entry_type: input.entryType,
      headword: input.headword,
      normalized_headword: input.normalizedHeadword,
      meaning: input.meaning,
      explanation: input.explanation,
      example_sentence: input.exampleSentence,
      literal_meaning: input.literalMeaning,
      difficulty: input.difficulty,
      category: input.category,
      theme: input.theme,
      source_name: input.sourceName,
      source_url: input.sourceUrl,
      is_published: input.isPublished,
      created_by: createdBy || null,
    })
    .select('*')
    .single();

  if (error) {
    if (error.code === '23505') {
      throw new VocabularyDuplicateError(`Entri "${input.headword}" sudah ada di basis data.`);
    }
    throwIfSupabaseError(error, 'Gagal menyimpan entri Bank Kosakata ke Supabase');
  }

  const entryId = String(data!.id);
  if (input.relations.length > 0) {
    await sb.from('vocabulary_relations').insert(
      input.relations.map((r) => ({
        entry_id: entryId,
        related_word: r.relatedWord,
        relation_type: r.relationType,
        explanation: r.explanation || '',
      }))
    );
  }

  const { data: full } = await sb
    .from('vocabulary_entries')
    .select('*, vocabulary_relations ( id, related_word, relation_type, explanation )')
    .eq('id', entryId)
    .single();

  return mapVocabularyRow((full || data) as Record<string, unknown>);
}

export async function updateSupabaseVocabularyEntry(
  id: string,
  patch: Partial<{
    entryType: VocabularyEntryType;
    headword: string;
    normalizedHeadword: string;
    meaning: string;
    explanation: string;
    exampleSentence: string;
    literalMeaning: string;
    difficulty: DifficultyLevel;
    category: string;
    theme: string;
    sourceName: string;
    sourceUrl: string | null;
    isPublished: boolean;
    relations: VocabularyRelationItem[];
  }>
): Promise<VocabularyEntry | null> {
  const sb = requireClient();
  const dbPatch: Record<string, unknown> = {};
  if (patch.entryType !== undefined) dbPatch.entry_type = patch.entryType;
  if (patch.headword !== undefined) {
    dbPatch.headword = patch.headword;
    dbPatch.normalized_headword = patch.normalizedHeadword || normalizeHeadword(patch.headword);
  }
  if (patch.meaning !== undefined) dbPatch.meaning = patch.meaning;
  if (patch.explanation !== undefined) dbPatch.explanation = patch.explanation;
  if (patch.exampleSentence !== undefined) dbPatch.example_sentence = patch.exampleSentence;
  if (patch.literalMeaning !== undefined) dbPatch.literal_meaning = patch.literalMeaning;
  if (patch.difficulty !== undefined) dbPatch.difficulty = patch.difficulty;
  if (patch.category !== undefined) dbPatch.category = patch.category;
  if (patch.theme !== undefined) dbPatch.theme = patch.theme;
  if (patch.sourceName !== undefined) dbPatch.source_name = patch.sourceName;
  if (patch.sourceUrl !== undefined) dbPatch.source_url = patch.sourceUrl;
  if (patch.isPublished !== undefined) dbPatch.is_published = patch.isPublished;

  if (Object.keys(dbPatch).length > 0) {
    const { error } = await sb.from('vocabulary_entries').update(dbPatch).eq('id', id);
    if (error) {
      if (error.code === '23505') {
        throw new VocabularyDuplicateError('Kata atau ungkapan tersebut sudah ada di kategori yang sama.');
      }
      throwIfSupabaseError(error, 'Gagal memperbarui entri Bank Kosakata');
    }
  }

  if (Array.isArray(patch.relations)) {
    await sb.from('vocabulary_relations').delete().eq('entry_id', id);
    if (patch.relations.length > 0) {
      await sb.from('vocabulary_relations').insert(
        patch.relations.map((r) => ({
          entry_id: id,
          related_word: r.relatedWord,
          relation_type: r.relationType,
          explanation: r.explanation || '',
        }))
      );
    }
  }

  const { data: full, error: getErr } = await sb
    .from('vocabulary_entries')
    .select('*, vocabulary_relations ( id, related_word, relation_type, explanation )')
    .eq('id', id)
    .maybeSingle();
  throwIfSupabaseError(getErr, 'Gagal memuat ulang entri Bank Kosakata');
  return full ? mapVocabularyRow(full as Record<string, unknown>) : null;
}

export async function deleteSupabaseVocabularyEntry(id: string): Promise<void> {
  const sb = requireClient();
  const { error } = await sb.from('vocabulary_entries').delete().eq('id', id);
  throwIfSupabaseError(error, 'Gagal menghapus entri Bank Kosakata');
}

export async function fetchSupabaseVocabularyFavorites(userId: string): Promise<string[]> {
  const sb = requireClient();
  const { data, error } = await sb
    .from('vocabulary_favorites')
    .select('entry_id')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (!error && Array.isArray(data)) {
    return data.map((r) => String(r.entry_id));
  }
  if (error && isMissingTableError(error)) {
    return readPrivateAppSettingList<string>(sb, `secret_user_vocab_favs_${userId}`).catch(() => []);
  }
  return [];
}

export async function addSupabaseVocabularyFavorite(userId: string, entryId: string): Promise<void> {
  const sb = requireClient();
  const { error } = await sb.from('vocabulary_favorites').upsert(
    { user_id: userId, entry_id: entryId },
    { onConflict: 'user_id,entry_id' }
  );
  if (!error) return;
  if (isMissingTableError(error) || error.code === '22P02' || error.code === '23503') {
    const key = `secret_user_vocab_favs_${userId}`;
    const existing = await readPrivateAppSettingList<string>(sb, key).catch(() => [] as string[]);
    const next = [entryId, ...existing.filter((x) => x !== entryId)].slice(0, 300);
    await writePrivateAppSettingList(sb, key, next, userId);
    return;
  }
  throwIfSupabaseError(error, 'Gagal menyimpan favorit Bank Kosakata');
}

export async function removeSupabaseVocabularyFavorite(
  userId: string,
  entryId: string
): Promise<void> {
  const sb = requireClient();
  const { error } = await sb
    .from('vocabulary_favorites')
    .delete()
    .eq('user_id', userId)
    .eq('entry_id', entryId);

  if (!error) return;
  if (isMissingTableError(error) || error.code === '22P02') {
    const key = `secret_user_vocab_favs_${userId}`;
    const existing = await readPrivateAppSettingList<string>(sb, key).catch(() => [] as string[]);
    await writePrivateAppSettingList(
      sb,
      key,
      existing.filter((x) => x !== entryId),
      userId
    );
  }
}

export async function fetchSupabaseVocabularyProgress(
  userId: string
): Promise<VocabularyLearningProgress[]> {
  const sb = requireClient();
  const { data, error } = await sb
    .from('vocabulary_learning_progress')
    .select('id, entry_id, status, mastery_level, last_reviewed_at')
    .eq('user_id', userId)
    .order('last_reviewed_at', { ascending: false });

  if (!error && Array.isArray(data)) {
    return data.map((r) => ({
      id: String(r.id),
      entryId: String(r.entry_id),
      status: (r.status as VocabularyLearningProgress['status']) || 'learning',
      masteryLevel: Number(r.mastery_level || 0),
      lastReviewedAt: String(r.last_reviewed_at),
    }));
  }
  if (error && isMissingTableError(error)) {
    return readPrivateAppSettingList<VocabularyLearningProgress>(
      sb,
      `secret_user_vocab_prog_${userId}`
    ).catch(() => []);
  }
  return [];
}

export async function saveSupabaseVocabularyProgress(
  userId: string,
  entryId: string,
  status: 'new' | 'learning' | 'mastered',
  masteryLevel: number
): Promise<VocabularyLearningProgress> {
  const sb = requireClient();
  const clamped = Math.max(0, Math.min(100, Math.round(masteryLevel)));
  const nowIso = new Date().toISOString();

  const { data, error } = await sb
    .from('vocabulary_learning_progress')
    .upsert(
      {
        user_id: userId,
        entry_id: entryId,
        status,
        mastery_level: clamped,
        last_reviewed_at: nowIso,
      },
      { onConflict: 'user_id,entry_id' }
    )
    .select('id, entry_id, status, mastery_level, last_reviewed_at')
    .single();

  if (!error && data) {
    return {
      id: String(data.id),
      entryId: String(data.entry_id),
      status: data.status as VocabularyLearningProgress['status'],
      masteryLevel: Number(data.mastery_level),
      lastReviewedAt: String(data.last_reviewed_at),
    };
  }

  if (error && (isMissingTableError(error) || error.code === '22P02' || error.code === '23503')) {
    const key = `secret_user_vocab_prog_${userId}`;
    const existing = await readPrivateAppSettingList<VocabularyLearningProgress>(sb, key).catch(
      () => [] as VocabularyLearningProgress[]
    );
    const item: VocabularyLearningProgress = {
      entryId,
      status,
      masteryLevel: clamped,
      lastReviewedAt: nowIso,
    };
    const next = [item, ...existing.filter((x) => x.entryId !== entryId)].slice(0, 400);
    await writePrivateAppSettingList(sb, key, next, userId);
    return item;
  }

  throwIfSupabaseError(error, 'Gagal menyimpan progres belajar kosakata');
  return { entryId, status, masteryLevel: clamped, lastReviewedAt: nowIso };
}
