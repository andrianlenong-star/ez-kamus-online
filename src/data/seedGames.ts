import { GAME_LIST } from '../engine/GameRegistry.js';
import { ALL_SEED_GAME_QUESTIONS } from './questions/index.js';
import type { GameCategoryConfig, GameQuestionFull, GameType } from '../types/kamus.js';

export type GameCatalogMeta = GameCategoryConfig;

export const GAME_CATALOG: GameCatalogMeta[] = GAME_LIST;

export const SEED_GAME_QUESTIONS: GameQuestionFull[] = ALL_SEED_GAME_QUESTIONS;

export function getSeedQuestionsByGame(gameType: GameType): GameQuestionFull[] {
  return SEED_GAME_QUESTIONS.filter((q) => q.gameType === gameType);
}
