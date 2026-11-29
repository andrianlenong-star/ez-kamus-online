export type VerificationStatus = 'draft' | 'review' | 'verified' | 'published';

export type SourceType = 'verified_dictionary' | 'editorial' | 'ai_generated';

export type PartOfSpeech =
  | 'Nomina (n)'
  | 'Verba (v)'
  | 'Adjektiva (a)'
  | 'Adverbia (adv)'
  | 'Pronomina (pron)'
  | 'Numeralia (num)'
  | 'Partikel (p)'
  | 'Frasa'
  | 'Idiom';

export interface WordDefinition {
  id: string;
  order: number;
  partOfSpeech: string;
  text: string;
  usageLabel?: string; // formal, sastra, ilmiah, cakapan, arkais
  sourceAttribution: string;
  sourceType: SourceType;
  isVerified: boolean;
}

export interface WordExample {
  id: string;
  sentence: string;
  contextLabel: string;
}

export interface WordEtymology {
  originLanguage: string;
  rootForm: string;
  historicalNote: string;
  sourceNote: string;
}

export interface WordEntry {
  id: string;
  word: string;
  slug: string;
  pronunciation: string;
  syllables: string;
  audioUrl?: string | null;
  partOfSpeech: string;
  definitions: WordDefinition[];
  synonyms: string[];
  antonyms: string[];
  rootWord?: string | null;
  derivedWords: string[];
  examples: WordExample[];
  figurativeMeanings: string[];
  idioms: string[];
  etymology?: WordEtymology | null;
  relatedWords: string[];
  category: string;
  sourceAttribution: string;
  sourceType: SourceType;
  verificationStatus: VerificationStatus;
  isStandard: boolean;
  nonStandardForms: string[];
  searchCount: number;
  updatedAt: string;
}

export type CategorySlug =
  | 'pendidikan'
  | 'sains'
  | 'teknologi'
  | 'lingkungan'
  | 'budaya-indonesia'
  | 'kesehatan'
  | 'sastra'
  | 'sejarah'
  | 'profesi'
  | 'kehidupan-sehari-hari'
  | 'emosi-dan-karakter';

export interface WordCategory {
  id: string;
  slug: CategorySlug | string;
  name: string;
  description: string;
  wordCount?: number;
}

export type LearningModuleCode =
  | 'A'
  | 'B'
  | 'C'
  | 'D'
  | 'E'
  | 'F'
  | 'G'
  | 'H'
  | 'I'
  | 'J'
  | 'K'
  | 'L';

export type DifficultyLevel = 'Pemula' | 'Menengah' | 'Lanjutan';

export interface LearningExample {
  prompt: string;
  explanation: string;
  incorrectForm?: string;
}

export interface LearningPracticeQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface LearningModuleContent {
  id: string;
  materialCode?: string;
  moduleCode: LearningModuleCode;
  moduleName: string;
  title: string;
  difficulty: DifficultyLevel;
  targetAudience: string;
  learningObjectives: string[];
  explanation: string;
  learningActivity?: string;
  examples: LearningExample[];
  relatedWords?: string[];
  practiceQuestions: LearningPracticeQuestion[];
  displayOrder?: number;
  isPublished?: boolean;
}

export type GameType =
  | 'tebak_arti'
  | 'tebak_gambar'
  | 'sinonim_challenge'
  | 'antonim_challenge'
  | 'kata_baku'
  | 'susun_huruf'
  | 'lengkapi_kalimat'
  | 'tebak_paragraf';

export type GameDifficultyOption = DifficultyLevel | 'Progresif';

export type GameGameplayMode =
  | 'multiple_choice'
  | 'image_choice'
  | 'word_builder'
  | 'context_cloze'
  | 'paragraph_highlight';

export interface GameCategoryConfig {
  gameType: GameType;
  title: string;
  subtitle: string;
  instructions: string;
  hasTimer: boolean;
  timerSeconds: number;
  questionsPerSession: number;
  pointsPerCorrect: number;
  maxScore: number;
  supportsDifficulty: boolean;
  gameplayMode: GameGameplayMode;
}

