import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  calculateLevelFromXp,
  evaluateGameSubmission,
  getLevelTitle,
  scrambleLetters,
} from './gameEngine';
import { GAME_LIST, getGameConfig, isValidGameType } from '../engine/GameRegistry';
import { selectSessionQuestions } from '../engine/QuestionSelector';
import {
  validateQuestionAnswer,
  validateQuestionBeforePublish,
} from '../engine/AnswerValidator';
import { createTimerSnapshot, formatSecondsDisplay } from '../engine/TimerService';
import { SEED_GAME_QUESTIONS } from '../data/seedGames';
import type { GameQuestionFull } from '../types/kamus';

const sampleBank: GameQuestionFull[] = [
  {
    id: 'q1',
    gameType: 'tebak_arti',
    difficulty: 'Pemula',
    prompt: 'Apa arti kata "integritas"?',
    options: ['Kejujuran dan keutuhan moral', 'Kemalasan', 'Kebisingan', 'Kecerobohan'],
    correctAnswer: 'Kejujuran dan keutuhan moral',
    explanation: 'Integritas berarti mutu atau keadaan yang menunjukkan keutuhan dan kejujuran.',
    xpReward: 20,
  },
  {
    id: 'q2',
    gameType: 'tebak_arti',
    difficulty: 'Pemula',
    prompt: 'Apa arti kata "literasi"?',
    options: ['Kemampuan membaca dan menulis', 'Olahraga air', 'Alat musik', 'Cuaca cerah'],
    correctAnswer: 'Kemampuan membaca dan menulis',
    explanation: 'Literasi mencakup kemampuan memahami, mengolah, dan memaknai informasi tulis.',
    xpReward: 20,
  },
  {
    id: 'q3',
    gameType: 'tebak_arti',
    difficulty: 'Pemula',
    prompt: 'Apa arti kata "empati"?',
    options: ['Kemampuan memahami perasaan orang lain', 'Sifat egois', 'Rasa lapar', 'Kebingungan'],
    correctAnswer: 'Kemampuan memahami perasaan orang lain',
    explanation: 'Empati adalah kepekaan merasakan keadaan emosional orang lain.',
    xpReward: 20,
  },
];

test('calculateLevelFromXp and getLevelTitle scale monotonically', () => {
  assert.equal(calculateLevelFromXp(0), 1);
  assert.equal(calculateLevelFromXp(150), 2);
  assert.equal(getLevelTitle(1), 'Perintis Kosakata');
  assert.equal(getLevelTitle(4), 'Penjelajah Kata');
});

test('scrambleLetters preserves letters and changes order when possible', () => {
  const letters = scrambleLetters('AKADEMIK', 13);
  assert.equal(letters.length, 8);
  assert.notEqual(letters.join(''), 'AKADEMIK');
  assert.equal([...letters].sort().join(''), 'AADEIKKM');
});

test('evaluateGameSubmission validates answers, scores 10 pts per correct, prevents duplicate question scoring, and unlocks badges', () => {
  const result = evaluateGameSubmission(
    sampleBank,
    [
      { questionId: 'q1', answer: 'Kejujuran dan keutuhan moral' },
      { questionId: 'q1', answer: 'Kejujuran dan keutuhan moral' }, // duplicate question ID ignored
      { questionId: 'q2', answer: 'Kemampuan membaca dan menulis' },
      { questionId: 'q3', answer: 'Kemampuan memahami perasaan orang lain' },
    ],
    {
      submissionId: 'sub-1',
      gameType: 'tebak_arti',
      difficulty: 'Pemula',
      previousXp: 250,
      previousStreak: 1,
      existingBadgeCodes: new Set<string>(),
    }
  );

  assert.equal(result.totalQuestions, 3);
  assert.equal(result.correctCount, 3);
  assert.equal(result.score, 30);
  assert.equal(result.maxScore, 30);
  assert.equal(result.accuracyPercent, 100);
  assert.equal(result.xpEarned, 60);
  assert.equal(result.totalXp, 310);
  assert.equal(result.level, 3);
  assert.ok(result.newlyUnlockedBadges.some((b) => b.code === 'akurasi_sempurna'));
  assert.ok(result.newlyUnlockedBadges.some((b) => b.code === 'penjelajah_300xp'));
});

test('GameRegistry covers all 8 games with exact rules', () => {
  assert.equal(GAME_LIST.length, 8);
  assert.equal(isValidGameType('tebak_arti'), true);
  assert.equal(isValidGameType('unknown_game'), false);
  assert.equal(getGameConfig('tebak_arti').timerSeconds, 90);
  assert.equal(getGameConfig('sinonim_challenge').timerSeconds, 75);
  assert.equal(getGameConfig('antonim_challenge').timerSeconds, 75);
  assert.equal(getGameConfig('kata_baku').timerSeconds, 75);
  assert.equal(getGameConfig('tebak_gambar').hasTimer, false);
  assert.equal(getGameConfig('susun_huruf').hasTimer, false);
  assert.equal(getGameConfig('lengkapi_kalimat').hasTimer, false);
  assert.equal(getGameConfig('tebak_paragraf').hasTimer, false);
});

