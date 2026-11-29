import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  Copy,
  ExternalLink,
  RefreshCw,
  Send,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Trash2,
} from 'lucide-react';
import { aiService } from '../services/kamusService';
import { ConfirmDialog } from './ConfirmDialog';
import type { AiChatMessage, AiExplanationMode } from '../types/kamus';

interface AiAssistantViewProps {
  initialPrompt?: string;
  accessToken?: string | null;
  onClearInitialPrompt?: () => void;
}

const EXPLANATION_MODES: AiExplanationMode[] = [
  'Bahasa sederhana',
  'Tingkat SD',
  'Tingkat SMP',
  'Tingkat SMA',
  'Tingkat mahasiswa',
  'Profesional',
];

const SUGGESTED_QUESTIONS = [
  'Jelaskan arti kata karunia dan berikan contoh penggunaannya dalam kalimat.',
  'Apa perbedaan sinonim kata "pintar" dan "bijaksana" beserta contohnya?',
  'Apa makna idiom "banting tulang" dan bagaimana penggunaannya dalam kalimat?',
  'Jelaskan makna peribahasa "bagai ilmu padi, makin berisi makin merunduk".',
  'Mengapa "apotek" dan "praktik" yang baku, bukan "apotik" dan "praktek"?',
  'Apa antonim kata "optimis" dan "transparan" beserta contoh penggunaannya?',
];

interface ParsedAiSections {
  dictionaryDef?: string;
  aiExplanation?: string;
  aiExamples?: string;
}

