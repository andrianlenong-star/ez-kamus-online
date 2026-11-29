import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  CheckCircle2,
  Clock,
  Flame,
  HelpCircle,
  History,
  ImageOff,
  LogOut,
  RefreshCw,
  RotateCcw,
  Shuffle,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import { ConfirmDialog } from './ConfirmDialog';
import { GAME_LIST as GAME_CATALOG, getGameConfig } from '../engine/GameRegistry';
import {
  GameHistoryService,
  GameSessionService,
  ResultService,
} from '../services/gameEngineService';
import { createTimerSnapshot, formatSecondsDisplay } from '../engine/TimerService';
import type { GameCategoryConfig as GameCatalogMeta } from '../types/kamus';
import type {
  GameAnswerSubmission,
  GameDifficultyOption,
  GameHistoryEntry,
  GameQuestionPublic,
  GameSingleAnswerResult,
  GameSubmissionResult,
  GameType,
  UserProfileState,
} from '../types/kamus';

interface GamesViewProps {
  initialGameType?: GameType | null;
  onClearInitialGameType?: () => void;
  onRouteGameChange?: (gameType: GameType | null) => void;
  isAdminAuthorized?: boolean;
  onOpenAdminGames?: () => void;
  accessToken?: string | null;
  userProfile: UserProfileState | null;
  onProfileUpdated: (profile: UserProfileState) => void;
}

interface LeaderboardEntry {
  rank: number;
  displayName: string;
  level: number;
  xp: number;
  streakDays: number;
}

const DIFFICULTY_OPTIONS: Array<{
  value: GameDifficultyOption;
  label: string;
  desc: string;
}> = [
  { value: 'Pemula', label: 'Pemula', desc: 'Kosakata dasar & sehari-hari' },
  { value: 'Menengah', label: 'Menengah', desc: 'Istilah ilmiah & akademik' },
  { value: 'Lanjutan', label: 'Lanjutan', desc: 'Leksikon tinggi & sastra' },
  { value: 'Progresif', label: 'Progresif', desc: 'Campuran bertahap 3+4+3' },
];

function renderHighlightedParagraph(text: string, targetWord?: string): React.ReactNode {
  const cleanTarget = (targetWord || '').trim();
  if (!cleanTarget) return text;

  const escaped = cleanTarget.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');
  const parts = text.split(regex);
  if (parts.length <= 1) return text;

  return parts.map((part, idx) =>
    part.toLowerCase() === cleanTarget.toLowerCase() ? (
      <mark
        key={`${part}-${idx}`}
        className="rounded bg-amber-200/80 px-1.5 py-0.5 font-semibold text-[#0F294A] underline decoration-amber-500 decoration-2 underline-offset-2"
      >
        {part}
      </mark>
    ) : (
      <React.Fragment key={`${part}-${idx}`}>{part}</React.Fragment>
    )
  );
}

function renderClozePrompt(
  prompt: string,
  selectedAnswer: string,
  evaluation?: GameSingleAnswerResult
): React.ReactNode {
  const blankRegex = /(_{3,})/;
  const parts = prompt.split(blankRegex);
  if (parts.length <= 1) return prompt;

  const slotLabel = selectedAnswer ? selectedAnswer : '______';
  const slotStyle = evaluation
    ? evaluation.isCorrect
      ? 'border-emerald-500 bg-emerald-100 text-emerald-900'
      : 'border-red-400 bg-red-100 text-red-900'
    : selectedAnswer
      ? 'border-[#0F294A] bg-blue-100 text-[#0F294A]'
      : 'border-dashed border-blue-400 bg-blue-50 text-blue-700';

  return parts.map((part, idx) =>
    blankRegex.test(part) ? (
      <span
        key={`blank-${idx}`}
        className={`mx-1 inline-block min-w-[110px] rounded-lg border-2 px-3 py-0.5 text-center font-semibold ${slotStyle}`}
      >
        {slotLabel}
      </span>
    ) : (
      <React.Fragment key={`text-${idx}`}>{part}</React.Fragment>
    )
  );
}

