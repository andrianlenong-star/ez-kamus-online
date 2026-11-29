import { apiRequest, buildAuthHeaders } from './apiClient';
import type {
  AiExplanationMode,
  AppSettingsState,
  DailyWordScheduleItem,
  DictionaryEntry,
  DictionaryLookupOutcome,
  DictionarySearchItem,
  DictionarySearchResult,
  DictionarySource,
  DifficultyLevel,
  ExternalDictionarySettings,
  ExternalDictionaryStats,
  FavoriteWordSnapshot,
  GameAnswerSubmission,
  GameDifficultyOption,
  GameQuestionFull,
  GameQuestionPublic,
  GameSubmissionResult,
  GameType,
  LearningModuleContent,
  SearchHistoryItem,
  UserProfileState,
  VerificationStatus,
  VocabularyCounts,
  VocabularyEntry,
  VocabularyEntryType,
  VocabularyLearningProgress,
  WordCategory,
  WordEntry,
  WordSuggestionItem,
} from '../types/kamus';
import type {
  CsvImportValidationResult,
  DictionarySearchResult as LegacyAdminSearchResult,
} from '../utils/dictionaryEngine';

export interface PlatformStatus {
  mode: 'production_supabase' | 'development_seed';
  supabaseDatabaseConfigured: boolean;
  supabaseAuthConfigured: boolean;
  supabaseSchemaReady: boolean;
  supabaseSchemaError?: string;
  geminiConfigured: boolean;
  geminiModel: string;
  publicAppUrl?: string | null;
}

export const statusService = {
  getStatus: () => apiRequest<PlatformStatus>('/api/status'),
};

const FALLBACK_SOURCE: DictionarySource = {
  providerId: 'kamusdaring',
  providerName: 'KamusDaringProvider',
  displayName: 'KamusDaring (kamusdaring.web.id)',
  sourceUrl: 'https://kamusdaring.web.id',
  apiUrl: 'https://kamusdaring.web.id/v1',
  docsUrl: 'https://kamusdaring.web.id/v1/docs',
  isOfficialBadanBahasa: false,
  disclaimer:
    'Sumber kamus eksternal (kamusdaring.web.id) — bukan API resmi Badan Bahasa atau KBBI.',
};

async function fetchStructuredJson<T>(url: string, options?: { signal?: AbortSignal }): Promise<T> {
  const res = await fetch(url, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal: options?.signal,
  });
  const ct = res.headers.get('content-type') || '';
  if (!ct.includes('application/json')) {
    throw new Error('Layanan kamus sedang tidak dapat dihubungi. Silakan coba kembali.');
  }
  return (await res.json()) as T;
}

export const liveDictionaryService = {
  async search(
    q: string,
    options?: { limit?: number; signal?: AbortSignal }
  ): Promise<DictionarySearchResult> {
    const qs = new URLSearchParams({ q: q.trim() });
    if (options?.limit) qs.set('limit', String(options.limit));
    try {
      return await fetchStructuredJson<DictionarySearchResult>(
        `/api/dictionary/search?${qs.toString()}`,
        { signal: options?.signal }
      );
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') throw err;
      return {
        status: 'error',
        query: q.trim(),
        items: [],
        entry: null,
        message: 'Layanan kamus sedang tidak dapat dihubungi. Silakan coba kembali.',
        source: FALLBACK_SOURCE,
        cacheStatus: 'bypass',
      };
    }
  },

  suggest(q: string, signal?: AbortSignal) {
    return apiRequest<{
      suggestions: DictionarySearchItem[];
      didYouMean: DictionarySearchItem[];
      source?: DictionarySource;
      message?: string;
    }>(`/api/dictionary/suggest?q=${encodeURIComponent(q)}`, { signal });
  },

  async getWord(slug: string, options?: { signal?: AbortSignal }): Promise<DictionaryLookupOutcome> {
    try {
      return await fetchStructuredJson<DictionaryLookupOutcome>(
        `/api/dictionary/words/${encodeURIComponent(slug)}`,
        { signal: options?.signal }
      );
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') throw err;
      return {
        status: 'error',
        query: slug,
        entry: null,
        suggestions: [],
        message: 'Layanan kamus sedang tidak dapat dihubungi. Silakan coba kembali.',
        source: FALLBACK_SOURCE,
        cacheStatus: 'bypass',
      };
    }
  },

  getFeatured() {
    return apiRequest<{
      date: string;
      dailyEntry: DictionaryEntry | null;
      popularQueries: Array<{ word: string; slug: string }>;
      source?: DictionarySource;
      status?: string;
    }>('/api/dictionary/featured');
  },

  getRandomEntry() {
    return apiRequest<{ entry: DictionaryEntry; word: { slug: string; word: string } }>(
      '/api/words/random'
    );
  },
};

