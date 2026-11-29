import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  ExternalLink,
  GraduationCap,
  Layers,
  Library,
  Play,
  Search,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { learningService } from '../services/kamusService';
import type {
  DifficultyLevel,
  LearningModuleCode,
  LearningModuleContent,
  VocabularyEntryType,
} from '../types/kamus';
import { LEARNING_MODULE_CATALOG } from '../data/seedLearning';
import {
  calculateModuleProgress,
  filterLearningMaterials,
  getAdjacentMaterialNavigation,
  getDifficultyCounts,
} from '../utils/learningEngine';

interface LearningViewProps {
  initialModuleCode?: LearningModuleCode;
  completedModuleIds: string[];
  refreshKey?: number;
  onModuleCompleted: (
    moduleId: string,
    score: number
  ) => Promise<{ savedToDatabase: boolean; message?: string }>;
  onOpenWordInDictionary?: (word: string) => void;
  onOpenVocabularyBank?: (tab: VocabularyEntryType) => void;
}

const MODULE_TO_VOCAB_BANK: Partial<
  Record<LearningModuleCode, { tab: VocabularyEntryType; label: string }>
> = {
  B: { tab: 'synonym', label: 'Jelajahi Bank Sinonim (100+ Entri)' },
  C: { tab: 'antonym', label: 'Jelajahi Bank Antonim (100+ Entri)' },
  E: { tab: 'idiom', label: 'Jelajahi Bank Idiom (100+ Entri)' },
  F: { tab: 'proverb', label: 'Jelajahi Bank Peribahasa (100+ Entri)' },
};

const DIFFICULTIES: Array<DifficultyLevel | 'Semua'> = ['Semua', 'Pemula', 'Menengah', 'Lanjutan'];

function difficultyBadgeClass(diff: DifficultyLevel): string {
  if (diff === 'Pemula') return 'border-emerald-200 bg-emerald-50 text-emerald-800';
  if (diff === 'Menengah') return 'border-amber-200 bg-amber-50 text-amber-800';
  return 'border-indigo-200 bg-indigo-50 text-indigo-800';
}