export interface GameQuestionPublic {
  id: string;
  questionCode?: string;
  gameType: GameType;
  difficulty: DifficultyLevel;
  prompt: string;
  contextText?: string;
  highlightedWord?: string;
  imageUrl?: string;
  imageAltText?: string;
  hintText?: string;
  options: string[];
  scrambledLetters?: string[];
  xpReward: number;
  complexityOrder?: number;
}

export interface GameQuestionFull extends GameQuestionPublic {
  correctAnswer: string;
  explanation: string;
  storagePath?: string;
  sourceProvenance?: string;
  isActive?: boolean;
  isPublished?: boolean;
}

export interface GameAnswerSubmission {
  questionId: string;
  answer: string;
}

export interface GameSingleAnswerResult {
  questionId: string;
  submittedAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  explanation: string;
  pointsAwarded: number;
  xpAwarded: number;
  alreadyAnswered: boolean;
  currentScore: number;
  answeredCount: number;
  correctCount: number;
}

export interface GameEvaluatedAnswer {
  questionId: string;
  prompt?: string;
  submittedAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  explanation: string;
  pointsAwarded?: number;
  xpAwarded: number;
}

export interface GameSubmissionResult {
  submissionId: string;
  sessionId?: string;
  gameType: GameType;
  difficulty: GameDifficultyOption;
  totalQuestions: number;
  correctCount: number;
  score: number;
  maxScore?: number;
  accuracyPercent: number;
  xpEarned: number;
  totalXp: number;
  level: number;
  streakDays: number;
  durationSeconds?: number;
  newlyUnlockedBadges: AchievementBadge[];
  evaluatedAnswers: GameEvaluatedAnswer[];
}

export interface GameSessionStartResponse {
  sessionId: string;
  submissionId: string;
  gameConfig: GameCategoryConfig;
  difficulty: GameDifficultyOption;
  questions: GameQuestionPublic[];
  startedAt: string;
  expiresAt: string | null;
  totalAvailableInBank: number;
  source: 'supabase' | 'local';
}

export interface GameHistoryEntry {
  id: string;
  gameType: GameType;
  gameTitle?: string;
  difficulty: GameDifficultyOption;
  score: number;
  maxScore: number;
  accuracyPercent: number;
  correctCount: number;
  totalQuestions: number;
  xpEarned: number;
  durationSeconds: number;
  completedAt: string;
  source?: 'supabase' | 'local';
}

export interface AchievementBadge {
  code: string;
  title: string;
  description: string;
  awardedAt?: string;
}

export type AiExplanationMode =
  | 'Bahasa sederhana'
  | 'Tingkat SD'
  | 'Tingkat SMP'
  | 'Tingkat SMA'
  | 'Tingkat mahasiswa'
  | 'Profesional';

export interface AiChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  mode: AiExplanationMode;
  groundedWord?: string;
  groundedSourceUrl?: string;
  createdAt: string;
  feedback?: 'helpful' | 'needs_improvement';
}

export interface LearningActivitySummaryItem {
  id: string;
  title: string;
  moduleCode?: string;
  difficulty?: string;
  kind: 'module' | 'vocabulary';
  status: string;
  quizScore: number;
  updatedAt: string;
}

export interface LearningTrendPoint {
  dateKey: string;
  label: string;
  activitiesCount: number;
  gamesCount: number;
  modulesCount: number;
  totalScore: number;
  avgAccuracy: number;
  xpEarned: number;
}

export interface UserProfileState {
  id: string;
  email: string;
  displayName: string;
  educationLevel: string;
  avatarUrl?: string | null;
  role: 'user' | 'moderator' | 'admin';
  isGuest?: boolean;
  createdAt?: string;
  emailConfirmed?: boolean;
  xp: number;
  level: number;
  streakDays: number;
  favoritesCount?: number;
  learnedVocabCount?: number;
  totalGamesPlayed?: number;
  totalGameScore?: number;
  badges: AchievementBadge[];
  completedModules: string[];
  recentLearningActivities?: LearningActivitySummaryItem[];
  learningTrend?: LearningTrendPoint[];
  recentGames: Array<{
    id: string;
    gameType: GameType;
    difficulty: GameDifficultyOption;
    score: number;
    totalQuestions?: number;
    correctCount?: number;
    wrongCount?: number;
    durationSeconds?: number;
    accuracyPercent: number;
    xpEarned: number;
    completedAt: string;
  }>;
}