export const dictionaryService = {
  getCategories: () => apiRequest<{ categories: WordCategory[] }>('/api/categories'),
  getDailyWord: () =>
    apiRequest<{ date: string; entry: DictionaryEntry | null; source?: DictionarySource }>(
      '/api/words/daily'
    ),
  getTrending: () =>
    apiRequest<{
      trending: WordEntry[];
      popularQueries: Array<{ word: string; slug: string }>;
    }>('/api/words/trending'),
  getRandomWord: () => liveDictionaryService.getRandomEntry(),
};

export const historyService = {
  list: (accessToken?: string | null) =>
    apiRequest<{ history: SearchHistoryItem[]; storage: string }>('/api/history', {
      headers: buildAuthHeaders(accessToken),
    }),

  record: (query: string, slug?: string, accessToken?: string | null) =>
    apiRequest<{ saved: boolean }>('/api/history', {
      method: 'POST',
      body: { query, slug },
      headers: buildAuthHeaders(accessToken),
    }),

  clear: (accessToken?: string | null) =>
    apiRequest<{ ok: boolean }>('/api/history', {
      method: 'DELETE',
      headers: buildAuthHeaders(accessToken),
    }),

  removeItem: (query: string, accessToken?: string | null) =>
    apiRequest<{ ok: boolean }>(`/api/history/${encodeURIComponent(query)}`, {
      method: 'DELETE',
      headers: buildAuthHeaders(accessToken),
    }),
};

export const favoritesService = {
  list: (accessToken: string) =>
    apiRequest<{ favorites: FavoriteWordSnapshot[]; storage: string }>('/api/favorites', {
      headers: buildAuthHeaders(accessToken),
    }),

  add: (snapshot: Omit<FavoriteWordSnapshot, 'savedAt'>, accessToken: string) =>
    apiRequest<{ savedToDatabase: boolean; slug: string }>('/api/favorites', {
      method: 'POST',
      body: snapshot,
      headers: buildAuthHeaders(accessToken),
    }),

  remove: (slug: string, accessToken: string) =>
    apiRequest<{ savedToDatabase: boolean }>(`/api/favorites/${encodeURIComponent(slug)}`, {
      method: 'DELETE',
      headers: buildAuthHeaders(accessToken),
    }),

  mergeGuestFavorites: (items: FavoriteWordSnapshot[], accessToken: string) =>
    apiRequest<{ mergedCount: number; favorites: FavoriteWordSnapshot[] }>('/api/favorites/merge', {
      method: 'POST',
      body: { items },
      headers: buildAuthHeaders(accessToken),
    }),
};

