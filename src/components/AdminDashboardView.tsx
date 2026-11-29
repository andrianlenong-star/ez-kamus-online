import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Database,
  Download,
  Eye,
  FileSpreadsheet,
  ImagePlus,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { adminService } from '../services/kamusService';
import { validateQuestionBeforePublish } from '../engine/AnswerValidator';
import { ConfirmDialog } from './ConfirmDialog';
import type {
  AppSettingsState,
  DailyWordScheduleItem,
  DifficultyLevel,
  ExternalDictionarySettings,
  ExternalDictionaryStats,
  ExternalProviderId,
  GameQuestionFull,
  GameType,
  LearningExample,
  LearningModuleCode,
  LearningModuleContent,
  LearningPracticeQuestion,
  UserProfileState,
  VerificationStatus,
  VocabularyCounts,
  VocabularyEntry,
  VocabularyEntryType,
  WordCategory,
  WordEntry,
  WordSuggestionItem,
} from '../types/kamus';
import type { CsvImportValidationResult } from '../utils/dictionaryEngine';
import { filterLearningMaterials } from '../utils/learningEngine';
import {
  VOCABULARY_DIFFICULTIES,
  VOCABULARY_TYPE_LABELS,
  validateVocabularyEntryInput,
} from '../utils/vocabularyEngine';
import { GAME_CATALOG } from '../data/seedGames';
import { LEARNING_MODULE_CATALOG } from '../data/seedLearning';

interface AdminDashboardViewProps {
  categories: WordCategory[];
  authHeaders: Record<string, string>;
  initialTab?: AdminTab;
  onDictionaryChanged: () => void;
  onLearningChanged?: () => void;
  onUsersChanged?: () => void;
}

interface AnalyticsPayload {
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
}

type AdminTab =
  | 'analytics'
  | 'dictionary'
  | 'vocabulary'
  | 'external'
  | 'taxonomy'
  | 'learning'
  | 'games'
  | 'csv'
  | 'moderation';