export interface DailyWordScheduleItem {
  id: string;
  wordId: string;
  word: string;
  slug: string;
  featuredDate: string;
  editorialHighlight: string;
}

export type ExternalProviderId = 'kamusdaring';

export type ExternalLicensePermission = 'lookup_only' | 'permitted_import';

export type ExternalCacheStatus = 'hit' | 'not_found' | 'expired' | 'error';

export interface ExternalSense {
  number: number;
  wordClass: string | null;
  domain: string | null;
  definition: string;
  examples: string[];
}

export interface ExternalRelation {
  slug: string;
  word: string;
  relation: string;
}

export interface ExternalRhyme {
  slug: string;
  headword: string;
  syllables: string;
}

export interface ExternalLookupMatch {
  slug: string;
  headword: string;
  syllables: string;
  match: string;
  note: string | null;
  preview: string;
}

export interface ExternalDictionaryLookupEntry {
  providerId: ExternalProviderId;
  providerName: string;
  providerDisplayLabel: string;
  licensePermission: ExternalLicensePermission;
  allowsPermanentImport: boolean;
  licenseNote: string;
  disclaimer: string;
  slug: string;
  headword: string;
  syllables: string;
  pronunciation: string | null;
  etymology?: string | null;
  rootWord: string | null;
  wordClasses: string[];
  domains?: string[];
  registers?: string[];
  originLanguages: string[];
  senses: ExternalSense[];
  relations: ExternalRelation[];
  rhymes?: ExternalRhyme[];
  correction: { type: string; input: string; canonical: string } | null;
  meta?: { source: string | null; version: string | null } | null;
  sourceUrl: string;
  apiUrl: string;
  retrievedAt: string;
  expiresAt: string;
  cacheHit: boolean;
}

export interface ExternalLookupResponse {
  status: 'found' | 'not_found' | 'disabled' | 'rate_limited' | 'error';
  entry: ExternalDictionaryLookupEntry | null;
  suggestions: ExternalLookupMatch[];
  message: string;
  providerName: string;
  sourceDocsUrl: string;
  cacheStatus: 'fresh' | 'cache_hit' | 'bypass';
}

export interface ExternalCacheMetadataRecord {
  id: string;
  providerName: string;
  wordSlug: string;
  sourceUrl: string;
  retrievedAt: string;
  expiresAt: string;
  cacheStatus: ExternalCacheStatus;
  licensePermission: ExternalLicensePermission;
}

export interface ExternalDictionarySettings {
  externalLookupEnabled: boolean;
  externalProvider: ExternalProviderId;
  externalCacheDurationMinutes: number;
}

export interface ExternalDictionaryStats {
  providerId: ExternalProviderId;
  providerName: string;
  providerDisplayLabel: string;
  docsUrl: string;
  licensePermission: ExternalLicensePermission;
  allowsPermanentImport: boolean;
  licenseNote: string;
  totalRequests: number;
  upstreamCalls: number;
  cacheHits: number;
  notFoundCount: number;
  errorCount: number;
  rateLimitHits: number;
  rateLimitRemaining: number | null;
  rateLimitLimit: number | null;
  rateLimitResetAt: string | null;
  recentErrors: Array<{
    id: string;
    query: string;
    statusCode?: number;
    code: string;
    message: string;
    occurredAt: string;
  }>;
  cacheEntries: ExternalCacheMetadataRecord[];
}

export interface WordSuggestionItem {
  id: string;
  suggestedWord: string;
  partOfSpeech: string;
  proposedMeaning: string;
  exampleSentence: string;
  sourceType: 'editorial' | 'community';
  status: 'pending' | 'pending_review' | 'approved' | 'rejected';
  verificationStatus: 'pending_review' | 'approved' | 'rejected';
  adminNotes?: string;
  reviewedAt?: string;
  createdAt: string;
}

export interface AppSettingsState {
  siteName: string;
  tagline: string;
  aiDailyLimit: number;
  allowPublicWordSuggestions: boolean;
  externalLookupEnabled: boolean;
  externalProvider: ExternalProviderId;
  externalCacheDurationMinutes: number;
}

export interface AppSectionItem {
  id:
    | 'beranda'
    | 'kamus'
    | 'jelajahi'
    | 'bank-kosakata'
    | 'pembelajaran'
    | 'kamus-ai'
    | 'permainan'
    | 'favorit'
    | 'profil'
    | 'reset-password'
    | 'admin'
    | 'not-found';
  label: string;
}