function parseAiStructuredReply(text: string): ParsedAiSections | null {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  let activeKey: keyof ParsedAiSections | null = null;
  const buckets: Record<keyof ParsedAiSections, string[]> = {
    dictionaryDef: [],
    aiExplanation: [],
    aiExamples: [],
  };
  const preamble: string[] = [];

  for (const line of lines) {
    const cleanedHeading = line
      .trim()
      .replace(/^(?:\d+\.\s*|[-*•]\s*|#+\s*)+/, '')
      .replace(/[*_`~]/g, '')
      .replace(/[:\-\s]+$/, '')
      .trim()
      .toUpperCase();

    if (cleanedHeading === 'DEFINISI SUMBER KAMUS') {
      activeKey = 'dictionaryDef';
      continue;
    }
    if (cleanedHeading === 'PENJELASAN AI') {
      activeKey = 'aiExplanation';
      continue;
    }
    if (cleanedHeading === 'CONTOH KALIMAT BUATAN AI') {
      activeKey = 'aiExamples';
      continue;
    }

    if (activeKey) {
      buckets[activeKey].push(line);
    } else if (line.trim()) {
      preamble.push(line);
    }
  }

  const dictionaryDef = buckets.dictionaryDef.join('\n').trim();
  const aiExplanation = buckets.aiExplanation.join('\n').trim();
  const aiExamples = buckets.aiExamples.join('\n').trim();

  const populatedCount = [dictionaryDef, aiExplanation, aiExamples].filter(Boolean).length;
  if (populatedCount < 2 || preamble.length > 0) {
    return null;
  }

  return {
    dictionaryDef: dictionaryDef || undefined,
    aiExplanation: aiExplanation || undefined,
    aiExamples: aiExamples || undefined,
  };
}

export const AiAssistantView: React.FC<AiAssistantViewProps> = ({
  initialPrompt = '',
  accessToken,
  onClearInitialPrompt,
}) => {
  const [mode, setMode] = useState<AiExplanationMode>('Bahasa sederhana');
  const [messages, setMessages] = useState<AiChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  useEffect(() => {
    if (initialPrompt) {
      setInput(initialPrompt);
      onClearInitialPrompt?.();
    }
  }, [initialPrompt, onClearInitialPrompt]);

  useEffect(() => {
    let active = true;
    setHistoryLoading(true);
    aiService
      .getHistory(accessToken)
      .then((res) => {
        if (!active || !res.messages) return;
        const reconstructed: AiChatMessage[] = [];
        for (const item of res.messages) {
          reconstructed.push({
            id: `${item.id}-u`,
            role: 'user',
            content: item.userMessage,
            mode: item.mode,
            createdAt: item.createdAt,
          });
          reconstructed.push({
            id: item.id,
            role: 'assistant',
            content: item.assistantResponse,
            mode: item.mode,
            groundedWord: item.groundedWord,
            feedback: item.feedback,
            createdAt: item.createdAt,
          });
        }
        setMessages(reconstructed);
      })
      .catch(() => {
        // Keep chat interactive even if history load is unavailable
      })
      .finally(() => {
        if (active) setHistoryLoading(false);
      });

    return () => {
      active = false;
    };
  }, [accessToken]);

  const sendMessage = async (textToSend: string, isRetry = false) => {
    const clean = textToSend.trim();
    if (!clean || isLoading) return;

    setErrorMsg(null);
    setLastFailedPrompt(null);

    let nextMessages = messages;
    if (!isRetry) {
      const userMsg: AiChatMessage = {
        id: `user-${Date.now()}`,
        role: 'user',
        content: clean,
        mode,
        createdAt: new Date().toISOString(),
      };
      nextMessages = [...messages, userMsg];
      setMessages(nextMessages);
      setInput('');
    }

    setIsLoading(true);

    try {
      const data = await aiService.sendChat(
        {
          message: clean,
          mode,
          history: nextMessages.slice(-6).map((m) => ({
            role: m.role,
            content: m.content,
          })),
        },
        accessToken
      );

      const aiMsg: AiChatMessage = {
        id: data.id || `ai-${Date.now()}`,
        role: 'assistant',
        content: data.reply,
        mode: data.mode || mode,
        groundedWord: data.groundedWord || undefined,
        groundedSourceUrl: data.groundedSourceUrl || undefined,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      setErrorMsg((err as Error).message || 'EduZone AI Bahasa tidak dapat merespons saat ini.');
      setLastFailedPrompt(clean);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleFeedback = async (id: string, feedback: 'helpful' | 'needs_improvement') => {
    const prevMessages = messages;
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, feedback } : m)));
    try {
      await aiService.sendFeedback(id, feedback, accessToken);
    } catch {
      setMessages(prevMessages);
      setErrorMsg('Gagal menyimpan umpan balik ke server.');
    }
  };

  const handleConfirmClearHistory = async () => {
    setConfirmClearOpen(false);
    try {
      await aiService.clearHistory(accessToken);
      setMessages([]);
      setErrorMsg(null);
      setLastFailedPrompt(null);
    } catch (err) {
      setErrorMsg((err as Error).message || 'Gagal membersihkan riwayat percakapan.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-700">
            <Sparkles className="h-4 w-4" />
            <span>Asisten Bahasa Cerdas</span>
          </div>
          <h1 className="mt-1 font-serif text-3xl font-bold text-[#0F294A]">EduZone AI Bahasa</h1>
          <p className="mt-1 text-sm text-slate-600">
            Tanyakan makna kata, perbedaan nuansa, koreksi ejaan, majas, hingga latihan kosakata dengan pemisahan jelas antara definisi sumber kamus dan penjelasan AI.
          </p>
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Bersihkan Percakapan</span>
          </button>
        )}
      </div>

      {/* Mode Penjelasan Selector */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <p className="text-xs font-semibold text-slate-600">Pilih Mode Penjelasan:</p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {EXPLANATION_MODES.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                mode === m
                  ? 'bg-[#0F294A] text-white'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </section>

      {/* Chat Viewport */}
      <section className="rounded-2xl border border-slate-200 bg-white">
        <div className="max-h-[560px] min-h-[300px] space-y-5 overflow-y-auto p-5 sm:p-6">
          {historyLoading ? (
            <div className="space-y-3 py-4">
              <div className="h-16 animate-pulse rounded-xl bg-slate-100" />
              <div className="h-24 animate-pulse rounded-xl bg-slate-100" />
            </div>
          ) : messages.length === 0 ? (
            <div className="space-y-5 py-4">
              <div>
                <h2 className="text-base font-semibold text-[#0F294A]">
                  Pertanyaan yang Sering Diajukan
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Klik salah satu contoh di bawah atau ketik pertanyaan bahasamu sendiri.
                </p>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendMessage(q)}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-left text-sm text-slate-700 transition-colors hover:border-blue-300 hover:bg-white"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => {
              const parsed = msg.role === 'assistant' ? parseAiStructuredReply(msg.content) : null;
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-3xl rounded-2xl px-4 py-3.5 text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-[#0F294A] text-white'
                        : 'border border-slate-200 bg-slate-50 text-slate-800'
                    }`}
                  >
                    {msg.role === 'assistant' && (
                      <div className="mb-3 flex flex-wrap items-center gap-2 border-b border-slate-200 pb-2 text-xs text-slate-500">
                        <span className="font-semibold text-blue-700">
                          Penjelasan EduZone AI Bahasa
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>Mode: {msg.mode}</span>
                        {msg.groundedWord && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium text-emerald-700">
                              Merujuk kamus langsung: &ldquo;{msg.groundedWord}&rdquo;
                            </span>
                          </>
                        )}
                        {msg.groundedSourceUrl && (
                          <a
                            href={msg.groundedSourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-medium text-blue-700 hover:underline"
                          >
                            <span>Sumber Asli</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    )}

                    {parsed ? (
                      <div className="space-y-3">
                        {parsed.dictionaryDef && (
                          <div className="rounded-xl border border-emerald-200 bg-white p-3.5">
                            <p className="mb-1 flex items-center gap-1.5 text-xs font-bold tracking-wide text-emerald-800">
                              <BookOpen className="h-3.5 w-3.5" />
                              <span>DEFINISI SUMBER KAMUS</span>
                            </p>
                            <div className="whitespace-pre-wrap text-slate-800">
                              {parsed.dictionaryDef}
                            </div>
                          </div>
                        )}
                        {parsed.aiExplanation && (
                          <div className="rounded-xl border border-blue-200 bg-blue-50/40 p-3.5">
                            <p className="mb-1 flex items-center gap-1.5 text-xs font-bold tracking-wide text-blue-900">
                              <Sparkles className="h-3.5 w-3.5 text-blue-700" />
                              <span>PENJELASAN AI</span>
                            </p>
                            <div className="whitespace-pre-wrap text-slate-800">
                              {parsed.aiExplanation}
                            </div>
                          </div>
                        )}
                        {parsed.aiExamples && (
                          <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-3.5">
                            <p className="mb-1 text-xs font-bold tracking-wide text-amber-900">
                              CONTOH KALIMAT BUATAN AI
                            </p>
                            <div className="whitespace-pre-wrap text-slate-800">
                              {parsed.aiExamples}
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="whitespace-pre-wrap">{msg.content}</div>
                    )}

                    {msg.role === 'assistant' && (
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-2.5 text-xs text-slate-500">
                        <span>Penjelasan AI disusun oleh Gemini — bukan entri resmi Badan Bahasa/KBBI.</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleCopy(msg.id, msg.content)}
                            className="inline-flex items-center gap-1 rounded px-2 py-1 hover:bg-slate-200/70"
                          >
                            {copiedId === msg.id ? (
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                            <span>{copiedId === msg.id ? 'Tersalin' : 'Salin'}</span>
                          </button>
                          <button
                            type="button"
                            aria-label="Penjelasan membantu"
                            onClick={() => handleFeedback(msg.id, 'helpful')}
                            className={`rounded p-1 hover:bg-slate-200/70 ${
                              msg.feedback === 'helpful' ? 'text-emerald-700' : ''
                            }`}
                          >
                            <ThumbsUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label="Penjelasan perlu diperbaiki"
                            onClick={() => handleFeedback(msg.id, 'needs_improvement')}
                            className={`rounded p-1 hover:bg-slate-200/70 ${
                              msg.feedback === 'needs_improvement' ? 'text-amber-700' : ''
                            }`}
                          >
                            <ThumbsDown className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}

          {isLoading && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
              EduZone AI Bahasa sedang memeriksa sumber kamus dan menyusun penjelasan ({mode})...
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                <p>{errorMsg}</p>
              </div>
              {lastFailedPrompt && (
                <button
                  type="button"
                  onClick={() => sendMessage(lastFailedPrompt, true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-800 hover:bg-red-100 whitespace-nowrap shrink-0"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Coba Lagi</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="border-t border-slate-200 p-4 sm:p-5"
        >
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <label htmlFor="ai-chat-input" className="sr-only">
              Tulis pertanyaan untuk EduZone AI Bahasa
            </label>
            <input
              id="ai-chat-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Tanyakan tentang kata, ejaan, atau kalimat (${mode})...`}
              className="h-11 flex-1 rounded-xl border border-slate-300 bg-slate-50 px-4 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={isLoading || input.trim().length < 2}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#0F294A] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#163A6B] disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              <Send className="h-4 w-4" />
              <span>Kirim</span>
            </button>
          </div>
        </form>
      </section>

      <ConfirmDialog
        open={confirmClearOpen}
        title="Bersihkan Riwayat Percakapan?"
        message="Seluruh tanya jawab EduZone AI Bahasa pada sesi atau akun ini akan dihapus dari layar dan riwayat tersimpan."
        confirmLabel="Ya, Bersihkan"
        cancelLabel="Batal"
        tone="danger"
        onConfirm={handleConfirmClearHistory}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
};
