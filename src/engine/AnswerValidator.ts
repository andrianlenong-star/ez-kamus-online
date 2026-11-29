import type { GameDifficultyOption, GameQuestionFull } from '../types/kamus';

export interface ValidatedAnswerDetail {
  questionId: string;
  prompt: string;
  submittedAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  explanation: string;
  pointsAwarded: number;
  xpAwarded: number;
}

export function normalizeWordBuilderAnswer(raw: string): string {
  return raw.trim().replace(/\s+/g, '').toUpperCase();
}

export function normalizeOptionAnswer(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ').toLowerCase();
}

export function validateQuestionAnswer(
  question: GameQuestionFull,
  submittedRaw: string,
  difficultyContext: GameDifficultyOption = question.difficulty
): ValidatedAnswerDetail {
  const submittedTrimmed = String(submittedRaw || '').trim();
  let isCorrect = false;

  if (question.gameType === 'susun_huruf') {
    const normalizedSub = normalizeWordBuilderAnswer(submittedTrimmed);
    const normalizedExp = normalizeWordBuilderAnswer(question.correctAnswer);
    isCorrect = normalizedSub.length > 0 && normalizedSub === normalizedExp;
  } else {
    const normalizedSub = normalizeOptionAnswer(submittedTrimmed);
    const normalizedExp = normalizeOptionAnswer(question.correctAnswer);
    isCorrect = normalizedSub.length > 0 && normalizedSub === normalizedExp;
  }

  const effectiveDiff = difficultyContext === 'Progresif' ? question.difficulty : difficultyContext;
  const difficultyMultiplier =
    effectiveDiff === 'Lanjutan' ? 1.5 : effectiveDiff === 'Menengah' ? 1.25 : 1;

  const pointsAwarded = isCorrect ? 10 : 0;
  const xpAwarded = isCorrect ? Math.round((question.xpReward || 15) * difficultyMultiplier) : 0;

  return {
    questionId: question.id,
    prompt: question.prompt,
    submittedAnswer: submittedTrimmed,
    correctAnswer: question.correctAnswer,
    isCorrect,
    explanation: question.explanation,
    pointsAwarded,
    xpAwarded,
  };
}

/**
 * Validates admin-authored question integrity before publishing.
 */
export function validateQuestionBeforePublish(question: {
  gameType: GameQuestionFull['gameType'];
  prompt: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  imageUrl?: string;
  contextText?: string;
}): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!question.prompt || question.prompt.trim().length < 6) {
    errors.push('Teks pertanyaan minimal 6 karakter.');
  }
  if (!question.explanation || question.explanation.trim().length < 10) {
    errors.push('Pembahasan jawaban minimal 10 karakter.');
  }
  if (!question.correctAnswer || !question.correctAnswer.trim()) {
    errors.push('Jawaban benar wajib diisi.');
  }

  if (question.gameType === 'susun_huruf') {
    const alpha = question.correctAnswer.replace(/[^a-zA-Z]/g, '');
    if (alpha.length < 3 || alpha.length > 20) {
      errors.push('Kata target Susun Huruf harus berupa 3–20 huruf alfabet.');
    }
  } else {
    const cleanOpts = question.options.map((o) => o.trim()).filter(Boolean);
    const uniqueOpts = new Set(cleanOpts.map((o) => o.toLowerCase()));
    if (cleanOpts.length !== 4 || uniqueOpts.size !== 4) {
      errors.push('Soal pilihan ganda harus memiliki tepat 4 pilihan jawaban yang unik.');
    }
    const exactMatchCount = cleanOpts.filter(
      (o) => o.toLowerCase() === question.correctAnswer.trim().toLowerCase()
    ).length;
    if (exactMatchCount !== 1) {
      errors.push('Tepat satu pilihan jawaban harus sama persis dengan Jawaban Benar.');
    }
  }

  if (question.gameType === 'tebak_gambar') {
    const img = (question.imageUrl || '').trim();
    const looksValidUrl =
      img.startsWith('http://') ||
      img.startsWith('https://') ||
      img.startsWith('/src/assets/') ||
      img.startsWith('/images/');
    if (!img || !looksValidUrl) {
      errors.push('Soal Tebak Kata dari Gambar wajib memiliki URL atau unggahan gambar yang valid.');
    }
  }

  if (question.gameType === 'tebak_paragraf') {
    if (!question.contextText || question.contextText.trim().length < 30) {
      errors.push('Soal Tebak Makna dalam Paragraf wajib memiliki paragraf bacaan minimal 30 karakter.');
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
