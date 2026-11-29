import { apiRequest, buildAuthHeaders } from './apiClient';
import type {
  GameAnswerSubmission,
  GameCategoryConfig,
  GameDifficultyOption,
  GameHistoryEntry,
  GameQuestionPublic,
  GameSessionStartResponse,
  GameSingleAnswerResult,
  GameSubmissionResult,
  GameType,
  UserProfileState,
} from '../types/kamus';

const GUEST_HISTORY_KEY = 'eduzone_kamus_game_history_v1';

export const QuestionService = {
  getCatalog: () =>
    apiRequest<{ games: GameCategoryConfig[] }>('/api/games/catalog'),

  getSessionQuestions: (
    gameType: GameType,
    difficulty: GameDifficultyOption = 'Pemula',
    excludeIds: string[] = []
  ) => {
    const qs = new URLSearchParams({ gameType, difficulty });
    if (excludeIds.length > 0) qs.set('excludeIds', excludeIds.join(','));
    return apiRequest<{
      questions: GameQuestionPublic[];
      gameConfig: GameCategoryConfig;
      totalAvailable: number;
    }>(`/api/games/questions?${qs.toString()}`);
  },
};

export const GameSessionService = {
  startSession: (
    payload: {
      gameType: GameType;
      difficulty: GameDifficultyOption;
      excludeIds?: string[];
    },
    accessToken?: string | null
  ) =>
    apiRequest<GameSessionStartResponse>('/api/games/sessions/start', {
      method: 'POST',
      body: payload,
      headers: buildAuthHeaders(accessToken),
    }),

  submitAnswer: (
    payload: {
      sessionId: string;
      questionId: string;
      answer: string;
    },
    accessToken?: string | null
  ) =>
    apiRequest<GameSingleAnswerResult>('/api/games/sessions/answer', {
      method: 'POST',
      body: payload,
      headers: buildAuthHeaders(accessToken),
    }),
};

export const ResultService = {
  finishSession: (
    payload: {
      sessionId: string;
      submissionId: string;
      gameType: GameType;
      difficulty: GameDifficultyOption;
      answers: GameAnswerSubmission[];
      durationSeconds?: number;
      guestXp?: number;
      guestStreak?: number;
      guestBadges?: string[];
    },
    accessToken?: string | null
  ) =>
    apiRequest<{
      result: GameSubmissionResult;
      profile: UserProfileState | null;
      savedToDatabase: boolean;
    }>('/api/games/sessions/finish', {
      method: 'POST',
      body: payload,
      headers: buildAuthHeaders(accessToken),
    }),

  getLeaderboard: () =>
    apiRequest<{
      leaderboard: Array<{
        rank: number;
        displayName: string;
        level: number;
        xp: number;
        streakDays: number;
      }>;
    }>('/api/games/leaderboard'),
};

export const GameHistoryService = {
  readGuestHistory(): GameHistoryEntry[] {
    try {
      const raw = localStorage.getItem(GUEST_HISTORY_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  saveGuestHistoryEntry(entry: GameHistoryEntry): GameHistoryEntry[] {
    const prev = this.readGuestHistory();
    const deduped = [entry, ...prev.filter((item) => item.id !== entry.id)].slice(0, 20);
    try {
      localStorage.setItem(GUEST_HISTORY_KEY, JSON.stringify(deduped));
    } catch {
      // Ignore storage error
    }
    return deduped;
  },

  async fetchHistory(accessToken?: string | null): Promise<{
    history: GameHistoryEntry[];
    source: 'supabase' | 'local';
  }> {
    if (!accessToken) {
      return { history: this.readGuestHistory(), source: 'local' };
    }
    try {
      const res = await apiRequest<{ history: GameHistoryEntry[]; source: 'supabase' | 'local' }>(
        '/api/games/history',
        { headers: buildAuthHeaders(accessToken) }
      );
      return res;
    } catch {
      return { history: this.readGuestHistory(), source: 'local' };
    }
  },
};