export const vocabularyService = {
  list: (params?: {
    entryType?: VocabularyEntryType | 'all';
    q?: string;
    letter?: string;
    category?: string;
    theme?: string;
    difficulty?: DifficultyLevel | 'Semua';
  }) => {
    const qs = new URLSearchParams();
    if (params?.entryType && params.entryType !== 'all') qs.set('type', params.entryType);
    if (params?.q?.trim()) qs.set('q', params.q.trim());
    if (params?.letter && params.letter !== 'Semua') qs.set('letter', params.letter);
    if (params?.category && params.category !== 'Semua') qs.set('category', params.category);
    if (params?.theme && params.theme !== 'Semua') qs.set('theme', params.theme);
    if (params?.difficulty && params.difficulty !== 'Semua') qs.set('difficulty', params.difficulty);
    return apiRequest<{
      entries: VocabularyEntry[];
      counts: VocabularyCounts;
      categories: string[];
      themes: string[];
      storage: string;
      migrationRequired?: boolean;
    }>(`/api/vocabulary?${qs.toString()}`);
  },

  search: (q: string, limit = 8) =>
    apiRequest<{ items: VocabularyEntry[]; total: number }>(
      `/api/vocabulary/search?q=${encodeURIComponent(q.trim())}&limit=${limit}`
    ),

  getById: (id: string) =>
    apiRequest<{ entry: VocabularyEntry }>(`/api/vocabulary/${encodeURIComponent(id)}`),

  listFavorites: (accessToken?: string | null) =>
    apiRequest<{ entryIds: string[]; entries: VocabularyEntry[]; storage: string }>(
      '/api/vocabulary/favorites/list',
      { headers: buildAuthHeaders(accessToken) }
    ),

  addFavorite: (entryId: string, accessToken?: string | null) =>
    apiRequest<{ savedToDatabase: boolean; entryId: string }>('/api/vocabulary/favorites', {
      method: 'POST',
      body: { entryId },
      headers: buildAuthHeaders(accessToken),
    }),

  removeFavorite: (entryId: string, accessToken?: string | null) =>
    apiRequest<{ savedToDatabase: boolean }>(
      `/api/vocabulary/favorites/${encodeURIComponent(entryId)}`,
      {
        method: 'DELETE',
        headers: buildAuthHeaders(accessToken),
      }
    ),

  listProgress: (accessToken?: string | null) =>
    apiRequest<{ progress: VocabularyLearningProgress[] }>('/api/vocabulary/progress/list', {
      headers: buildAuthHeaders(accessToken),
    }),

  saveProgress: (
    entryId: string,
    status: 'new' | 'learning' | 'mastered',
    masteryLevel: number,
    accessToken?: string | null
  ) =>
    apiRequest<{ progress: VocabularyLearningProgress; savedToDatabase: boolean }>(
      '/api/vocabulary/progress',
      {
        method: 'POST',
        body: { entryId, status, masteryLevel },
        headers: buildAuthHeaders(accessToken),
      }
    ),
};

export const learningService = {
  getModules: (moduleCode?: string, difficulty?: string) => {
    const qs = new URLSearchParams();
    if (moduleCode) qs.set('moduleCode', moduleCode);
    if (difficulty && difficulty !== 'Semua') qs.set('difficulty', difficulty);
    return apiRequest<{ modules: LearningModuleContent[] }>(`/api/learning?${qs.toString()}`);
  },

  completeModule: (moduleId: string, score: number, accessToken?: string | null) =>
    apiRequest<{
      savedToDatabase: boolean;
      completedModules: string[];
      xp: number;
      level: number;
      message?: string;
    }>('/api/learning/complete', {
      method: 'POST',
      body: { moduleId, score },
      headers: buildAuthHeaders(accessToken),
    }),
};

