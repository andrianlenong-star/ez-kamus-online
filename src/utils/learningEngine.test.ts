import test from 'node:test';
import assert from 'node:assert/strict';
import { LEARNING_MODULE_CATALOG, SEED_LEARNING_MODULES } from '../data/seedLearning';
import {
  calculateModuleProgress,
  filterLearningMaterials,
  getAdjacentMaterialNavigation,
  getDifficultyCounts,
  VALID_DIFFICULTIES,
  VALID_MODULE_CODES,
  validateLearningMaterialInput,
} from './learningEngine';

test('LEARNING_MODULE_CATALOG covers all 12 modules A-L', () => {
  assert.equal(LEARNING_MODULE_CATALOG.length, 12);
  const codes = LEARNING_MODULE_CATALOG.map((m) => m.code);
  assert.deepEqual(codes, [...VALID_MODULE_CODES]);
});

test('SEED_LEARNING_MODULES contains at least 10 authentic materials per module A-L (>=120 total) across all 3 difficulties', () => {
  assert.ok(SEED_LEARNING_MODULES.length >= 120, `Expected >=120, got ${SEED_LEARNING_MODULES.length}`);

  const seenIds = new Set<string>();
  const seenTitles = new Set<string>();
  const forbiddenDummy = /\b(lorem ipsum|dummy|placeholder|todo|tbd|contoh teks acak)\b/i;

  for (const code of VALID_MODULE_CODES) {
    const modItems = SEED_LEARNING_MODULES.filter((m) => m.moduleCode === code);
    assert.ok(
      modItems.length >= 10,
      `Module ${code} should have >=10 materials, got ${modItems.length}`
    );

    for (const diff of VALID_DIFFICULTIES) {
      const diffItems = modItems.filter((m) => m.difficulty === diff);
      assert.ok(
        diffItems.length >= 1,
        `Module ${code} should have >=1 material for difficulty ${diff}`
      );
    }

    for (const item of modItems) {
      assert.ok(!seenIds.has(item.id), `Duplicate material id: ${item.id}`);
      seenIds.add(item.id);

      const titleKey = `${item.moduleCode}::${item.title.toLowerCase()}`;
      assert.ok(!seenTitles.has(titleKey), `Duplicate title in module ${code}: ${item.title}`);
      seenTitles.add(titleKey);

      assert.ok(item.title.trim().length >= 8, `Title too short in ${item.id}`);
      assert.ok(item.explanation.trim().length >= 40, `Explanation too short in ${item.id}`);
      assert.ok((item.learningActivity || '').trim().length >= 20, `Missing learningActivity in ${item.id}`);
      assert.ok(item.learningObjectives.length >= 2, `Need >=2 objectives in ${item.id}`);
      assert.ok(item.examples.length >= 2, `Need >=2 examples in ${item.id}`);
      assert.ok(item.practiceQuestions.length >= 2, `Need >=2 practiceQuestions in ${item.id}`);
      assert.ok((item.relatedWords || []).length >= 2, `Need >=2 relatedWords in ${item.id}`);
      assert.equal(item.isPublished, true, `Seed material ${item.id} must be published`);

      const textBlob = [
        item.title,
        item.explanation,
        item.learningActivity || '',
        ...item.learningObjectives,
        ...item.examples.map((e) => `${e.prompt} ${e.explanation}`),
      ].join(' ');
      assert.ok(!forbiddenDummy.test(textBlob), `Forbidden placeholder detected in ${item.id}`);

      for (const q of item.practiceQuestions) {
        assert.ok(q.options.length === 4, `Question ${q.id} should have 4 options`);
        assert.ok(
          q.options.includes(q.correctAnswer),
          `Question ${q.id} correctAnswer "${q.correctAnswer}" not found in options`
        );
        assert.ok(q.explanation.trim().length >= 10, `Question ${q.id} needs clear explanation`);
      }
    }
  }
});