const SAMPLE_CSV = [
  'word,part_of_speech,definition,category,synonyms,antonyms,example,status',
  'nurani,Nomina (n),Hati yang telah mendapat cahaya keinsafan; lubuk hati yang paling dalam dan jujur.,Emosi dan karakter,hati kecil;batin,,Ia mengambil keputusan mengikuti suara nurani.,published',
  'arsip,Nomina (n),Dokumen tertulis atau terekam yang disimpan sebagai bukti sejarah atau administrasi.,Sejarah,dokumen;catatan,,Arsip nasional menyimpan naskah proklamasi.,verified',
].join('\n');

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  categories,
  authHeaders,
  initialTab,
  onDictionaryChanged,
  onLearningChanged,
  onUsersChanged,
}) => {
  const [tab, setTab] = useState<AdminTab>(initialTab || 'analytics');

  useEffect(() => {
    if (initialTab) {
      setTab(initialTab);
    }
  }, [initialTab]);
  const [loading, setLoading] = useState(false);
  const [analytics, setAnalytics] = useState<AnalyticsPayload | null>(null);
  const [words, setWords] = useState<WordEntry[]>([]);
  const [dailySchedule, setDailySchedule] = useState<DailyWordScheduleItem[]>([]);
  const [learningModules, setLearningModules] = useState<LearningModuleContent[]>([]);
  const [gameQuestions, setGameQuestions] = useState<GameQuestionFull[]>([]);
  const [vocabularyEntries, setVocabularyEntries] = useState<VocabularyEntry[]>([]);
  const [vocabCounts, setVocabCounts] = useState<VocabularyCounts>({
    synonym: 0,
    antonym: 0,
    proverb: 0,
    idiom: 0,
    total: 0,
  });

  // Vocabulary Bank CRUD state
  const [vFilterType, setVFilterType] = useState<VocabularyEntryType | 'all'>('all');
  const [vFilterStatus, setVFilterStatus] = useState<'all' | 'published' | 'draft'>('all');
  const [vSearchQuery, setVSearchQuery] = useState('');
  const [editingVocabId, setEditingVocabId] = useState<string | null>(null);
  const [vType, setVType] = useState<VocabularyEntryType>('synonym');
  const [vHeadword, setVHeadword] = useState('');
  const [vRelatedWords, setVRelatedWords] = useState('');
  const [vMeaning, setVMeaning] = useState('');
  const [vExplanation, setVExplanation] = useState('');
  const [vExample, setVExample] = useState('');
  const [vLiteralMeaning, setVLiteralMeaning] = useState('');
  const [vDifficulty, setVDifficulty] = useState<DifficultyLevel>('Pemula');
  const [vCategory, setVCategory] = useState('Umum');
  const [vTheme, setVTheme] = useState('Umum');
  const [vPublished, setVPublished] = useState(true);
  const [vVisibleLimit, setVVisibleLimit] = useState(30);
  const [vCsvOpen, setVCsvOpen] = useState(false);
  const [vCsvText, setVCsvText] = useState('');
  const [vCsvBusy, setVCsvBusy] = useState(false);

  const [statusFilter, setStatusFilter] = useState<VerificationStatus | 'all'>('all');
  const [searchFilter, setSearchFilter] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  // Confirm Dialog State
  const [confirmAction, setConfirmAction] = useState<{
    title: string;
    message: string;
    confirmLabel: string;
    onConfirm: () => Promise<void>;
  } | null>(null);

  // Dictionary Create/Edit form
  const [editingWordId, setEditingWordId] = useState<string | null>(null);
  const [wordText, setWordText] = useState('');
  const [partOfSpeech, setPartOfSpeech] = useState('Nomina (n)');
  const [category, setCategory] = useState(categories[0]?.name || 'Pendidikan');
  const [definition, setDefinition] = useState('');
  const [pronunciation, setPronunciation] = useState('');
  const [synonymsInput, setSynonymsInput] = useState('');
  const [antonymsInput, setAntonymsInput] = useState('');
  const [nonStandardInput, setNonStandardInput] = useState('');
  const [exampleInput, setExampleInput] = useState('');
  const [verificationStatus, setVerificationStatus] = useState<VerificationStatus>('draft');

  // Category & Daily Word Forms
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [dailyWordId, setDailyWordId] = useState('');
  const [dailyDate, setDailyDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [dailyHighlight, setDailyHighlight] = useState('');

  // Learning Module Form & Filters
  const [editingModId, setEditingModId] = useState<string | null>(null);
  const [modCode, setModCode] = useState<LearningModuleCode>('A');
  const [modTitle, setModTitle] = useState('');
  const [modDifficulty, setModDifficulty] = useState<DifficultyLevel>('Pemula');
  const [modAudience, setModAudience] = useState('Pelajar SD–SMA dan Umum');
  const [modObjectives, setModObjectives] = useState('');
  const [modExplanation, setModExplanation] = useState('');
  const [modActivity, setModActivity] = useState('');
  const [modRelatedWords, setModRelatedWords] = useState('');
  const [modExamples, setModExamples] = useState<LearningExample[]>([
    { prompt: '', explanation: '', incorrectForm: '' },
  ]);
  const [modQuestions, setModQuestions] = useState<LearningPracticeQuestion[]>([
    { id: 'lq-1', question: '', options: ['', '', '', ''], correctAnswer: '', explanation: '' },
  ]);
  const [modPublished, setModPublished] = useState(true);
  const [modFilterCode, setModFilterCode] = useState<LearningModuleCode | 'Semua'>('Semua');
  const [modFilterDiff, setModFilterDiff] = useState<DifficultyLevel | 'Semua'>('Semua');
  const [modFilterStatus, setModFilterStatus] = useState<'all' | 'published' | 'draft'>('all');
  const [modSearchQuery, setModSearchQuery] = useState('');

  // CSV Import State
  const [csvText, setCsvText] = useState(SAMPLE_CSV);
  const [csvPreview, setCsvPreview] = useState<CsvImportValidationResult | null>(null);
  const [csvBusy, setCsvBusy] = useState(false);

  // Game Question Form
  const [editingQId, setEditingQId] = useState<string | null>(null);
  const [qFilterType, setQFilterType] = useState<GameType | 'all'>('all');
  const [qFilterDiff, setQFilterDiff] = useState<DifficultyLevel | 'all'>('all');
  const [qSearchTerm, setQSearchTerm] = useState('');
  const [qVisibleLimit, setQVisibleLimit] = useState(30);
  const [qGameType, setQGameType] = useState<GameType>('tebak_arti');
  const [qDifficulty, setQDifficulty] = useState<DifficultyLevel>('Pemula');
  const [qPrompt, setQPrompt] = useState('');
  const [qContextText, setQContextText] = useState('');
  const [qHighlightedWord, setQHighlightedWord] = useState('');
  const [qImageUrl, setQImageUrl] = useState('');
  const [qStoragePath, setQStoragePath] = useState('');
  const [qImageAltText, setQImageAltText] = useState('');
  const [qHintText, setQHintText] = useState('');
  const [qOptionsList, setQOptionsList] = useState<[string, string, string, string]>(['', '', '', '']);
  const [qCorrectOptionIdx, setQCorrectOptionIdx] = useState<number>(0);
  const [qCorrect, setQCorrect] = useState('');
  const [qExplanation, setQExplanation] = useState('');
  const [qXpReward, setQXpReward] = useState(20);
  const [qIsPublished, setQIsPublished] = useState(true);
  const [qPreviewOpen, setQPreviewOpen] = useState(false);
  const [qUploadingImg, setQUploadingImg] = useState(false);
  const [qCsvImportOpen, setQCsvImportOpen] = useState(false);
  const [qCsvText, setQCsvText] = useState('');
  const [qCsvBusy, setQCsvBusy] = useState(false);

  // Settings Form
  const [aiDailyLimit, setAiDailyLimit] = useState(40);
  const [allowPublicSuggestions, setAllowPublicSuggestions] = useState(true);
  const [seedingBusy, setSeedingBusy] = useState(false);

  // External Dictionary Settings & Stats
  const [extSettings, setExtSettings] = useState<ExternalDictionarySettings>({
    externalLookupEnabled: true,
    externalProvider: 'kamusdaring',
    externalCacheDurationMinutes: 1440,
  });
  const [extStats, setExtStats] = useState<ExternalDictionaryStats | null>(null);
  const [extBusy, setExtBusy] = useState(false);

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const [anData, wData, dwData, lData, qData, extData, vData] = await Promise.all([
        adminService.getAnalytics(authHeaders),
        adminService.listWords(searchFilter, statusFilter, authHeaders),
        adminService.getDailyWords(authHeaders),
        adminService.getLearningModules(authHeaders),
        adminService.getQuestions(authHeaders),
        adminService.getExternalDictionary(authHeaders).catch(() => null),
        adminService
          .getVocabulary({ type: vFilterType, status: vFilterStatus, q: vSearchQuery }, authHeaders)
          .catch(() => null),
      ]);

      setAnalytics(anData.analytics);
      setAiDailyLimit(anData.analytics.settings.aiDailyLimit);
      setAllowPublicSuggestions(anData.analytics.settings.allowPublicWordSuggestions);
      if (extData) {
        setExtSettings(extData.settings);
        setExtStats(extData.stats);
      }
      if (vData) {
        setVocabularyEntries(vData.entries || []);
        setVocabCounts(vData.counts);
      }
      setWords(wData.items || []);
      if (!dailyWordId && wData.items?.length) {
        setDailyWordId(wData.items[0].id);
      }
      setDailySchedule(dwData.schedule || []);
      setLearningModules(lData.modules || []);
      setGameQuestions(qData.questions || []);
    } catch (err) {
      setErrorMsg((err as Error).message || 'Gagal memuat data dasbor administrator.');
    } finally {
      setLoading(false);
    }
  }, [authHeaders, searchFilter, statusFilter, dailyWordId, vFilterType, vFilterStatus, vSearchQuery]);

  const authTokenKey = authHeaders['Authorization'] || authHeaders['X-Dev-Admin-Token'] || '';

  useEffect(() => {
    if (!authTokenKey) return;
    loadAdminData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, authTokenKey]);

  const handleSeedEditorial = async () => {
    setSeedingBusy(true);
    setErrorMsg(null);
    setActionNotice(null);
    try {
      const res = await adminService.seedEditorial(authHeaders);
      setActionNotice(
        res.message ||
          `Data editorial dimuat: ${res.categoriesInserted} kategori, ${res.wordsInserted} kata, ${res.learningInserted} modul, ${res.questionsInserted} soal.`
      );
      await loadAdminData();
      onDictionaryChanged();
    } catch (err) {
      setErrorMsg((err as Error).message || 'Gagal memuat data editorial awal.');
    } finally {
      setSeedingBusy(false);
    }
  };

  const resetWordForm = () => {
    setEditingWordId(null);
    setWordText('');
    setPartOfSpeech('Nomina (n)');
    setCategory(categories[0]?.name || 'Pendidikan');
    setDefinition('');
    setPronunciation('');
    setSynonymsInput('');
    setAntonymsInput('');
    setNonStandardInput('');
    setExampleInput('');
    setVerificationStatus('draft');
  };

  const handleSaveWord = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setActionNotice(null);

    const payload = {
      word: wordText.trim(),
      partOfSpeech,
      category,
      definition: definition.trim(),
      pronunciation: pronunciation.trim(),
      synonyms: synonymsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      antonyms: antonymsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      nonStandardForms: nonStandardInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      example: exampleInput.trim(),
      verificationStatus,
    };

    try {
      await adminService.saveWord(editingWordId, payload, authHeaders);
      setActionNotice(
        editingWordId
          ? `Entri "${payload.word}" berhasil diperbarui.`
          : `Entri "${payload.word}" berhasil ditambahkan.`
      );
      resetWordForm();
      await loadAdminData();
      onDictionaryChanged();
    } catch (err) {
      setErrorMsg((err as Error).message || 'Gagal menyimpan entri kata.');
    }
  };

  const handleStatusChange = async (word: WordEntry, nextStatus: VerificationStatus) => {
    try {
      await adminService.saveWord(word.id, { verificationStatus: nextStatus }, authHeaders);
      setActionNotice(`Status kata "${word.word}" diubah ke ${nextStatus}.`);
      await loadAdminData();
      onDictionaryChanged();
    } catch (err) {
      setErrorMsg((err as Error).message || 'Gagal memperbarui status entri.');
    }
  };

  const requestDeleteWord = (word: WordEntry) => {
    setConfirmAction({
      title: `Hapus Entri "${word.word}"?`,
      message:
        'Entri kamus beserta definisi dan contoh kalimat terkait akan dihapus secara permanen.',
      confirmLabel: 'Hapus Entri',
      onConfirm: async () => {
        await adminService.deleteWord(word.id, authHeaders);
        setActionNotice(`Entri "${word.word}" dihapus.`);
        await loadAdminData();
        onDictionaryChanged();
      },
    });
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    try {
      await adminService.createCategory(
        { name: newCatName.trim(), description: newCatDesc.trim() },
        authHeaders
      );
      setActionNotice(`Kategori "${newCatName.trim()}" berhasil ditambahkan.`);
      setNewCatName('');
      setNewCatDesc('');
      onDictionaryChanged();
      await loadAdminData();
    } catch (err) {
      setErrorMsg((err as Error).message || 'Gagal menambah kategori.');
    }
  };

  const requestDeleteCategory = (cat: WordCategory) => {
    setConfirmAction({
      title: `Hapus Kategori "${cat.name}"?`,
      message: 'Kategori ini akan dihapus dari daftar taksonomi kamus.',
      confirmLabel: 'Hapus Kategori',
      onConfirm: async () => {
        await adminService.deleteCategory(cat.id, authHeaders);
        setActionNotice(`Kategori "${cat.name}" dihapus.`);
        onDictionaryChanged();
        await loadAdminData();
      },
    });
  };

  const handleSaveDailyWord = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    try {
      await adminService.saveDailyWord(
        {
          wordId: dailyWordId,
          featuredDate: dailyDate,
          editorialHighlight: dailyHighlight.trim(),
        },
        authHeaders
      );
      setActionNotice(`Kosakata hari ini untuk tanggal ${dailyDate} berhasil dijadwalkan.`);
      setDailyHighlight('');
      await loadAdminData();
      onDictionaryChanged();
    } catch (err) {
      setErrorMsg((err as Error).message || 'Gagal menyimpan jadwal Kosakata Hari Ini.');
    }
  };

  const requestDeleteDailyWord = (item: DailyWordScheduleItem) => {
    setConfirmAction({
      title: 'Hapus Jadwal Kosakata Hari Ini?',
      message: `Jadwal untuk "${item.word}" pada tanggal ${item.featuredDate} akan dihapus.`,
      confirmLabel: 'Hapus Jadwal',
      onConfirm: async () => {
        await adminService.deleteDailyWord(item.id, authHeaders);
        setActionNotice('Jadwal Kosakata Hari Ini dihapus.');
        await loadAdminData();
        onDictionaryChanged();
      },
    });
  };

  const resetLearningForm = () => {
    setEditingModId(null);
    setModCode('A');
    setModTitle('');
    setModDifficulty('Pemula');
    setModAudience('Pelajar SD–SMA dan Umum');
    setModObjectives('');
    setModExplanation('');
    setModActivity('');
    setModRelatedWords('');
    setModExamples([{ prompt: '', explanation: '', incorrectForm: '' }]);
    setModQuestions([
      {
        id: `lq-${Date.now()}`,
        question: '',
        options: ['', '', '', ''],
        correctAnswer: '',
        explanation: '',
      },
    ]);
    setModPublished(true);
  };

  const submitLearningModule = async (publishOverride?: boolean) => {
    setErrorMsg(null);
    setActionNotice(null);

    const cleanedExamples = modExamples
      .map((ex) => ({
        prompt: ex.prompt.trim(),
        explanation: ex.explanation.trim(),
        ...(ex.incorrectForm?.trim() ? { incorrectForm: ex.incorrectForm.trim() } : {}),
      }))
      .filter((ex) => ex.prompt.length > 0);

    const cleanedQuestions = modQuestions
      .map((q, idx) => {
        const cleanOpts = q.options.map((o) => o.trim()).filter(Boolean);
        return {
          id: q.id || `lq-${Date.now()}-${idx + 1}`,
          question: q.question.trim(),
          options: cleanOpts,
          correctAnswer: q.correctAnswer.trim() || cleanOpts[0] || '',
          explanation: q.explanation.trim(),
        };
      })
      .filter((q) => q.question.length > 0);

    const finalPublished = typeof publishOverride === 'boolean' ? publishOverride : modPublished;

    try {
      await adminService.saveLearningModule(
        editingModId,
        {
          moduleCode: modCode,
          title: modTitle.trim(),
          difficulty: modDifficulty,
          targetAudience: modAudience.trim(),
          learningObjectives: modObjectives
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean),
          explanation: modExplanation.trim(),
          learningActivity: modActivity.trim(),
          relatedWords: modRelatedWords
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          examples: cleanedExamples,
          practiceQuestions: cleanedQuestions,
          isPublished: finalPublished,
        },
        authHeaders
      );
      setActionNotice(
        editingModId
          ? `Materi pembelajaran diperbarui (${finalPublished ? 'Terbit' : 'Draf'}).`
          : `Materi pembelajaran baru ditambahkan (${finalPublished ? 'Terbit' : 'Draf'}).`
      );
      resetLearningForm();
      await loadAdminData();
      onLearningChanged?.();
    } catch (err) {
      setErrorMsg((err as Error).message || 'Gagal menyimpan materi pembelajaran.');
    }
  };

  const handleSaveLearningModule = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitLearningModule();
  };

  const handleToggleModulePublish = async (mod: LearningModuleContent) => {
    try {
      await adminService.saveLearningModule(
        mod.id,
        { isPublished: mod.isPublished === false },
        authHeaders
      );
      setActionNotice(
        `Materi "${mod.title}" kini berstatus ${mod.isPublished === false ? 'Terbit' : 'Draf'}.`
      );
      await loadAdminData();
      onLearningChanged?.();
    } catch (err) {
      setErrorMsg((err as Error).message || 'Gagal memperbarui status modul.');
    }
  };

  const requestDeleteModule = (mod: LearningModuleContent) => {
    setConfirmAction({
      title: `Hapus Materi "${mod.title}"?`,
      message: 'Materi ini tidak akan lagi muncul di Pusat Pembelajaran.',
      confirmLabel: 'Hapus Materi',
      onConfirm: async () => {
        await adminService.deleteLearningModule(mod.id, authHeaders);
        setActionNotice(`Materi "${mod.title}" dihapus.`);
        if (editingModId === mod.id) resetLearningForm();
        await loadAdminData();
        onLearningChanged?.();
      },
    });
  };

  const resetQuestionForm = () => {
    setEditingQId(null);
    setQGameType('tebak_arti');
    setQDifficulty('Pemula');
    setQPrompt('');
    setQContextText('');
    setQHighlightedWord('');
    setQImageUrl('');
    setQStoragePath('');
    setQImageAltText('');
    setQHintText('');
    setQOptionsList(['', '', '', '']);
    setQCorrectOptionIdx(0);
    setQCorrect('');
    setQExplanation('');
    setQXpReward(20);
    setQIsPublished(true);
    setQPreviewOpen(false);
  };

  const handleGameImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    setQUploadingImg(true);
    try {
      const dataBase64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Gagal membaca berkas gambar.'));
        reader.readAsDataURL(file);
      });
      const res = await adminService.uploadQuestionImage(
        {
          fileName: file.name,
          contentType: file.type || 'image/png',
          dataBase64,
        },
        authHeaders
      );
      setQImageUrl(res.imageUrl);
      setQStoragePath(res.storagePath);
      setActionNotice(
        `Gambar ilustrasi berhasil diunggah (${res.storage === 'supabase' ? 'Supabase Storage' : 'Penyimpanan Lokal'}).`
      );
    } catch (err) {
      setErrorMsg((err as Error).message || 'Gagal mengunggah gambar soal.');
    } finally {
      setQUploadingImg(false);
      e.target.value = '';
    }
  };

  const handleSaveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setActionNotice(null);

    const isWordBuilder = qGameType === 'susun_huruf';
    const cleanOptions = isWordBuilder ? [] : qOptionsList.map((s) => s.trim());
    const resolvedCorrect = isWordBuilder
      ? qCorrect.trim().toUpperCase()
      : (cleanOptions[qCorrectOptionIdx] || qCorrect).trim();

    if (qIsPublished) {
      const validation = validateQuestionBeforePublish({
        gameType: qGameType,
        prompt: qPrompt.trim(),
        options: cleanOptions,
        correctAnswer: resolvedCorrect,
        explanation: qExplanation.trim(),
        imageUrl: qImageUrl.trim() || undefined,
        contextText: qContextText.trim() || undefined,
      });
      if (!validation.valid) {
        setErrorMsg(validation.errors.join(' '));
        return;
      }
    }

    try {
      await adminService.saveQuestion(
        editingQId,
        {
          gameType: qGameType,
          difficulty: qDifficulty,
          prompt: qPrompt.trim(),
          contextText: qContextText.trim() || undefined,
          highlightedWord: qHighlightedWord.trim() || undefined,
          imageUrl: qImageUrl.trim() || undefined,
          storagePath: qStoragePath.trim() || undefined,
          imageAltText: qImageAltText.trim() || undefined,
          hintText: qHintText.trim() || undefined,
          options: cleanOptions.filter(Boolean),
          correctAnswer: resolvedCorrect,
          explanation: qExplanation.trim(),
          xpReward: Number(qXpReward) || 20,
          isActive: qIsPublished,
          isPublished: qIsPublished,
        },
        authHeaders
      );
      setActionNotice(
        editingQId
          ? 'Soal permainan berhasil diperbarui.'
          : qIsPublished
            ? 'Soal permainan baru berhasil diterbitkan.'
            : 'Draf soal permainan berhasil disimpan.'
      );
      resetQuestionForm();
      await loadAdminData();
    } catch (err) {
      setErrorMsg((err as Error).message || 'Gagal menyimpan soal permainan.');
    }
  };

  const handleToggleQuestionActive = async (q: GameQuestionFull) => {
    try {
      const nextState = q.isActive === false || q.isPublished === false;
      await adminService.saveQuestion(
        q.id,
        { isActive: nextState, isPublished: nextState },
        authHeaders
      );
      setActionNotice(
        nextState ? 'Soal permainan diterbitkan.' : 'Soal permainan disimpan sebagai draf/nonaktif.'
      );
      await loadAdminData();
    } catch (err) {
      setErrorMsg((err as Error).message || 'Gagal mengubah status soal.');
    }
  };

  const handleExportQuestionsCsv = async () => {
    setErrorMsg(null);
    try {
      const blob = await adminService.exportGameQuestionsCsv(qFilterType, authHeaders);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download =
        qFilterType === 'all'
          ? 'eduzone-semua-soal-permainan.csv'
          : `eduzone-soal-${qFilterType}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setErrorMsg((err as Error).message || 'Gagal mengekspor CSV soal permainan.');
    }
  };

  const handleImportQuestionsCsv = async () => {
    if (!qCsvText.trim()) return;
    setQCsvBusy(true);
    setErrorMsg(null);
    try {
      const res = await adminService.importGameQuestionsCsv(qCsvText, authHeaders);
      setActionNotice(
        `Berhasil mengimpor ${res.importedCount} soal permainan.` +
          (res.errors?.length ? ` (${res.errors.length} baris dilewati)` : '')
      );
      if (res.errors?.length) {
        setErrorMsg(res.errors.slice(0, 5).join(' | '));
      } else {
        setQCsvImportOpen(false);
        setQCsvText('');
      }
      await loadAdminData();
    } catch (err) {
      setErrorMsg((err as Error).message || 'Gagal mengimpor CSV soal permainan.');
    } finally {
      setQCsvBusy(false);
    }
  };

  const requestDeleteQuestion = (q: GameQuestionFull) => {
    setConfirmAction({
      title: 'Hapus Soal Permainan?',
      message: `Soal "${q.prompt.slice(0, 70)}..." akan dihapus secara permanen.`,
      confirmLabel: 'Hapus Soal',
      onConfirm: async () => {
        await adminService.deleteQuestion(q.id, authHeaders);
        setActionNotice('Soal permainan dihapus.');
        await loadAdminData();
      },
    });
  };

  const handleCsvPreview = async () => {
    setCsvBusy(true);
    setErrorMsg(null);
    try {
      const data = await adminService.importCsv(csvText, true, authHeaders);
      setCsvPreview(data.report);
    } catch (err) {
      setErrorMsg((err as Error).message || 'Gagal memvalidasi CSV.');
    } finally {
      setCsvBusy(false);
    }
  };

  const handleCsvExecute = async () => {
    setCsvBusy(true);
    setErrorMsg(null);
    try {
      const data = await adminService.importCsv(csvText, false, authHeaders);
      setCsvPreview(data.report);
      setActionNotice(`Berhasil mengimpor ${data.importedCount ?? 0} entri kosakata dari CSV.`);
      await loadAdminData();
      onDictionaryChanged();
    } catch (err) {
      setErrorMsg((err as Error).message || 'Gagal mengimpor CSV.');
    } finally {
      setCsvBusy(false);
    }
  };

  const handleCsvFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCsvText(reader.result);
        setCsvPreview(null);
      }
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleExportCsv = async () => {
    try {
      const res = await fetch('/api/admin/export-csv', { headers: authHeaders });
      if (!res.ok) {
        setErrorMsg('Gagal mengekspor data kamus CSV.');
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'eduzone-kamus-export.csv';
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setErrorMsg('Terjadi kesalahan saat mengunduh berkas CSV.');
    }
  };

  const handleSaveExternalSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setExtBusy(true);
    setErrorMsg(null);
    try {
      const res = await adminService.saveExternalDictionarySettings(extSettings, authHeaders);
      setExtSettings(res.settings);
      setExtStats(res.stats);
      setActionNotice('Pengaturan kamus eksternal berhasil disimpan.');
    } catch (err) {
      setErrorMsg((err as Error).message || 'Gagal menyimpan pengaturan kamus eksternal.');
    } finally {
      setExtBusy(false);
    }
  };

  const handleClearExternalCache = async () => {
    setExtBusy(true);
    setErrorMsg(null);
    try {
      await adminService.clearExternalCache(authHeaders);
      const res = await adminService.getExternalDictionary(authHeaders);
      setExtStats(res.stats);
      setActionNotice('Metadata cache kamus eksternal berhasil dibersihkan.');
    } catch (err) {
      setErrorMsg((err as Error).message || 'Gagal membersihkan cache kamus eksternal.');
    } finally {
      setExtBusy(false);
    }
  };

  const handleChangeUserRole = async (
    userId: string,
    role: 'user' | 'moderator' | 'admin'
  ) => {
    setErrorMsg(null);
    try {
      await adminService.updateUserRole(userId, role, authHeaders);
      setActionNotice(`Peran pengguna diperbarui menjadi ${role}.`);
      await loadAdminData();
    } catch (err) {
      setErrorMsg((err as Error).message || 'Gagal memperbarui peran pengguna.');
    }
  };

  const handleResetUserXp = (targetUser: UserProfileState) => {
    setConfirmAction({
      title: 'Reset XP Pengguna ke 0?',
      message: `Nilai XP untuk "${targetUser.displayName}" (${targetUser.xp} XP) akan diatur ulang menjadi 0 dan level menjadi 1.`,
      confirmLabel: 'Reset XP',
      onConfirm: async () => {
        await adminService.resetUserXp(targetUser.id, authHeaders);
        setAnalytics((prev) =>
          prev
            ? {
                ...prev,
                users: prev.users.map((u) =>
                  u.id === targetUser.id ? { ...u, xp: 0, level: 1 } : u
                ),
              }
            : prev
        );
        setActionNotice(`XP pengguna "${targetUser.displayName}" berhasil direset ke 0.`);
        onUsersChanged?.();
        await loadAdminData();
      },
    });
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    try {
      await adminService.saveSettings(
        {
          aiDailyLimit: Number(aiDailyLimit),
          allowPublicWordSuggestions: allowPublicSuggestions,
        },
        authHeaders
      );
      setActionNotice('Pengaturan aplikasi berhasil diperbarui.');
      await loadAdminData();
    } catch (err) {
      setErrorMsg((err as Error).message || 'Gagal menyimpan pengaturan aplikasi.');
    }
  };

  const resetVocabForm = () => {
    setEditingVocabId(null);
    setVHeadword('');
    setVRelatedWords('');
    setVMeaning('');
    setVExplanation('');
    setVExample('');
    setVLiteralMeaning('');
    setVDifficulty('Pemula');
    setVCategory('Umum');
    setVTheme('Umum');
    setVPublished(true);
  };

  const handleSaveVocabulary = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setActionNotice(null);

    const check = validateVocabularyEntryInput({
      entryType: vType,
      headword: vHeadword,
      relatedWordsText: vRelatedWords,
      meaning: vMeaning,
      explanation: vExplanation,
      exampleSentence: vExample,
      literalMeaning: vLiteralMeaning,
      difficulty: vDifficulty,
      category: vCategory,
      theme: vTheme,
      isPublished: vPublished,
    });

    if (!check.valid || !check.sanitized) {
      setErrorMsg(check.errors.join(' '));
      return;
    }

    try {
      await adminService.saveVocabulary(editingVocabId, check.sanitized, authHeaders);
      setActionNotice(
        editingVocabId
          ? `Entri "${check.sanitized.headword}" berhasil diperbarui.`
          : `Entri "${check.sanitized.headword}" berhasil ditambahkan ke ${VOCABULARY_TYPE_LABELS[vType]}.`
      );
      resetVocabForm();
      await loadAdminData();
    } catch (err) {
      setErrorMsg((err as Error).message || 'Gagal menyimpan entri Bank Kosakata.');
    }
  };

  const handleToggleVocabPublish = async (entry: VocabularyEntry) => {
    setErrorMsg(null);
    try {
      await adminService.saveVocabulary(entry.id, { isPublished: !entry.isPublished }, authHeaders);
      setActionNotice(
        `Status "${entry.headword}" diubah menjadi ${!entry.isPublished ? 'Terbit' : 'Draf'}.`
      );
      await loadAdminData();
    } catch (err) {
      setErrorMsg((err as Error).message || 'Gagal mengubah status publikasi entri.');
    }
  };

  const requestDeleteVocabulary = (entry: VocabularyEntry) => {
    setConfirmAction({
      title: `Hapus Entri "${entry.headword}"?`,
      message: `Entri ini akan dihapus permanen dari ${VOCABULARY_TYPE_LABELS[entry.entryType]}.`,
      confirmLabel: 'Hapus Entri',
      onConfirm: async () => {
        await adminService.deleteVocabulary(entry.id, authHeaders);
        setActionNotice(`Entri "${entry.headword}" berhasil dihapus.`);
        if (editingVocabId === entry.id) resetVocabForm();
        await loadAdminData();
      },
    });
  };

  const handleExportVocabularyCsv = async () => {
    setErrorMsg(null);
    try {
      const blob = await adminService.exportVocabularyCsv(vFilterType, authHeaders);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download =
        vFilterType === 'all'
          ? 'eduzone-bank-kosakata.csv'
          : `eduzone-bank-${vFilterType}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setErrorMsg((err as Error).message || 'Gagal mengekspor CSV Bank Kosakata.');
    }
  };

  const handleImportVocabularyCsv = async () => {
    if (!vCsvText.trim()) return;
    setVCsvBusy(true);
    setErrorMsg(null);
    try {
      const res = await adminService.importVocabularyCsv(vCsvText, authHeaders);
      setActionNotice(
        `Impor selesai: ${res.importedCount} entri ditambahkan, ${res.duplicateCount} duplikat dilewati.`
      );
      if (res.errors?.length) {
        setErrorMsg(
          res.errors
            .slice(0, 4)
            .map((e) => `Baris ${e.row}: ${e.message}`)
            .join(' | ')
        );
      } else {
        setVCsvOpen(false);
        setVCsvText('');
      }
      await loadAdminData();
    } catch (err) {
      setErrorMsg((err as Error).message || 'Gagal mengimpor CSV Bank Kosakata.');
    } finally {
      setVCsvBusy(false);
    }
  };

  const visibleQuestions = gameQuestions.filter((q) => {
    if (qFilterType !== 'all' && q.gameType !== qFilterType) return false;
    if (qFilterDiff !== 'all' && q.difficulty !== qFilterDiff) return false;
    if (qSearchTerm.trim()) {
      const needle = qSearchTerm.trim().toLowerCase();
      return (
        q.prompt.toLowerCase().includes(needle) ||
        q.correctAnswer.toLowerCase().includes(needle) ||
        (q.questionCode || '').toLowerCase().includes(needle)
      );
    }
    return true;
  });

  const visibleVocabEntries = vocabularyEntries.filter((e) => {
    if (vFilterType !== 'all' && e.entryType !== vFilterType) return false;
    if (vFilterStatus === 'published' && !e.isPublished) return false;
    if (vFilterStatus === 'draft' && e.isPublished) return false;
    if (vSearchQuery.trim()) {
      const needle = vSearchQuery.trim().toLowerCase();
      const hay = [
        e.headword,
        e.meaning,
        e.category,
        ...e.relations.map((r) => r.relatedWord),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(needle);
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-emerald-700">Panel Administrator Terlindungi</p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-[#0F294A]">
            Dasbor Pengelolaan EduZone KAMUS
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={seedingBusy}
            onClick={handleSeedEditorial}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0F294A] hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Database className="h-4 w-4 text-blue-700" />
            <span>{seedingBusy ? 'Memuat...' : 'Muat Data Editorial Awal'}</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0F294A] hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <Download className="h-4 w-4" />
            <span>Ekspor Kamus CSV</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {(
          [
            ['analytics', 'Analitik'],
            ['dictionary', 'Kelola Kamus'],
            ['vocabulary', 'Bank Kosakata'],
            ['external', 'Kamus Eksternal'],
            ['taxonomy', 'Kategori & Kata Harian'],
            ['learning', 'Modul Belajar'],
            ['games', 'Soal Permainan'],
            ['csv', 'Impor CSV'],
            ['moderation', 'Pengguna, XP & Pengaturan'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              tab === id
                ? 'bg-[#0F294A] text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{errorMsg}</p>
        </div>
      )}

      {actionNotice && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
          <p>{actionNotice}</p>
        </div>
      )}

      {loading && !analytics && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white" />
          ))}
        </div>
      )}

      {/* TAB 1: ANALYTICS */}
      {tab === 'analytics' && analytics && (
        <div className="space-y-6">
          {analytics.vocabularyMigrationReady === false && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
              <strong>Migrasi Bank Kosakata Belum Dijalankan:</strong> Tabel{' '}
              <code className="font-mono">vocabulary_entries</code> belum tersedia di database Supabase Anda. Angka di bawah menunjukkan kondisi riil database (0 entri). Jalankan file{' '}
              <code className="font-mono">supabase/migrations/009_production_schema_completeness.sql</code> di Supabase SQL Editor untuk mengaktifkan penyimpanan permanen Bank Kosakata (Sinonim, Antonim, Peribahasa, Idiom).
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-xs text-slate-500">Pengguna Terdaftar</p>
              <p className="mt-1 font-serif text-2xl font-bold text-[#0F294A] tabular-nums">
                {analytics.usersCount ?? analytics.users.length}
              </p>
              <p className="mt-1 text-xs text-slate-500">Akun profil Supabase / Lokal</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-xs text-slate-500">Bank Kosakata (Database)</p>
              <p className="mt-1 font-serif text-2xl font-bold text-[#0F294A] tabular-nums">
                {(analytics.synonymCount ?? 0) +
                  (analytics.antonymCount ?? 0) +
                  (analytics.proverbCount ?? 0) +
                  (analytics.idiomCount ?? 0)}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Sinonim {analytics.synonymCount ?? 0} · Antonim {analytics.antonymCount ?? 0} · Peribahasa{' '}
                {analytics.proverbCount ?? 0} · Idiom {analytics.idiomCount ?? 0}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-xs text-slate-500">Permintaan EduZone AI</p>
              <p className="mt-1 font-serif text-2xl font-bold text-[#0F294A] tabular-nums">
                {analytics.aiRequestsCount}
              </p>
              <p className="mt-1 text-xs text-slate-500">Batas harian: {aiDailyLimit}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-xs text-slate-500">Materi Belajar &amp; Soal Game</p>
              <p className="mt-1 font-serif text-2xl font-bold text-[#0F294A] tabular-nums">
                {analytics.learningModulesCount} / {analytics.gameQuestionsCount}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Entri kamus: {analytics.totalWords} · Pencarian: {analytics.totalSearches}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-bold text-[#0F294A]">Riwayat Penggunaan EduZone AI Bahasa</h2>
            {analytics.aiLogs.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">Belum ada permintaan AI tercatat.</p>
            ) : (
              <ul className="mt-3 divide-y divide-slate-100 text-sm">
                {analytics.aiLogs.map((log) => (
                  <li key={log.id} className="py-2.5">
                    <p className="font-medium text-slate-800">{log.userPrompt}</p>
                    <p className="text-xs text-slate-500">
                      Mode: {log.mode}
                      {log.groundedWord ? ` · Grounded: ${log.groundedWord}` : ''}
                      {log.feedback ? ` · Umpan balik: ${log.feedback}` : ''}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: DICTIONARY CRUD */}
      {tab === 'dictionary' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSaveWord}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0F294A]">
                {editingWordId ? 'Sunting Entri Kamus' : 'Tambah Entri Kamus Baru'}
              </h2>
              {editingWordId && (
                <button
                  type="button"
                  onClick={resetWordForm}
                  className="text-xs font-semibold text-blue-700 hover:underline"
                >
                  Batal Sunting
                </button>
              )}
            </div>

            <div>
              <label htmlFor="adm-word" className="block text-xs font-semibold text-slate-700">
                Kata Utama *
              </label>
              <input
                id="adm-word"
                type="text"
                required
                value={wordText}
                onChange={(e) => setWordText(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="adm-pos" className="block text-xs font-semibold text-slate-700">
                  Kelas Kata
                </label>
                <select
                  id="adm-pos"
                  value={partOfSpeech}
                  onChange={(e) => setPartOfSpeech(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
                >
                  <option value="Nomina (n)">Nomina (n)</option>
                  <option value="Verba (v)">Verba (v)</option>
                  <option value="Adjektiva (a)">Adjektiva (a)</option>
                  <option value="Adverbia (adv)">Adverbia (adv)</option>
                  <option value="Frasa">Frasa</option>
                </select>
              </div>
              <div>
                <label htmlFor="adm-cat" className="block text-xs font-semibold text-slate-700">
                  Kategori
                </label>
                <select
                  id="adm-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                  {!categories.some((c) => c.name === category) && (
                    <option value={category}>{category}</option>
                  )}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="adm-def" className="block text-xs font-semibold text-slate-700">
                Definisi Editorial *
              </label>
              <textarea
                id="adm-def"
                required
                rows={3}
                value={definition}
                onChange={(e) => setDefinition(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 p-3 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="adm-pron" className="block text-xs font-semibold text-slate-700">
                  Pelafalan
                </label>
                <input
                  id="adm-pron"
                  type="text"
                  value={pronunciation}
                  onChange={(e) => setPronunciation(e.target.value)}
                  placeholder="/in.te.gri.tas/"
                  className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 font-mono text-xs"
                />
              </div>
              <div>
                <label htmlFor="adm-status" className="block text-xs font-semibold text-slate-700">
                  Status Verifikasi
                </label>
                <select
                  id="adm-status"
                  value={verificationStatus}
                  onChange={(e) => setVerificationStatus(e.target.value as VerificationStatus)}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
                >
                  <option value="draft">Draft</option>
                  <option value="review">Review</option>
                  <option value="verified">Verified</option>
                  <option value="published">Published</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="adm-syn" className="block text-xs font-semibold text-slate-700">
                Sinonim (pisahkan dengan koma)
              </label>
              <input
                id="adm-syn"
                type="text"
                value={synonymsInput}
                onChange={(e) => setSynonymsInput(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="adm-ant" className="block text-xs font-semibold text-slate-700">
                Antonim (pisahkan dengan koma)
              </label>
              <input
                id="adm-ant"
                type="text"
                value={antonymsInput}
                onChange={(e) => setAntonymsInput(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="adm-nonstd" className="block text-xs font-semibold text-slate-700">
                Bentuk Tidak Baku Umum (pisahkan dengan koma)
              </label>
              <input
                id="adm-nonstd"
                type="text"
                value={nonStandardInput}
                onChange={(e) => setNonStandardInput(e.target.value)}
                placeholder="mis. praktek, apotik"
                className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="adm-ex" className="block text-xs font-semibold text-slate-700">
                Contoh Kalimat
              </label>
              <input
                id="adm-ex"
                type="text"
                value={exampleInput}
                onChange={(e) => setExampleInput(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F294A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#163A6B]"
            >
              <Plus className="h-4 w-4" />
              <span>{editingWordId ? 'Simpan Perubahan' : 'Tambahkan Kata'}</span>
            </button>
          </form>

          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <input
                  type="search"
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && loadAdminData()}
                  placeholder="Cari entri admin..."
                  className="h-9 rounded-lg border border-slate-300 px-3 text-sm"
                />
                <button
                  type="button"
                  onClick={loadAdminData}
                  className="h-9 rounded-lg border border-slate-300 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cari
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(['all', 'published', 'verified', 'review', 'draft'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                      statusFilter === st
                        ? 'bg-[#0F294A] text-white'
                        : 'border border-slate-200 text-slate-600'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {words.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500">
                Belum ada entri yang cocok dengan saringan ini.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {words.map((w) => (
                  <div
                    key={w.id}
                    className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="font-semibold text-[#0F294A]">
                        {w.word}{' '}
                        <span className="font-normal text-xs text-slate-500">
                          · {w.partOfSpeech} · {w.verificationStatus}
                        </span>
                      </p>
                      <p className="line-clamp-1 text-xs text-slate-600">{w.definitions[0]?.text}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        aria-label={`Ubah status ${w.word}`}
                        value={w.verificationStatus}
                        onChange={(e) =>
                          handleStatusChange(w, e.target.value as VerificationStatus)
                        }
                        className="h-8 rounded-lg border border-slate-200 px-2 text-xs"
                      >
                        <option value="draft">draft</option>
                        <option value="review">review</option>
                        <option value="verified">verified</option>
                        <option value="published">published</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingWordId(w.id);
                          setWordText(w.word);
                          setPartOfSpeech(w.partOfSpeech);
                          setCategory(w.category);
                          setDefinition(w.definitions[0]?.text || '');
                          setPronunciation(w.pronunciation);
                          setSynonymsInput(w.synonyms.join(', '));
                          setAntonymsInput(w.antonyms.join(', '));
                          setNonStandardInput(w.nonStandardForms.join(', '));
                          setExampleInput(w.examples[0]?.sentence || '');
                          setVerificationStatus(w.verificationStatus);
                        }}
                        className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Sunting
                      </button>
                      <button
                        type="button"
                        aria-label={`Hapus ${w.word}`}
                        onClick={() => requestDeleteWord(w)}
                        className="rounded-lg border border-red-200 p-1.5 text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2B: EXTERNAL DICTIONARY SETTINGS, STATS & CACHE */}
      {tab === 'external' && (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleSaveExternalSettings}
              className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5"
            >
              <h2 className="text-base font-bold text-[#0F294A]">
                Sumber Kamus Langsung Utama EduZone KAMUS
              </h2>
              <p className="text-xs leading-relaxed text-slate-600">
                Menghubungkan pencarian kamus langsung ke penyedia kamus daring yang aktif dengan cache terjadwal dan pembatasan laju permintaan. Sistem tidak menyalin seluruh isi KBBI secara massal atau menyimpan definisi berhak cipta tanpa izin.
              </p>

              <label className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm font-medium text-[#0F294A]">
                <input
                  type="checkbox"
                  checked={extSettings.externalLookupEnabled}
                  onChange={(e) =>
                    setExtSettings((s) => ({ ...s, externalLookupEnabled: e.target.checked }))
                  }
                  className="h-4 w-4 rounded border-slate-300"
                />
                <span>Aktifkan penelusuran kamus eksternal otomatis</span>
              </label>

              <div>
                <label htmlFor="ext-provider" className="block text-xs font-semibold text-slate-700">
                  Penyedia Kamus Eksternal
                </label>
                <select
                  id="ext-provider"
                  value={extSettings.externalProvider}
                  onChange={(e) =>
                    setExtSettings((s) => ({
                      ...s,
                      externalProvider: e.target.value as ExternalProviderId,
                    }))
                  }
                  className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
                >
                  <option value="kamusdaring">
                    KamusDaringProvider (kamusdaring.web.id — Penelusuran Langsung)
                  </option>
                </select>
              </div>

              <div>
                <label htmlFor="ext-cache-ttl" className="block text-xs font-semibold text-slate-700">
                  Durasi Cache yang Diizinkan (Menit, 5–1440)
                </label>
                <input
                  id="ext-cache-ttl"
                  type="number"
                  min={5}
                  max={1440}
                  value={extSettings.externalCacheDurationMinutes}
                  onChange={(e) =>
                    setExtSettings((s) => ({
                      ...s,
                      externalCacheDurationMinutes: Number(e.target.value),
                    }))
                  }
                  className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
                />
                <p className="mt-1 text-xs text-slate-500">
                  Default 1440 menit (24 jam), sesuai batas header Cache-Control penyedia.
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="submit"
                  disabled={extBusy}
                  className="rounded-xl bg-[#0F294A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#163A6B] disabled:opacity-50"
                >
                  {extBusy ? 'Menyimpan...' : 'Simpan Pengaturan Eksternal'}
                </button>
                <button
                  type="button"
                  disabled={extBusy}
                  onClick={handleClearExternalCache}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Bersihkan Cache
                </button>
              </div>
            </form>

            <div className="space-y-4 lg:col-span-7">
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <h2 className="text-base font-bold text-[#0F294A]">
                  Hak Data, Mode Operasi &amp; Status Rate Limit
                </h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs">
                    <p className="font-bold text-emerald-900">Mode A: Penelusuran Eksternal</p>
                    <p className="mt-1 text-emerald-800">
                      Aktif untuk menampilkan hasil sementara dengan atribusi sumber dan tautan asli.
                    </p>
                  </div>
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs">
                    <p className="font-bold text-amber-900">Mode B: Impor Permanen</p>
                    <p className="mt-1 text-amber-800">
                      {extStats?.allowsPermanentImport
                        ? 'Diizinkan oleh lisensi penyedia aktif.'
                        : 'Dinonaktifkan — izin KamusDaring hanya lookup-only (tidak menyalin definisi permanen).'}
                    </p>
                  </div>
                </div>

                {extStats && (
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div className="rounded-xl border border-slate-200 p-3">
                      <p className="text-xs text-slate-500">Total Permintaan</p>
                      <p className="mt-1 font-serif text-xl font-bold text-[#0F294A] tabular-nums">
                        {extStats.totalRequests}
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 p-3">
                      <p className="text-xs text-slate-500">Panggilan API / Cache</p>
                      <p className="mt-1 font-serif text-xl font-bold text-[#0F294A] tabular-nums">
                        {extStats.upstreamCalls} / {extStats.cacheHits}
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 p-3">
                      <p className="text-xs text-slate-500">Galat / Rate Limit</p>
                      <p className="mt-1 font-serif text-xl font-bold text-[#0F294A] tabular-nums">
                        {extStats.errorCount} / {extStats.rateLimitHits}
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 p-3">
                      <p className="text-xs text-slate-500">Sisa Kuota API/mnt</p>
                      <p className="mt-1 font-serif text-xl font-bold text-[#0F294A] tabular-nums">
                        {extStats.rateLimitRemaining !== null
                          ? `${extStats.rateLimitRemaining}/${extStats.rateLimitLimit ?? 60}`
                          : '60/60'}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <h3 className="text-sm font-bold text-[#0F294A]">
                  Log Kesalahan API Eksternal ({extStats?.recentErrors.length ?? 0})
                </h3>
                {!extStats || extStats.recentErrors.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-500">Belum ada kesalahan API eksternal tercatat.</p>
                ) : (
                  <ul className="mt-3 divide-y divide-slate-100 text-xs">
                    {extStats.recentErrors.slice(0, 8).map((err) => (
                      <li key={err.id} className="py-2">
                        <p className="font-semibold text-red-700">
                          [{err.code}{err.statusCode ? ` ${err.statusCode}` : ''}] Kueri: &ldquo;{err.query}&rdquo;
                        </p>
                        <p className="text-slate-600">{err.message}</p>
                        <p className="text-slate-400">{err.occurredAt}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>

          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[#0F294A]">
                  Metadata Cache Kamus Eksternal (external_dictionary_cache)
                </h2>
                <p className="mt-0.5 text-xs text-slate-600">
                  Hanya menyimpan metadata rujukan (slug, URL sumber, waktu ambil, masa berlaku) — tidak menyimpan definisi berhak cipta.
                </p>
              </div>
              <span className="text-xs font-semibold text-slate-500 tabular-nums">
                {extStats?.cacheEntries.length ?? 0} entri metadata
              </span>
            </div>

            {!extStats || extStats.cacheEntries.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">
                Belum ada riwayat metadata penelusuran eksternal.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2 pr-3">Slug Kata</th>
                      <th className="py-2 pr-3">Penyedia</th>
                      <th className="py-2 pr-3">Status Cache</th>
                      <th className="py-2 pr-3">Izin</th>
                      <th className="py-2 pr-3">URL Sumber</th>
                      <th className="py-2">Kedaluwarsa</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {extStats.cacheEntries.map((row) => (
                      <tr key={row.id}>
                        <td className="py-2 pr-3 font-semibold text-[#0F294A]">{row.wordSlug}</td>
                        <td className="py-2 pr-3 text-slate-600">{row.providerName}</td>
                        <td className="py-2 pr-3">
                          <span className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-medium">
                            {row.cacheStatus}
                          </span>
                        </td>
                        <td className="py-2 pr-3 text-slate-600">{row.licensePermission}</td>
                        <td className="py-2 pr-3 max-w-xs truncate text-blue-700">{row.sourceUrl}</td>
                        <td className="py-2 text-slate-500">{row.expiresAt.slice(0, 16).replace('T', ' ')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 3: CATEGORIES & DAILY WORDS */}
      {tab === 'taxonomy' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-bold text-[#0F294A]">Kelola Kategori Kosakata</h2>
            <form onSubmit={handleCreateCategory} className="space-y-3 border-b border-slate-100 pb-5">
              <div>
                <label htmlFor="cat-name" className="block text-xs font-semibold text-slate-700">
                  Nama Kategori Baru *
                </label>
                <input
                  id="cat-name"
                  type="text"
                  required
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="mis. Sastra & Puisi"
                  className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="cat-desc" className="block text-xs font-semibold text-slate-700">
                  Deskripsi Singkat
                </label>
                <input
                  id="cat-desc"
                  type="text"
                  value={newCatDesc}
                  onChange={(e) => setNewCatDesc(e.target.value)}
                  placeholder="Kosakata seputar karya sastra Indonesia..."
                  className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F294A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163A6B]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Tambah Kategori</span>
              </button>
            </form>

            <ul className="divide-y divide-slate-100">
              {categories.map((cat) => (
                <li key={cat.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div>
                    <p className="text-sm font-semibold text-[#0F294A]">
                      {cat.name}{' '}
                      <span className="text-xs font-normal text-slate-500">
                        ({cat.wordCount ?? 0} entri)
                      </span>
                    </p>
                    <p className="text-xs text-slate-600">{cat.description}</p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Hapus kategori ${cat.name}`}
                    onClick={() => requestDeleteCategory(cat)}
                    className="rounded-lg border border-red-200 p-1.5 text-red-700 hover:bg-red-50 shrink-0"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-blue-700" />
              <h2 className="text-base font-bold text-[#0F294A]">Jadwal Kosakata Hari Ini</h2>
            </div>

            <form onSubmit={handleSaveDailyWord} className="space-y-3 border-b border-slate-100 pb-5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="dw-word" className="block text-xs font-semibold text-slate-700">
                    Pilih Kata *
                  </label>
                  <select
                    id="dw-word"
                    required
                    value={dailyWordId}
                    onChange={(e) => setDailyWordId(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
                  >
                    {words.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.word}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="dw-date" className="block text-xs font-semibold text-slate-700">
                    Tanggal Tayang *
                  </label>
                  <input
                    id="dw-date"
                    type="date"
                    required
                    value={dailyDate}
                    onChange={(e) => setDailyDate(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="dw-note" className="block text-xs font-semibold text-slate-700">
                  Sorotan Editorial
                </label>
                <input
                  id="dw-note"
                  type="text"
                  value={dailyHighlight}
                  onChange={(e) => setDailyHighlight(e.target.value)}
                  placeholder="Kosakata pilihan redaksi hari ini..."
                  className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={!dailyWordId}
                className="rounded-xl bg-[#0F294A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163A6B] disabled:opacity-40"
              >
                Jadwalkan Kosakata Hari Ini
              </button>
            </form>

            {dailySchedule.length === 0 ? (
              <p className="text-sm text-slate-500">
                Belum ada jadwal khusus. Sistem menggunakan rotasi otomatis entri terpublikasi.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {dailySchedule.map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-3 py-2.5">
                    <div>
                      <p className="text-sm font-semibold text-[#0F294A]">
                        {item.featuredDate} · {item.word}
                      </p>
                      <p className="text-xs text-slate-600">{item.editorialHighlight}</p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Hapus jadwal ${item.featuredDate}`}
                      onClick={() => requestDeleteDailyWord(item)}
                      className="rounded-lg border border-red-200 p-1.5 text-red-700 hover:bg-red-50 shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}

      {/* TAB 4: LEARNING MODULES CRUD */}
      {tab === 'learning' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSaveLearningModule}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0F294A]">
                {editingModId ? 'Sunting Materi Belajar' : 'Tambah Materi Belajar Baru'}
              </h2>
              {editingModId && (
                <button
                  type="button"
                  onClick={resetLearningForm}
                  className="text-xs font-semibold text-blue-700 hover:underline"
                >
                  Batal Sunting
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="mod-code" className="block text-xs font-semibold text-slate-700">
                  Modul
                </label>
                <select
                  id="mod-code"
                  value={modCode}
                  onChange={(e) => setModCode(e.target.value as LearningModuleCode)}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
                >
                  {LEARNING_MODULE_CATALOG.map((m) => (
                    <option key={m.code} value={m.code}>
                      {m.code}. {m.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="mod-diff" className="block text-xs font-semibold text-slate-700">
                  Tingkat
                </label>
                <select
                  id="mod-diff"
                  value={modDifficulty}
                  onChange={(e) => setModDifficulty(e.target.value as DifficultyLevel)}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
                >
                  <option value="Pemula">Pemula</option>
                  <option value="Menengah">Menengah</option>
                  <option value="Lanjutan">Lanjutan</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="mod-title" className="block text-xs font-semibold text-slate-700">
                Judul Materi *
              </label>
              <input
                id="mod-title"
                type="text"
                required
                value={modTitle}
                onChange={(e) => setModTitle(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="mod-aud" className="block text-xs font-semibold text-slate-700">
                  Sasaran Pembaca
                </label>
                <input
                  id="mod-aud"
                  type="text"
                  value={modAudience}
                  onChange={(e) => setModAudience(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="mod-keywords" className="block text-xs font-semibold text-slate-700">
                  Kata Kunci Kamus (pisahkan koma)
                </label>
                <input
                  id="mod-keywords"
                  type="text"
                  placeholder="mis. integritas, empati"
                  value={modRelatedWords}
                  onChange={(e) => setModRelatedWords(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="mod-obj" className="block text-xs font-semibold text-slate-700">
                Tujuan Pembelajaran (satu per baris)
              </label>
              <textarea
                id="mod-obj"
                rows={2}
                value={modObjectives}
                onChange={(e) => setModObjectives(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 p-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="mod-exp" className="block text-xs font-semibold text-slate-700">
                Penjelasan Materi *
              </label>
              <textarea
                id="mod-exp"
                required
                rows={3}
                value={modExplanation}
                onChange={(e) => setModExplanation(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 p-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="mod-activity" className="block text-xs font-semibold text-slate-700">
                Aktivitas Belajar Terbimbing
              </label>
              <textarea
                id="mod-activity"
                rows={2}
                placeholder="Langkah praktik aktif untuk pelajar..."
                value={modActivity}
                onChange={(e) => setModActivity(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 p-3 text-sm"
              />
            </div>

            {/* Structured Examples Editor */}
            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#0F294A]">
                  Contoh &amp; Penerapan ({modExamples.length})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setModExamples((prev) => [
                      ...prev,
                      { prompt: '', explanation: '', incorrectForm: '' },
                    ])
                  }
                  className="text-xs font-semibold text-blue-700 hover:underline"
                >
                  + Tambah Contoh
                </button>
              </div>
              {modExamples.map((ex, idx) => (
                <div key={idx} className="space-y-1.5 rounded-lg border border-slate-200 bg-white p-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-slate-500">Contoh #{idx + 1}</span>
                    {modExamples.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setModExamples((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="text-[11px] font-semibold text-red-600 hover:underline"
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    placeholder="Contoh kalimat / pasangan baku"
                    value={ex.prompt}
                    onChange={(e) =>
                      setModExamples((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, prompt: e.target.value } : item))
                      )
                    }
                    className="h-9 w-full rounded-lg border border-slate-300 px-2.5 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Bentuk tidak baku (opsional)"
                    value={ex.incorrectForm || ''}
                    onChange={(e) =>
                      setModExamples((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, incorrectForm: e.target.value } : item
                        )
                      )
                    }
                    className="h-9 w-full rounded-lg border border-slate-300 px-2.5 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Penjelasan singkat contoh"
                    value={ex.explanation}
                    onChange={(e) =>
                      setModExamples((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, explanation: e.target.value } : item
                        )
                      )
                    }
                    className="h-9 w-full rounded-lg border border-slate-300 px-2.5 text-xs"
                  />
                </div>
              ))}
            </div>

            {/* Structured Practice Questions Editor */}
            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#0F294A]">
                  Latihan Pemahaman ({modQuestions.length})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setModQuestions((prev) => [
                      ...prev,
                      {
                        id: `lq-${Date.now()}-${prev.length + 1}`,
                        question: '',
                        options: ['', '', '', ''],
                        correctAnswer: '',
                        explanation: '',
                      },
                    ])
                  }
                  className="text-xs font-semibold text-blue-700 hover:underline"
                >
                  + Tambah Soal
                </button>
              </div>
              {modQuestions.map((q, qIdx) => (
                <div key={q.id || qIdx} className="space-y-2 rounded-lg border border-slate-200 bg-white p-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-500">Soal #{qIdx + 1}</span>
                    {modQuestions.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setModQuestions((prev) => prev.filter((_, i) => i !== qIdx))
                        }
                        className="text-[11px] font-semibold text-red-600 hover:underline"
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    placeholder="Tulis pertanyaan latihan..."
                    value={q.question}
                    onChange={(e) =>
                      setModQuestions((prev) =>
                        prev.map((item, i) =>
                          i === qIdx ? { ...item, question: e.target.value } : item
                        )
                      )
                    }
                    className="h-9 w-full rounded-lg border border-slate-300 px-2.5 text-xs"
                  />
                  <div className="grid grid-cols-2 gap-1.5">
                    {[0, 1, 2, 3].map((optIdx) => (
                      <input
                        key={optIdx}
                        type="text"
                        placeholder={`Pilihan ${String.fromCharCode(65 + optIdx)}`}
                        value={q.options[optIdx] || ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          setModQuestions((prev) =>
                            prev.map((item, i) => {
                              if (i !== qIdx) return item;
                              const nextOpts = [...item.options];
                              const oldVal = nextOpts[optIdx];
                              nextOpts[optIdx] = val;
                              const nextCorrect =
                                item.correctAnswer === oldVal ? val : item.correctAnswer;
                              return { ...item, options: nextOpts, correctAnswer: nextCorrect };
                            })
                          );
                        }}
                        className="h-8 rounded-lg border border-slate-300 px-2 text-xs"
                      />
                    ))}
                  </div>
                  <select
                    aria-label={`Jawaban benar soal ${qIdx + 1}`}
                    value={q.correctAnswer}
                    onChange={(e) =>
                      setModQuestions((prev) =>
                        prev.map((item, i) =>
                          i === qIdx ? { ...item, correctAnswer: e.target.value } : item
                        )
                      )
                    }
                    className="h-8 w-full rounded-lg border border-slate-300 px-2 text-xs"
                  >
                    <option value="">-- Pilih Jawaban Benar --</option>
                    {q.options
                      .map((o) => o.trim())
                      .filter(Boolean)
                      .map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                  </select>
                  <input
                    type="text"
                    placeholder="Pembahasan jawaban"
                    value={q.explanation}
                    onChange={(e) =>
                      setModQuestions((prev) =>
                        prev.map((item, i) =>
                          i === qIdx ? { ...item, explanation: e.target.value } : item
                        )
                      )
                    }
                    className="h-8 w-full rounded-lg border border-slate-300 px-2.5 text-xs"
                  />
                </div>
              ))}
            </div>

            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={modPublished}
                onChange={(e) => setModPublished(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300"
              />
              <span>Terbitkan materi ke Pusat Pembelajaran publik</span>
            </label>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => submitLearningModule(false)}
                className="rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                Simpan sebagai Draf
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#0F294A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#163A6B]"
              >
                {editingModId ? 'Simpan Perubahan Materi' : 'Terbitkan & Simpan Materi'}
              </button>
            </div>
          </form>

          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#0F294A]">
                Daftar Materi Pembelajaran ({learningModules.length})
              </h2>
            </div>

            {/* Admin Search & Filters */}
            <div className="grid gap-2 sm:grid-cols-4">
              <input
                type="search"
                value={modSearchQuery}
                onChange={(e) => setModSearchQuery(e.target.value)}
                placeholder="Cari judul/penjelasan..."
                aria-label="Cari materi pembelajaran di admin"
                className="h-9 rounded-lg border border-slate-300 px-3 text-xs sm:col-span-2"
              />
              <select
                aria-label="Filter Modul Admin"
                value={modFilterCode}
                onChange={(e) => setModFilterCode(e.target.value as LearningModuleCode | 'Semua')}
                className="h-9 rounded-lg border border-slate-300 px-2 text-xs"
              >
                <option value="Semua">Semua Modul (A–L)</option>
                {LEARNING_MODULE_CATALOG.map((m) => (
                  <option key={m.code} value={m.code}>
                    Modul {m.code}: {m.name}
                  </option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-1.5">
                <select
                  aria-label="Filter Tingkat Admin"
                  value={modFilterDiff}
                  onChange={(e) => setModFilterDiff(e.target.value as DifficultyLevel | 'Semua')}
                  className="h-9 rounded-lg border border-slate-300 px-1.5 text-xs"
                >
                  <option value="Semua">Semua Tingkat</option>
                  <option value="Pemula">Pemula</option>
                  <option value="Menengah">Menengah</option>
                  <option value="Lanjutan">Lanjutan</option>
                </select>
                <select
                  aria-label="Filter Status Admin"
                  value={modFilterStatus}
                  onChange={(e) =>
                    setModFilterStatus(e.target.value as 'all' | 'published' | 'draft')
                  }
                  className="h-9 rounded-lg border border-slate-300 px-1.5 text-xs"
                >
                  <option value="all">Semua Status</option>
                  <option value="published">Terbit</option>
                  <option value="draft">Draf</option>
                </select>
              </div>
            </div>

            {(() => {
              const filteredMods = filterLearningMaterials(learningModules, {
                moduleCode: modFilterCode,
                difficulty: modFilterDiff,
                status: modFilterStatus,
                searchQuery: modSearchQuery,
              });
              if (filteredMods.length === 0) {
                return (
                  <p className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-500">
                    Tidak ada materi yang sesuai filter pencarian.
                  </p>
                );
              }
              return (
                <div className="max-h-[680px] divide-y divide-slate-100 overflow-y-auto pr-1">
                  {filteredMods.map((mod) => (
                    <div
                      key={mod.id}
                      className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#0F294A]">
                          Modul {mod.moduleCode} · {mod.title}
                        </p>
                        <p className="text-xs text-slate-500">
                          {mod.difficulty} ·{' '}
                          <span
                            className={
                              mod.isPublished === false
                                ? 'font-semibold text-amber-700'
                                : 'font-semibold text-emerald-700'
                            }
                          >
                            {mod.isPublished === false ? 'Draf (Tersembunyi)' : 'Terbit'}
                          </span>{' '}
                          · {mod.practiceQuestions.length} soal latihan
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleModulePublish(mod)}
                          className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          {mod.isPublished === false ? 'Terbitkan' : 'Jadikan Draf'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingModId(mod.id);
                            setModCode(mod.moduleCode);
                            setModTitle(mod.title);
                            setModDifficulty(mod.difficulty);
                            setModAudience(mod.targetAudience);
                            setModObjectives(mod.learningObjectives.join('\n'));
                            setModExplanation(mod.explanation);
                            setModActivity(mod.learningActivity || '');
                            setModRelatedWords((mod.relatedWords || []).join(', '));
                            setModExamples(
                              mod.examples.length > 0
                                ? mod.examples.map((ex) => ({
                                    prompt: ex.prompt,
                                    explanation: ex.explanation,
                                    incorrectForm: ex.incorrectForm || '',
                                  }))
                                : [{ prompt: '', explanation: '', incorrectForm: '' }]
                            );
                            setModQuestions(
                              mod.practiceQuestions.length > 0
                                ? mod.practiceQuestions.map((q) => ({
                                    id: q.id,
                                    question: q.question,
                                    options: [
                                      q.options[0] || '',
                                      q.options[1] || '',
                                      q.options[2] || '',
                                      q.options[3] || '',
                                    ],
                                    correctAnswer: q.correctAnswer,
                                    explanation: q.explanation,
                                  }))
                                : [
                                    {
                                      id: `lq-${Date.now()}`,
                                      question: '',
                                      options: ['', '', '', ''],
                                      correctAnswer: '',
                                      explanation: '',
                                    },
                                  ]
                            );
                            setModPublished(mod.isPublished !== false);
                          }}
                          className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          Sunting
                        </button>
                        <button
                          type="button"
                          aria-label={`Hapus materi ${mod.title}`}
                          onClick={() => requestDeleteModule(mod)}
                          className="rounded-lg border border-red-200 p-1.5 text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* TAB 5: GAME QUESTIONS CRUD + IMAGE UPLOAD + PREVIEW + CSV */}
      {tab === 'games' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSaveQuestion}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0F294A]">
                {editingQId ? 'Sunting Soal Permainan' : 'Tambah Soal Permainan Baru'}
              </h2>
              {editingQId && (
                <button
                  type="button"
                  onClick={resetQuestionForm}
                  className="text-xs font-semibold text-blue-700 hover:underline"
                >
                  Batal Sunting
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="gq-type" className="block text-xs font-semibold text-slate-700">
                  Jenis Permainan
                </label>
                <select
                  id="gq-type"
                  value={qGameType}
                  onChange={(e) => setQGameType(e.target.value as GameType)}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
                >
                  {GAME_CATALOG.map((g) => (
                    <option key={g.gameType} value={g.gameType}>
                      {g.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="gq-diff" className="block text-xs font-semibold text-slate-700">
                  Tingkat Kesulitan
                </label>
                <select
                  id="gq-diff"
                  value={qDifficulty}
                  onChange={(e) => setQDifficulty(e.target.value as DifficultyLevel)}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
                >
                  <option value="Pemula">Pemula</option>
                  <option value="Menengah">Menengah</option>
                  <option value="Lanjutan">Lanjutan</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="gq-prompt" className="block text-xs font-semibold text-slate-700">
                Pertanyaan / Instruksi *
              </label>
              <input
                id="gq-prompt"
                type="text"
                required
                value={qPrompt}
                onChange={(e) => setQPrompt(e.target.value)}
                placeholder={
                  qGameType === 'lengkapi_kalimat'
                    ? 'Gunakan _____ untuk menandai bagian rumpang...'
                    : 'Tuliskan pertanyaan atau instruksi soal...'
                }
                className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>

            {/* Game 02: Image URL + Upload + Alt Text + Thumbnail */}
            {qGameType === 'tebak_gambar' && (
              <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#0F294A]">Ilustrasi Gambar *</span>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-[#0F294A] hover:bg-slate-100">
                    <ImagePlus className="h-3.5 w-3.5" />
                    <span>{qUploadingImg ? 'Mengunggah...' : 'Unggah Gambar'}</span>
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,.svg,image/*"
                      disabled={qUploadingImg}
                      onChange={handleGameImageUpload}
                      className="sr-only"
                    />
                  </label>
                </div>
                <input
                  id="gq-img-url"
                  type="text"
                  value={qImageUrl}
                  onChange={(e) => setQImageUrl(e.target.value)}
                  placeholder="/src/assets/images/games/... atau https://..."
                  className="h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs"
                />
                <input
                  id="gq-img-alt"
                  type="text"
                  value={qImageAltText}
                  onChange={(e) => setQImageAltText(e.target.value)}
                  placeholder="Deskripsi alternatif gambar (Alt Text) untuk aksesibilitas"
                  className="h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs"
                />
                {qImageUrl && (
                  <img
                    src={qImageUrl}
                    alt={qImageAltText || 'Pratinjau gambar soal'}
                    className="max-h-36 w-full rounded-lg border border-slate-200 bg-white object-contain p-1"
                  />
                )}
              </div>
            )}

            {/* Context Paragraph & Highlighted Word */}
            {(qGameType === 'tebak_paragraf' || qContextText) && (
              <div className="space-y-2.5">
                <div>
                  <label htmlFor="gq-ctx" className="block text-xs font-semibold text-slate-700">
                    {qGameType === 'tebak_paragraf'
                      ? 'Paragraf Bacaan Edukatif *'
                      : 'Teks Konteks (Opsional)'}
                  </label>
                  <textarea
                    id="gq-ctx"
                    rows={3}
                    value={qContextText}
                    onChange={(e) => setQContextText(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 p-3 text-sm"
                  />
                </div>
                {qGameType === 'tebak_paragraf' && (
                  <div>
                    <label htmlFor="gq-hl" className="block text-xs font-semibold text-slate-700">
                      Kata yang Disorot dalam Paragraf
                    </label>
                    <input
                      id="gq-hl"
                      type="text"
                      value={qHighlightedWord}
                      onChange={(e) => setQHighlightedWord(e.target.value)}
                      placeholder="contoh: paradigma"
                      className="mt-1 h-9 w-full rounded-xl border border-slate-300 px-3 text-sm"
                    />
                  </div>
                )}
              </div>
            )}

            {/* 4-Option Radio Builder OR Susun Huruf Target Word */}
            {qGameType === 'susun_huruf' ? (
              <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <div>
                  <label htmlFor="gq-ans" className="block text-xs font-semibold text-slate-700">
                    Kata Target Susun Huruf (3–20 huruf) *
                  </label>
                  <input
                    id="gq-ans"
                    type="text"
                    required
                    value={qCorrect}
                    onChange={(e) => setQCorrect(e.target.value.toUpperCase())}
                    placeholder="CONTOH: LITERASI"
                    className="mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 font-mono text-sm font-bold uppercase"
                  />
                </div>
                <div>
                  <label htmlFor="gq-hint" className="block text-xs font-semibold text-slate-700">
                    Petunjuk Kata / Hint (Opsional)
                  </label>
                  <input
                    id="gq-hint"
                    type="text"
                    value={qHintText}
                    onChange={(e) => setQHintText(e.target.value)}
                    placeholder="Diawali huruf L, bermakna kemampuan membaca dan menulis"
                    className="mt-1 h-9 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-700">
                  4 Pilihan Jawaban (Pilih tombol radio untuk jawaban benar) *
                </p>
                {([0, 1, 2, 3] as const).map((idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="gq-correct-radio"
                      aria-label={`Tandai opsi ${String.fromCharCode(65 + idx)} sebagai jawaban benar`}
                      checked={qCorrectOptionIdx === idx}
                      onChange={() => {
                        setQCorrectOptionIdx(idx);
                        if (qOptionsList[idx]) setQCorrect(qOptionsList[idx]);
                      }}
                      className="h-4 w-4 text-[#0F294A]"
                    />
                    <input
                      type="text"
                      value={qOptionsList[idx]}
                      onChange={(e) => {
                        const val = e.target.value;
                        setQOptionsList((prev) => {
                          const next: [string, string, string, string] = [...prev] as [
                            string,
                            string,
                            string,
                            string,
                          ];
                          next[idx] = val;
                          return next;
                        });
                        if (qCorrectOptionIdx === idx) {
                          setQCorrect(val);
                        }
                      }}
                      placeholder={`Pilihan ${String.fromCharCode(65 + idx)}`}
                      className="h-9 flex-1 rounded-xl border border-slate-300 px-3 text-sm"
                    />
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label htmlFor="gq-xp" className="block text-xs font-semibold text-slate-700">
                  XP Soal
                </label>
                <input
                  id="gq-xp"
                  type="number"
                  min={5}
                  max={100}
                  value={qXpReward}
                  onChange={(e) => setQXpReward(Number(e.target.value))}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>
              <div className="col-span-2 flex items-end pb-2">
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={qIsPublished}
                    onChange={(e) => setQIsPublished(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300"
                  />
                  <span>Terbitkan soal ke pemain (Aktif)</span>
                </label>
              </div>
            </div>

            <div>
              <label htmlFor="gq-exp" className="block text-xs font-semibold text-slate-700">
                Pembahasan Jawaban *
              </label>
              <textarea
                id="gq-exp"
                required={qIsPublished}
                rows={2}
                value={qExplanation}
                onChange={(e) => setQExplanation(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 p-3 text-sm"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setQPreviewOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-[#0F294A] hover:bg-slate-50"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>{qPreviewOpen ? 'Tutup Pratinjau' : 'Pratinjau Soal'}</span>
              </button>
              <button
                type="submit"
                className="flex-1 rounded-xl bg-[#0F294A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#163A6B]"
              >
                {editingQId
                  ? 'Simpan Perubahan Soal'
                  : qIsPublished
                    ? 'Terbitkan Soal'
                    : 'Simpan sebagai Draf'}
              </button>
            </div>

            {qPreviewOpen && (
              <div className="space-y-2.5 rounded-xl border border-blue-200 bg-blue-50/40 p-4 text-sm">
                <p className="text-[11px] font-bold uppercase tracking-wide text-blue-700">
                  Pratinjau Tampilan Pemain · {qDifficulty}
                </p>
                {qImageUrl && (
                  <img
                    src={qImageUrl}
                    alt={qImageAltText || 'Pratinjau ilustrasi'}
                    className="max-h-36 w-full rounded-lg border border-slate-200 bg-white object-contain p-1"
                  />
                )}
                {qContextText && (
                  <p className="rounded-lg border border-slate-200 bg-white p-2.5 text-xs leading-relaxed text-slate-700">
                    {qContextText}
                  </p>
                )}
                <p className="font-serif font-bold text-[#0F294A]">
                  {qPrompt || '(Pertanyaan belum diisi)'}
                </p>
                {qGameType === 'susun_huruf' ? (
                  <p className="font-mono text-xs text-slate-700">
                    Kata target: <strong>{qCorrect || '-'}</strong>
                  </p>
                ) : (
                  <ul className="space-y-1 text-xs">
                    {qOptionsList.map((opt, idx) => (
                      <li
                        key={idx}
                        className={`rounded-lg border px-2.5 py-1.5 ${
                          qCorrectOptionIdx === idx
                            ? 'border-emerald-400 bg-emerald-50 font-semibold text-emerald-900'
                            : 'border-slate-200 bg-white text-slate-700'
                        }`}
                      >
                        {String.fromCharCode(65 + idx)}. {opt || '(kosong)'}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </form>

          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#0F294A]">
                Bank Soal Permainan ({visibleQuestions.length} / {gameQuestions.length})
              </h2>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleExportQuestionsCsv}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F294A] hover:bg-slate-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Ekspor CSV Soal</span>
                </button>
                <button
                  type="button"
                  onClick={() => setQCsvImportOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F294A] hover:bg-slate-50"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>Impor CSV Soal</span>
                </button>
              </div>
            </div>

            {qCsvImportOpen && (
              <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
                <p className="font-semibold text-[#0F294A]">
                  Impor Soal Permainan via CSV (header: game_type, difficulty, prompt, options, correct_answer, explanation, ...)
                </p>
                <input
                  type="file"
                  accept=".csv,text/csv"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => setQCsvText(String(reader.result || ''));
                    reader.readAsText(file, 'utf-8');
                  }}
                  className="block text-xs"
                />
                <textarea
                  rows={4}
                  value={qCsvText}
                  onChange={(e) => setQCsvText(e.target.value)}
                  placeholder="Tempel isi CSV soal di sini..."
                  className="w-full rounded-lg border border-slate-300 bg-white p-2 font-mono text-xs"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={qCsvBusy || !qCsvText.trim()}
                    onClick={handleImportQuestionsCsv}
                    className="rounded-lg bg-[#0F294A] px-3.5 py-1.5 font-semibold text-white disabled:opacity-40"
                  >
                    {qCsvBusy ? 'Mengimpor...' : 'Jalankan Impor CSV'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setQCsvImportOpen(false)}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-semibold text-slate-700"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="search"
                value={qSearchTerm}
                onChange={(e) => {
                  setQSearchTerm(e.target.value);
                  setQVisibleLimit(30);
                }}
                placeholder="Cari soal, jawaban, atau kode..."
                className="h-9 min-w-[180px] flex-1 rounded-lg border border-slate-300 px-3 text-xs"
              />
              <select
                aria-label="Saring bank soal berdasarkan jenis game"
                value={qFilterType}
                onChange={(e) => {
                  setQFilterType(e.target.value as GameType | 'all');
                  setQVisibleLimit(30);
                }}
                className="h-9 rounded-lg border border-slate-300 px-3 text-xs font-semibold"
              >
                <option value="all">Semua Permainan</option>
                {GAME_CATALOG.map((g) => (
                  <option key={g.gameType} value={g.gameType}>
                    {g.title}
                  </option>
                ))}
              </select>
              <select
                aria-label="Saring bank soal berdasarkan tingkat kesulitan"
                value={qFilterDiff}
                onChange={(e) => {
                  setQFilterDiff(e.target.value as DifficultyLevel | 'all');
                  setQVisibleLimit(30);
                }}
                className="h-9 rounded-lg border border-slate-300 px-3 text-xs font-semibold"
              >
                <option value="all">Semua Tingkat</option>
                <option value="Pemula">Pemula</option>
                <option value="Menengah">Menengah</option>
                <option value="Lanjutan">Lanjutan</option>
              </select>
            </div>

            <div className="divide-y divide-slate-100">
              {visibleQuestions.slice(0, qVisibleLimit).map((q) => (
                <div
                  key={q.id}
                  className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center"
                >
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    {q.imageUrl && (
                      <img
                        src={q.imageUrl}
                        alt={q.imageAltText || q.correctAnswer}
                        className="h-12 w-12 shrink-0 rounded-lg border border-slate-200 bg-slate-50 object-contain"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-blue-700">
                        {q.questionCode ? `${q.questionCode} · ` : ''}
                        {q.gameType} · {q.difficulty} ·{' '}
                        <span
                          className={
                            q.isActive === false || q.isPublished === false
                              ? 'text-amber-700'
                              : 'text-emerald-700'
                          }
                        >
                          {q.isActive === false || q.isPublished === false ? 'Draf' : 'Terbit'}
                        </span>
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-sm font-medium text-[#0F294A]">
                        {q.prompt}
                      </p>
                      <p className="text-xs text-slate-500">Jawaban: {q.correctAnswer}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleQuestionActive(q)}
                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      {q.isActive === false || q.isPublished === false
                        ? 'Terbitkan'
                        : 'Nonaktifkan'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingQId(q.id);
                        setQGameType(q.gameType);
                        setQDifficulty(q.difficulty);
                        setQPrompt(q.prompt);
                        setQContextText(q.contextText || '');
                        setQHighlightedWord(q.highlightedWord || '');
                        setQImageUrl(q.imageUrl || '');
                        setQStoragePath(q.storagePath || '');
                        setQImageAltText(q.imageAltText || '');
                        setQHintText(q.hintText || '');
                        const opts: [string, string, string, string] = [
                          q.options[0] || '',
                          q.options[1] || '',
                          q.options[2] || '',
                          q.options[3] || '',
                        ];
                        setQOptionsList(opts);
                        const matchIdx = opts.findIndex(
                          (o) => o.toLowerCase() === q.correctAnswer.trim().toLowerCase()
                        );
                        setQCorrectOptionIdx(matchIdx >= 0 ? matchIdx : 0);
                        setQCorrect(q.correctAnswer);
                        setQExplanation(q.explanation);
                        setQXpReward(q.xpReward);
                        setQIsPublished(q.isActive !== false && q.isPublished !== false);
                      }}
                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Sunting
                    </button>
                    <button
                      type="button"
                      aria-label={`Hapus soal ${q.prompt}`}
                      onClick={() => requestDeleteQuestion(q)}
                      className="rounded-lg border border-red-200 p-1.5 text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {visibleQuestions.length > qVisibleLimit && (
              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => setQVisibleLimit((n) => n + 30)}
                  className="rounded-xl border border-slate-300 bg-slate-50 px-4 py-2 text-xs font-semibold text-[#0F294A] hover:bg-slate-100"
                >
                  Tampilkan 30 Soal Berikutnya ({visibleQuestions.length - qVisibleLimit} tersisa)
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB: MANAJEMEN BANK KOSAKATA (SINONIM, ANTONIM, PERIBAHASA, IDIOM) */}
      {tab === 'vocabulary' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSaveVocabulary}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0F294A]">
                {editingVocabId ? 'Sunting Entri Bank Kosakata' : 'Tambah Entri Bank Kosakata'}
              </h2>
              {editingVocabId && (
                <button
                  type="button"
                  onClick={resetVocabForm}
                  className="text-xs font-semibold text-blue-700 hover:underline"
                >
                  Batal Sunting
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="vb-type" className="block text-xs font-semibold text-slate-700">
                  Jenis Bank
                </label>
                <select
                  id="vb-type"
                  value={vType}
                  onChange={(e) => setVType(e.target.value as VocabularyEntryType)}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
                >
                  <option value="synonym">Bank Sinonim</option>
                  <option value="antonym">Bank Antonim</option>
                  <option value="proverb">Bank Peribahasa</option>
                  <option value="idiom">Bank Idiom</option>
                </select>
              </div>
              <div>
                <label htmlFor="vb-diff" className="block text-xs font-semibold text-slate-700">
                  Tingkat Kesulitan
                </label>
                <select
                  id="vb-diff"
                  value={vDifficulty}
                  onChange={(e) => setVDifficulty(e.target.value as DifficultyLevel)}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
                >
                  {VOCABULARY_DIFFICULTIES.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="vb-headword" className="block text-xs font-semibold text-slate-700">
                {vType === 'proverb'
                  ? 'Teks Peribahasa *'
                  : vType === 'idiom'
                    ? 'Ungkapan / Idiom *'
                    : 'Kata Utama *'}
              </label>
              <input
                id="vb-headword"
                type="text"
                required
                value={vHeadword}
                onChange={(e) => setVHeadword(e.target.value)}
                placeholder={
                  vType === 'proverb'
                    ? 'mis. Bagai ilmu padi, makin berisi makin merunduk'
                    : vType === 'idiom'
                      ? 'mis. banting tulang'
                      : 'mis. bijaksana'
                }
                className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>

            {(vType === 'synonym' || vType === 'antonym') && (
              <div>
                <label htmlFor="vb-related" className="block text-xs font-semibold text-slate-700">
                  {vType === 'synonym'
                    ? 'Daftar Sinonim (pisahkan dengan koma) *'
                    : 'Daftar Antonim (pisahkan dengan koma) *'}
                </label>
                <input
                  id="vb-related"
                  type="text"
                  value={vRelatedWords}
                  onChange={(e) => setVRelatedWords(e.target.value)}
                  placeholder={vType === 'synonym' ? 'arif, cendekia, berbudi' : 'ceroboh, gegabah'}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>
            )}

            {vType === 'idiom' && (
              <div>
                <label htmlFor="vb-literal" className="block text-xs font-semibold text-slate-700">
                  Makna Harfiah (Opsional)
                </label>
                <input
                  id="vb-literal"
                  type="text"
                  value={vLiteralMeaning}
                  onChange={(e) => setVLiteralMeaning(e.target.value)}
                  placeholder="mis. membanting tulang secara fisik"
                  className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>
            )}

            <div>
              <label htmlFor="vb-meaning" className="block text-xs font-semibold text-slate-700">
                Makna / Arti *
              </label>
              <textarea
                id="vb-meaning"
                rows={2}
                required
                value={vMeaning}
                onChange={(e) => setVMeaning(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 p-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="vb-exp" className="block text-xs font-semibold text-slate-700">
                Penjelasan &amp; Konteks Penggunaan
              </label>
              <textarea
                id="vb-exp"
                rows={2}
                value={vExplanation}
                onChange={(e) => setVExplanation(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 p-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="vb-example" className="block text-xs font-semibold text-slate-700">
                Contoh Kalimat
              </label>
              <input
                id="vb-example"
                type="text"
                value={vExample}
                onChange={(e) => setVExample(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="vb-cat" className="block text-xs font-semibold text-slate-700">
                  Kategori
                </label>
                <input
                  id="vb-cat"
                  type="text"
                  value={vCategory}
                  onChange={(e) => setVCategory(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="vb-theme" className="block text-xs font-semibold text-slate-700">
                  Tema
                </label>
                <input
                  id="vb-theme"
                  type="text"
                  value={vTheme}
                  onChange={(e) => setVTheme(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={vPublished}
                onChange={(e) => setVPublished(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300"
              />
              <span>Terbitkan langsung ke Bank Kosakata publik</span>
            </label>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F294A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#163A6B]"
            >
              <Plus className="h-4 w-4" />
              <span>{editingVocabId ? 'Simpan Perubahan Entri' : 'Simpan Entri Baru'}</span>
            </button>
          </form>

          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[#0F294A]">
                  Daftar Entri Bank Kosakata ({visibleVocabEntries.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Sinonim {vocabCounts.synonym} · Antonim {vocabCounts.antonym} · Peribahasa{' '}
                  {vocabCounts.proverb} · Idiom {vocabCounts.idiom}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleExportVocabularyCsv}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F294A] hover:bg-slate-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Ekspor CSV</span>
                </button>
                <button
                  type="button"
                  onClick={() => setVCsvOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F294A] hover:bg-slate-50"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>Impor CSV</span>
                </button>
              </div>
            </div>

            {vCsvOpen && (
              <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
                <p className="font-semibold text-[#0F294A]">
                  Impor Bank Kosakata CSV (header: entry_type, headword, related_words, meaning, explanation, example_sentence, literal_meaning, difficulty, category, theme, is_published)
                </p>
                <textarea
                  rows={4}
                  value={vCsvText}
                  onChange={(e) => setVCsvText(e.target.value)}
                  placeholder="Tempel baris CSV di sini..."
                  className="w-full rounded-lg border border-slate-300 bg-white p-2 font-mono text-xs"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={vCsvBusy || !vCsvText.trim()}
                    onClick={handleImportVocabularyCsv}
                    className="rounded-lg bg-[#0F294A] px-3.5 py-1.5 font-semibold text-white disabled:opacity-40"
                  >
                    {vCsvBusy ? 'Mengimpor...' : 'Jalankan Impor'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setVCsvOpen(false)}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-semibold text-slate-700"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="search"
                value={vSearchQuery}
                onChange={(e) => {
                  setVSearchQuery(e.target.value);
                  setVVisibleLimit(30);
                }}
                placeholder="Cari kata, ungkapan, atau relasi..."
                className="h-9 min-w-[160px] flex-1 rounded-lg border border-slate-300 px-3 text-xs"
              />
              <select
                aria-label="Filter jenis Bank Kosakata"
                value={vFilterType}
                onChange={(e) => {
                  setVFilterType(e.target.value as VocabularyEntryType | 'all');
                  setVVisibleLimit(30);
                }}
                className="h-9 rounded-lg border border-slate-300 px-2.5 text-xs font-semibold"
              >
                <option value="all">Semua Jenis</option>
                <option value="synonym">Sinonim</option>
                <option value="antonym">Antonim</option>
                <option value="proverb">Peribahasa</option>
                <option value="idiom">Idiom</option>
              </select>
              <select
                aria-label="Filter status Bank Kosakata"
                value={vFilterStatus}
                onChange={(e) =>
                  setVFilterStatus(e.target.value as 'all' | 'published' | 'draft')
                }
                className="h-9 rounded-lg border border-slate-300 px-2.5 text-xs font-semibold"
              >
                <option value="all">Semua Status</option>
                <option value="published">Terbit</option>
                <option value="draft">Draf</option>
              </select>
            </div>

            <div className="divide-y divide-slate-100">
              {visibleVocabEntries.slice(0, vVisibleLimit).map((entry) => (
                <div
                  key={entry.id}
                  className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-blue-700">
                      {VOCABULARY_TYPE_LABELS[entry.entryType]} · {entry.difficulty} ·{' '}
                      <span className={entry.isPublished ? 'text-emerald-700' : 'text-amber-700'}>
                        {entry.isPublished ? 'Terbit' : 'Draf'}
                      </span>
                    </p>
                    <p className="font-serif text-base font-bold text-[#0F294A]">{entry.headword}</p>
                    <p className="line-clamp-1 text-xs text-slate-600">{entry.meaning}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleVocabPublish(entry)}
                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      {entry.isPublished ? 'Sembunyikan' : 'Terbitkan'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingVocabId(entry.id);
                        setVType(entry.entryType);
                        setVHeadword(entry.headword);
                        setVRelatedWords(entry.relations.map((r) => r.relatedWord).join(', '));
                        setVMeaning(entry.meaning);
                        setVExplanation(entry.explanation);
                        setVExample(entry.exampleSentence);
                        setVLiteralMeaning(entry.literalMeaning || '');
                        setVDifficulty(entry.difficulty);
                        setVCategory(entry.category);
                        setVTheme(entry.theme);
                        setVPublished(entry.isPublished);
                      }}
                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Sunting
                    </button>
                    <button
                      type="button"
                      aria-label={`Hapus ${entry.headword}`}
                      onClick={() => requestDeleteVocabulary(entry)}
                      className="rounded-lg border border-red-200 p-1.5 text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {visibleVocabEntries.length > vVisibleLimit && (
              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => setVVisibleLimit((n) => n + 30)}
                  className="rounded-xl border border-slate-300 bg-slate-50 px-4 py-2 text-xs font-semibold text-[#0F294A] hover:bg-slate-100"
                >
                  Tampilkan 30 Entri Berikutnya ({visibleVocabEntries.length - vVisibleLimit} tersisa)
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 6: CSV IMPORT WITH PREVIEW & VALIDATION */}
      {tab === 'csv' && (
        <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <FileSpreadsheet className="mt-0.5 h-5 w-5 text-blue-700" />
              <div>
                <h2 className="text-base font-bold text-[#0F294A]">Impor Kosakata via CSV</h2>
                <p className="mt-1 text-xs text-slate-600">
                  Kolom wajib: <code className="font-mono">word, part_of_speech, definition, category</code>. Opsional:{' '}
                  <code className="font-mono">synonyms, antonyms, example, pronunciation, status</code>.
                </p>
              </div>
            </div>
            <label className="cursor-pointer rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-[#0F294A] hover:bg-slate-100">
              <span>Unggah Berkas .CSV</span>
              <input
                type="file"
                accept=".csv,text/csv"
                onChange={handleCsvFileUpload}
                className="sr-only"
              />
            </label>
          </div>

          <textarea
            aria-label="Konten CSV untuk diimpor"
            rows={7}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 font-mono text-xs text-slate-800"
          />

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={csvBusy}
              onClick={handleCsvPreview}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-[#0F294A] hover:bg-slate-50"
            >
              Validasi &amp; Pratinjau CSV
            </button>
            <button
              type="button"
              disabled={csvBusy || !csvPreview || csvPreview.validRows.length === 0}
              onClick={handleCsvExecute}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0F294A] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#163A6B] disabled:opacity-40"
            >
              <Upload className="h-4 w-4" />
              <span>Impor {csvPreview?.validRows.length ?? 0} Baris Valid</span>
            </button>
          </div>

          {csvPreview && (
            <div className="space-y-4 border-t border-slate-200 pt-4 text-sm">
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                  <p className="text-xs text-emerald-800">Siap Impor</p>
                  <p className="text-lg font-bold text-emerald-900 tabular-nums">
                    {csvPreview.validRows.length}
                  </p>
                </div>
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
                  <p className="text-xs text-amber-800">Duplikat Terdeteksi</p>
                  <p className="text-lg font-bold text-amber-900 tabular-nums">
                    {csvPreview.duplicates.length}
                  </p>
                </div>
                <div className="rounded-xl border border-red-200 bg-red-50 p-3">
                  <p className="text-xs text-red-800">Kesalahan Format</p>
                  <p className="text-lg font-bold text-red-900 tabular-nums">
                    {csvPreview.errors.length}
                  </p>
                </div>
              </div>

              {csvPreview.errors.length > 0 && (
                <ul className="space-y-1 text-xs text-red-700">
                  {csvPreview.errors.map((e, i) => (
                    <li key={i}>
                      Baris {e.rowNumber}: {e.message}
                    </li>
                  ))}
                </ul>
              )}

              {csvPreview.duplicates.length > 0 && (
                <ul className="space-y-1 text-xs text-amber-800">
                  {csvPreview.duplicates.map((d, i) => (
                    <li key={i}>
                      Baris {d.rowNumber} ({d.word}): {d.reason}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 7: USERS, XP & SETTINGS */}
      {tab === 'moderation' && analytics && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveSettings}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6"
          >
            <h2 className="text-base font-bold text-[#0F294A]">Pengaturan Aplikasi</h2>
            <div className="max-w-md">
              <label htmlFor="set-ai-limit" className="block text-xs font-semibold text-slate-700">
                Batas Permintaan AI Harian per Pengguna
              </label>
              <input
                id="set-ai-limit"
                type="number"
                min={5}
                max={500}
                value={aiDailyLimit}
                onChange={(e) => setAiDailyLimit(Number(e.target.value))}
                className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>

            <p className="mt-1 text-xs text-slate-500">
              Pencarian kamus utama terhubung langsung ke sumber kamus daring (fitur usulan kata pengguna dinonaktifkan).
            </p>

            <button
              type="submit"
              className="rounded-xl bg-[#0F294A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#163A6B]"
            >
              Simpan Pengaturan
            </button>
          </form>

          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-bold text-[#0F294A]">
              Daftar Pengguna Terdaftar ({analytics.users.length})
            </h2>
            {analytics.users.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">Belum ada akun pengguna terdaftar.</p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs text-slate-500">
                      <th className="py-2 pr-3">Nama</th>
                      <th className="py-2 pr-3">Email</th>
                      <th className="py-2 pr-3">Jenjang</th>
                      <th className="py-2 pr-3 text-right">XP</th>
                      <th className="py-2 pr-3 text-right">Peran</th>
                      <th className="py-2 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {analytics.users.map((u) => (
                      <tr key={u.id}>
                        <td className="py-2.5 pr-3 font-medium text-[#0F294A]">{u.displayName}</td>
                        <td className="py-2.5 pr-3 text-slate-600">{u.email || '-'}</td>
                        <td className="py-2.5 pr-3 text-slate-600">{u.educationLevel}</td>
                        <td className="py-2.5 pr-3 text-right font-mono text-xs tabular-nums">
                          {u.xp} XP
                        </td>
                        <td className="py-2.5 pr-3 text-right">
                          <select
                            aria-label={`Ubah peran ${u.displayName}`}
                            value={u.role}
                            onChange={(e) =>
                              handleChangeUserRole(
                                u.id,
                                e.target.value as 'user' | 'moderator' | 'admin'
                              )
                            }
                            className="h-8 rounded-lg border border-slate-200 px-2 text-xs"
                          >
                            <option value="user">user</option>
                            <option value="moderator">moderator</option>
                            <option value="admin">admin</option>
                          </select>
                        </td>
                        <td className="py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => handleResetUserXp(u)}
                            className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 whitespace-nowrap"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            <span>Reset XP</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmAction)}
        title={confirmAction?.title || ''}
        message={confirmAction?.message || ''}
        confirmLabel={confirmAction?.confirmLabel || 'Hapus'}
        cancelLabel="Batal"
        tone="danger"
        onCancel={() => setConfirmAction(null)}
        onConfirm={async () => {
          const fn = confirmAction?.onConfirm;
          setConfirmAction(null);
          if (fn) {
            try {
              await fn();
            } catch (err) {
              setErrorMsg((err as Error).message || 'Gagal menjalankan tindakan.');
            }
          }
        }}
      />
    </div>
  );
};
