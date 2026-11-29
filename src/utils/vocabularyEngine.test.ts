import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  SEED_VOCAB_ANTONYMS,
  SEED_VOCAB_IDIOMS,
  SEED_VOCAB_PROVERBS,
  SEED_VOCAB_SYNONYMS,
  SEED_VOCABULARY_BANK,
} from '../data/seedVocabularyBank';
import {
  buildSupplementalGameQuestionsFromVocabulary,
  buildVocabularyQuizQuestions,
  computeVocabularyCounts,
  exportVocabularyToCsv,
  filterVocabularyEntries,
  normalizeHeadword,
  parseVocabularyCsv,
  validateVocabularyEntryInput,
} from './vocabularyEngine';

describe('seedVocabularyBank — Bank Kosakata 400 Entri', () => {
  it('has exact 100 entries per category and 400 total entries', () => {
    assert.equal(SEED_VOCAB_SYNONYMS.length, 100);
    assert.equal(SEED_VOCAB_ANTONYMS.length, 100);
    assert.equal(SEED_VOCAB_PROVERBS.length, 100);
    assert.equal(SEED_VOCAB_IDIOMS.length, 100);
    assert.equal(SEED_VOCABULARY_BANK.length, 400);

    const counts = computeVocabularyCounts(SEED_VOCABULARY_BANK);
    assert.deepEqual(counts, {
      synonym: 100,
      antonym: 100,
      proverb: 100,
      idiom: 100,
      total: 400,
    });
  });

  it('has zero duplicate (entryType, normalizedHeadword) entries and non-empty fields', () => {
    const seen = new Set<string>();
    for (const entry of SEED_VOCABULARY_BANK) {
      assert.ok(entry.id, 'id missing');
      assert.ok(entry.headword.trim().length >= 2, `invalid headword: ${entry.id}`);
      assert.ok(entry.meaning.trim().length >= 5, `meaning too short: ${entry.id}`);
      assert.ok(entry.explanation.trim().length >= 5, `explanation too short: ${entry.id}`);
      assert.ok(entry.exampleSentence.trim().length >= 5, `example missing: ${entry.id}`);
      assert.ok(entry.category.trim().length > 0, `category missing: ${entry.id}`);
      assert.equal(entry.isPublished, true, `entry must be published: ${entry.id}`);

      if (entry.entryType === 'synonym' || entry.entryType === 'antonym') {
        assert.ok(entry.relations.length >= 1, `relations missing on ${entry.id}`);
      }
      if (entry.entryType === 'idiom') {
        assert.ok((entry.literalMeaning || '').trim().length >= 3, `literalMeaning missing on ${entry.id}`);
      }

      const key = `${entry.entryType}::${normalizeHeadword(entry.headword)}`;
      assert.equal(seen.has(key), false, `Duplicate entry found: ${key}`);
      seen.add(key);
    }
  });
});

describe('vocabularyEngine — filtering, validation, quiz, CSV, supplemental games', () => {
  it('filters by type, letter, difficulty, category, and search query including relations', () => {
    const synMatch = filterVocabularyEntries(SEED_VOCABULARY_BANK, {
      entryType: 'synonym',
      q: 'cendekia',
      publishedOnly: true,
    });
    assert.ok(synMatch.some((e) => e.headword === 'pintar'));

    const diffMatch = filterVocabularyEntries(SEED_VOCABULARY_BANK, {
      entryType: 'proverb',
      difficulty: 'Lanjutan',
      publishedOnly: true,
    });
    assert.ok(diffMatch.length > 0);
    assert.ok(diffMatch.every((e) => e.difficulty === 'Lanjutan' && e.entryType === 'proverb'));

    const letterMatch = filterVocabularyEntries(SEED_VOCABULARY_BANK, {
      entryType: 'idiom',
      letter: 'B',
      publishedOnly: true,
    });
    assert.ok(letterMatch.length > 0);
    assert.ok(letterMatch.every((e) => e.headword.toUpperCase().startsWith('B')));
  });

  it('rejects incomplete published entries via publish completeness guard', () => {
    const badSyn = validateVocabularyEntryInput({
      entryType: 'synonym',
      headword: 'tangguh',
      meaning: 'Kuat dan tahan banting menghadapi cobaan.',
      explanation: 'Menunjukkan ketahanan.',
      exampleSentence: 'Ia bersikap tangguh saat menghadapi tantangan.',
      relatedWordsText: '',
      isPublished: true,
    });
    assert.equal(badSyn.valid, false);
    assert.ok(badSyn.errors.some((e) => e.includes('sinonim')));

    const validDraft = validateVocabularyEntryInput({
      entryType: 'idiom',
      headword: 'meja hijau',
      meaning: 'Pengadilan atau persidangan.',
      explanation: '',
      exampleSentence: '',
      isPublished: false,
    });
    assert.equal(validDraft.valid, true);
  });

  it('builds 5 quiz questions for each vocabulary category', () => {
    for (const type of ['synonym', 'antonym', 'proverb', 'idiom'] as const) {
      const qs = buildVocabularyQuizQuestions(SEED_VOCABULARY_BANK, type, 5);
      assert.equal(qs.length, 5, `Expected 5 quiz questions for ${type}`);
      for (const q of qs) {
        assert.ok(q.options.includes(q.correctAnswer), `Correct answer missing in options for ${type}`);
        assert.ok(q.options.length >= 3);
      }
    }
  });

  it('generates valid supplemental game questions from vocabulary bank', () => {
    const modes = [
      'sinonim_challenge',
      'antonim_challenge',
      'tebak_arti',
      'lengkapi_kalimat',
      'tebak_paragraf',
    ] as const;

    for (const mode of modes) {
      const generated = buildSupplementalGameQuestionsFromVocabulary(SEED_VOCABULARY_BANK, mode, 5);
      assert.ok(generated.length > 0, `Expected supplemental questions for ${mode}`);
      for (const q of generated) {
        assert.equal(q.gameType, mode);
        assert.equal(q.sourceProvenance, 'bank_kosakata');
        assert.equal(q.options.length, 4);
        assert.ok(q.options.includes(q.correctAnswer));
      }
    }
  });

  it('round-trips CSV export and parse with duplicate detection', () => {
    const sample = SEED_VOCABULARY_BANK.slice(0, 4);
    const csv = exportVocabularyToCsv(sample);
    const existingKeys = new Set<string>([
      `${sample[0].entryType}::${sample[0].normalizedHeadword}`,
    ]);
    const report = parseVocabularyCsv(csv, existingKeys);
    assert.equal(report.duplicateCount, 1);
    assert.equal(report.validEntries.length, 3);
    assert.equal(report.errors.length, 0);
  });
});