test('filterLearningMaterials filters by moduleCode, difficulty, status, and searchQuery', () => {
  const allA = filterLearningMaterials(SEED_LEARNING_MODULES, {
    moduleCode: 'A',
    difficulty: 'Semua',
    publishedOnly: true,
  });
  assert.equal(allA.length, 10);

  const counts = getDifficultyCounts(allA);
  assert.equal(counts.Semua, 10);
  assert.equal(counts.Pemula, 4);
  assert.equal(counts.Menengah, 3);
  assert.equal(counts.Lanjutan, 3);

  const pemulaA = filterLearningMaterials(SEED_LEARNING_MODULES, {
    moduleCode: 'A',
    difficulty: 'Pemula',
    publishedOnly: true,
  });
  assert.equal(pemulaA.length, 4);
  assert.ok(pemulaA.every((m) => m.difficulty === 'Pemula'));

  const withDraft = [
    ...SEED_LEARNING_MODULES.slice(0, 2),
    {
      ...SEED_LEARNING_MODULES[2],
      id: 'draft-test-1',
      title: 'Draf Khusus Tidak Publik',
      isPublished: false,
    },
  ];
  assert.equal(
    filterLearningMaterials(withDraft, { publishedOnly: true }).some((m) => m.id === 'draft-test-1'),
    false
  );
  assert.equal(
    filterLearningMaterials(withDraft, { status: 'draft' }).some((m) => m.id === 'draft-test-1'),
    true
  );
});

test('calculateModuleProgress and getAdjacentMaterialNavigation compute accurately', () => {
  const modA = filterLearningMaterials(SEED_LEARNING_MODULES, { moduleCode: 'A' });
  const prog = calculateModuleProgress(modA, [modA[0].id, modA[1].id, 'unrelated-id']);
  assert.equal(prog.completedCount, 2);
  assert.equal(prog.totalCount, 10);
  assert.equal(prog.percent, 20);

  const navFirst = getAdjacentMaterialNavigation(modA, modA[0].id);
  assert.equal(navFirst.currentIndex, 0);
  assert.equal(navFirst.prevMaterial, null);
  assert.equal(navFirst.nextMaterial?.id, modA[1].id);

  const navMid = getAdjacentMaterialNavigation(modA, modA[1].id);
  assert.equal(navMid.prevMaterial?.id, modA[0].id);
  assert.equal(navMid.nextMaterial?.id, modA[2].id);

  const navLast = getAdjacentMaterialNavigation(modA, modA[modA.length - 1].id);
  assert.equal(navLast.nextMaterial, null);
});

test('validateLearningMaterialInput enforces valid fields and rejects inconsistent practice answers', () => {
  const validRes = validateLearningMaterialInput({
    moduleCode: 'D',
    difficulty: 'Menengah',
    title: 'Penulisan Partikel Baku',
    explanation: 'Partikel pun pada gabungan kata penghubung ditulis serangkai sesuai EYD V.',
    learningObjectives: ['Membedakan partikel pun'],
    examples: [{ prompt: 'Apa pun', explanation: 'Dipisah' }],
    relatedWords: 'partikel, ejaan',
    practiceQuestions: [
      {
        id: 'q1',
        question: 'Mana yang benar?',
        options: ['Apa pun', 'Apapun', 'Apa-pun', 'A.p.a.p.u.n'],
        correctAnswer: 'Apa pun',
        explanation: 'Dipisah.',
      },
    ],
    isPublished: false,
  });
  assert.equal(validRes.valid, true);
  assert.equal(validRes.sanitized?.isPublished, false);
  assert.deepEqual(validRes.sanitized?.relatedWords, ['partikel', 'ejaan']);

  const badRes = validateLearningMaterialInput({
    moduleCode: 'Z',
    difficulty: 'Mudah',
    title: 'Ab',
    explanation: 'Pendek',
    practiceQuestions: [
      {
        question: 'Pilih satu',
        options: ['A', 'B'],
        correctAnswer: 'C',
      },
    ],
  });
  assert.equal(badRes.valid, false);
  assert.ok(badRes.errors.length >= 4);
});
