import type { GameDifficultyOption, GameQuestionFull, GameQuestionPublic, GameType } from '../types/kamus';

export function scrambleLetters(word: string, seed = 7): string[] {
  const chars = word.toUpperCase().replace(/\s+/g, '').split('');
  if (chars.length <= 1) return chars;

  const arr = [...chars];
  let s = seed;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    const j = s % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }

  if (arr.join('') === chars.join('') && arr.length >= 2) {
    const first = arr[0];
    arr[0] = arr[arr.length - 1];
    arr[arr.length - 1] = first;
  }

  return arr;
}

function shuffleWithRandom<T>(items: T[], rand: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function selectSessionQuestions(
  allQuestions: GameQuestionFull[],
  options: {
    gameType: GameType;
    difficulty: GameDifficultyOption;
    count?: number;
    excludeIds?: Set<string>;
    randomFn?: () => number;
  }
): GameQuestionFull[] {
  const count = Math.max(1, Math.min(20, options.count ?? 10));
  const rand = options.randomFn ?? Math.random;
  const excludeIds = options.excludeIds ?? new Set<string>();

  const activeByGame = allQuestions.filter(
    (q) =>
      q.gameType === options.gameType &&
      q.isActive !== false &&
      q.isPublished !== false
  );

  if (activeByGame.length === 0) {
    return [];
  }

  const pickFromPool = (pool: GameQuestionFull[], needed: number): GameQuestionFull[] => {
    const fresh = pool.filter((q) => !excludeIds.has(q.id));
    const stale = pool.filter((q) => excludeIds.has(q.id));
    const ordered = [...shuffleWithRandom(fresh, rand), ...shuffleWithRandom(stale, rand)];
    return ordered.slice(0, needed);
  };

  if (options.difficulty === 'Progresif') {
    const pemula = pickFromPool(
      activeByGame.filter((q) => q.difficulty === 'Pemula'),
      3
    );
    const menengah = pickFromPool(
      activeByGame.filter((q) => q.difficulty === 'Menengah'),
      4
    );
    const lanjutan = pickFromPool(
      activeByGame.filter((q) => q.difficulty === 'Lanjutan'),
      3
    );

    const selected = [...pemula, ...menengah, ...lanjutan];
    if (selected.length < count) {
      const used = new Set(selected.map((q) => q.id));
      const remainder = pickFromPool(
        activeByGame.filter((q) => !used.has(q.id)),
        count - selected.length
      );
      selected.push(...remainder);
    }
    return selected.slice(0, count);
  }

  const matchingDiff = activeByGame.filter((q) => q.difficulty === options.difficulty);
  if (matchingDiff.length >= count) {
    return pickFromPool(matchingDiff, count);
  }

  const primary = pickFromPool(matchingDiff, matchingDiff.length);
  const used = new Set(primary.map((q) => q.id));
  const fallback = pickFromPool(
    activeByGame.filter((q) => !used.has(q.id)),
    count - primary.length
  );
  return [...primary, ...fallback].slice(0, count);
}

export function sanitizeQuestionForClient(question: GameQuestionFull, indexSeed = 0): GameQuestionPublic {
  const options =
    question.gameType === 'susun_huruf'
      ? []
      : [...question.options];

  return {
    id: question.id,
    questionCode: question.questionCode,
    gameType: question.gameType,
    difficulty: question.difficulty,
    prompt: question.prompt,
    contextText: question.contextText,
    highlightedWord: question.highlightedWord,
    imageUrl: question.imageUrl,
    imageAltText: question.imageAltText,
    hintText: question.hintText,
    options,
    scrambledLetters:
      question.gameType === 'susun_huruf'
        ? scrambleLetters(question.correctAnswer, indexSeed + 17)
        : undefined,
    xpReward: question.xpReward,
    complexityOrder: question.complexityOrder,
  };
}