export const gameService = {
  getQuestions: (gameType: GameType, difficulty: GameDifficultyOption, excludeIds: string[] = []) => {
    const qs = new URLSearchParams({ gameType, difficulty });
    if (excludeIds.length > 0) qs.set('excludeIds', excludeIds.join(','));
    return apiRequest<{ questions: GameQuestionPublic[] }>(`/api/games/questions?${qs.toString()}`);
  },

  submitGame: (
    payload: {
      submissionId: string;
      gameType: GameType;
      difficulty: GameDifficultyOption;
      answers: GameAnswerSubmission[];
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
    }>('/api/games/submit', {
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

export const aiService = {
  getHistory: (accessToken?: string | null) =>
    apiRequest<{
      messages: Array<{
        id: string;
        mode: AiExplanationMode;
        userMessage: string;
        assistantResponse: string;
        groundedWord?: string;
        feedback?: 'helpful' | 'needs_improvement';
        createdAt: string;
      }>;
    }>('/api/ai/history', { headers: buildAuthHeaders(accessToken) }),

  clearHistory: (accessToken?: string | null) =>
    apiRequest<{ ok: boolean }>('/api/ai/history', {
      method: 'DELETE',
      headers: buildAuthHeaders(accessToken),
    }),

  sendChat: (
    payload: {
      message: string;
      mode: AiExplanationMode;
      history: Array<{ role: string; content: string }>;
    },
    accessToken?: string | null
  ) =>
    apiRequest<{
      id: string;
      reply: string;
      mode: AiExplanationMode;
      groundedWord: string | null;
      groundedSourceUrl?: string | null;
      label: string;
    }>('/api/ai/chat', {
      method: 'POST',
      body: payload,
      headers: buildAuthHeaders(accessToken),
    }),

  sendFeedback: (
    id: string,
    feedback: 'helpful' | 'needs_improvement',
    accessToken?: string | null
  ) =>
    apiRequest<{ ok: boolean }>('/api/ai/feedback', {
      method: 'POST',
      body: { id, feedback },
      headers: buildAuthHeaders(accessToken),
    }),
};

export const profileService = {
  getProfile: (accessToken?: string | null, headers?: Record<string, string>) =>
    apiRequest<{ profile: UserProfileState; mode: string }>('/api/profile', {
      headers: buildAuthHeaders(accessToken, headers),
    }),

  updateProfile: (
    payload: { displayName: string; educationLevel: string; avatarUrl?: string | null },
    accessToken?: string | null
  ) =>
    apiRequest<{ profile: UserProfileState }>('/api/profile', {
      method: 'PUT',
      body: payload,
      headers: buildAuthHeaders(accessToken),
    }),

  uploadAvatar: (
    payload: { fileName: string; contentType: string; dataBase64: string },
    accessToken?: string | null
  ) =>
    apiRequest<{ avatarUrl: string; profile: UserProfileState }>('/api/profile/avatar', {
      method: 'POST',
      body: payload,
      headers: buildAuthHeaders(accessToken),
    }),

  resetXp: (accessToken?: string | null) =>
    apiRequest<{ ok: boolean; profile: UserProfileState }>('/api/profile/reset-xp', {
      method: 'POST',
      headers: buildAuthHeaders(accessToken),
    }),
};

export const adminService = {
  getAnalytics: (authHeaders: Record<string, string>) =>
    apiRequest<{
      analytics: {
        usersCount?: number;
        synonymCount?: number;
        antonymCount?: number;
        proverbCount?: number;
        idiomCount?: number;
        vocabularyMigrationReady?: boolean;
        totalWords: number;
        publishedCount: number;
        verifiedCount: number;
        reviewCount: number;
        draftCount: number;
        totalSearches: number;
        learningModulesCount: number;
        gameQuestionsCount: number;
        aiRequestsCount: number;
        pendingSuggestionsCount: number;
        aiLogs: Array<{
          id: string;
          mode: string;
          userPrompt: string;
          groundedWord?: string;
          feedback?: string;
          createdAt: string;
        }>;
        suggestions: WordSuggestionItem[];
        users: UserProfileState[];
        settings: AppSettingsState;
      };
    }>('/api/admin/analytics', { headers: authHeaders }),

  seedEditorial: (authHeaders: Record<string, string>) =>
    apiRequest<{
      categoriesInserted: number;
      wordsInserted: number;
      learningInserted: number;
      questionsInserted: number;
      message?: string;
    }>('/api/admin/seed-editorial', { method: 'POST', headers: authHeaders }),

  listWords: (q: string, status: VerificationStatus | 'all', authHeaders: Record<string, string>) =>
    apiRequest<LegacyAdminSearchResult>(
      `/api/admin/words?q=${encodeURIComponent(q)}&status=${encodeURIComponent(status)}`,
      { headers: authHeaders }
    ),

  saveWord: (
    editingId: string | null,
    payload: Record<string, unknown>,
    authHeaders: Record<string, string>
  ) =>
    apiRequest<unknown>(editingId ? `/api/admin/words/${editingId}` : '/api/admin/words', {
      method: editingId ? 'PUT' : 'POST',
      body: payload,
      headers: authHeaders,
    }),

  deleteWord: (id: string, authHeaders: Record<string, string>) =>
    apiRequest<{ ok: boolean }>(`/api/admin/words/${id}`, {
      method: 'DELETE',
      headers: authHeaders,
    }),

  importCsv: (csvText: string, dryRun: boolean, authHeaders: Record<string, string>) =>
    apiRequest<{
      preview: boolean;
      importedCount?: number;
      report: CsvImportValidationResult;
    }>('/api/admin/import-csv', {
      method: 'POST',
      body: { csvText, dryRun },
      headers: authHeaders,
    }),

  createCategory: (
    payload: { name: string; description: string },
    authHeaders: Record<string, string>
  ) =>
    apiRequest<{ category: WordCategory }>('/api/admin/categories', {
      method: 'POST',
      body: payload,
      headers: authHeaders,
    }),

  deleteCategory: (id: string, authHeaders: Record<string, string>) =>
    apiRequest<{ ok: boolean }>(`/api/admin/categories/${id}`, {
      method: 'DELETE',
      headers: authHeaders,
    }),

  getDailyWords: (authHeaders: Record<string, string>) =>
    apiRequest<{ schedule: DailyWordScheduleItem[] }>('/api/admin/daily-words', {
      headers: authHeaders,
    }),

  saveDailyWord: (
    payload: { wordId: string; featuredDate: string; editorialHighlight: string },
    authHeaders: Record<string, string>
  ) =>
    apiRequest<{ daily: unknown }>('/api/admin/daily-words', {
      method: 'POST',
      body: payload,
      headers: authHeaders,
    }),

  deleteDailyWord: (id: string, authHeaders: Record<string, string>) =>
    apiRequest<{ ok: boolean }>(`/api/admin/daily-words/${id}`, {
      method: 'DELETE',
      headers: authHeaders,
    }),

  getLearningModules: (authHeaders: Record<string, string>) =>
    apiRequest<{ modules: LearningModuleContent[] }>('/api/admin/learning', {
      headers: authHeaders,
    }),

  saveLearningModule: (
    editingId: string | null,
    payload: Record<string, unknown>,
    authHeaders: Record<string, string>
  ) =>
    apiRequest<unknown>(editingId ? `/api/admin/learning/${editingId}` : '/api/admin/learning', {
      method: editingId ? 'PUT' : 'POST',
      body: payload,
      headers: authHeaders,
    }),

  deleteLearningModule: (id: string, authHeaders: Record<string, string>) =>
    apiRequest<{ ok: boolean }>(`/api/admin/learning/${id}`, {
      method: 'DELETE',
      headers: authHeaders,
    }),

  getQuestions: (authHeaders: Record<string, string>) =>
    apiRequest<{ questions: GameQuestionFull[] }>('/api/admin/questions', {
      headers: authHeaders,
    }),

  uploadQuestionImage: (
    payload: { fileName: string; contentType: string; dataBase64: string },
    authHeaders: Record<string, string>
  ) =>
    apiRequest<{ imageUrl: string; storagePath: string; storage: 'supabase' | 'local' }>(
      '/api/admin/questions/upload-image',
      {
        method: 'POST',
        body: payload,
        headers: authHeaders,
      }
    ),

  saveQuestion: (
    editingId: string | null,
    payload: Record<string, unknown>,
    authHeaders: Record<string, string>
  ) =>
    apiRequest<unknown>(editingId ? `/api/admin/questions/${editingId}` : '/api/admin/questions', {
      method: editingId ? 'PUT' : 'POST',
      body: payload,
      headers: authHeaders,
    }),

  deleteQuestion: (id: string, authHeaders: Record<string, string>) =>
    apiRequest<{ ok: boolean }>(`/api/admin/questions/${id}`, {
      method: 'DELETE',
      headers: authHeaders,
    }),

  exportGameQuestionsCsv: async (
    gameType: GameType | 'all',
    authHeaders: Record<string, string>
  ): Promise<Blob> => {
    const qs = gameType && gameType !== 'all' ? `?gameType=${encodeURIComponent(gameType)}` : '';
    const res = await fetch(`/api/admin/questions/export-csv${qs}`, { headers: authHeaders });
    if (!res.ok) {
      throw new Error('Gagal mengekspor CSV soal permainan.');
    }
    return res.blob();
  },

  importGameQuestionsCsv: (csvText: string, authHeaders: Record<string, string>) =>
    apiRequest<{ importedCount: number; errors: string[] }>('/api/admin/questions/import-csv', {
      method: 'POST',
      body: { csvText },
      headers: authHeaders,
    }),

  updateUserRole: (
    userId: string,
    role: 'user' | 'moderator' | 'admin',
    authHeaders: Record<string, string>
  ) =>
    apiRequest<unknown>(`/api/admin/users/${userId}`, {
      method: 'PATCH',
      body: { role },
      headers: authHeaders,
    }),

  resetUserXp: (userId: string, authHeaders: Record<string, string>) =>
    apiRequest<{ ok: boolean; xp?: number; level?: number }>(
      `/api/admin/users/${encodeURIComponent(userId)}/reset-xp`,
      {
        method: 'POST',
        headers: authHeaders,
      }
    ),

  saveSettings: (
    payload: { aiDailyLimit: number; allowPublicWordSuggestions: boolean },
    authHeaders: Record<string, string>
  ) =>
    apiRequest<{ settings: AppSettingsState }>('/api/admin/settings', {
      method: 'PUT',
      body: payload,
      headers: authHeaders,
    }),

  getExternalDictionary: (authHeaders: Record<string, string>) =>
    apiRequest<{ settings: ExternalDictionarySettings; stats: ExternalDictionaryStats }>(
      '/api/admin/external-dictionary',
      { headers: authHeaders }
    ),

  saveExternalDictionarySettings: (
    payload: Partial<ExternalDictionarySettings>,
    authHeaders: Record<string, string>
  ) =>
    apiRequest<{ settings: ExternalDictionarySettings; stats: ExternalDictionaryStats }>(
      '/api/admin/external-dictionary/settings',
      {
        method: 'PUT',
        body: payload,
        headers: authHeaders,
      }
    ),

  clearExternalCache: (authHeaders: Record<string, string>) =>
    apiRequest<{ ok: boolean }>('/api/admin/external-dictionary/cache', {
      method: 'DELETE',
      headers: authHeaders,
    }),

  getVocabulary: (
    params: { type?: VocabularyEntryType | 'all'; status?: 'all' | 'published' | 'draft'; q?: string },
    authHeaders: Record<string, string>
  ) => {
    const qs = new URLSearchParams();
    if (params.type && params.type !== 'all') qs.set('type', params.type);
    if (params.status && params.status !== 'all') qs.set('status', params.status);
    if (params.q?.trim()) qs.set('q', params.q.trim());
    return apiRequest<{
      entries: VocabularyEntry[];
      counts: VocabularyCounts;
      storage: string;
      migrationRequired?: boolean;
    }>(`/api/admin/vocabulary?${qs.toString()}`, { headers: authHeaders });
  },

  saveVocabulary: (
    editingId: string | null,
    payload: Record<string, unknown>,
    authHeaders: Record<string, string>
  ) =>
    apiRequest<{ entry: VocabularyEntry; ok?: boolean }>(
      editingId ? `/api/admin/vocabulary/${encodeURIComponent(editingId)}` : '/api/admin/vocabulary',
      {
        method: editingId ? 'PUT' : 'POST',
        body: payload,
        headers: authHeaders,
      }
    ),

  deleteVocabulary: (id: string, authHeaders: Record<string, string>) =>
    apiRequest<{ ok: boolean }>(`/api/admin/vocabulary/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: authHeaders,
    }),

  exportVocabularyCsv: async (
    type: VocabularyEntryType | 'all',
    authHeaders: Record<string, string>
  ): Promise<Blob> => {
    const qs = type && type !== 'all' ? `?type=${encodeURIComponent(type)}` : '';
    const res = await fetch(`/api/admin/vocabulary/export-csv${qs}`, { headers: authHeaders });
    if (!res.ok) {
      throw new Error('Gagal mengekspor CSV Bank Kosakata.');
    }
    return res.blob();
  },

  importVocabularyCsv: (csvText: string, authHeaders: Record<string, string>) =>
    apiRequest<{
      importedCount: number;
      duplicateCount: number;
      errors: Array<{ row: number; message: string }>;
    }>('/api/admin/vocabulary/import-csv', {
      method: 'POST',
      body: { csvText },
      headers: authHeaders,
    }),
};