// ============================================================================
// BANK KOSAKATA DAN UNGKAPAN (SINONIM, ANTONIM, PERIBAHASA, IDIOM)
// ============================================================================
export type VocabularyEntryType = 'synonym' | 'antonym' | 'proverb' | 'idiom';

export interface VocabularyRelationItem {
  id?: string;
  relatedWord: string;
  relationType: 'synonym' | 'antonym';
  explanation?: string;
}

export interface VocabularyEntry {
  id: string;
  entryType: VocabularyEntryType;
  headword: string;
  normalizedHeadword: string;
  meaning: string;
  explanation: string;
  exampleSentence: string;
  literalMeaning?: string;
  usageSituation?: string;
  moralValue?: string;
  contrastType?: string;
  difficulty: DifficultyLevel;
  category: string;
  theme: string;
  sourceName: string;
  sourceUrl?: string | null;
  isPublished: boolean;
  relations: VocabularyRelationItem[];
  createdBy?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface VocabularyCounts {
  synonym: number;
  antonym: number;
  proverb: number;
  idiom: number;
  total: number;
}

export interface VocabularyLearningProgress {
  id?: string;
  entryId: string;
  status: 'new' | 'learning' | 'mastered';
  masteryLevel: number;
  lastReviewedAt: string;
}

// ============================================================================
// MODULAR LIVE DICTIONARY TYPES (Part A — Live Dictionary Architecture)
// ============================================================================
export type DictionaryErrorCode =
  | 'invalid_query'
  | 'not_found'
  | 'rate_limited'
  | 'timeout'
  | 'network_error'
  | 'invalid_response'
  | 'provider_unavailable'
  | 'upstream_error'
  | 'provider_disabled';

export interface DictionarySource {
  providerId: ExternalProviderId | 'official_kbbi';
  providerName: string;
  displayName: string;
  sourceUrl: string;
  apiUrl: string;
  docsUrl: string;
  isOfficialBadanBahasa: boolean;
  disclaimer: string;
}

export interface DictionarySense {
  number: number;
  wordClass: string | null;
  domain: string | null;
  definition: string;
  examples: string[];
}

export interface DictionaryRelation {
  slug: string;
  word: string;
  relation: string;
}

export interface DictionaryRhyme {
  slug: string;
  headword: string;
  syllables: string;
}

export interface DictionaryEntry {
  slug: string;
  headword: string;
  syllables: string;
  pronunciation: string | null;
  etymology: string | null;
  rootWord: string | null;
  wordClasses: string[];
  domains: string[];
  registers: string[];
  originLanguages: string[];
  senses: DictionarySense[];
  relations: DictionaryRelation[];
  rhymes: DictionaryRhyme[];
  synonyms: string[];
  correction: { type: string; input: string; canonical: string } | null;
  meta: { source: string | null; version: string | null } | null;
  source: DictionarySource;
  retrievedAt: string;
  expiresAt: string;
  cacheHit: boolean;
}

export interface DictionarySearchItem {
  slug: string;
  headword: string;
  syllables: string;
  match: string;
  note: string | null;
  preview: string;
}

export interface DictionarySearchResult {
  status: 'ok' | 'not_found' | 'rate_limited' | 'error';
  query: string;
  items: DictionarySearchItem[];
  entry?: DictionaryEntry | null;
  message: string;
  source: DictionarySource;
  cacheStatus: 'fresh' | 'cache_hit' | 'bypass';
}

export interface DictionaryLookupOutcome {
  status: 'found' | 'not_found' | 'disabled' | 'rate_limited' | 'error';
  query: string;
  entry: DictionaryEntry | null;
  suggestions: DictionarySearchItem[];
  message: string;
  source: DictionarySource;
  cacheStatus: 'fresh' | 'cache_hit' | 'bypass';
}

export interface FavoriteWordSnapshot {
  slug: string;
  word: string;
  partOfSpeech: string;
  shortDefinition: string;
  sourceName: string;
  sourceUrl: string;
  savedAt: string;
}

export interface SearchHistoryItem {
  query: string;
  slug?: string;
  searchedAt: string;
}

