import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  GraduationCap,
  Heart,
  HelpCircle,
  Library,
  RefreshCw,
  Search,
  Share2,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { vocabularyService } from '../services/kamusService';
import {
  buildVocabularyQuizQuestions,
  filterVocabularyEntries,
  VOCABULARY_DIFFICULTIES,
  type VocabularyQuizQuestion,
} from '../utils/vocabularyEngine';
import type {
  DifficultyLevel,
  VocabularyCounts,
  VocabularyEntry,
  VocabularyEntryType,
  VocabularyLearningProgress,
} from '../types/kamus';

interface VocabularyBankViewProps {
  initialTab?: VocabularyEntryType;
  initialEntryId?: string | null;
  favoriteEntryIds: string[];
  onToggleFavorite: (entry: VocabularyEntry) => void;
  onOpenDictionaryWord: (word: string) => void;
  accessToken?: string | null;
  onTabChange?: (tab: VocabularyEntryType) => void;
}

const TAB_CONFIG: Array<{
  type: VocabularyEntryType;
  label: string;
  shortDesc: string;
}> = [
  {
    type: 'synonym',
    label: 'Bank Sinonim',
    shortDesc: 'Padanan kata dan perbedaan nuansa maknanya dalam kalimat.',
  },
  {
    type: 'antonym',
    label: 'Bank Antonim',
    shortDesc: 'Pasangan kata berlawanan makna beserta contoh penggunaannya.',
  },
  {
    type: 'proverb',
    label: 'Bank Peribahasa',
    shortDesc: 'Peribahasa Nusantara, arti, pesan moral, dan konteks pemakaian.',
  },
  {
    type: 'idiom',
    label: 'Bank Idiom',
    shortDesc: 'Ungkapan kiasan, makna harfiah, dan makna kontekstual.',
  },
];

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

const PAGE_SIZE = 24;