test('QuestionSelector picks 10 unique questions per game across Pemula, Menengah, Lanjutan, and Progresif (3+4+3)', () => {
  for (const cfg of GAME_LIST) {
    for (const diff of ['Pemula', 'Menengah', 'Lanjutan'] as const) {
      const picked = selectSessionQuestions(SEED_GAME_QUESTIONS, {
        gameType: cfg.gameType,
        difficulty: diff,
        count: 10,
      });
      assert.equal(picked.length, 10, `${cfg.gameType} ${diff} must select 10`);
      assert.equal(new Set(picked.map((q) => q.id)).size, 10);
      assert.ok(picked.every((q) => q.difficulty === diff));
    }

    const prog = selectSessionQuestions(SEED_GAME_QUESTIONS, {
      gameType: cfg.gameType,
      difficulty: 'Progresif',
      count: 10,
    });
    assert.equal(prog.length, 10, `${cfg.gameType} Progresif must select 10`);
    assert.equal(prog.filter((q) => q.difficulty === 'Pemula').length, 3);
    assert.equal(prog.filter((q) => q.difficulty === 'Menengah').length, 4);
    assert.equal(prog.filter((q) => q.difficulty === 'Lanjutan').length, 3);
  }
});

test('validateQuestionAnswer handles susun_huruf and validateQuestionBeforePublish catches invalid inputs', () => {
  const susunQ = SEED_GAME_QUESTIONS.find((q) => q.gameType === 'susun_huruf')!;
  const ok = validateQuestionAnswer(susunQ, susunQ.correctAnswer.toLowerCase());
  assert.equal(ok.isCorrect, true);
  assert.equal(ok.pointsAwarded, 10);

  const badCheck = validateQuestionBeforePublish({
    gameType: 'tebak_arti',
    prompt: 'Pendek',
    options: ['A', 'A', 'B'],
    correctAnswer: 'Z',
    explanation: 'Singkat',
  });
  assert.equal(badCheck.valid, false);
  assert.ok(badCheck.errors.length >= 2);
});

test('TimerService formats and detects expiry and low-time correctly', () => {
  assert.equal(formatSecondsDisplay(90), '1:30');
  assert.equal(formatSecondsDisplay(15), '15 detik');
  assert.equal(createTimerSnapshot(90, 12).isLowTime, true);
  assert.equal(createTimerSnapshot(90, 0).isExpired, true);
});

test('Complete 480-question bank meets strict integrity across all 8 games', () => {
  assert.equal(SEED_GAME_QUESTIONS.length, 480);

  const allIds = new Set<string>();
  const allCodes = new Set<string>();

  for (const cfg of GAME_LIST) {
    const byGame = SEED_GAME_QUESTIONS.filter((q) => q.gameType === cfg.gameType);
    assert.equal(byGame.length, 60, `${cfg.gameType} should have 60 questions`);

    const pemula = byGame.filter((q) => q.difficulty === 'Pemula');
    const menengah = byGame.filter((q) => q.difficulty === 'Menengah');
    const lanjutan = byGame.filter((q) => q.difficulty === 'Lanjutan');
    assert.equal(pemula.length, 20, `${cfg.gameType} Pemula should have 20`);
    assert.equal(menengah.length, 20, `${cfg.gameType} Menengah should have 20`);
    assert.equal(lanjutan.length, 20, `${cfg.gameType} Lanjutan should have 20`);

    const gamePrompts = new Set<string>();

    for (const q of byGame) {
      assert.ok(!allIds.has(q.id), `Duplicate ID: ${q.id}`);
      allIds.add(q.id);

      if (q.questionCode) {
        assert.ok(!allCodes.has(q.questionCode), `Duplicate code: ${q.questionCode}`);
        allCodes.add(q.questionCode);
      }

      if (cfg.gameType !== 'tebak_gambar') {
        const promptKey = `${q.prompt.trim().toLowerCase()}::${(q.contextText || '').trim().toLowerCase()}`;
        assert.ok(!gamePrompts.has(promptKey), `Duplicate prompt in ${cfg.gameType}: ${q.prompt}`);
        gamePrompts.add(promptKey);
      }

      assert.ok(q.explanation.trim().length >= 10, `Short explanation on ${q.id}`);

      if (q.gameType === 'susun_huruf') {
        assert.match(q.correctAnswer, /^[A-Z]{3,20}$/, `Invalid target word ${q.id}: ${q.correctAnswer}`);
        assert.ok(q.hintText && q.hintText.trim().length >= 5, `Missing hint on ${q.id}`);
      } else {
        assert.equal(q.options.length, 4, `${q.id} must have 4 options`);
        assert.equal(
          new Set(q.options.map((o) => o.trim().toLowerCase())).size,
          4,
          `${q.id} options must be unique`
        );
        const matches = q.options.filter(
          (o) => o.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase()
        );
        assert.equal(matches.length, 1, `${q.id} must have exact 1 matching correctAnswer`);
      }

      if (q.gameType === 'tebak_gambar') {
        assert.ok(q.imageUrl && q.imageUrl.startsWith('/src/assets/images/'), `Invalid imageUrl on ${q.id}`);
        assert.ok(q.imageAltText && q.imageAltText.trim().length >= 10, `Missing alt text on ${q.id}`);
        const diskPath = path.join(process.cwd(), q.imageUrl.replace(/^\//, ''));
        assert.equal(fs.existsSync(diskPath), true, `Missing image file on disk: ${diskPath}`);
      }

      if (q.gameType === 'tebak_paragraf') {
        assert.ok(q.contextText && q.contextText.length >= 40, `Short paragraph on ${q.id}`);
        assert.ok(
          q.highlightedWord &&
            q.contextText.toLowerCase().includes(q.highlightedWord.toLowerCase()),
          `highlightedWord "${q.highlightedWord}" missing in contextText of ${q.id}`
        );
      }
    }
  }
});
