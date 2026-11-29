import type {
  DifficultyLevel,
  GameQuestionFull,
  GameType,
  VocabularyCounts,
  VocabularyEntry,
  VocabularyEntryType,
  VocabularyRelationItem,
} from '../types/kamus';

export const VOCABULARY_ENTRY_TYPES: VocabularyEntryType[] = [
  'synonym',
  'antonym',
  'proverb',
  'idiom',
];

export const VOCABULARY_TYPE_LABELS: Record<VocabularyEntryType, string> = {
  synonym: 'Bank Sinonim',
  antonym: 'Bank Antonim',
  proverb: 'Bank Peribahasa',
  idiom: 'Bank Idiom',
};

export const VOCABULARY_DIFFICULTIES: DifficultyLevel[] = ['Pemula', 'Menengah', 'Lanjutan'];

export function isValidVocabularyType(val: string): val is VocabularyEntryType {
  return VOCABULARY_ENTRY_TYPES.includes(val as VocabularyEntryType);
}

export function normalizeHeadword(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[“”"'`.,!?;:()]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function filterVocabularyEntries(
  entries: VocabularyEntry[],
  options: {
    entryType?: VocabularyEntryType | 'all';
    q?: string;
    letter?: string;
    category?: string;
    theme?: string;
    difficulty?: DifficultyLevel | 'Semua';
    publishedOnly?: boolean;
    statusFilter?: 'all' | 'published' | 'draft';
  }
): VocabularyEntry[] {
  const qNorm = normalizeHeadword(options.q || '');
  const letter = (options.letter || '').trim().toUpperCase();
  const category = (options.category || '').trim();
  const theme = (options.theme || '').trim();

  return entries.filter((entry) => {
    if (options.publishedOnly && !entry.isPublished) return false;
    if (options.statusFilter === 'published' && !entry.isPublished) return false;
    if (options.statusFilter === 'draft' && entry.isPublished) return false;
    if (options.entryType && options.entryType !== 'all' && entry.entryType !== options.entryType) {
      return false;
    }
    if (options.difficulty && options.difficulty !== 'Semua' && entry.difficulty !== options.difficulty) {
      return false;
    }
    if (category && category !== 'Semua' && entry.category.toLowerCase() !== category.toLowerCase()) {
      return false;
    }
    if (theme && theme !== 'Semua' && entry.theme.toLowerCase() !== theme.toLowerCase()) {
      return false;
    }
    if (letter && letter !== 'SEMUA') {
      const firstChar = entry.headword.trim().charAt(0).toUpperCase();
      if (firstChar !== letter) return false;
    }
    if (qNorm) {
      const haystack = [
        entry.headword,
        entry.meaning,
        entry.explanation,
        entry.exampleSentence,
        entry.literalMeaning || '',
        entry.category,
        entry.theme,
        ...entry.relations.map((r) => r.relatedWord),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(qNorm)) return false;
    }
    return true;
  });
}

export function computeVocabularyCounts(entries: VocabularyEntry[]): VocabularyCounts {
  const counts: VocabularyCounts = {
    synonym: 0,
    antonym: 0,
    proverb: 0,
    idiom: 0,
    total: 0,
  };
  for (const e of entries) {
    if (e.entryType === 'synonym') counts.synonym += 1;
    else if (e.entryType === 'antonym') counts.antonym += 1;
    else if (e.entryType === 'proverb') counts.proverb += 1;
    else if (e.entryType === 'idiom') counts.idiom += 1;
    counts.total += 1;
  }
  return counts;
}

export interface VocabularyValidationResult {
  valid: boolean;
  errors: string[];
  sanitized?: {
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
  };
}

export function validateVocabularyEntryInput(
  raw: Record<string, unknown>,
  options?: { partial?: boolean }
): VocabularyValidationResult {
  const errors: string[] = [];
  const partial = Boolean(options?.partial);

  const rawType = typeof raw.entryType === 'string' ? raw.entryType.trim() : '';
  const entryType: VocabularyEntryType = isValidVocabularyType(rawType) ? rawType : 'synonym';
  if ((!partial || raw.entryType !== undefined) && !isValidVocabularyType(rawType)) {
    errors.push('Jenis entri harus synonym, antonym, proverb, atau idiom.');
  }

  const headword = typeof raw.headword === 'string' ? raw.headword.trim() : '';
  if ((!partial || raw.headword !== undefined) && headword.length < 2) {
    errors.push('Kata utama atau ungkapan wajib diisi (minimal 2 karakter).');
  }

  const meaning = typeof raw.meaning === 'string' ? raw.meaning.trim() : '';
  if ((!partial || raw.meaning !== undefined) && meaning.length < 3) {
    errors.push('Makna wajib diisi (minimal 3 karakter).');
  }

  const explanation = typeof raw.explanation === 'string' ? raw.explanation.trim() : '';
  const exampleSentence = typeof raw.exampleSentence === 'string' ? raw.exampleSentence.trim() : '';
  const literalMeaning = typeof raw.literalMeaning === 'string' ? raw.literalMeaning.trim() : '';

  const rawDiff = typeof raw.difficulty === 'string' ? raw.difficulty.trim() : 'Pemula';
  const difficulty: DifficultyLevel = VOCABULARY_DIFFICULTIES.includes(rawDiff as DifficultyLevel)
    ? (rawDiff as DifficultyLevel)
    : 'Pemula';

  const category =
    typeof raw.category === 'string' && raw.category.trim() ? raw.category.trim() : 'Umum';
  const theme = typeof raw.theme === 'string' && raw.theme.trim() ? raw.theme.trim() : 'Umum';
  const sourceName =
    typeof raw.sourceName === 'string' && raw.sourceName.trim()
      ? raw.sourceName.trim()
      : 'Tim Redaksi EduZone KAMUS';
  const sourceUrl =
    typeof raw.sourceUrl === 'string' && raw.sourceUrl.trim() ? raw.sourceUrl.trim() : null;

  const isPublished = typeof raw.isPublished === 'boolean' ? raw.isPublished : true;

  let relations: VocabularyRelationItem[] = [];
  if (Array.isArray(raw.relations)) {
    relations = raw.relations
      .map((item): VocabularyRelationItem | null => {
        if (typeof item === 'string') {
          const w = item.trim();
          if (!w) return null;
          return {
            relatedWord: w,
            relationType: entryType === 'antonym' ? 'antonym' : 'synonym',
            explanation: '',
          };
        }
        const obj = item as Record<string, unknown>;
        const w = String(obj?.relatedWord || '').trim();
        if (!w) return null;
        return {
          relatedWord: w,
          relationType:
            obj?.relationType === 'antonym' || entryType === 'antonym' ? 'antonym' : 'synonym',
          explanation: typeof obj?.explanation === 'string' ? obj.explanation.trim() : '',
        };
      })
      .filter((r): r is VocabularyRelationItem => r !== null);
  } else if (typeof raw.relatedWordsText === 'string') {
    relations = raw.relatedWordsText
      .split(/[,;\n]/)
      .map((s) => s.trim())
      .filter(Boolean)
      .map((w) => ({
        relatedWord: w,
        relationType: entryType === 'antonym' ? 'antonym' : 'synonym',
        explanation: '',
      }));
  }

  // Deduplicate relations case-insensitively
  const seenRel = new Set<string>();
  relations = relations.filter((r) => {
    const key = r.relatedWord.toLowerCase();
    if (seenRel.has(key) || key === headword.toLowerCase()) return false;
    seenRel.add(key);
    return true;
  });

  // Publish completeness guard
  if (!partial && isPublished) {
    if (!explanation || explanation.length < 5) {
      errors.push('Penjelasan lengkap wajib diisi sebelum menerbitkan entri.');
    }
    if (!exampleSentence || exampleSentence.length < 5) {
      errors.push('Contoh kalimat wajib diisi sebelum menerbitkan entri.');
    }
    if ((entryType === 'synonym' || entryType === 'antonym') && relations.length === 0) {
      errors.push(
        entryType === 'synonym'
          ? 'Minimal satu kata sinonim terkait wajib diisi sebelum menerbitkan entri.'
          : 'Minimal satu kata antonim terkait wajib diisi sebelum menerbitkan entri.'
      );
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: [],
    sanitized: {
      entryType,
      headword,
      normalizedHeadword: normalizeHeadword(headword),
      meaning,
      explanation,
      exampleSentence,
      literalMeaning,
      difficulty,
      category,
      theme,
      sourceName,
      sourceUrl,
      isPublished,
      relations,
    },
  };
}

export interface VocabularyQuizQuestion {
  entryId: string;
  prompt: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export function buildVocabularyQuizQuestions(
  entries: VocabularyEntry[],
  entryType: VocabularyEntryType,
  limit = 5
): VocabularyQuizQuestion[] {
  const pool = entries.filter((e) => e.isPublished && e.entryType === entryType);
  if (pool.length < 2) return [];

  const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, limit);
  return shuffled
    .map((target): VocabularyQuizQuestion | null => {
      if (entryType === 'synonym' || entryType === 'antonym') {
        const correctRel = target.relations[0]?.relatedWord;
        if (!correctRel) return null;
        const distractors = pool
          .filter((other) => other.id !== target.id && other.relations[0]?.relatedWord)
          .map((other) => other.relations[0].relatedWord)
          .filter((w) => w.toLowerCase() !== correctRel.toLowerCase());
        const uniqueDistractors = Array.from(new Set(distractors)).slice(0, 3);
        if (uniqueDistractors.length < 2) return null;
        const options = [correctRel, ...uniqueDistractors].sort(() => Math.random() - 0.5);
        return {
          entryId: target.id,
          prompt:
            entryType === 'synonym'
              ? `Pilih sinonim yang tepat untuk kata "${target.headword}":`
              : `Pilih antonim (lawan kata) yang tepat untuk kata "${target.headword}":`,
          options,
          correctAnswer: correctRel,
          explanation: `${target.headword}: ${target.meaning} ${target.explanation}`.trim(),
        };
      }

      const distractors = pool
        .filter((other) => other.id !== target.id)
        .map((other) => other.meaning)
        .filter((m) => m.toLowerCase() !== target.meaning.toLowerCase());
      const uniqueDistractors = Array.from(new Set(distractors)).slice(0, 3);
      if (uniqueDistractors.length < 2) return null;
      const options = [target.meaning, ...uniqueDistractors].sort(() => Math.random() - 0.5);
      return {
        entryId: target.id,
        prompt:
          entryType === 'proverb'
            ? `Apa makna peribahasa "${target.headword}"?`
            : `Apa makna idiom "${target.headword}"?`,
        options,
        correctAnswer: target.meaning,
        explanation: target.explanation || target.exampleSentence,
      };
    })
    .filter((q): q is VocabularyQuizQuestion => q !== null);
}

function escapeCsvCell(val: string): string {
  const s = (val || '').replace(/\r?\n/g, ' ');
  if (s.includes(',') || s.includes('"') || s.includes(';')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportVocabularyToCsv(entries: VocabularyEntry[]): string {
  const header = [
    'entry_type',
    'headword',
    'related_words',
    'meaning',
    'explanation',
    'example_sentence',
    'literal_meaning',
    'difficulty',
    'category',
    'theme',
    'source_name',
    'is_published',
  ].join(',');

  const rows = entries.map((e) =>
    [
      e.entryType,
      e.headword,
      e.relations.map((r) => r.relatedWord).join(';'),
      e.meaning,
      e.explanation,
      e.exampleSentence,
      e.literalMeaning || '',
      e.difficulty,
      e.category,
      e.theme,
      e.sourceName,
      e.isPublished ? 'true' : 'false',
    ]
      .map(escapeCsvCell)
      .join(',')
  );

  return [header, ...rows].join('\n');
}

function parseCsvRow(line: string): string[] {
  const out: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      out.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

export interface VocabularyCsvParseReport {
  validEntries: Array<NonNullable<VocabularyValidationResult['sanitized']>>;
  errors: Array<{ row: number; message: string }>;
  duplicateCount: number;
}

export function parseVocabularyCsv(
  csvText: string,
  existingNormalizedKeys: Set<string>
): VocabularyCsvParseReport {
  const lines = csvText
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    return {
      validEntries: [],
      errors: [{ row: 1, message: 'CSV harus memiliki header dan minimal 1 baris data.' }],
      duplicateCount: 0,
    };
  }

  const headers = parseCsvRow(lines[0]).map((h) => h.toLowerCase());
  const seenKeys = new Set(existingNormalizedKeys);
  const validEntries: Array<NonNullable<VocabularyValidationResult['sanitized']>> = [];
  const errors: Array<{ row: number; message: string }> = [];
  let duplicateCount = 0;

  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvRow(lines[i]);
    const rec: Record<string, string> = {};
    headers.forEach((h, idx) => {
      rec[h] = cols[idx] || '';
    });

    const check = validateVocabularyEntryInput({
      entryType: rec.entry_type || rec.entrytype,
      headword: rec.headword,
      relatedWordsText: rec.related_words || rec.relatedwords || '',
      meaning: rec.meaning,
      explanation: rec.explanation,
      exampleSentence: rec.example_sentence || rec.examplesentence || '',
      literalMeaning: rec.literal_meaning || rec.literalmeaning || '',
      difficulty: rec.difficulty || 'Pemula',
      category: rec.category || 'Umum',
      theme: rec.theme || 'Umum',
      sourceName: rec.source_name || 'Tim Redaksi EduZone KAMUS',
      isPublished: rec.is_published !== 'false',
    });

    if (!check.valid || !check.sanitized) {
      errors.push({ row: i + 1, message: check.errors[0] || 'Baris tidak valid.' });
      continue;
    }

    const dupKey = `${check.sanitized.entryType}::${check.sanitized.normalizedHeadword}`;
    if (seenKeys.has(dupKey)) {
      duplicateCount += 1;
      continue;
    }
    seenKeys.add(dupKey);
    validEntries.push(check.sanitized);
  }

  return { validEntries, errors, duplicateCount };
}

function rotatePick<T>(arr: T[], startIdx: number, count: number): T[] {
  if (arr.length === 0) return [];
  const out: T[] = [];
  for (let i = 0; i < Math.min(count, arr.length); i++) {
    out.push(arr[(startIdx + i) % arr.length]);
  }
  return out;
}

export function buildSupplementalGameQuestionsFromVocabulary(
  entries: VocabularyEntry[],
  gameType?: GameType,
  maxPerType = 15
): GameQuestionFull[] {
  const published = entries.filter((e) => e.isPublished);
  const out: GameQuestionFull[] = [];

  const want = (t: GameType) => !gameType || gameType === t;

  if (want('sinonim_challenge')) {
    const syns = published.filter((e) => e.entryType === 'synonym' && e.relations.length > 0);
    const words = syns.map((e) => e.relations[0].relatedWord);
    syns.slice(0, maxPerType).forEach((e, idx) => {
      const correct = e.relations[0].relatedWord;
      const pool = Array.from(new Set(words.filter((w) => w.toLowerCase() !== correct.toLowerCase())));
      const distractors = rotatePick(pool, idx * 3 + 1, 3);
      if (distractors.length < 3) return;
      const options = [correct, ...distractors].sort();
      out.push({
        id: `vbq-syn-${e.id}`,
        questionCode: `VB-SYN-${idx + 1}`,
        gameType: 'sinonim_challenge',
        difficulty: e.difficulty,
        prompt: `Manakah sinonim yang tepat untuk kata "${e.headword}"?`,
        hintText: `Kategori: ${e.category}`,
        options,
        correctAnswer: correct,
        explanation: `"${e.headword}" bersinonim dengan "${correct}". ${e.explanation}`.trim(),
        xpReward: e.difficulty === 'Lanjutan' ? 30 : e.difficulty === 'Menengah' ? 25 : 20,
        sourceProvenance: 'bank_kosakata',
        isActive: true,
        isPublished: true,
      });
    });
  }

  if (want('antonim_challenge')) {
    const ants = published.filter((e) => e.entryType === 'antonym' && e.relations.length > 0);
    const words = ants.map((e) => e.relations[0].relatedWord);
    ants.slice(0, maxPerType).forEach((e, idx) => {
      const correct = e.relations[0].relatedWord;
      const pool = Array.from(new Set(words.filter((w) => w.toLowerCase() !== correct.toLowerCase())));
      const distractors = rotatePick(pool, idx * 3 + 2, 3);
      if (distractors.length < 3) return;
      const options = [correct, ...distractors].sort();
      out.push({
        id: `vbq-ant-${e.id}`,
        questionCode: `VB-ANT-${idx + 1}`,
        gameType: 'antonim_challenge',
        difficulty: e.difficulty,
        prompt: `Manakah antonim (lawan kata) dari "${e.headword}"?`,
        hintText: `Kategori: ${e.category}`,
        options,
        correctAnswer: correct,
        explanation: `Lawan kata "${e.headword}" adalah "${correct}". ${e.explanation}`.trim(),
        xpReward: e.difficulty === 'Lanjutan' ? 30 : e.difficulty === 'Menengah' ? 25 : 20,
        sourceProvenance: 'bank_kosakata',
        isActive: true,
        isPublished: true,
      });
    });
  }

  if (want('tebak_arti')) {
    const exprs = published.filter((e) => e.entryType === 'idiom' || e.entryType === 'proverb');
    const meanings = exprs.map((e) => e.meaning);
    exprs.slice(0, maxPerType).forEach((e, idx) => {
      const pool = Array.from(
        new Set(meanings.filter((m) => m.toLowerCase() !== e.meaning.toLowerCase()))
      );
      const distractors = rotatePick(pool, idx * 3 + 1, 3);
      if (distractors.length < 3) return;
      const options = [e.meaning, ...distractors].sort();
      out.push({
        id: `vbq-art-${e.id}`,
        questionCode: `VB-ART-${idx + 1}`,
        gameType: 'tebak_arti',
        difficulty: e.difficulty,
        prompt:
          e.entryType === 'idiom'
            ? `Apa makna ungkapan (idiom) "${e.headword}"?`
            : `Apa makna peribahasa "${e.headword}"?`,
        hintText: `Tema: ${e.category}`,
        options,
        correctAnswer: e.meaning,
        explanation: `${e.headword}: ${e.meaning} ${e.explanation}`.trim(),
        xpReward: e.difficulty === 'Lanjutan' ? 30 : e.difficulty === 'Menengah' ? 25 : 20,
        sourceProvenance: 'bank_kosakata',
        isActive: true,
        isPublished: true,
      });
    });
  }

  if (want('lengkapi_kalimat')) {
    const idioms = published.filter(
      (e) =>
        e.entryType === 'idiom' &&
        e.exampleSentence.toLowerCase().includes(e.headword.toLowerCase())
    );
    const heads = idioms.map((e) => e.headword);
    idioms.slice(0, maxPerType).forEach((e, idx) => {
      const escaped = e.headword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const masked = e.exampleSentence.replace(new RegExp(escaped, 'i'), '______');
      const pool = Array.from(
        new Set(heads.filter((h) => h.toLowerCase() !== e.headword.toLowerCase()))
      );
      const distractors = rotatePick(pool, idx * 3 + 1, 3);
      if (distractors.length < 3) return;
      const options = [e.headword, ...distractors].sort();
      out.push({
        id: `vbq-clo-${e.id}`,
        questionCode: `VB-CLO-${idx + 1}`,
        gameType: 'lengkapi_kalimat',
        difficulty: e.difficulty,
        prompt: 'Pilih ungkapan (idiom) yang tepat untuk melengkapi kalimat berikut:',
        contextText: masked,
        hintText: e.meaning,
        options,
        correctAnswer: e.headword,
        explanation: `"${e.headword}" bermakna: ${e.meaning}`,
        xpReward: e.difficulty === 'Lanjutan' ? 30 : e.difficulty === 'Menengah' ? 25 : 20,
        sourceProvenance: 'bank_kosakata',
        isActive: true,
        isPublished: true,
      });
    });
  }

  if (want('tebak_paragraf')) {
    const proverbsAndIdioms = published.filter(
      (e) => (e.entryType === 'idiom' || e.entryType === 'proverb') && e.exampleSentence.length > 15
    );
    const meanings = proverbsAndIdioms.map((e) => e.meaning);
    proverbsAndIdioms.slice(0, maxPerType).forEach((e, idx) => {
      const pool = Array.from(
        new Set(meanings.filter((m) => m.toLowerCase() !== e.meaning.toLowerCase()))
      );
      const distractors = rotatePick(pool, idx * 3 + 2, 3);
      if (distractors.length < 3) return;
      const options = [e.meaning, ...distractors].sort();
      out.push({
        id: `vbq-par-${e.id}`,
        questionCode: `VB-PAR-${idx + 1}`,
        gameType: 'tebak_paragraf',
        difficulty: e.difficulty,
        prompt: `Perhatikan ungkapan "${e.headword}" pada kalimat berikut. Apa maknanya dalam konteks ini?`,
        contextText: e.exampleSentence,
        highlightedWord: e.headword,
        options,
        correctAnswer: e.meaning,
        explanation: `${e.headword} berarti: ${e.meaning}`,
        xpReward: e.difficulty === 'Lanjutan' ? 30 : e.difficulty === 'Menengah' ? 25 : 20,
        sourceProvenance: 'bank_kosakata',
        isActive: true,
        isPublished: true,
      });
    });
  }

  return out;
}
