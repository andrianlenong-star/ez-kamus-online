import type { VocabularyEntry } from '../types/kamus.js';
import { SEED_VOCAB_SYNONYMS } from './seedVocabSynonyms.js';
import { SEED_VOCAB_ANTONYMS } from './seedVocabAntonyms.js';
import { SEED_VOCAB_PROVERBS } from './seedVocabProverbs.js';
import { SEED_VOCAB_IDIOMS } from './seedVocabIdioms.js';

export {
  SEED_VOCAB_SYNONYMS,
  SEED_VOCAB_ANTONYMS,
  SEED_VOCAB_PROVERBS,
  SEED_VOCAB_IDIOMS,
};

export const SEED_VOCABULARY_BANK: VocabularyEntry[] = [
  ...SEED_VOCAB_SYNONYMS,
  ...SEED_VOCAB_ANTONYMS,
  ...SEED_VOCAB_PROVERBS,
  ...SEED_VOCAB_IDIOMS,
];