export const LearningView: React.FC<LearningViewProps> = ({
  initialModuleCode = 'A',
  completedModuleIds,
  refreshKey = 0,
  onModuleCompleted,
  onOpenWordInDictionary,
  onOpenVocabularyBank,
}) => {
  const [selectedCode, setSelectedCode] = useState<LearningModuleCode>(initialModuleCode);
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyLevel | 'Semua'>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [allBankModules, setAllBankModules] = useState<LearningModuleContent[]>([]);
  const [modules, setModules] = useState<LearningModuleContent[]>([]);
  const [activeMaterialId, setActiveMaterialId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submittedModuleId, setSubmittedModuleId] = useState<string | null>(null);
  const [saveFeedback, setSaveFeedback] = useState<{ type: 'ok' | 'info' | 'err'; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialModuleCode) {
      setSelectedCode(initialModuleCode);
      setActiveMaterialId(null);
    }
  }, [initialModuleCode]);

  // Fetch full published bank once / on refreshKey so all 12 module progress badges stay live
  useEffect(() => {
    learningService
      .getModules()
      .then((d) => {
        setAllBankModules(d.modules || []);
      })
      .catch(() => {
        // Fallback silently; filtered fetch below handles visible error states
      });
  }, [refreshKey]);

  const loadModuleItems = useCallback(
    (code: LearningModuleCode, diff: DifficultyLevel | 'Semua') => {
      setLoading(true);
      setErrorMsg(null);
      learningService
        .getModules(code, diff)
        .then((d) => {
          setModules(d.modules || []);
          setSubmittedModuleId(null);
          setAnswers({});
          setSaveFeedback(null);
        })
        .catch((err) => {
          setModules([]);
          setErrorMsg((err as Error).message || 'Gagal memuat materi pembelajaran.');
        })
        .finally(() => setLoading(false));
    },
    []
  );

  useEffect(() => {
    loadModuleItems(selectedCode, selectedDifficulty);
  }, [selectedCode, selectedDifficulty, refreshKey, loadModuleItems]);

  const moduleAllItems = useMemo(
    () =>
      allBankModules.length > 0
        ? filterLearningMaterials(allBankModules, { moduleCode: selectedCode, publishedOnly: true })
        : modules,
    [allBankModules, selectedCode, modules]
  );

  const difficultyCounts = useMemo(
    () => getDifficultyCounts(moduleAllItems),
    [moduleAllItems]
  );

  const visibleMaterials = useMemo(
    () =>
      filterLearningMaterials(modules, {
        moduleCode: selectedCode,
        difficulty: selectedDifficulty,
        searchQuery,
        publishedOnly: true,
      }),
    [modules, selectedCode, selectedDifficulty, searchQuery]
  );

  const activeCatalogMeta = useMemo(
    () => LEARNING_MODULE_CATALOG.find((c) => c.code === selectedCode) || LEARNING_MODULE_CATALOG[0],
    [selectedCode]
  );

  const activeMaterial = useMemo(
    () => visibleMaterials.find((m) => m.id === activeMaterialId) || null,
    [visibleMaterials, activeMaterialId]
  );

  const adjacentNav = useMemo(
    () =>
      activeMaterial
        ? getAdjacentMaterialNavigation(visibleMaterials, activeMaterial.id)
        : { currentIndex: -1, total: visibleMaterials.length, prevMaterial: null, nextMaterial: null },
    [visibleMaterials, activeMaterial]
  );

  const activeModuleProgress = useMemo(
    () => calculateModuleProgress(moduleAllItems, completedModuleIds),
    [moduleAllItems, completedModuleIds]
  );

  const overallProgress = useMemo(
    () => calculateModuleProgress(allBankModules, completedModuleIds),
    [allBankModules, completedModuleIds]
  );

  const handleSelectModule = (code: LearningModuleCode) => {
    setSelectedCode(code);
    setActiveMaterialId(null);
    setSearchQuery('');
    setSubmittedModuleId(null);
    setAnswers({});
    setSaveFeedback(null);
  };

  const handleOpenMaterial = (materialId: string) => {
    setActiveMaterialId(materialId);
    setSubmittedModuleId(null);
    setAnswers({});
    setSaveFeedback(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCheckPractice = async (mod: LearningModuleContent) => {
    setSubmitting(true);
    setSaveFeedback(null);
    const total = mod.practiceQuestions.length;
    const correct = mod.practiceQuestions.filter(
      (q) => answers[q.id] === q.correctAnswer
    ).length;
    const score = total > 0 ? Math.round((correct / total) * 100) : 100;

    try {
      const outcome = await onModuleCompleted(mod.id, score);
      setSubmittedModuleId(mod.id);
      setSaveFeedback({
        type: outcome.savedToDatabase ? 'ok' : 'info',
        text:
          outcome.message ||
          (outcome.savedToDatabase
            ? `Latihan diperiksa (${correct}/${total} benar · skor ${score}%). Progres tersimpan ke akun Anda.`
            : `Latihan diperiksa (${correct}/${total} benar · skor ${score}%). Progres tersimpan di peramban ini.`),
      });
    } catch (err) {
      setSaveFeedback({
        type: 'err',
        text: (err as Error).message || 'Gagal menyimpan progres latihan pembelajaran.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#0F294A]">Pusat Pembelajaran Cerdas</h1>
          <p className="mt-1 text-sm text-slate-600">
            Kuasai 12 modul Bahasa Indonesia terstruktur—dari Kosakata Harian, Sinonim, Antonim, Kata Baku &amp; Tidak Baku, Idiom, Peribahasa, Majas, Akronim, Singkatan, Kata Serapan, Etimologi, hingga Penggunaan Kalimat Efektif.
          </p>
        </div>
        {overallProgress.totalCount > 0 && (
          <div className="shrink-0 rounded-xl border border-slate-200 bg-white px-4 py-3 text-right">
            <p className="text-xs font-semibold text-slate-500">Progres Keseluruhan</p>
            <p className="mt-0.5 text-sm font-bold text-[#0F294A]">
              {overallProgress.completedCount} / {overallProgress.totalCount} materi selesai ({overallProgress.percent}%)
            </p>
          </div>
        )}
      </div>

      {/* 12 Module Selector Grid (A - L) */}
      <div
        role="region"
        aria-label="Daftar 12 Modul Pembelajaran A sampai L"
        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
      >
        {LEARNING_MODULE_CATALOG.map((item) => {
          const active = selectedCode === item.code;
          const itemsForModule = filterLearningMaterials(allBankModules, {
            moduleCode: item.code,
            publishedOnly: true,
          });
          const modProg = calculateModuleProgress(itemsForModule, completedModuleIds);

          return (
            <button
              key={item.code}
              type="button"
              aria-pressed={active}
              onClick={() => handleSelectModule(item.code)}
              className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-colors ${
                active
                  ? 'border-[#0F294A] bg-[#0F294A] text-white'
                  : 'border-slate-200 bg-white text-slate-800 hover:border-blue-300'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <p
                    className={`font-mono text-xs font-semibold ${
                      active ? 'text-amber-300' : 'text-blue-700'
                    }`}
                  >
                    Modul {item.code}
                  </p>
                  {modProg.totalCount > 0 && (
                    <span
                      className={`text-[11px] font-semibold ${
                        active ? 'text-blue-100' : 'text-slate-500'
                      }`}
                    >
                      {modProg.completedCount}/{modProg.totalCount} materi
                    </span>
                  )}
                </div>
                <h2 className="mt-1 text-sm font-semibold">{item.name}</h2>
                <p className={`mt-1 text-xs ${active ? 'text-slate-200' : 'text-slate-500'}`}>
                  {item.summary}
                </p>
              </div>
              {modProg.totalCount > 0 && (
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/30">
                  <div
                    className={`h-full rounded-full transition-all ${
                      active ? 'bg-amber-300' : 'bg-emerald-600'
                    }`}
                    style={{ width: `${modProg.percent}%` }}
                  />
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Difficulty Filter & Search Toolbar */}
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm font-semibold text-slate-700">Tingkat Kesulitan:</span>
          <div role="group" aria-label="Filter Tingkat Kesulitan" className="flex flex-wrap gap-2.5">
            {DIFFICULTIES.map((diff) => {
              const isSelected = selectedDifficulty === diff;
              const count = difficultyCounts[diff] ?? 0;
              return (
                <button
                  key={diff}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => {
                    setSelectedDifficulty(diff);
                    setActiveMaterialId(null);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                    isSelected
                      ? 'border-[#0F294A] bg-[#0F294A] text-white'
                      : 'border-slate-300 bg-slate-50 text-slate-700 hover:border-blue-400 hover:bg-slate-100'
                  }`}
                >
                  <span>{diff}</span>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[11px] ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-slate-200/80 text-slate-600'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative w-full md:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setActiveMaterialId(null);
            }}
            placeholder={`Cari materi Modul ${selectedCode}...`}
            aria-label={`Cari materi dalam Modul ${selectedCode}`}
            className="h-10 w-full rounded-lg border border-slate-300 pl-9 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#0F294A] focus:outline-none"
          />
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{errorMsg}</p>
        </div>
      )}

      {/* Active Module Header + Content */}
      {loading ? (
        <div className="space-y-4">
          <div className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white p-6" />
          <div className="grid gap-4 md:grid-cols-2">
            <div className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-white p-6" />
            <div className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-white p-6" />
          </div>
        </div>
      ) : visibleMaterials.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-sm text-slate-600">
            Belum ada materi terpublikasi yang cocok untuk Modul {selectedCode} ({activeCatalogMeta.name}) pada tingkat {selectedDifficulty}
            {searchQuery.trim() ? ` dengan kata kunci "${searchQuery.trim()}"` : ''}.
          </p>
          {(selectedDifficulty !== 'Semua' || searchQuery.trim()) && (
            <button
              type="button"
              onClick={() => {
                setSelectedDifficulty('Semua');
                setSearchQuery('');
              }}
              className="mt-4 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Tampilkan Semua Materi Modul {selectedCode}
            </button>
          )}
        </div>
      ) : activeMaterial ? (
        /* DETAIL MATERI VIEW */
        <article className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <button
              type="button"
              onClick={() => {
                setActiveMaterialId(null);
                setSubmittedModuleId(null);
                setAnswers({});
                setSaveFeedback(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Kembali ke Daftar Materi
            </button>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-mono font-semibold text-slate-700">
                Materi {adjacentNav.currentIndex + 1} dari {adjacentNav.total}
              </span>
              {completedModuleIds.includes(activeMaterial.id) && (
                <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Selesai Dipelajari
                </span>
              )}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-semibold text-blue-700">
              Modul {activeMaterial.moduleCode}: {activeMaterial.moduleName}
            </span>
            <span aria-hidden="true">·</span>
            <span
              className={`rounded-md border px-2 py-0.5 font-semibold ${difficultyBadgeClass(
                activeMaterial.difficulty
              )}`}
            >
              Tingkat {activeMaterial.difficulty}
            </span>
            <span aria-hidden="true">·</span>
            <span>Sasaran: {activeMaterial.targetAudience}</span>
          </div>

          <h2 className="mt-3 font-serif text-2xl font-bold text-[#0F294A]">
            {activeMaterial.title}
          </h2>

          {activeMaterial.learningObjectives.length > 0 && (
            <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                <Compass className="h-4 w-4 text-blue-700" />
                Tujuan Pembelajaran
              </h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
                {activeMaterial.learningObjectives.map((obj) => (
                  <li key={obj}>{obj}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-6">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <BookOpen className="h-4 w-4 text-blue-700" />
              Penjelasan Materi
            </h3>
            <p className="mt-2 text-base leading-relaxed text-slate-800">
              {activeMaterial.explanation}
            </p>
          </div>

          {activeMaterial.learningActivity && activeMaterial.learningActivity.trim() && (
            <div className="mt-6 rounded-xl border border-blue-200 bg-blue-50/60 p-4">
              <h3 className="flex items-center gap-1.5 text-xs font-bold text-[#0F294A]">
                <Sparkles className="h-4 w-4 text-blue-700" />
                Aktivitas Belajar Terbimbing
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                {activeMaterial.learningActivity}
              </p>
            </div>
          )}

          {activeMaterial.examples.length > 0 && (
            <div className="mt-6">
              <h3 className="text-xs font-semibold text-slate-500">Contoh &amp; Penerapan</h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {activeMaterial.examples.map((ex, i) => (
                  <div key={i} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-sm font-semibold text-[#0F294A]">{ex.prompt}</p>
                    {ex.incorrectForm && (
                      <p className="mt-1 text-xs text-red-700">
                        Bentuk tidak baku: <span className="line-through">{ex.incorrectForm}</span>
                      </p>
                    )}
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      {ex.explanation}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Cross-link ke Kamus Live Lookup (DICTIONARY_API_BASE_URL) */}
          {activeMaterial.relatedWords && activeMaterial.relatedWords.length > 0 && onOpenWordInDictionary && (
            <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <h3 className="text-xs font-semibold text-slate-600">
                Kosakata Kunci — Periksa Makna Langsung di EduZone Kamus
              </h3>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {activeMaterial.relatedWords.map((kw) => (
                  <button
                    key={kw}
                    type="button"
                    onClick={() => onOpenWordInDictionary(kw)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F294A] hover:border-blue-400 hover:bg-blue-50"
                  >
                    <span>Cari &ldquo;{kw}&rdquo; di Kamus</span>
                    <ExternalLink className="h-3 w-3 text-blue-700" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Interactive Practice Questions */}
          <div className="mt-8 border-t border-slate-200 pt-6">
            <div className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-blue-700" />
              <h3 className="text-base font-bold text-[#0F294A]">Latihan Pemahaman</h3>
            </div>

            {activeMaterial.practiceQuestions.length === 0 ? (
              <div className="mt-4 space-y-3">
                {saveFeedback && (
                  <p
                    className={`text-xs font-medium ${
                      saveFeedback.type === 'err'
                        ? 'text-red-700'
                        : saveFeedback.type === 'ok'
                          ? 'text-emerald-700'
                          : 'text-slate-600'
                    }`}
                  >
                    {saveFeedback.text}
                  </p>
                )}
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleCheckPractice(activeMaterial)}
                  className="rounded-xl bg-[#0F294A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#163A6B] disabled:opacity-50"
                >
                  {submitting ? 'Menyimpan...' : 'Tandai Materi Selesai'}
                </button>
              </div>
            ) : (
              <>
                <div className="mt-4 space-y-6">
                  {activeMaterial.practiceQuestions.map((q, qIdx) => {
                    const chosen = answers[q.id];
                    const isCorrect = chosen === q.correctAnswer;
                    const isSubmitted = submittedModuleId === activeMaterial.id;

                    return (
                      <div key={q.id} className="space-y-3">
                        <p className="text-sm font-semibold text-slate-900">
                          {qIdx + 1}. {q.question}
                        </p>
                        <div className="grid gap-2 sm:grid-cols-2">
                          {q.options.map((opt) => {
                            const selected = chosen === opt;
                            return (
                              <button
                                key={opt}
                                type="button"
                                aria-pressed={selected}
                                disabled={isSubmitted}
                                onClick={() =>
                                  setAnswers((prev) => ({ ...prev, [q.id]: opt }))
                                }
                                className={`rounded-xl border px-4 py-3 text-left text-sm transition-colors ${
                                  isSubmitted && opt === q.correctAnswer
                                    ? 'border-emerald-500 bg-emerald-50 font-semibold text-emerald-900'
                                    : isSubmitted && selected && !isCorrect
                                      ? 'border-red-400 bg-red-50 text-red-900'
                                      : selected
                                        ? 'border-[#0F294A] bg-blue-50 font-semibold text-[#0F294A]'
                                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                }`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                        {isSubmitted && (
                          <div
                            className={`flex items-start gap-2 rounded-lg p-3 text-xs ${
                              isCorrect
                                ? 'bg-emerald-50 text-emerald-900'
                                : 'bg-amber-50 text-amber-950'
                            }`}
                          >
                            {isCorrect ? (
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                            ) : (
                              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                            )}
                            <div>
                              <p className="font-semibold">
                                {isCorrect
                                  ? 'Jawaban tepat!'
                                  : `Jawaban benar: ${q.correctAnswer}`}
                              </p>
                              <p className="mt-0.5">{q.explanation}</p>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {saveFeedback && (
                  <p
                    className={`mt-4 text-xs font-medium ${
                      saveFeedback.type === 'err'
                        ? 'text-red-700'
                        : saveFeedback.type === 'ok'
                          ? 'text-emerald-700'
                          : 'text-slate-600'
                    }`}
                  >
                    {saveFeedback.text}
                  </p>
                )}

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={
                      activeMaterial.practiceQuestions.some((q) => !answers[q.id]) ||
                      submittedModuleId === activeMaterial.id ||
                      submitting
                    }
                    onClick={() => handleCheckPractice(activeMaterial)}
                    className="rounded-xl bg-[#0F294A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#163A6B] disabled:opacity-40"
                  >
                    {submitting
                      ? 'Menyimpan...'
                      : 'Periksa Jawaban & Tandai Selesai'}
                  </button>
                  {submittedModuleId === activeMaterial.id && (
                    <button
                      type="button"
                      onClick={() => {
                        setAnswers({});
                        setSubmittedModuleId(null);
                        setSaveFeedback(null);
                      }}
                      className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Ulangi Latihan
                    </button>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Sequential Prev / Next Navigation */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
            <button
              type="button"
              disabled={!adjacentNav.prevMaterial}
              onClick={() =>
                adjacentNav.prevMaterial && handleOpenMaterial(adjacentNav.prevMaterial.id)
              }
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" />
              Materi Sebelumnya
            </button>
            <button
              type="button"
              onClick={() => setActiveMaterialId(null)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Daftar Materi Modul {selectedCode}
            </button>
            <button
              type="button"
              disabled={!adjacentNav.nextMaterial}
              onClick={() =>
                adjacentNav.nextMaterial && handleOpenMaterial(adjacentNav.nextMaterial.id)
              }
              className="inline-flex items-center gap-2 rounded-xl bg-[#0F294A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#163A6B] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Materi Berikutnya
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </article>
      ) : (
        /* DAFTAR MATERI VIEW */
        <div className="space-y-5">
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-blue-700">
                <Layers className="h-4 w-4" />
                <span>
                  Modul {activeCatalogMeta.code}: {activeCatalogMeta.name}
                </span>
              </div>
              <h2 className="mt-1 font-serif text-xl font-bold text-[#0F294A]">
                Daftar Materi Pembelajaran ({visibleMaterials.length} materi tersedia)
              </h2>
              <p className="mt-1 text-xs text-slate-600">{activeCatalogMeta.summary}</p>
            </div>
            <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
              <p className="text-xs font-semibold text-slate-600">
                Selesai: {activeModuleProgress.completedCount} / {activeModuleProgress.totalCount} materi ({activeModuleProgress.percent}%)
              </p>
              <div className="flex flex-wrap gap-2">
                {onOpenVocabularyBank && MODULE_TO_VOCAB_BANK[selectedCode] && (
                  <button
                    type="button"
                    onClick={() => onOpenVocabularyBank(MODULE_TO_VOCAB_BANK[selectedCode]!.tab)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-xs font-semibold text-blue-900 hover:bg-blue-100"
                  >
                    <Library className="h-3.5 w-3.5 text-blue-700" />
                    <span>{MODULE_TO_VOCAB_BANK[selectedCode]!.label}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleOpenMaterial(visibleMaterials[0].id)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0F294A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#163A6B]"
                >
                  <Play className="h-3.5 w-3.5" />
                  Mulai Belajar dari Materi 1
                </button>
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {visibleMaterials.map((mod, idx) => {
              const isCompleted = completedModuleIds.includes(mod.id);
              return (
                <article
                  key={mod.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-blue-300"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-slate-500">
                          {mod.materialCode || `${mod.moduleCode}-${String(idx + 1).padStart(2, '0')}`}
                        </span>
                        <span
                          className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${difficultyBadgeClass(
                            mod.difficulty
                          )}`}
                        >
                          {mod.difficulty}
                        </span>
                      </div>
                      {isCompleted ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                          <CheckCircle2 className="h-4 w-4" />
                          Selesai Dipelajari
                        </span>
                      ) : (
                        <span className="text-[11px] font-medium text-slate-400">
                          Belum selesai
                        </span>
                      )}
                    </div>

                    <h3 className="mt-3 font-serif text-lg font-bold text-[#0F294A]">
                      {mod.title}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-600">
                      {mod.explanation}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                    <span className="text-[11px] text-slate-500">
                      {mod.examples.length} contoh · {mod.practiceQuestions.length} soal latihan
                    </span>
                    <button
                      type="button"
                      onClick={() => handleOpenMaterial(mod.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F294A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#163A6B]"
                    >
                      <Play className="h-3.5 w-3.5" />
                      {isCompleted ? 'Pelajari Ulang' : 'Mulai Belajar'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