export const GamesView: React.FC<GamesViewProps> = ({
  initialGameType,
  onClearInitialGameType,
  onRouteGameChange,
  isAdminAuthorized,
  onOpenAdminGames,
  accessToken,
  userProfile,
  onProfileUpdated,
}) => {
  const [selectedGame, setSelectedGame] = useState<GameCatalogMeta | null>(null);
  const [difficulty, setDifficulty] = useState<GameDifficultyOption>('Pemula');
  const [stage, setStage] = useState<'hub' | 'instructions' | 'playing' | 'results'>('hub');

  // Active session state
  const [sessionId, setSessionId] = useState<string>('');
  const [submissionId, setSubmissionId] = useState<string>('');
  const [questions, setQuestions] = useState<GameQuestionPublic[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [evaluatedMap, setEvaluatedMap] = useState<Record<string, GameSingleAnswerResult>>({});
  const [liveScore, setLiveScore] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [sessionStartedMs, setSessionStartedMs] = useState<number>(0);

  // Susun Huruf interactive tile state (tracks exact pool indices so duplicate letters work cleanly)
  const [placedTileIndicesMap, setPlacedTileIndicesMap] = useState<Record<string, number[]>>({});
  const [tileOrderMap, setTileOrderMap] = useState<Record<string, number[]>>({});
  const [hintOpenMap, setHintOpenMap] = useState<Record<string, boolean>>({});
  const [dragPayload, setDragPayload] = useState<{
    kind: 'pool' | 'slot';
    index: number;
  } | null>(null);

  // Image reload retry counter per question
  const [imgFailedMap, setImgFailedMap] = useState<Record<string, boolean>>({});
  const [imgRetryCountMap, setImgRetryCountMap] = useState<Record<string, number>>({});

  // Request & UI state
  const [starting, setStarting] = useState(false);
  const [validatingId, setValidatingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [autoAdvancing, setAutoAdvancing] = useState(false);
  const [result, setResult] = useState<GameSubmissionResult | null>(null);
  const [savedToDatabase, setSavedToDatabase] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [playedQuestionIds, setPlayedQuestionIds] = useState<string[]>([]);
  const [confirmExitOpen, setConfirmExitOpen] = useState(false);

  // Hub Leaderboard & History
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [leaderboardError, setLeaderboardError] = useState<string | null>(null);
  const [historyList, setHistoryList] = useState<GameHistoryEntry[]>([]);
  const [historySource, setHistorySource] = useState<'supabase' | 'local'>('local');

  const autoAdvanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const expiryTriggeredRef = useRef<boolean>(false);

  const clearAutoAdvance = useCallback(() => {
    if (autoAdvanceTimerRef.current) {
      clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
    setAutoAdvancing(false);
  }, []);

  useEffect(() => {
    return () => clearAutoAdvance();
  }, [clearAutoAdvance]);

  const loadLeaderboard = useCallback(() => {
    setLeaderboardError(null);
    ResultService.getLeaderboard()
      .then((d) => setLeaderboard(d.leaderboard || []))
      .catch((err) => {
        setLeaderboard([]);
        setLeaderboardError((err as Error).message || 'Gagal memuat papan peringkat.');
      });
  }, []);

  const loadHistory = useCallback(() => {
    GameHistoryService.fetchHistory(accessToken).then((res) => {
      setHistoryList(res.history || []);
      setHistorySource(res.source);
    });
  }, [accessToken]);

  useEffect(() => {
    loadLeaderboard();
    loadHistory();
  }, [loadLeaderboard, loadHistory]);

  useEffect(() => {
    if (initialGameType) {
      const found = GAME_CATALOG.find((g) => g.gameType === initialGameType);
      if (found) {
        clearAutoAdvance();
        setSelectedGame(found);
        setResult(null);
        setErrorMsg(null);
        setStage('instructions');
      }
      onClearInitialGameType?.();
    }
  }, [initialGameType, onClearInitialGameType, clearAutoAdvance]);

  const finishGameSession = useCallback(async () => {
    if (!selectedGame || submitting) return;
    clearAutoAdvance();
    setSubmitting(true);
    setErrorMsg(null);

    const payloadAnswers: GameAnswerSubmission[] = questions.map((q) => ({
      questionId: q.id,
      answer: answers[q.id] || '',
    }));

    const durationSeconds = sessionStartedMs
      ? Math.max(1, Math.round((Date.now() - sessionStartedMs) / 1000))
      : 0;

    try {
      const data = await ResultService.finishSession(
        {
          sessionId,
          submissionId,
          gameType: selectedGame.gameType,
          difficulty,
          answers: payloadAnswers,
          durationSeconds,
          guestXp: userProfile?.xp ?? 0,
          guestStreak: userProfile?.streakDays ?? 0,
          guestBadges: userProfile?.badges.map((b) => b.code) ?? [],
        },
        accessToken
      );

      setResult(data.result);
      setSavedToDatabase(Boolean(data.savedToDatabase));

      if (!data.savedToDatabase) {
        const guestEntry: GameHistoryEntry = {
          id: data.result.submissionId,
          gameType: data.result.gameType,
          gameTitle: selectedGame.title,
          difficulty: data.result.difficulty,
          score: data.result.score,
          maxScore: data.result.maxScore ?? data.result.totalQuestions * 10,
          accuracyPercent: data.result.accuracyPercent,
          correctCount: data.result.correctCount,
          totalQuestions: data.result.totalQuestions,
          xpEarned: data.result.xpEarned,
          durationSeconds: data.result.durationSeconds ?? durationSeconds,
          completedAt: new Date().toISOString(),
          source: 'local',
        };
        const updatedHistory = GameHistoryService.saveGuestHistoryEntry(guestEntry);
        setHistoryList(updatedHistory);
      } else {
        loadHistory();
      }

      if (data.profile) {
        onProfileUpdated(data.profile);
      } else if (userProfile) {
        onProfileUpdated({
          ...userProfile,
          xp: data.result.totalXp,
          level: data.result.level,
          streakDays: data.result.streakDays,
          badges: [...userProfile.badges, ...data.result.newlyUnlockedBadges],
          recentGames: [
            {
              id: data.result.submissionId,
              gameType: data.result.gameType,
              difficulty: data.result.difficulty,
              score: data.result.score,
              accuracyPercent: data.result.accuracyPercent,
              xpEarned: data.result.xpEarned,
              completedAt: new Date().toISOString(),
            },
            ...userProfile.recentGames,
          ].slice(0, 15),
        });
      }

      loadLeaderboard();
      setStage('results');
    } catch (err) {
      setErrorMsg((err as Error).message || 'Gagal memvalidasi skor akhir permainan.');
    } finally {
      setSubmitting(false);
    }
  }, [
    selectedGame,
    submitting,
    clearAutoAdvance,
    questions,
    answers,
    sessionStartedMs,
    sessionId,
    submissionId,
    difficulty,
    userProfile,
    accessToken,
    onProfileUpdated,
    loadHistory,
    loadLeaderboard,
  ]);

  // Countdown timer for timed games
  useEffect(() => {
    if (stage !== 'playing' || !selectedGame?.hasTimer || timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [stage, selectedGame, timeLeft]);

  // Auto-submit once when timer hits 0
  useEffect(() => {
    if (
      stage === 'playing' &&
      selectedGame?.hasTimer &&
      timeLeft === 0 &&
      questions.length > 0 &&
      !submitting &&
      !expiryTriggeredRef.current
    ) {
      expiryTriggeredRef.current = true;
      finishGameSession();
    }
  }, [stage, selectedGame, timeLeft, questions.length, submitting, finishGameSession]);

  const openGameInstructions = (meta: GameCatalogMeta) => {
    clearAutoAdvance();
    setSelectedGame(meta);
    setResult(null);
    setErrorMsg(null);
    setStage('instructions');
    onRouteGameChange?.(meta.gameType);
  };

  const returnToHub = () => {
    clearAutoAdvance();
    setStage('hub');
    setErrorMsg(null);
    onRouteGameChange?.(null);
    loadHistory();
  };

  const startGame = async (meta: GameCatalogMeta, chosenDiff: GameDifficultyOption) => {
    clearAutoAdvance();
    expiryTriggeredRef.current = false;
    setErrorMsg(null);
    setStarting(true);
    try {
      const data = await GameSessionService.startSession(
        {
          gameType: meta.gameType,
          difficulty: chosenDiff,
          excludeIds: playedQuestionIds,
        },
        accessToken
      );

      const loaded: GameQuestionPublic[] = data.questions || [];
      if (loaded.length === 0) {
        setErrorMsg(
          'Belum ada soal aktif untuk kategori permainan ini di basis data.'
        );
        return;
      }

      const initTileOrders: Record<string, number[]> = {};
      loaded.forEach((q) => {
        if (q.gameType === 'susun_huruf' && q.scrambledLetters) {
          initTileOrders[q.id] = q.scrambledLetters.map((_, i) => i);
        }
      });

      setSessionId(data.sessionId);
      setSubmissionId(data.submissionId);
      setQuestions(loaded);
      setTileOrderMap(initTileOrders);
      setPlacedTileIndicesMap({});
      setHintOpenMap({});
      setImgFailedMap({});
      setImgRetryCountMap({});
      setPlayedQuestionIds((prev) =>
        Array.from(new Set([...prev, ...loaded.map((q) => q.id)])).slice(-50)
      );
      setCurrentIndex(0);
      setAnswers({});
      setEvaluatedMap({});
      setLiveScore(0);
      setSessionStartedMs(Date.now());
      setTimeLeft(meta.hasTimer ? meta.timerSeconds : 0);
      setStage('playing');
    } catch (err) {
      setErrorMsg((err as Error).message || 'Gagal menyiapkan sesi permainan dari server.');
    } finally {
      setStarting(false);
    }
  };

  const submitSingleAnswer = useCallback(
    async (question: GameQuestionPublic, chosenAnswer: string) => {
      if (!selectedGame || validatingId || evaluatedMap[question.id] || submitting) return;
      if (selectedGame.hasTimer && timeLeft <= 0) return;

      const clean = chosenAnswer.trim();
      if (!clean) return;

      setErrorMsg(null);
      setAnswers((prev) => ({ ...prev, [question.id]: clean }));
      setValidatingId(question.id);

      try {
        const res = await GameSessionService.submitAnswer(
          {
            sessionId,
            questionId: question.id,
            answer: clean,
          },
          accessToken
        );

        setEvaluatedMap((prev) => ({ ...prev, [question.id]: res }));
        setLiveScore(res.currentScore);

        // Game 01 (Tebak Arti Kata): brief auto-advance feedback before moving to next question
        if (
          selectedGame.gameType === 'tebak_arti' &&
          currentIndex < questions.length - 1
        ) {
          clearAutoAdvance();
          setAutoAdvancing(true);
          autoAdvanceTimerRef.current = setTimeout(() => {
            setAutoAdvancing(false);
            setCurrentIndex((idx) => Math.min(questions.length - 1, idx + 1));
          }, 1250);
        }
      } catch (err) {
        const msg = (err as Error).message || 'Gagal memeriksa jawaban ke server.';
        if (msg.toLowerCase().includes('waktu')) {
          setTimeLeft(0);
        } else {
          setErrorMsg(msg);
        }
      } finally {
        setValidatingId(null);
      }
    },
    [
      selectedGame,
      validatingId,
      evaluatedMap,
      submitting,
      timeLeft,
      sessionId,
      accessToken,
      currentIndex,
      questions.length,
      clearAutoAdvance,
    ]
  );

  const currentQuestion = questions[currentIndex];
  const currentEvaluation = currentQuestion ? evaluatedMap[currentQuestion.id] : undefined;

  // Susun Huruf tile helpers
  const updateSusunPlaced = useCallback(
    (question: GameQuestionPublic, nextIndices: number[]) => {
      const letters = question.scrambledLetters || [];
      setPlacedTileIndicesMap((prev) => ({ ...prev, [question.id]: nextIndices }));
      setAnswers((prev) => ({
        ...prev,
        [question.id]: nextIndices.map((idx) => letters[idx] || '').join(''),
      }));
    },
    []
  );

  const handlePlaceTile = useCallback(
    (question: GameQuestionPublic, poolIndex: number) => {
      if (evaluatedMap[question.id] || validatingId) return;
      const cur = placedTileIndicesMap[question.id] || [];
      if (cur.includes(poolIndex)) return;
      updateSusunPlaced(question, [...cur, poolIndex]);
    },
    [evaluatedMap, validatingId, placedTileIndicesMap, updateSusunPlaced]
  );

  const handleRemovePlacedSlot = useCallback(
    (question: GameQuestionPublic, slotPos: number) => {
      if (evaluatedMap[question.id] || validatingId) return;
      const cur = placedTileIndicesMap[question.id] || [];
      const next = cur.filter((_, i) => i !== slotPos);
      updateSusunPlaced(question, next);
    },
    [evaluatedMap, validatingId, placedTileIndicesMap, updateSusunPlaced]
  );

  const handleResetSusun = useCallback(
    (question: GameQuestionPublic) => {
      if (evaluatedMap[question.id] || validatingId) return;
      updateSusunPlaced(question, []);
    },
    [evaluatedMap, validatingId, updateSusunPlaced]
  );

  const handleReshuffleSusunPool = useCallback(
    (question: GameQuestionPublic) => {
      if (evaluatedMap[question.id] || validatingId) return;
      const len = question.scrambledLetters?.length || 0;
      const order = [...(tileOrderMap[question.id] || Array.from({ length: len }, (_, i) => i))];
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
      setTileOrderMap((prev) => ({ ...prev, [question.id]: order }));
    },
    [evaluatedMap, validatingId, tileOrderMap]
  );

  // Keyboard support for Susun Huruf (A-Z places next available matching tile, Backspace removes last, Enter checks answer)
  useEffect(() => {
    if (
      stage !== 'playing' ||
      !currentQuestion ||
      currentQuestion.gameType !== 'susun_huruf' ||
      Boolean(currentEvaluation) ||
      confirmExitOpen
    ) {
      return;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      const letters = currentQuestion.scrambledLetters || [];
      const placed = placedTileIndicesMap[currentQuestion.id] || [];

      if (e.key === 'Backspace') {
        if (placed.length > 0) {
          e.preventDefault();
          updateSusunPlaced(currentQuestion, placed.slice(0, -1));
        }
        return;
      }

      if (e.key === 'Enter') {
        const word = placed.map((i) => letters[i] || '').join('');
        if (word.length >= 3) {
          e.preventDefault();
          submitSingleAnswer(currentQuestion, word);
        }
        return;
      }

      if (/^[a-zA-Z]$/.test(e.key)) {
        const upper = e.key.toUpperCase();
        const displayOrder =
          tileOrderMap[currentQuestion.id] || letters.map((_, i) => i);
        const availableIdx = displayOrder.find(
          (poolIdx) => !placed.includes(poolIdx) && letters[poolIdx]?.toUpperCase() === upper
        );
        if (availableIdx !== undefined) {
          e.preventDefault();
          updateSusunPlaced(currentQuestion, [...placed, availableIdx]);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    stage,
    currentQuestion,
    currentEvaluation,
    confirmExitOpen,
    placedTileIndicesMap,
    tileOrderMap,
    updateSusunPlaced,
    submitSingleAnswer,
  ]);

  const timerSnap = useMemo(
    () =>
      selectedGame?.hasTimer
        ? createTimerSnapshot(selectedGame.timerSeconds, timeLeft)
        : null,
    [selectedGame, timeLeft]
  );

  // ============================================================================
  // 1. HUB VIEW
  // ============================================================================
  if (stage === 'hub') {
    return (
      <div className="space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-serif text-3xl font-bold text-[#0F294A]">Permainan Kosakata</h1>
            <p className="mt-1 text-sm text-slate-600">
              Pilih salah satu dari 8 permainan edukatif Bahasa Indonesia. Setiap sesi terdiri dari 10 soal (maksimal 100 poin).
            </p>
          </div>
          {userProfile && (
            <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-[#0F294A] tabular-nums">
              <span>Level {userProfile.level}</span>
              <span aria-hidden="true">·</span>
              <span>{userProfile.xp} XP</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-amber-700">
                <Flame className="h-3.5 w-3.5" />
                {userProfile.streakDays} hari beruntun
              </span>
            </div>
          )}
        </div>

        {/* Daily Challenge Banner */}
        <section className="flex flex-col justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50/60 p-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold text-amber-800">Tantangan Harian EduZone</p>
            <h2 className="mt-1 font-serif text-xl font-bold text-[#0F294A]">
              Raih Akurasi 100% di Kata Baku Challenge
            </h2>
            <p className="mt-1 text-sm text-slate-700">
              Selesaikan tantangan ejaan resmi hari ini untuk membuka lencana Akurasi Sempurna dan tambahan XP.
            </p>
          </div>
          <button
            type="button"
            onClick={() => openGameInstructions(GAME_CATALOG[4])}
            className="rounded-xl bg-[#0F294A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#163A6B] whitespace-nowrap shrink-0"
          >
            Mainkan Tantangan
          </button>
        </section>

        {/* 8 Games Grid */}
        <section
          aria-label="Daftar 8 permainan kosakata"
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {GAME_CATALOG.map((g, idx) => (
            <div
              key={g.gameType}
              data-testid={`game-card-${g.gameType}`}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-blue-300"
            >
              <div>
                <p className="font-mono text-xs font-semibold text-blue-700 tabular-nums">
                  0{idx + 1}. {g.hasTimer ? `${g.timerSeconds} detik` : 'Tanpa batas waktu'}
                </p>
                <h2 className="mt-1.5 font-serif text-lg font-bold text-[#0F294A]">{g.title}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{g.subtitle}</p>
              </div>
              <button
                type="button"
                data-testid={`play-game-${g.gameType}`}
                onClick={() => openGameInstructions(g)}
                className="mt-5 w-full rounded-xl bg-[#0F294A] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#163A6B]"
              >
                Mainkan
              </button>
            </div>
          ))}
        </section>

        {/* Recent History */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <History className="h-5 w-5 text-blue-700" />
              <h2 className="font-serif text-xl font-bold text-[#0F294A]">
                Riwayat Permainan Terakhir
              </h2>
            </div>
            <span className="text-xs text-slate-500">
              {historySource === 'supabase' ? 'Tersinkronisasi ke Akun' : 'Tersimpan di Peramban'}
            </span>
          </div>

          {historyList.length === 0 ? (
            <p className="mt-3 text-sm text-slate-600">
              Belum ada riwayat permainan. Selesaikan satu sesi untuk mencatat skor pertamamu.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500">
                    <th className="py-2 pr-3">Permainan</th>
                    <th className="py-2 pr-3">Tingkat</th>
                    <th className="py-2 pr-3 text-right">Skor</th>
                    <th className="py-2 pr-3 text-right">Benar</th>
                    <th className="py-2 pr-3 text-right">XP</th>
                    <th className="py-2 text-right">Waktu</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {historyList.slice(0, 8).map((item) => {
                    const cfg = getGameConfig(item.gameType);
                    return (
                      <tr key={item.id}>
                        <td className="py-2.5 pr-3 font-medium text-[#0F294A]">
                          {item.gameTitle || cfg.title}
                        </td>
                        <td className="py-2.5 pr-3 text-xs text-slate-600">{item.difficulty}</td>
                        <td className="py-2.5 pr-3 text-right font-mono font-semibold text-[#0F294A] tabular-nums">
                          {item.score} / {item.maxScore || 100}
                        </td>
                        <td className="py-2.5 pr-3 text-right text-slate-600 tabular-nums">
                          {item.correctCount}/{item.totalQuestions} ({item.accuracyPercent}%)
                        </td>
                        <td className="py-2.5 pr-3 text-right font-semibold text-emerald-700 tabular-nums">
                          +{item.xpEarned} XP
                        </td>
                        <td className="py-2.5 text-right text-xs text-slate-500">
                          {new Date(item.completedAt).toLocaleDateString('id-ID', {
                            day: '2-digit',
                            month: 'short',
                          })}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Leaderboard & Badges */}
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-amber-600" />
              <h2 className="font-serif text-xl font-bold text-[#0F294A]">Papan Peringkat</h2>
            </div>

            {leaderboardError ? (
              <p className="mt-4 text-sm text-red-700">{leaderboardError}</p>
            ) : leaderboard.length === 0 ? (
              <p className="mt-4 text-sm text-slate-600">
                Belum ada peserta di papan peringkat. Selesaikan permainan dengan akun terdaftar untuk mencatat skor pertamamu.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs text-slate-500">
                      <th className="py-2 pr-3">Peringkat</th>
                      <th className="py-2 pr-3">Nama</th>
                      <th className="py-2 pr-3 text-right">Level</th>
                      <th className="py-2 text-right">Total XP</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {leaderboard.map((row) => (
                      <tr key={`${row.rank}-${row.displayName}`}>
                        <td className="py-2.5 pr-3 font-mono font-semibold text-[#0F294A] tabular-nums">
                          #{row.rank}
                        </td>
                        <td className="py-2.5 pr-3 font-medium text-slate-800">{row.displayName}</td>
                        <td className="py-2.5 pr-3 text-right text-slate-600 tabular-nums">
                          Lv. {row.level}
                        </td>
                        <td className="py-2.5 text-right font-semibold text-blue-700 tabular-nums">
                          {row.xp} XP
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-emerald-700" />
              <h2 className="font-serif text-xl font-bold text-[#0F294A]">Lencana Pencapaianmu</h2>
            </div>
            {userProfile && userProfile.badges.length > 0 ? (
              <ul className="mt-4 space-y-3">
                {userProfile.badges.map((b) => (
                  <li key={b.code} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                    <p className="text-sm font-semibold text-[#0F294A]">{b.title}</p>
                    <p className="mt-0.5 text-xs text-slate-600">{b.description}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-slate-600">
                Selesaikan satu sesi permainan untuk membuka lencana pertamamu.
              </p>
            )}
          </section>
        </div>
      </div>
    );
  }

  // ============================================================================
  // 2. INSTRUCTIONS & DIFFICULTY SELECTION VIEW
  // ============================================================================
  if (stage === 'instructions' && selectedGame) {
    return (
      <div className="mx-auto max-w-2xl space-y-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <button
          type="button"
          onClick={returnToHub}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0F294A]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Daftar Permainan</span>
        </button>

        <div>
          <p className="text-xs font-semibold text-blue-700">
            {selectedGame.hasTimer
              ? `Mode Berwaktu (${selectedGame.timerSeconds} detik)`
              : 'Mode Santai (Tanpa batas waktu)'}
          </p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-[#0F294A]">{selectedGame.title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">{selectedGame.instructions}</p>
        </div>

        <div className="grid grid-cols-3 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-center">
          <div>
            <p className="text-xs text-slate-500">Jumlah Soal</p>
            <p className="mt-0.5 text-sm font-bold text-[#0F294A] tabular-nums">
              {selectedGame.questionsPerSession} Soal
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Skor Benar</p>
            <p className="mt-0.5 text-sm font-bold text-[#0F294A] tabular-nums">
              +{selectedGame.pointsPerCorrect} / Soal
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Skor Maksimal</p>
            <p className="mt-0.5 text-sm font-bold text-emerald-700 tabular-nums">
              {selectedGame.maxScore} Poin
            </p>
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold text-slate-600">Pilih Tingkat Kesulitan:</p>
          <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {DIFFICULTY_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setDifficulty(opt.value)}
                className={`rounded-xl border p-3 text-left transition-colors ${
                  difficulty === opt.value
                    ? 'border-[#0F294A] bg-[#0F294A] text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100'
                }`}
              >
                <p className="text-sm font-semibold">{opt.label}</p>
                <p
                  className={`mt-0.5 text-[11px] leading-snug ${
                    difficulty === opt.value ? 'text-slate-200' : 'text-slate-500'
                  }`}
                >
                  {opt.desc}
                </p>
              </button>
            ))}
          </div>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="space-y-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
          >
            <p>{errorMsg}</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => startGame(selectedGame, difficulty)}
                className="rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-800 hover:bg-red-100"
              >
                Coba Muat Ulang
              </button>
              {isAdminAuthorized && onOpenAdminGames && (
                <button
                  type="button"
                  onClick={onOpenAdminGames}
                  className="rounded-lg bg-[#0F294A] px-3 py-1.5 text-xs font-semibold text-white"
                >
                  Kelola Soal di Admin
                </button>
              )}
            </div>
          </div>
        )}

        <button
          type="button"
          data-testid="start-game-btn"
          disabled={starting}
          onClick={() => startGame(selectedGame, difficulty)}
          className="w-full rounded-xl bg-[#0F294A] px-6 py-3 text-sm font-semibold text-white hover:bg-[#163A6B] disabled:opacity-50"
        >
          {starting ? 'Menyiapkan 10 Soal...' : `Mulai Permainan (${difficulty})`}
        </button>
      </div>
    );
  }

  // ============================================================================
  // 3. ACTIVE GAMEPLAY VIEW (ALL 8 GAMES)
  // ============================================================================
  if (stage === 'playing' && selectedGame && currentQuestion) {
    const currentAnswer = answers[currentQuestion.id] || '';
    const isEvaluated = Boolean(currentEvaluation);
    const isLast = currentIndex === questions.length - 1;
    const isTimeExpired = Boolean(timerSnap?.isExpired);
    const interactionLocked = isEvaluated || Boolean(validatingId) || isTimeExpired || submitting;
    const maxPossibleScore = questions.length * selectedGame.pointsPerCorrect;

    const placedIndices = placedTileIndicesMap[currentQuestion.id] || [];
    const tileOrder =
      tileOrderMap[currentQuestion.id] ||
      (currentQuestion.scrambledLetters || []).map((_, idx) => idx);
    const hintOpen = Boolean(hintOpenMap[currentQuestion.id]);
    const retryVer = imgRetryCountMap[currentQuestion.id] || 0;
    const activeImageSrc = currentQuestion.imageUrl
      ? retryVer > 0
        ? `${currentQuestion.imageUrl}${currentQuestion.imageUrl.includes('?') ? '&' : '?'}retry=${retryVer}`
        : currentQuestion.imageUrl
      : '';

    return (
      <div className="mx-auto max-w-3xl space-y-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-8">
        {/* Session Header */}
        <div className="space-y-3 border-b border-slate-100 pb-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-blue-700">
                {selectedGame.title} · {difficulty}
                {difficulty === 'Progresif' ? ` (${currentQuestion.difficulty})` : ''}
              </p>
              <p className="mt-0.5 text-sm font-semibold text-[#0F294A] tabular-nums">
                Soal {currentIndex + 1} dari {questions.length}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div
                data-testid="live-score"
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-900 tabular-nums"
              >
                <Sparkles className="h-3.5 w-3.5 text-emerald-700" />
                <span>
                  Skor: {liveScore} / {maxPossibleScore}
                </span>
              </div>

              {timerSnap ? (
                <div
                  data-testid="game-timer"
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-sm font-semibold tabular-nums ${
                    timerSnap.isExpired
                      ? 'border-red-300 bg-red-100 text-red-900'
                      : timerSnap.isLowTime
                        ? 'animate-pulse border-red-300 bg-red-50 text-red-800'
                        : 'border-amber-200 bg-amber-50 text-amber-900'
                  }`}
                >
                  <Clock className="h-4 w-4" />
                  <span>{timerSnap.formatted}</span>
                </div>
              ) : (
                <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600">
                  <Clock className="h-3.5 w-3.5" />
                  <span>Tanpa batas waktu</span>
                </div>
              )}

              <button
                type="button"
                onClick={() => setConfirmExitOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Keluar</span>
              </button>
            </div>
          </div>

          {/* 10-step Progress Strip */}
          <div className="grid grid-cols-10 gap-1.5" aria-label="Progres soal sesi">
            {questions.map((q, idx) => {
              const ev = evaluatedMap[q.id];
              const isCur = idx === currentIndex;
              const cls = ev
                ? ev.isCorrect
                  ? 'bg-emerald-600'
                  : 'bg-red-500'
                : isCur
                  ? 'bg-[#0F294A]'
                  : 'bg-slate-200';
              return (
                <div
                  key={q.id}
                  className={`h-1.5 rounded-full transition-colors ${cls}`}
                />
              );
            })}
          </div>
        </div>

        {/* Game 02: Tebak Kata dari Gambar */}
        {currentQuestion.imageUrl && (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
            {!imgFailedMap[currentQuestion.id] ? (
              <img
                src={activeImageSrc}
                alt={
                  currentQuestion.imageAltText ||
                  'Ilustrasi edukatif kosakata Bahasa Indonesia'
                }
                referrerPolicy="no-referrer"
                onError={() =>
                  setImgFailedMap((prev) => ({ ...prev, [currentQuestion.id]: true }))
                }
                className="mx-auto max-h-72 w-full object-contain bg-white p-2"
              />
            ) : (
              <div className="flex h-48 flex-col items-center justify-center gap-2 p-4 text-center text-slate-600">
                <ImageOff className="h-8 w-8 text-slate-400" />
                <p className="text-xs">Ilustrasi belum berhasil dimuat.</p>
                <button
                  type="button"
                  onClick={() => {
                    setImgRetryCountMap((prev) => ({
                      ...prev,
                      [currentQuestion.id]: (prev[currentQuestion.id] || 0) + 1,
                    }));
                    setImgFailedMap((prev) => ({ ...prev, [currentQuestion.id]: false }));
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F294A] hover:bg-slate-100"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Muat Ulang Gambar</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Game 08 (and optional context): Paragraph with highlighted target word */}
        {currentQuestion.contextText && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-800 sm:text-base">
            {currentQuestion.gameType === 'tebak_paragraf'
              ? renderHighlightedParagraph(
                  currentQuestion.contextText,
                  currentQuestion.highlightedWord
                )
              : currentQuestion.contextText}
          </div>
        )}

        {/* Question Prompt (with inline blank indicator for Lengkapi Kalimat) */}
        <h2 className="font-serif text-xl font-bold leading-snug text-[#0F294A] sm:text-2xl">
          {currentQuestion.gameType === 'lengkapi_kalimat'
            ? renderClozePrompt(currentQuestion.prompt, currentAnswer, currentEvaluation)
            : currentQuestion.prompt}
        </h2>

        {/* GAME 06: SUSUN HURUF WORD BUILDER */}
        {currentQuestion.gameType === 'susun_huruf' ? (
          <div className="space-y-4">
            {/* Answer Slots Zone (supports click-to-remove & drag-drop reorder) */}
            <div>
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-600">
                  Susun Huruf Jawaban ({placedIndices.length} /{' '}
                  {currentQuestion.scrambledLetters?.length || 0} huruf):
                </p>
                {currentQuestion.hintText && (
                  <button
                    type="button"
                    onClick={() =>
                      setHintOpenMap((prev) => ({
                        ...prev,
                        [currentQuestion.id]: !prev[currentQuestion.id],
                      }))
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                  >
                    <HelpCircle className="h-3.5 w-3.5" />
                    <span>{hintOpen ? 'Tutup Petunjuk' : 'Petunjuk'}</span>
                  </button>
                )}
              </div>

              {hintOpen && currentQuestion.hintText && (
                <div className="mt-2 rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-950">
                  <span className="font-semibold">Petunjuk:</span> {currentQuestion.hintText} (
                  {currentQuestion.scrambledLetters?.length || 0} huruf)
                </div>
              )}

              <div
                data-testid="susun-answer-tray"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (!dragPayload || interactionLocked) return;
                  if (dragPayload.kind === 'pool') {
                    handlePlaceTile(currentQuestion, dragPayload.index);
                  }
                  setDragPayload(null);
                }}
                className="mt-2 flex min-h-[64px] flex-wrap items-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/80 p-3"
              >
                {placedIndices.length === 0 ? (
                  <span className="text-xs text-slate-400">
                    Klik atau seret ubin huruf di bawah (atau ketik langsung di papan ketik)...
                  </span>
                ) : (
                  placedIndices.map((poolIdx, slotPos) => {
                    const ch = currentQuestion.scrambledLetters?.[poolIdx] || '';
                    return (
                      <button
                        key={`slot-${slotPos}-${poolIdx}`}
                        type="button"
                        disabled={interactionLocked}
                        draggable={!interactionLocked}
                        onDragStart={() => setDragPayload({ kind: 'slot', index: slotPos })}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          if (!dragPayload || interactionLocked) return;
                          if (dragPayload.kind === 'slot' && dragPayload.index !== slotPos) {
                            const next = [...placedIndices];
                            const [moved] = next.splice(dragPayload.index, 1);
                            next.splice(slotPos, 0, moved);
                            updateSusunPlaced(currentQuestion, next);
                          } else if (
                            dragPayload.kind === 'pool' &&
                            !placedIndices.includes(dragPayload.index)
                          ) {
                            const next = [...placedIndices];
                            next.splice(slotPos, 0, dragPayload.index);
                            updateSusunPlaced(currentQuestion, next);
                          }
                          setDragPayload(null);
                        }}
                        onClick={() => handleRemovePlacedSlot(currentQuestion, slotPos)}
                        aria-label={`Keluarkan huruf ${ch} dari posisi ${slotPos + 1}`}
                        className={`h-11 w-11 rounded-xl border-2 font-mono text-lg font-bold transition-colors ${
                          isEvaluated
                            ? currentEvaluation?.isCorrect
                              ? 'border-emerald-500 bg-emerald-100 text-emerald-900'
                              : 'border-red-400 bg-red-100 text-red-900'
                            : 'border-[#0F294A] bg-white text-[#0F294A] hover:bg-red-50'
                        }`}
                      >
                        {ch}
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Available Scrambled Letter Pool */}
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (!dragPayload || interactionLocked) return;
                if (dragPayload.kind === 'slot') {
                  handleRemovePlacedSlot(currentQuestion, dragPayload.index);
                }
                setDragPayload(null);
              }}
              className="space-y-2"
            >
              <p className="text-xs font-semibold text-slate-600">Ubin Huruf Tersedia:</p>
              <div className="flex flex-wrap gap-2">
                {tileOrder.map((poolIdx) => {
                  const ch = currentQuestion.scrambledLetters?.[poolIdx] || '';
                  const isUsed = placedIndices.includes(poolIdx);
                  return (
                    <button
                      key={`pool-${poolIdx}-${ch}`}
                      type="button"
                      disabled={interactionLocked || isUsed}
                      draggable={!interactionLocked && !isUsed}
                      onDragStart={() => setDragPayload({ kind: 'pool', index: poolIdx })}
                      onClick={() => handlePlaceTile(currentQuestion, poolIdx)}
                      aria-label={`Pilih huruf ${ch}`}
                      className={`h-11 w-11 rounded-xl border font-mono text-lg font-bold transition-all ${
                        isUsed
                          ? 'border-slate-200 bg-slate-100 text-slate-300'
                          : 'border-slate-300 bg-slate-50 text-[#0F294A] hover:border-blue-500 hover:bg-blue-50 active:scale-95'
                      }`}
                    >
                      {ch}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Susun Huruf Action Controls */}
            {!isEvaluated && (
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={interactionLocked}
                  onClick={() => handleReshuffleSusunPool(currentQuestion)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  <Shuffle className="h-3.5 w-3.5" />
                  <span>Acak Ulang</span>
                </button>
                <button
                  type="button"
                  disabled={interactionLocked || placedIndices.length === 0}
                  onClick={() => handleResetSusun(currentQuestion)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Ulangi</span>
                </button>
                <button
                  type="button"
                  data-testid="submit-susun-btn"
                  disabled={interactionLocked || currentAnswer.trim().length < 3}
                  onClick={() => submitSingleAnswer(currentQuestion, currentAnswer)}
                  className="ml-auto rounded-xl bg-[#0F294A] px-5 py-2 text-xs font-semibold text-white hover:bg-[#163A6B] disabled:opacity-40"
                >
                  {validatingId === currentQuestion.id ? 'Memeriksa...' : 'Periksa Jawaban'}
                </button>
              </div>
            )}
          </div>
        ) : (
          /* MULTIPLE CHOICE / IMAGE / SYNONYM / ANTONYM / KATA BAKU / CLOZE / PARAGRAPH */
          <div className="grid gap-3">
            {currentQuestion.options.map((opt, optIdx) => {
              const isSelected = currentAnswer === opt;
              const isCorrectOption =
                isEvaluated &&
                currentEvaluation?.correctAnswer.toLowerCase() === opt.toLowerCase();
              const isWrongSelected =
                isEvaluated && isSelected && !currentEvaluation?.isCorrect;

              let btnStyle =
                'border-slate-200 bg-white text-slate-800 hover:border-blue-300 hover:bg-slate-50';
              if (isEvaluated) {
                if (isCorrectOption) {
                  btnStyle = 'border-emerald-500 bg-emerald-50 font-semibold text-emerald-950';
                } else if (isWrongSelected) {
                  btnStyle = 'border-red-400 bg-red-50 font-semibold text-red-900';
                } else {
                  btnStyle = 'border-slate-200 bg-slate-50/60 text-slate-500';
                }
              } else if (isSelected) {
                btnStyle = 'border-[#0F294A] bg-blue-50 font-semibold text-[#0F294A]';
              }

              return (
                <button
                  key={`${opt}-${optIdx}`}
                  type="button"
                  data-testid={`option-${optIdx}`}
                  disabled={interactionLocked}
                  onClick={() => submitSingleAnswer(currentQuestion, opt)}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left text-sm transition-colors ${btnStyle}`}
                >
                  <span>
                    <span className="mr-2 font-mono text-xs font-semibold text-slate-400">
                      {String.fromCharCode(65 + optIdx)}.
                    </span>
                    {opt}
                  </span>
                  {isEvaluated && isCorrectOption && (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                  )}
                  {isEvaluated && isWrongSelected && (
                    <XCircle className="h-4 w-4 shrink-0 text-red-600" />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Immediate Feedback & Explanation */}
        {isEvaluated && currentEvaluation && (
          <div
            data-testid="immediate-feedback"
            role="status"
            className={`rounded-xl border p-4 text-sm ${
              currentEvaluation.isCorrect
                ? 'border-emerald-200 bg-emerald-50/70 text-emerald-950'
                : 'border-red-200 bg-red-50/70 text-red-950'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {currentEvaluation.isCorrect ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
              ) : (
                <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
              )}
              <div className="space-y-1">
                <p className="font-semibold">
                  {currentEvaluation.isCorrect
                    ? `Tepat! +${currentEvaluation.pointsAwarded} poin`
                    : `Kurang tepat · Jawaban benar: ${currentEvaluation.correctAnswer}`}
                </p>
                <p className="text-slate-700">{currentEvaluation.explanation}</p>
                {autoAdvancing && (
                  <p className="text-xs font-medium text-blue-700">
                    Melanjutkan ke soal berikutnya...
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <p>{errorMsg}</p>
          </div>
        )}

        {/* Bottom Navigation */}
        <div className="flex items-center justify-between border-t border-slate-100 pt-4">
          <button
            type="button"
            disabled={currentIndex === 0 || submitting}
            onClick={() => {
              clearAutoAdvance();
              setCurrentIndex((i) => Math.max(0, i - 1));
            }}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 disabled:opacity-40"
          >
            Sebelumnya
          </button>

          {!isLast ? (
            <button
              type="button"
              data-testid="next-question-btn"
              disabled={!isEvaluated || submitting}
              onClick={() => {
                clearAutoAdvance();
                setCurrentIndex((i) => Math.min(questions.length - 1, i + 1));
              }}
              className="rounded-xl bg-[#0F294A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#163A6B] disabled:opacity-40"
            >
              Soal Berikutnya
            </button>
          ) : (
            <button
              type="button"
              data-testid="finish-game-btn"
              disabled={!isEvaluated || submitting}
              onClick={finishGameSession}
              className="rounded-xl bg-emerald-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-40"
            >
              {submitting ? 'Menyimpan Skor...' : 'Selesai & Lihat Skor'}
            </button>
          )}
        </div>

        <ConfirmDialog
          open={confirmExitOpen}
          title="Keluar dari Sesi Permainan?"
          message="Progres sesi permainan yang belum selesai tidak akan disimpan ke riwayat skor."
          confirmLabel="Ya, Keluar"
          cancelLabel="Lanjut Bermain"
          tone="danger"
          onConfirm={() => {
            setConfirmExitOpen(false);
            returnToHub();
          }}
          onCancel={() => setConfirmExitOpen(false)}
        />
      </div>
    );
  }

  // ============================================================================
  // 4. RESULTS VIEW
  // ============================================================================
  if (stage === 'results' && selectedGame && result) {
    const maxScore = result.maxScore ?? result.totalQuestions * selectedGame.pointsPerCorrect;

    return (
      <div className="mx-auto max-w-3xl space-y-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="border-b border-slate-100 pb-6">
          <p className="text-xs font-semibold text-emerald-700">
            Hasil Tervalidasi Server · {selectedGame.title} ({result.difficulty})
          </p>
          <h1 data-testid="final-score-heading" className="mt-1 font-serif text-3xl font-bold text-[#0F294A]">
            Skor Akhir: {result.score} / {maxScore}
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            {savedToDatabase
              ? 'Skor, XP, riwayat permainan, dan lencana tersimpan permanen ke akun Supabase Anda.'
              : 'Mode tamu/sesi lokal: hasil tervalidasi di server dan tercatat di riwayat peramban. Masuk ke akun untuk menyinkronkan ke papan peringkat permanen.'}
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <p className="text-xs text-slate-500">Jawaban Benar</p>
              <p className="mt-0.5 text-lg font-bold text-[#0F294A] tabular-nums">
                {result.correctCount} / {result.totalQuestions}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <p className="text-xs text-slate-500">Akurasi</p>
              <p className="mt-0.5 text-lg font-bold text-[#0F294A] tabular-nums">
                {result.accuracyPercent}%
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <p className="text-xs text-slate-500">XP Diperoleh</p>
              <p className="mt-0.5 text-lg font-bold text-emerald-700 tabular-nums">
                +{result.xpEarned} XP
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <p className="text-xs text-slate-500">Level</p>
              <p className="mt-0.5 text-lg font-bold text-blue-700 tabular-nums">
                Lv. {result.level}
              </p>
            </div>
            <div className="col-span-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5 sm:col-span-1">
              <p className="text-xs text-slate-500">Durasi</p>
              <p className="mt-0.5 text-lg font-bold text-slate-800 tabular-nums">
                {formatSecondsDisplay(result.durationSeconds ?? 0)}
              </p>
            </div>
          </div>

          {result.newlyUnlockedBadges.length > 0 && (
            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <p className="text-xs font-semibold text-amber-900">Lencana Baru Terbuka:</p>
              {result.newlyUnlockedBadges.map((b) => (
                <p key={b.code} className="mt-1 text-sm font-semibold text-[#0F294A]">
                  {b.title} — <span className="font-normal text-slate-700">{b.description}</span>
                </p>
              ))}
            </div>
          )}
        </div>

        {/* Per-Question Explanations */}
        <div className="space-y-3">
          <h2 className="text-base font-bold text-[#0F294A]">Pembahasan Jawaban</h2>
          {result.evaluatedAnswers.map((ev, idx) => (
            <div
              key={ev.questionId}
              className={`rounded-xl border p-4 ${
                ev.isCorrect
                  ? 'border-emerald-200 bg-emerald-50/50'
                  : 'border-red-200 bg-red-50/50'
              }`}
            >
              <div className="flex items-start gap-2.5">
                {ev.isCorrect ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                ) : (
                  <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                )}
                <div className="min-w-0 flex-1 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-[#0F294A]">
                      Soal {idx + 1}:{' '}
                      {ev.isCorrect
                        ? 'Benar'
                        : `Salah (Jawabanmu: ${ev.submittedAnswer || 'Tidak dijawab'})`}
                    </p>
                    <span className="font-mono text-xs font-semibold text-slate-600 tabular-nums">
                      +{ev.pointsAwarded ?? (ev.isCorrect ? 10 : 0)} poin
                    </span>
                  </div>
                  {ev.prompt && (
                    <p className="mt-0.5 text-xs text-slate-600">{ev.prompt}</p>
                  )}
                  {!ev.isCorrect && (
                    <p className="mt-1 font-medium text-emerald-800">
                      Jawaban tepat: {ev.correctAnswer}
                    </p>
                  )}
                  <p className="mt-1 text-slate-700">{ev.explanation}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            data-testid="replay-game-btn"
            disabled={starting}
            onClick={() => startGame(selectedGame, difficulty)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0F294A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#163A6B] disabled:opacity-50"
          >
            <RotateCcw className="h-4 w-4" />
            <span>{starting ? 'Menyiapkan...' : 'Main Lagi'}</span>
          </button>
          <button
            type="button"
            data-testid="back-to-hub-btn"
            onClick={returnToHub}
            className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Kembali ke Daftar Permainan
          </button>
        </div>
      </div>
    );
  }

  return null;
};
