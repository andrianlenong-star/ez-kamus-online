import type {
  DifficultyLevel,
  LearningExample,
  LearningModuleCode,
  LearningModuleContent,
  LearningPracticeQuestion,
} from '../types/kamus';

export const VALID_MODULE_CODES: readonly LearningModuleCode[] = [
  'A',
  'B',
  'C',
  'D',
  'E',
  'F',
  'G',
  'H',
  'I',
  'J',
  'K',
  'L',
] as const;

export const VALID_DIFFICULTIES: readonly DifficultyLevel[] = [
  'Pemula',
  'Menengah',
  'Lanjutan',
] as const;

export function isValidModuleCode(value: string): value is LearningModuleCode {
  return (VALID_MODULE_CODES as readonly string[]).includes(value);
}

export function isValidDifficultyLevel(value: string): value is DifficultyLevel {
  return (VALID_DIFFICULTIES as readonly string[]).includes(value);
}

export function sortLearningMaterials(materials: LearningModuleContent[]): LearningModuleContent[] {
  return [...materials].sort((a, b) => {
    const modCmp = a.moduleCode.localeCompare(b.moduleCode);
    if (modCmp !== 0) return modCmp;
    const orderA = typeof a.displayOrder === 'number' ? a.displayOrder : 9999;
    const orderB = typeof b.displayOrder === 'number' ? b.displayOrder : 9999;
    if (orderA !== orderB) return orderA - orderB;
    return a.title.localeCompare(b.title, 'id');
  });
}

