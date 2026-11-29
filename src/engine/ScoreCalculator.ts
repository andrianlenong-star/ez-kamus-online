import type {
  AchievementBadge,
  GameAnswerSubmission,
  GameDifficultyOption,
  GameEvaluatedAnswer,
  GameQuestionFull,
  GameSubmissionResult,
  GameType,
} from '../types/kamus';
import { validateQuestionAnswer } from './AnswerValidator.js';

export const POINTS_PER_CORRECT_ANSWER = 10;
export const DEFAULT_QUESTIONS_PER_SESSION = 10;

export function calculateLevelFromXp(xp: number): number {
  const safeXp = Math.max(0, Math.floor(xp));
  return Math.floor(safeXp / 150) + 1;
}

export function getLevelTitle(level: number): string {
  if (level >= 10) return 'Empu Bahasa';
  if (level >= 7) return 'Cendekia Sastra';
  if (level >= 4) return 'Penjelajah Kata';
  if (level >= 2) return 'Pembelajar Tekun';
  return 'Perintis Kosakata';
}

export interface EvaluationContext {
  submissionId: string;
  sessionId?: string;
  gameType: GameType;
  difficulty: GameDifficultyOption;
  previousXp: number;
  previousStreak: number;
  existingBadgeCodes: Set<string>;
  durationSeconds?: number;
}

export function evaluateGameSubmission(
  questionBank: GameQuestionFull[],
  submissions: GameAnswerSubmission[],
  ctx: EvaluationContext
): GameSubmissionResult {
  const questionMap = new Map(questionBank.map((q) => [q.id, q]));
  const seenQuestionIds = new Set<string>();
  const evaluatedAnswers: GameEvaluatedAnswer[] = [];

  let correctCount = 0;
  let xpEarned = 0;

  for (const sub of submissions) {
    if (seenQuestionIds.has(sub.questionId)) {
      continue;
    }
    const q = questionMap.get(sub.questionId);
    if (!q) {
      continue;
    }
    seenQuestionIds.add(sub.questionId);

    const detail = validateQuestionAnswer(q, sub.answer, ctx.difficulty);
    if (detail.isCorrect) {
      correctCount++;
      xpEarned += detail.xpAwarded;
    }

    evaluatedAnswers.push({
      questionId: detail.questionId,
      prompt: detail.prompt,
      submittedAnswer: detail.submittedAnswer,
      correctAnswer: detail.correctAnswer,
      isCorrect: detail.isCorrect,
      explanation: detail.explanation,
      pointsAwarded: detail.pointsAwarded,
      xpAwarded: detail.xpAwarded,
    });
  }

  const totalQuestions = evaluatedAnswers.length;
  const maxScore = totalQuestions * POINTS_PER_CORRECT_ANSWER;
  const score = Math.min(maxScore, correctCount * POINTS_PER_CORRECT_ANSWER);
  const accuracyPercent =
    totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  const totalXp = ctx.previousXp + xpEarned;
  const level = calculateLevelFromXp(totalXp);
  const streakDays = correctCount > 0 ? Math.max(1, ctx.previousStreak) : ctx.previousStreak;

  const newlyUnlockedBadges: AchievementBadge[] = [];
  const grantBadge = (code: string, title: string, description: string) => {
    if (!ctx.existingBadgeCodes.has(code)) {
      ctx.existingBadgeCodes.add(code);
      newlyUnlockedBadges.push({
        code,
        title,
        description,
        awardedAt: new Date().toISOString(),
      });
    }
  };

  if (totalQuestions > 0 && correctCount >= 1) {
    grantBadge(
      'langkah_pertama',
      'Langkah Pertama',
      'Menyelesaikan sesi latihan permainan kosakata pertamamu.'
    );
  }
  if (totalQuestions >= 3 && accuracyPercent === 100) {
    grantBadge(
      'akurasi_sempurna',
      'Akurasi Sempurna',
      'Menjawab seluruh soal dalam satu sesi permainan dengan tepat 100%.'
    );
  }
  if (totalXp >= 300) {
    grantBadge(
      'penjelajah_300xp',
      'Penjelajah Bahasa',
      'Mengumpulkan total 300 XP dari pembelajaran dan permainan.'
    );
  }

  return {
    submissionId: ctx.submissionId,
    sessionId: ctx.sessionId,
    gameType: ctx.gameType,
    difficulty: ctx.difficulty,
    totalQuestions,
    correctCount,
    score,
    maxScore,
    accuracyPercent,
    xpEarned,
    totalXp,
    level,
    streakDays,
    durationSeconds: ctx.durationSeconds ?? 0,
    newlyUnlockedBadges,
    evaluatedAnswers,
  };
}