export const VocabularyBankView: React.FC<VocabularyBankViewProps> = ({
  initialTab = 'synonym',
  initialEntryId = null,
  favoriteEntryIds,
  onToggleFavorite,
  onOpenDictionaryWord,
  accessToken,
  onTabChange,
}) => {
  const [activeType, setActiveType] = useState<VocabularyEntryType>(initialTab);
  const [allEntries, setAllEntries] = useState<VocabularyEntry[]>([]);
  const [counts, setCounts] = useState<VocabularyCounts>({
    synonym: 0,
    antonym: 0,
    proverb: 0,
    idiom: 0,
    total: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [storageMode, setStorageMode] = useState<string>('supabase');

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLetter, setSelectedLetter] = useState<string>('Semua');
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyLevel | 'Semua'>('Semua');
  const [page, setPage] = useState(1);

  // Detail & Actions
  const [selectedEntry, setSelectedEntry] = useState<VocabularyEntry | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [shareNote, setShareNote] = useState<string | null>(null);
  const [progressMap, setProgressMap] = useState<Record<string, VocabularyLearningProgress>>({});
  const [savingProgress, setSavingProgress] = useState(false);

  // Quiz mode
  const [quizActive, setQuizActive] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState<VocabularyQuizQuestion[]>([]);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizSelectedAnswer, setQuizSelectedAnswer] = useState<string | null>(null);
  const [quizCorrectCount, setQuizCorrectCount] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  useEffect(() => {
    setActiveType(initialTab);
  }, [initialTab]);

  const loadVocabulary = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await vocabularyService.list({ entryType: 'all' });
      setAllEntries(res.entries || []);
      setCounts(res.counts);
      setStorageMode(res.storage);
      if (initialEntryId) {
        const target = (res.entries || []).find(
          (e) => e.id === initialEntryId || e.normalizedHeadword === initialEntryId.toLowerCase()
        );
        if (target) {
          setActiveType(target.entryType);
          setSelectedEntry(target);
        }
      }
    } catch (err) {
      setError((err as Error).message || 'Gagal memuat Bank Kosakata dan Ungkapan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadVocabulary();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    vocabularyService
      .listProgress(accessToken)
      .then((res) => {
        const map: Record<string, VocabularyLearningProgress> = {};
        for (const p of res.progress || []) {
          map[p.entryId] = p;
        }
        setProgressMap(map);
      })
      .catch(() => {});
  }, [accessToken]);

  const tabEntries = useMemo(
    () => allEntries.filter((e) => e.entryType === activeType && e.isPublished),
    [allEntries, activeType]
  );

  const availableCategories = useMemo(
    () => Array.from(new Set(tabEntries.map((e) => e.category))).sort(),
    [tabEntries]
  );

  const filteredEntries = useMemo(
    () =>
      filterVocabularyEntries(tabEntries, {
        entryType: activeType,
        q: searchQuery,
        letter: selectedLetter,
        category: selectedCategory,
        difficulty: selectedDifficulty,
        publishedOnly: true,
      }),
    [tabEntries, activeType, searchQuery, selectedLetter, selectedCategory, selectedDifficulty]
  );

  const totalPages = Math.max(1, Math.ceil(filteredEntries.length / PAGE_SIZE));
  const pagedEntries = useMemo(
    () => filteredEntries.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [filteredEntries, page]
  );

  useEffect(() => {
    setPage(1);
  }, [activeType, searchQuery, selectedLetter, selectedCategory, selectedDifficulty]);

  const handleSelectTab = (type: VocabularyEntryType) => {
    setActiveType(type);
    setSelectedEntry(null);
    setQuizActive(false);
    setSelectedCategory('Semua');
    setSelectedLetter('Semua');
    setSelectedDifficulty('Semua');
    setSearchQuery('');
    onTabChange?.(type);
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedLetter('Semua');
    setSelectedCategory('Semua');
    setSelectedDifficulty('Semua');
  };

  const handleCopyEntry = async (entry: VocabularyEntry) => {
    const relStr =
      entry.relations.length > 0
        ? `\n${entry.entryType === 'antonym' ? 'Antonim' : 'Sinonim'}: ${entry.relations.map((r) => r.relatedWord).join(', ')}`
        : '';
    const text = `${entry.headword}\nMakna: ${entry.meaning}${relStr}\nContoh: ${entry.exampleSentence}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(entry.id);
      setTimeout(() => setCopiedId((cur) => (cur === entry.id ? null : cur)), 2000);
    } catch {
      // Clipboard blocked in some contexts
    }
  };

  const handleShareEntry = async (entry: VocabularyEntry) => {
    const shareText = `"${entry.headword}" — ${entry.meaning}\nContoh: ${entry.exampleSentence} (EduZone KAMUS)`;
    try {
      if (typeof navigator.share === 'function') {
        await navigator.share({
          title: `${entry.headword} — EduZone KAMUS`,
          text: shareText,
        });
        return;
      }
      await navigator.clipboard.writeText(shareText);
      setShareNote('Teks ungkapan disalin ke papan klip untuk dibagikan.');
      setTimeout(() => setShareNote(null), 2500);
    } catch {
      // Cancelled share
    }
  };

  const handleMarkMastered = async (entry: VocabularyEntry) => {
    setSavingProgress(true);
    try {
      const current = progressMap[entry.id];
      const nextStatus = current?.status === 'mastered' ? 'learning' : 'mastered';
      const res = await vocabularyService.saveProgress(
        entry.id,
        nextStatus,
        nextStatus === 'mastered' ? 100 : 60,
        accessToken
      );
      setProgressMap((prev) => ({ ...prev, [entry.id]: res.progress }));
    } catch {
      // Ignore error cleanly
    } finally {
      setSavingProgress(false);
    }
  };

  const startQuiz = () => {
    const qs = buildVocabularyQuizQuestions(allEntries, activeType, 5);
    setQuizQuestions(qs);
    setQuizIdx(0);
    setQuizSelectedAnswer(null);
    setQuizCorrectCount(0);
    setQuizFinished(false);
    setQuizActive(true);
    setSelectedEntry(null);
  };

  const handleAnswerQuiz = async (option: string) => {
    if (quizSelectedAnswer !== null) return;
    const currentQ = quizQuestions[quizIdx];
    if (!currentQ) return;
    setQuizSelectedAnswer(option);
    const isCorrect = option === currentQ.correctAnswer;
    if (isCorrect) {
      setQuizCorrectCount((c) => c + 1);
    }
    try {
      const res = await vocabularyService.saveProgress(
        currentQ.entryId,
        isCorrect ? 'mastered' : 'learning',
        isCorrect ? 100 : 50,
        accessToken
      );
      setProgressMap((prev) => ({ ...prev, [currentQ.entryId]: res.progress }));
    } catch {
      // Optional progress sync
    }
  };

  const handleNextQuizQuestion = () => {
    if (quizIdx + 1 >= quizQuestions.length) {
      setQuizFinished(true);
    } else {
      setQuizIdx((i) => i + 1);
      setQuizSelectedAnswer(null);
    }
  };

  const activeTabInfo = TAB_CONFIG.find((t) => t.type === activeType) || TAB_CONFIG[0];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-700">
              <Library className="h-4 w-4" />
              <span>Bank Kosakata dan Ungkapan Bahasa Indonesia</span>
            </div>
            <h1 className="mt-1 font-serif text-2xl font-bold text-[#0F294A] sm:text-3xl">
              {activeTabInfo.label}
            </h1>
            <p className="mt-1 text-sm text-slate-600">{activeTabInfo.shortDesc}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={startQuiz}
              disabled={loading || tabEntries.length < 4}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0F294A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#183c6b] disabled:opacity-50"
            >
              <GraduationCap className="h-4 w-4 text-amber-300" />
              <span>Latihan {activeTabInfo.label.replace('Bank ', '')}</span>
            </button>
          </div>
        </div>

        {/* 4 Category Tabs with Real DB Counts */}
        <div
          role="tablist"
          aria-label="Kategori Bank Kosakata"
          className="mt-6 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4"
        >
          {TAB_CONFIG.map((tab) => {
            const isSelected = activeType === tab.type;
            const count = counts[tab.type];
            return (
              <button
                key={tab.type}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleSelectTab(tab.type)}
                className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors ${
                  isSelected
                    ? 'border-[#0F294A] bg-[#0F294A] text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-slate-300 hover:bg-slate-100'
                }`}
              >
                <span className="text-sm font-semibold">{tab.label}</span>
                <span
                  className={`rounded-md px-2 py-0.5 text-xs font-bold tabular-nums ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-white text-[#0F294A] border border-slate-200'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {storageMode === 'seed_pending_migration' && (
          <p className="mt-3 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            Menampilkan koleksi editorial siap pakai (400 entri). Untuk menyimpan perubahan redaksi langsung ke Supabase, jalankan migrasi <code className="font-mono">009_production_schema_completeness.sql</code> di SQL Editor Supabase.
          </p>
        )}
      </section>

      {/* Interactive Quiz Mode */}
      {quizActive && (
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <h2 className="font-serif text-xl font-bold text-[#0F294A]">
                Latihan Interaktif — {activeTabInfo.label}
              </h2>
              <p className="text-xs text-slate-600">
                Uji pemahaman Anda dari entri yang terverifikasi.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setQuizActive(false)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Kembali ke Daftar
            </button>
          </div>

          {quizQuestions.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-600">
              Soal latihan belum mencukupi untuk kategori ini.
            </div>
          ) : quizFinished ? (
            <div className="py-8 text-center space-y-4">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h3 className="font-serif text-xl font-bold text-[#0F294A]">
                Latihan Selesai!
              </h3>
              <p className="text-sm text-slate-700">
                Skor Anda:{' '}
                <span className="font-bold text-[#0F294A]">
                  {quizCorrectCount} / {quizQuestions.length}
                </span>{' '}
                jawaban benar ({Math.round((quizCorrectCount / quizQuestions.length) * 100)}%).
              </p>
              <div className="flex justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={startQuiz}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0F294A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#183c6b]"
                >
                  <RefreshCw className="h-4 w-4" />
                  Latihan Lagi
                </button>
                <button
                  type="button"
                  onClick={() => setQuizActive(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Tutup Latihan
                </button>
              </div>
            </div>
          ) : (
            (() => {
              const q = quizQuestions[quizIdx];
              const isCorrect = quizSelectedAnswer === q.correctAnswer;
              return (
                <div className="mt-5 space-y-4">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                    <span>
                      Pertanyaan {quizIdx + 1} dari {quizQuestions.length}
                    </span>
                    <span className="tabular-nums">Benar: {quizCorrectCount}</span>
                  </div>
                  <p className="text-base font-semibold text-slate-900">{q.prompt}</p>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {q.options.map((opt) => {
                      const chosen = quizSelectedAnswer === opt;
                      const correctOpt = opt === q.correctAnswer;
                      let style =
                        'border-slate-200 bg-white text-slate-800 hover:border-[#0F294A] hover:bg-slate-50';
                      if (quizSelectedAnswer !== null) {
                        if (correctOpt) {
                          style = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold';
                        } else if (chosen) {
                          style = 'border-rose-400 bg-rose-50 text-rose-900';
                        } else {
                          style = 'border-slate-200 bg-slate-50 text-slate-500';
                        }
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={quizSelectedAnswer !== null}
                          onClick={() => handleAnswerQuiz(opt)}
                          className={`rounded-lg border px-4 py-3 text-left text-sm transition-colors ${style}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {quizSelectedAnswer !== null && (
                    <div
                      className={`rounded-lg border p-4 text-sm ${
                        isCorrect
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                          : 'border-amber-200 bg-amber-50 text-amber-950'
                      }`}
                    >
                      <div className="flex items-center gap-2 font-semibold">
                        {isCorrect ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                        ) : (
                          <XCircle className="h-4 w-4 text-rose-600" />
                        )}
                        <span>
                          {isCorrect
                            ? 'Jawaban Tepat!'
                            : `Belum tepat. Jawaban benar: ${q.correctAnswer}`}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-700">{q.explanation}</p>
                      <button
                        type="button"
                        onClick={handleNextQuizQuestion}
                        className="mt-3 rounded-lg bg-[#0F294A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#183c6b]"
                      >
                        {quizIdx + 1 >= quizQuestions.length
                          ? 'Lihat Hasil Akhir'
                          : 'Pertanyaan Berikutnya'}
                      </button>
                    </div>
                  )}
                </div>
              );
            })()
          )}
        </section>
      )}

      {/* Detail View */}
      {!quizActive && selectedEntry && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <button
              type="button"
              onClick={() => setSelectedEntry(null)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Kembali ke Daftar
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleFavorite(selectedEntry)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  favoriteEntryIds.includes(selectedEntry.id)
                    ? 'border-rose-200 bg-rose-50 text-rose-700'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Heart
                  className={`h-3.5 w-3.5 ${
                    favoriteEntryIds.includes(selectedEntry.id) ? 'fill-rose-600 text-rose-600' : ''
                  }`}
                />
                {favoriteEntryIds.includes(selectedEntry.id) ? 'Tersimpan di Favorit' : 'Favoritkan'}
              </button>

              <button
                type="button"
                onClick={() => handleCopyEntry(selectedEntry)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                {copiedId === selectedEntry.id ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Salin</span>
                  </>
                )}
              </button>

              {(selectedEntry.entryType === 'proverb' || selectedEntry.entryType === 'idiom') && (
                <button
                  type="button"
                  onClick={() => handleShareEntry(selectedEntry)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>Bagikan</span>
                </button>
              )}

              <button
                type="button"
                disabled={savingProgress}
                onClick={() => handleMarkMastered(selectedEntry)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  progressMap[selectedEntry.id]?.status === 'mastered'
                    ? 'bg-emerald-600 text-white'
                    : 'border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {progressMap[selectedEntry.id]?.status === 'mastered'
                  ? 'Sudah Dikuasai'
                  : 'Tandai Dikuasai'}
              </button>
            </div>
          </div>

          {shareNote && (
            <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
              {shareNote}
            </p>
          )}

          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-md bg-[#0F294A] px-2.5 py-1 font-semibold text-white">
                {TAB_CONFIG.find((t) => t.type === selectedEntry.entryType)?.label}
              </span>
              <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-medium text-slate-700">
                {selectedEntry.difficulty}
              </span>
              <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-medium text-slate-700">
                {selectedEntry.category}
              </span>
            </div>

            <h2 className="mt-3 font-serif text-2xl font-bold text-[#0F294A] sm:text-3xl">
              {selectedEntry.headword}
            </h2>
          </div>

          {selectedEntry.relations.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                {selectedEntry.entryType === 'antonym'
                  ? 'Daftar Antonim (Lawan Kata)'
                  : 'Daftar Sinonim (Padanan Kata)'}
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {selectedEntry.relations.map((rel) => (
                  <button
                    key={rel.relatedWord}
                    type="button"
                    onClick={() => onOpenDictionaryWord(rel.relatedWord)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-[#0F294A] hover:border-blue-400 hover:bg-blue-50"
                  >
                    <span>{rel.relatedWord}</span>
                    <BookOpen className="h-3.5 w-3.5 text-blue-600" />
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                {selectedEntry.entryType === 'idiom' ? 'Makna Idiom (Kiasan)' : 'Makna'}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-900">{selectedEntry.meaning}</p>

              {selectedEntry.entryType === 'idiom' && selectedEntry.literalMeaning && (
                <div className="mt-3 border-t border-slate-100 pt-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Makna Harfiah
                  </p>
                  <p className="mt-1 text-sm text-slate-700">{selectedEntry.literalMeaning}</p>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Penjelasan &amp; Konteks Penggunaan
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
                {selectedEntry.explanation}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-800">
              Contoh Kalimat
            </p>
            <p className="mt-1.5 text-sm italic text-slate-900">
              “{selectedEntry.exampleSentence}”
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 text-xs text-slate-500">
            <span>Sumber: {selectedEntry.sourceName}</span>
            {(selectedEntry.entryType === 'synonym' || selectedEntry.entryType === 'antonym') && (
              <button
                type="button"
                onClick={() => onOpenDictionaryWord(selectedEntry.headword)}
                className="inline-flex items-center gap-1.5 font-semibold text-blue-700 hover:underline"
              >
                <BookOpen className="h-3.5 w-3.5" />
                Lihat “{selectedEntry.headword}” di Kamus Utama
              </button>
            )}
          </div>
        </section>
      )}

      {/* Search, Filters & Grid List */}
      {!quizActive && !selectedEntry && (
        <>
          <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="grid gap-3 md:grid-cols-12">
              <div className="relative md:col-span-6">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`Cari di ${activeTabInfo.label} (kata, arti, padanan, atau contoh)...`}
                  aria-label="Cari di Bank Kosakata"
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-900 focus:border-[#0F294A] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="md:col-span-3">
                <select
                  aria-label="Filter kategori tema"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-[#0F294A] focus:bg-white focus:outline-none"
                >
                  <option value="Semua">Semua Kategori / Tema</option>
                  {availableCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-3">
                <select
                  aria-label="Filter tingkat kesulitan"
                  value={selectedDifficulty}
                  onChange={(e) =>
                    setSelectedDifficulty(e.target.value as DifficultyLevel | 'Semua')
                  }
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-[#0F294A] focus:bg-white focus:outline-none"
                >
                  <option value="Semua">Semua Tingkat</option>
                  {VOCABULARY_DIFFICULTIES.map((diff) => (
                    <option key={diff} value={diff}>
                      {diff}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* A-Z Letter Filter */}
            <div className="flex flex-wrap items-center gap-1 pt-1">
              <button
                type="button"
                onClick={() => setSelectedLetter('Semua')}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                  selectedLetter === 'Semua'
                    ? 'bg-[#0F294A] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Semua
              </button>
              {ALPHABET.map((ltr) => (
                <button
                  key={ltr}
                  type="button"
                  onClick={() => setSelectedLetter(ltr)}
                  className={`h-7 w-7 rounded-md text-xs font-semibold transition-colors ${
                    selectedLetter === ltr
                      ? 'bg-[#0F294A] text-white'
                      : 'bg-slate-50 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {ltr}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
              <span>
                Menampilkan <strong className="text-[#0F294A]">{filteredEntries.length}</strong>{' '}
                dari {tabEntries.length} entri {activeTabInfo.label}
              </span>
              {(searchQuery ||
                selectedLetter !== 'Semua' ||
                selectedCategory !== 'Semua' ||
                selectedDifficulty !== 'Semua') && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="font-semibold text-blue-700 hover:underline"
                >
                  Atur Ulang Filter
                </button>
              )}
            </div>
          </section>

          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-44 animate-pulse rounded-xl border border-slate-200 bg-white p-5"
                >
                  <div className="h-4 w-24 rounded bg-slate-200" />
                  <div className="mt-3 h-6 w-2/3 rounded bg-slate-200" />
                  <div className="mt-3 h-12 w-full rounded bg-slate-100" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center space-y-3">
              <p className="text-sm font-semibold text-rose-900">{error}</p>
              <button
                type="button"
                onClick={loadVocabulary}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0F294A] px-4 py-2 text-xs font-semibold text-white"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Coba Muat Ulang
              </button>
            </div>
          ) : pagedEntries.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center space-y-3">
              <HelpCircle className="mx-auto h-8 w-8 text-slate-400" />
              <p className="text-sm font-semibold text-slate-800">
                Tidak ada entri yang cocok dengan filter atau kata kunci Anda.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-lg bg-[#0F294A] px-4 py-2 text-xs font-semibold text-white"
              >
                Tampilkan Semua Entri
              </button>
            </div>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {pagedEntries.map((entry) => {
                  const isFav = favoriteEntryIds.includes(entry.id);
                  const isMastered = progressMap[entry.id]?.status === 'mastered';
                  return (
                    <article
                      key={entry.id}
                      className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium">
                            <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-700">
                              {entry.difficulty}
                            </span>
                            <span className="rounded bg-blue-50 px-2 py-0.5 text-blue-800">
                              {entry.category}
                            </span>
                            {isMastered && (
                              <span className="inline-flex items-center gap-0.5 rounded bg-emerald-50 px-2 py-0.5 text-emerald-700">
                                <Sparkles className="h-3 w-3" />
                                Dikuasai
                              </span>
                            )}
                          </div>

                          <button
                            type="button"
                            aria-label={isFav ? `Hapus favorit ${entry.headword}` : `Favoritkan ${entry.headword}`}
                            onClick={() => onToggleFavorite(entry)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-rose-600"
                          >
                            <Heart
                              className={`h-4 w-4 ${isFav ? 'fill-rose-600 text-rose-600' : ''}`}
                            />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => setSelectedEntry(entry)}
                          className="mt-2 block text-left"
                        >
                          <h3 className="font-serif text-lg font-bold text-[#0F294A] hover:underline">
                            {entry.headword}
                          </h3>
                        </button>

                        {entry.relations.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {entry.relations.slice(0, 4).map((rel) => (
                              <span
                                key={rel.relatedWord}
                                className={`rounded-md border px-2 py-0.5 text-xs font-medium ${
                                  entry.entryType === 'antonym'
                                    ? 'border-amber-200 bg-amber-50 text-amber-900'
                                    : 'border-emerald-200 bg-emerald-50 text-emerald-900'
                                }`}
                              >
                                {rel.relatedWord}
                              </span>
                            ))}
                          </div>
                        )}

                        <p className="mt-2.5 line-clamp-3 text-sm text-slate-700">{entry.meaning}</p>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                        <button
                          type="button"
                          onClick={() => setSelectedEntry(entry)}
                          className="text-xs font-semibold text-[#0F294A] hover:underline"
                        >
                          Lihat Penjelasan &amp; Contoh →
                        </button>

                        <button
                          type="button"
                          aria-label={`Salin ${entry.headword}`}
                          onClick={() => handleCopyEntry(entry)}
                          className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-[#0F294A]"
                        >
                          {copiedId === entry.id ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                              <span>Tersalin</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>Salin</span>
                            </>
                          )}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs">
                  <span className="text-slate-600">
                    Halaman <strong>{page}</strong> dari {totalPages}
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                    >
                      Sebelumnya
                    </button>
                    <button
                      type="button"
                      disabled={page >= totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                    >
                      Berikutnya
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
};