export function filterLearningMaterials(
  materials: LearningModuleContent[],
  options?: {
    moduleCode?: LearningModuleCode | 'Semua';
    difficulty?: DifficultyLevel | 'Semua';
    status?: 'all' | 'published' | 'draft';
    searchQuery?: string;
    publishedOnly?: boolean;
  }
): LearningModuleContent[] {
  const q = (options?.searchQuery || '').trim().toLowerCase();

  return sortLearningMaterials(materials).filter((m) => {
    const isPub = m.isPublished !== false;
    if (options?.publishedOnly && !isPub) return false;
    if (options?.status === 'published' && !isPub) return false;
    if (options?.status === 'draft' && isPub) return false;

    if (options?.moduleCode && options.moduleCode !== 'Semua' && m.moduleCode !== options.moduleCode) {
      return false;
    }

    if (options?.difficulty && options.difficulty !== 'Semua' && m.difficulty !== options.difficulty) {
      return false;
    }

    if (q) {
      const haystack = [
        m.title,
        m.moduleName,
        m.moduleCode,
        m.explanation,
        m.learningActivity || '',
        m.targetAudience,
        ...(m.relatedWords || []),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });
}

export function getDifficultyCounts(materials: LearningModuleContent[]): Record<
  DifficultyLevel | 'Semua',
  number
> {
  const counts: Record<DifficultyLevel | 'Semua', number> = {
    Semua: materials.length,
    Pemula: 0,
    Menengah: 0,
    Lanjutan: 0,
  };
  for (const item of materials) {
    if (item.difficulty === 'Pemula') counts.Pemula += 1;
    else if (item.difficulty === 'Menengah') counts.Menengah += 1;
    else if (item.difficulty === 'Lanjutan') counts.Lanjutan += 1;
  }
  return counts;
}

export function calculateModuleProgress(
  materials: LearningModuleContent[],
  completedIds: string[]
): { completedCount: number; totalCount: number; percent: number } {
  const completedSet = new Set(completedIds);
  const totalCount = materials.length;
  if (totalCount === 0) {
    return { completedCount: 0, totalCount: 0, percent: 0 };
  }
  let completedCount = 0;
  for (const m of materials) {
    if (completedSet.has(m.id)) completedCount += 1;
  }
  const percent = Math.round((completedCount / totalCount) * 100);
  return { completedCount, totalCount, percent };
}

export function getAdjacentMaterialNavigation(
  orderedMaterials: LearningModuleContent[],
  currentId: string
): {
  currentIndex: number;
  total: number;
  prevMaterial: LearningModuleContent | null;
  nextMaterial: LearningModuleContent | null;
} {
  const idx = orderedMaterials.findIndex((m) => m.id === currentId);
  if (idx === -1) {
    return {
      currentIndex: -1,
      total: orderedMaterials.length,
      prevMaterial: null,
      nextMaterial: null,
    };
  }
  return {
    currentIndex: idx,
    total: orderedMaterials.length,
    prevMaterial: idx > 0 ? orderedMaterials[idx - 1] : null,
    nextMaterial: idx < orderedMaterials.length - 1 ? orderedMaterials[idx + 1] : null,
  };
}

export interface LearningValidationResult {
  valid: boolean;
  errors: string[];
  sanitized?: {
    moduleCode: LearningModuleCode;
    difficulty: DifficultyLevel;
    title: string;
    targetAudience: string;
    learningObjectives: string[];
    explanation: string;
    learningActivity: string;
    examples: LearningExample[];
    relatedWords: string[];
    practiceQuestions: LearningPracticeQuestion[];
    isPublished: boolean;
    displayOrder: number;
  };
}

export function validateLearningMaterialInput(
  raw: Record<string, unknown>,
  options?: { partial?: boolean }
): LearningValidationResult {
  const errors: string[] = [];
  const partial = Boolean(options?.partial);

  const rawCode = typeof raw.moduleCode === 'string' ? raw.moduleCode.trim().toUpperCase() : '';
  const moduleCode: LearningModuleCode = isValidModuleCode(rawCode) ? rawCode : 'A';
  if ((!partial || raw.moduleCode !== undefined) && !isValidModuleCode(rawCode)) {
    errors.push('Kode modul harus berada pada rentang A sampai L.');
  }

  const rawDiff = typeof raw.difficulty === 'string' ? raw.difficulty.trim() : '';
  const difficulty: DifficultyLevel = isValidDifficultyLevel(rawDiff) ? rawDiff : 'Pemula';
  if ((!partial || raw.difficulty !== undefined) && !isValidDifficultyLevel(rawDiff)) {
    errors.push('Tingkat kesulitan harus Pemula, Menengah, atau Lanjutan.');
  }

  const title = typeof raw.title === 'string' ? raw.title.trim() : '';
  if ((!partial || raw.title !== undefined) && title.length < 3) {
    errors.push('Judul materi wajib diisi (minimal 3 karakter).');
  }

  const explanation = typeof raw.explanation === 'string' ? raw.explanation.trim() : '';
  if ((!partial || raw.explanation !== undefined) && explanation.length < 15) {
    errors.push('Penjelasan materi wajib diisi (minimal 15 karakter).');
  }

  const targetAudience =
    typeof raw.targetAudience === 'string' && raw.targetAudience.trim()
      ? raw.targetAudience.trim()
      : 'Pelajar dan Umum';

  const learningActivity =
    typeof raw.learningActivity === 'string' ? raw.learningActivity.trim() : '';

  const learningObjectives = Array.isArray(raw.learningObjectives)
    ? raw.learningObjectives.map((s) => String(s || '').trim()).filter(Boolean)
    : typeof raw.learningObjectives === 'string'
      ? raw.learningObjectives
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

  const relatedWords = Array.isArray(raw.relatedWords)
    ? raw.relatedWords.map((s) => String(s || '').trim()).filter(Boolean)
    : typeof raw.relatedWords === 'string'
      ? raw.relatedWords
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

  const examples: LearningExample[] = Array.isArray(raw.examples)
    ? raw.examples
        .map((item) => {
          const obj = item as Record<string, unknown>;
          const prompt = String(obj?.prompt || '').trim();
          const exp = String(obj?.explanation || '').trim();
          const inc = typeof obj?.incorrectForm === 'string' ? obj.incorrectForm.trim() : '';
          if (!prompt) return null;
          return inc
            ? { prompt, explanation: exp, incorrectForm: inc }
            : { prompt, explanation: exp };
        })
        .filter((x): x is LearningExample => x !== null)
    : [];

  const practiceQuestions: LearningPracticeQuestion[] = [];
  if (Array.isArray(raw.practiceQuestions)) {
    raw.practiceQuestions.forEach((item, idx) => {
      const obj = item as Record<string, unknown>;
      const question = String(obj?.question || '').trim();
      const opts = Array.isArray(obj?.options)
        ? obj.options.map((o) => String(o || '').trim()).filter(Boolean)
        : [];
      const correctAnswer = String(obj?.correctAnswer || '').trim();
      const qExp = String(obj?.explanation || '').trim();
      const qId = String(obj?.id || `q-${Date.now()}-${idx + 1}`).trim();

      if (!question && opts.length === 0) return;

      if (!question) {
        errors.push(`Pertanyaan latihan #${idx + 1} tidak boleh kosong.`);
        return;
      }
      if (opts.length < 2) {
        errors.push(`Latihan #${idx + 1} harus memiliki minimal 2 pilihan jawaban.`);
        return;
      }
      if (!opts.includes(correctAnswer)) {
        errors.push(`Jawaban benar pada latihan #${idx + 1} harus cocok dengan salah satu pilihan.`);
        return;
      }

      practiceQuestions.push({
        id: qId,
        question,
        options: opts,
        correctAnswer,
        explanation: qExp || 'Perhatikan kaidah materi di atas untuk memahami jawaban tepat.',
      });
    });
  }

  const displayOrder =
    typeof raw.displayOrder === 'number' && Number.isFinite(raw.displayOrder)
      ? Math.max(1, Math.round(raw.displayOrder))
      : 100;

  return {
    valid: errors.length === 0,
    errors,
    sanitized:
      errors.length === 0
        ? {
            moduleCode,
            difficulty,
            title,
            targetAudience,
            learningObjectives,
            explanation,
            learningActivity,
            examples,
            relatedWords,
            practiceQuestions,
            isPublished: raw.isPublished !== false,
            displayOrder,
          }
        : undefined,
  };
}
