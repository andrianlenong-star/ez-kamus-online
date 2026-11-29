import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Check,
  Copy,
  ExternalLink,
  Globe,
  Heart,
  Library,
  RefreshCw,
  Search,
  Share2,
  Sparkles,
  Volume2,
} from 'lucide-react';
import type {
  DictionaryEntry,
  DictionaryLookupOutcome,
  DictionarySearchItem,
  SearchHistoryItem,
  VocabularyEntry,
  VocabularyEntryType,
} from '../types/kamus';

const VOCAB_BADGE_LABELS: Record<VocabularyEntryType, string> = {
  synonym: 'Bank Sinonim',
  antonym: 'Bank Antonim',
  proverb: 'Bank Peribahasa',
  idiom: 'Bank Idiom',
};

interface DictionaryViewProps {
  initialQuery: string;
  activeEntry: DictionaryEntry | null;
  searchItems: DictionarySearchItem[];
  bankMatches?: VocabularyEntry[];
  lookupOutcome: DictionaryLookupOutcome | null;
  isLoading: boolean;
  errorMessage: string | null;
  searchHistory: SearchHistoryItem[];
  favoriteSlugs: string[];
  onSearch: (query: string) => void;
  onSelectWord: (slug: string) => void;
  onOpenVocabularyEntry?: (entry: VocabularyEntry) => void;
  onBackToResults: () => void;
  onToggleFavorite: (entry: DictionaryEntry) => void;
  onAskAiAboutWord: (wordText: string) => void;
}

const SAMPLE_WORDS = [
  { label: 'karunia', query: 'karunia' },
  { label: 'hantam', query: 'hantam' },
  { label: 'integritas', query: 'integritas' },
  { label: 'gotong royong', query: 'gotong royong' },
  { label: 'pendidikan', query: 'pendidikan' },
];

export const DictionaryView: React.FC<DictionaryViewProps> = ({
  initialQuery,
  activeEntry,
  searchItems,
  bankMatches = [],
  lookupOutcome,
  isLoading,
  errorMessage,
  searchHistory,
  favoriteSlugs,
  onSearch,
  onSelectWord,
  onOpenVocabularyEntry,
  onBackToResults,
  onToggleFavorite,
  onAskAiAboutWord,
}) => {
  const [queryInput, setQueryInput] = useState(initialQuery);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [shareFeedback, setShareFeedback] = useState(false);
  const [audioNote, setAudioNote] = useState<string | null>(null);

  useEffect(() => {
    setQueryInput(initialQuery);
    setAudioNote(null);
  }, [initialQuery, activeEntry?.slug]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = queryInput.trim();
    if (!cleaned) return;
    onSearch(cleaned);
  };

  const handleSpeak = (entry: DictionaryEntry) => {
    setAudioNote(null);
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(entry.headword);
      utter.lang = 'id-ID';
      utter.rate = 0.92;
      utter.onerror = () => {
        setAudioNote('Sintesis suara pelafalan belum tersedia di perangkat ini.');
      };
      window.speechSynthesis.speak(utter);
    } else {
      setAudioNote('Fitur pelafalan suara tidak didukung oleh peramban ini.');
    }
  };

  const handleCopyDefinition = async (entry: DictionaryEntry) => {
    const sensesText = entry.senses
      .map((s) => `${s.number}. ${s.definition}`)
      .join('\n');
    const text = `${entry.headword} (${entry.wordClasses.join(', ') || 'Kosakata'})\n${sensesText}\nSumber: ${entry.source.displayName} (${entry.source.sourceUrl})`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(entry.slug);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setAudioNote('Tidak dapat menyalin otomatis; izinkan akses clipboard di peramban.');
    }
  };

  const handleShareWord = async (entry: DictionaryEntry) => {
    const url = `${window.location.origin}/kamus/${encodeURIComponent(entry.slug)}`;
    try {
      await navigator.clipboard.writeText(url);
      setShareFeedback(true);
      setTimeout(() => setShareFeedback(false), 1800);
    } catch {
      setAudioNote(`Tautan entri: ${url}`);
    }
  };

  const isFavorite = activeEntry ? favoriteSlugs.includes(activeEntry.slug) : false;
  const activeErrorMessage =
    errorMessage ||
    (lookupOutcome &&
    (lookupOutcome.status === 'error' ||
      lookupOutcome.status === 'rate_limited' ||
      lookupOutcome.status === 'disabled')
      ? lookupOutcome.message
      : null);

  return (
    <div className="space-y-6">
      {/* Live Dictionary Search Bar */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <form onSubmit={handleSearchSubmit} className="flex flex-col gap-3 sm:flex-row" role="search">
          <label htmlFor="kamus-main-search" className="sr-only">
            Cari entri kamus Bahasa Indonesia
          </label>
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              id="kamus-main-search"
              type="search"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder="Cari kata Bahasa Indonesia, imbuhan, atau frasa (mis. karunia, hantam, gotong royong)..."
              className="h-11 w-full rounded-xl border border-slate-300 bg-slate-50 pl-11 pr-4 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none sm:text-base"
            />
          </div>
          <button
            type="submit"
            className="h-11 rounded-xl bg-[#0F294A] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#163A6B] whitespace-nowrap shrink-0"
          >
            Cari di Kamus
          </button>
        </form>

        {searchHistory.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
            <span className="font-medium text-slate-500">Riwayat pencarian:</span>
            {searchHistory.slice(0, 6).map((item, idx) => (
              <button
                key={`${item.query}-${item.searchedAt}-${idx}`}
                type="button"
                onClick={() => {
                  setQueryInput(item.query);
                  onSearch(item.query);
                }}
                className="font-medium text-blue-700 hover:underline"
              >
                {item.query}
              </button>
            ))}
          </div>
        )}
      </section>

      {activeErrorMessage && !activeEntry && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
            <p>{activeErrorMessage}</p>
          </div>
          {(queryInput.trim() || initialQuery.trim()) && (
            <button
              type="button"
              onClick={() => onSearch(queryInput.trim() || initialQuery.trim())}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-red-800 hover:bg-red-100 whitespace-nowrap shrink-0"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Coba Lagi</span>
            </button>
          )}
        </div>
      )}

      {isLoading ? (
        <div className="space-y-3" aria-busy="true">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white p-5"
            />
          ))}
        </div>
      ) : activeEntry ? (
        /* Live Dictionary Entry Detail */
        <article className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <button
              type="button"
              onClick={onBackToResults}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0F294A]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>
                {searchItems.length > 0 ? 'Kembali ke hasil pencarian' : 'Cari kata lain'}
              </span>
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleFavorite(activeEntry)}
                aria-label={
                  isFavorite
                    ? `Hapus ${activeEntry.headword} dari favorit`
                    : `Simpan ${activeEntry.headword} ke favorit`
                }
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  isFavorite
                    ? 'border-red-200 bg-red-50 text-red-700'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Heart
                  className={`h-3.5 w-3.5 ${isFavorite ? 'fill-red-600 text-red-600' : ''}`}
                />
                <span>{isFavorite ? 'Tersimpan' : 'Favorit'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleCopyDefinition(activeEntry)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                {copiedId === activeEntry.slug ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Salin Definisi</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => handleShareWord(activeEntry)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Share2 className="h-3.5 w-3.5" />
                <span>{shareFeedback ? 'Tautan Tersalin' : 'Bagikan'}</span>
              </button>

              <a
                href={activeEntry.source.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-blue-300 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-900 hover:bg-blue-100 whitespace-nowrap"
              >
                <span>Buka Sumber Asli</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {/* Source & Headword Header */}
          <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5 rounded-md border border-blue-200 bg-blue-50 px-2.5 py-0.5 font-semibold text-blue-900">
                  <Globe className="h-3.5 w-3.5 text-blue-700" />
                  <span>{activeEntry.source.displayName}</span>
                </span>
                {!activeEntry.source.isOfficialBadanBahasa && (
                  <span className="rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 font-medium text-amber-900">
                    Bukan layanan resmi Badan Bahasa / KBBI
                  </span>
                )}
                {activeEntry.cacheHit && (
                  <span className="text-slate-500">· Disajikan dari cache sementara</span>
                )}
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-3">
                <h1 className="font-serif text-3xl font-bold text-[#0F294A] sm:text-4xl">
                  {activeEntry.headword}
                </h1>
                <button
                  type="button"
                  onClick={() => handleSpeak(activeEntry)}
                  aria-label={`Putar pelafalan kata ${activeEntry.headword}`}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  <Volume2 className="h-4 w-4 text-blue-700" />
                  <span>Lafalkan</span>
                </button>
              </div>

              <p className="mt-2 font-mono text-sm text-slate-600">
                Pemenggalan: {activeEntry.syllables || activeEntry.headword}
                {activeEntry.pronunciation ? ` · Pelafalan: ${activeEntry.pronunciation}` : ''}
                {activeEntry.wordClasses.length > 0 && (
                  <>
                    {' '}
                    ·{' '}
                    <span className="font-sans font-semibold text-slate-800">
                      {activeEntry.wordClasses.join(', ')}
                    </span>
                  </>
                )}
              </p>

              {(activeEntry.domains.length > 0 ||
                activeEntry.registers.length > 0 ||
                activeEntry.originLanguages.length > 0) && (
                <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
                  {activeEntry.domains.map((dom, idx) => (
                    <span
                      key={`dom-${dom}-${idx}`}
                      className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-slate-700"
                    >
                      Bidang: {dom}
                    </span>
                  ))}
                  {activeEntry.registers.map((reg, idx) => (
                    <span
                      key={`reg-${reg}-${idx}`}
                      className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-slate-700"
                    >
                      Ragam: {reg}
                    </span>
                  ))}
                  {activeEntry.originLanguages.length > 0 && (
                    <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-slate-700">
                      Asal bahasa: {activeEntry.originLanguages.join(', ')}
                    </span>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => onAskAiAboutWord(activeEntry.headword)}
              className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs font-semibold text-blue-900 hover:bg-blue-100 whitespace-nowrap shrink-0"
            >
              <Sparkles className="h-4 w-4 text-blue-700" />
              <span>Tanya EduZone AI Bahasa</span>
            </button>
          </div>

          {activeEntry.correction && (
            <div className="mt-5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-950">
              <span className="font-semibold">
                {activeEntry.correction.type === 'typo'
                  ? 'Koreksi ejaan untuk'
                  : activeEntry.correction.type === 'derived'
                    ? 'Kata dasar rujukan untuk'
                    : 'Bentuk baku rujukan untuk'}
              </span>{' '}
              &ldquo;{activeEntry.correction.input}&rdquo;:{' '}
              <strong>{activeEntry.correction.canonical}</strong>
            </div>
          )}

          {audioNote && (
            <div
              role="status"
              className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs text-blue-900"
            >
              <span>{audioNote}</span>
              <button
                type="button"
                onClick={() => setAudioNote(null)}
                className="font-semibold text-blue-700 hover:underline shrink-0"
              >
                Tutup
              </button>
            </div>
          )}

          {/* Senses / Definitions */}
          <section className="mt-8">
            <h2 className="text-sm font-semibold text-slate-500">Makna &amp; Definisi</h2>
            {activeEntry.senses.length > 0 ? (
              <ol className="mt-3 space-y-4">
                {activeEntry.senses.map((sense, index) => (
                  <li
                    key={`${sense.number}-${index}`}
                    className="border-b border-slate-100 pb-4 last:border-b-0 last:pb-0"
                  >
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 font-mono text-sm font-semibold text-blue-700 tabular-nums">
                        {sense.number || index + 1}.
                      </span>
                      <div className="flex-1 space-y-1.5">
                        {(sense.wordClass || sense.domain) && (
                          <p className="text-xs font-semibold text-slate-500">
                            {sense.wordClass || ''}
                            {sense.wordClass && sense.domain ? ' · ' : ''}
                            {sense.domain || ''}
                          </p>
                        )}
                        <p className="text-base leading-relaxed text-slate-800">
                          {sense.definition}
                        </p>
                        {sense.examples.length > 0 && (
                          <ul className="space-y-1 pt-1">
                            {sense.examples.map((ex, exIdx) => (
                              <li key={exIdx} className="text-sm italic text-slate-600">
                                Contoh: &ldquo;{ex}&rdquo;
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-3 text-sm text-slate-600">
                Sumber kamus tidak menyertakan rincian definisi untuk entri ini.
              </p>
            )}
          </section>

          {/* Root, Etymology, Derived, Compound, and Rhymes */}
          {(activeEntry.rootWord ||
            activeEntry.etymology ||
            activeEntry.relations.length > 0 ||
            activeEntry.rhymes.length > 0) && (
            <div className="mt-8 grid gap-6 border-t border-slate-100 pt-6 md:grid-cols-2">
              {(activeEntry.rootWord || activeEntry.etymology) && (
                <div>
                  <h3 className="text-sm font-semibold text-slate-500">
                    Kata Dasar &amp; Etimologi
                  </h3>
                  {activeEntry.rootWord && (
                    <p className="mt-2 text-sm text-slate-800">
                      <span className="font-medium">Kata dasar:</span>{' '}
                      <button
                        type="button"
                        onClick={() => onSearch(activeEntry.rootWord || '')}
                        className="font-semibold text-blue-700 hover:underline"
                      >
                        {activeEntry.rootWord}
                      </button>
                    </p>
                  )}
                  {activeEntry.etymology && (
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                      <span className="font-medium">Etimologi:</span> {activeEntry.etymology}
                    </p>
                  )}
                </div>
              )}

              {activeEntry.relations.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-slate-500">
                    Kata Turunan, Sinonim, Antonim &amp; Gabungan Kata
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {activeEntry.relations.map((rel, idx) => (
                      <button
                        key={`${rel.slug}-${rel.relation}-${idx}`}
                        type="button"
                        onClick={() => onSelectWord(rel.slug)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-[#0F294A] hover:border-blue-300 hover:bg-blue-50"
                      >
                        <span>{rel.word}</span>
                        {(rel.relation === 'compound' ||
                          rel.relation === 'synonym' ||
                          rel.relation === 'antonym') && (
                          <span className="rounded bg-white px-1 py-0.5 text-[10px] font-semibold text-slate-600">
                            {rel.relation === 'compound'
                              ? 'majemuk'
                              : rel.relation === 'synonym'
                                ? 'sinonim'
                                : 'antonim'}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeEntry.rhymes.length > 0 && (
                <div className="md:col-span-2">
                  <h3 className="text-sm font-semibold text-slate-500">Kata Berima Serupa</h3>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {activeEntry.rhymes.slice(0, 12).map((rhyme, idx) => (
                      <button
                        key={`${rhyme.slug}-${idx}`}
                        type="button"
                        onClick={() => onSelectWord(rhyme.slug)}
                        title={rhyme.syllables ? `Pemenggalan: ${rhyme.syllables}` : undefined}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-[#0F294A]"
                      >
                        {rhyme.headword}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Other search matches if available */}
          {searchItems.length > 1 && (
            <section className="mt-8 border-t border-slate-100 pt-6">
              <h3 className="text-sm font-semibold text-slate-500">
                Hasil Pencarian Lainnya yang Terkait
              </h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {searchItems
                  .filter((item) => item.slug !== activeEntry.slug)
                  .slice(0, 8)
                  .map((item, idx) => (
                    <button
                      key={`${item.slug}-${idx}`}
                      type="button"
                      onClick={() => onSelectWord(item.slug)}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#0F294A] hover:border-blue-300 hover:bg-blue-50"
                    >
                      {item.headword}
                    </button>
                  ))}
              </div>
            </section>
          )}

          {/* Source & Attribution Notice */}
          <footer className="mt-8 space-y-1.5 border-t border-slate-200 pt-4 text-xs leading-relaxed text-slate-500">
            <p>
              <strong>Atribusi Sumber:</strong> {activeEntry.source.displayName} ·{' '}
              <a
                href={activeEntry.source.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-blue-700 underline"
              >
                {activeEntry.source.sourceUrl}
              </a>{' '}
              · Diambil pada {activeEntry.retrievedAt.slice(0, 16).replace('T', ' ')} UTC
              {activeEntry.meta?.source
                ? ` · Referensi: ${activeEntry.meta.source}${
                    activeEntry.meta.version ? ` v${activeEntry.meta.version}` : ''
                  }`
                : ''}
              .
            </p>
            <p>{activeEntry.source.disclaimer}</p>
          </footer>
        </article>
      ) : searchItems.length > 0 ? (
        /* Live Search Results List */
        <section aria-label="Hasil pencarian kamus" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
            <p>
              Menampilkan{' '}
              <strong className="text-[#0F294A] tabular-nums">{searchItems.length}</strong> hasil
              dari sumber kamus langsung
              {initialQuery ? ` untuk "${initialQuery}"` : ''}
            </p>
            <span className="text-xs text-slate-500">
              Sumber: KamusDaring (bukan API resmi KBBI)
            </span>
          </div>

          <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            {searchItems.map((item, idx) => (
              <div
                key={`${item.slug}-${idx}`}
                className="flex flex-col justify-between gap-4 p-5 transition-colors hover:bg-slate-50 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-blue-700">KamusDaring</span>
                    {item.syllables && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">{item.syllables}</span>
                      </>
                    )}
                    {item.note && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{item.note}</span>
                      </>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectWord(item.slug)}
                    className="mt-1 text-left font-serif text-xl font-bold text-[#0F294A] hover:text-blue-700"
                  >
                    {item.headword}
                  </button>
                  {item.preview && (
                    <p className="mt-1 line-clamp-2 text-sm text-slate-600">{item.preview}</p>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onSelectWord(item.slug)}
                    className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#0F294A] hover:bg-slate-100 whitespace-nowrap"
                  >
                    Lihat Entri
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : !initialQuery.trim() ? (
        /* Initial Kamus Prompt */
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-700">
            <BookOpen className="h-4 w-4" />
            <span>Pencarian Kamus Langsung</span>
          </div>
          <h1 className="mt-2 font-serif text-2xl font-bold text-[#0F294A]">
            Telusuri Makna Kata Bahasa Indonesia
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Ketik kata dasar, kata berimbuhan, atau frasa pada kotak pencarian di atas untuk
            menampilkan definisi, pemenggalan suku kata, contoh kalimat, dan kata turunannya secara
            langsung dari sumber kamus daring.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">Contoh pencarian:</span>
            {SAMPLE_WORDS.map((item) => (
              <button
                key={item.query}
                type="button"
                onClick={() => {
                  setQueryInput(item.query);
                  onSearch(item.query);
                }}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#0F294A] hover:border-blue-300 hover:bg-blue-50"
              >
                {item.label}
              </button>
            ))}
          </div>
        </section>
      ) : (
        /* Word Not Found on Live Dictionary Provider */
        <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700">
              <Globe className="h-3.5 w-3.5 text-blue-700" />
              <span>{lookupOutcome?.source?.displayName || 'KamusDaring (kamusdaring.web.id)'}</span>
            </span>
            <h2 className="mt-3 font-serif text-2xl font-bold text-[#0F294A]">
              {lookupOutcome?.message ||
                'Tidak ditemukan entri untuk kata ini pada sumber kamus yang sedang digunakan.'}
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Kata yang dicari: <strong>&ldquo;{initialQuery}&rdquo;</strong>. Periksa kembali ejaan
              atau coba gunakan kata dasar tanpa imbuhan.
            </p>
          </div>

          {lookupOutcome?.suggestions && lookupOutcome.suggestions.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-slate-600">
                Saran kata relevan dari sumber kamus:
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {lookupOutcome.suggestions.map((sug, idx) => (
                  <button
                    key={`${sug.slug}-${idx}`}
                    type="button"
                    onClick={() => onSelectWord(sug.slug)}
                    className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-left text-xs hover:bg-blue-100"
                  >
                    <span className="font-semibold text-blue-900">{sug.headword}</span>
                    {sug.preview && (
                      <span className="ml-1.5 text-slate-600">
                        — {sug.preview.length > 48 ? `${sug.preview.slice(0, 48)}…` : sug.preview}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => onAskAiAboutWord(initialQuery)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0F294A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#163A6B]"
            >
              <Sparkles className="h-4 w-4 text-amber-300" />
              <span>Tanya EduZone AI Bahasa</span>
            </button>
          </div>
        </section>
      )}

      {!isLoading && initialQuery.trim().length >= 2 && bankMatches.length > 0 && (
        <section className="space-y-3 rounded-2xl border border-blue-200 bg-blue-50/40 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#0F294A]">
              <Library className="h-4 w-4 text-blue-700" />
              <span>Kecocokan di Bank Kosakata &amp; Ungkapan ({bankMatches.length})</span>
            </div>
            <span className="text-xs text-slate-500">Sinonim · Antonim · Peribahasa · Idiom</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {bankMatches.slice(0, 4).map((entry) => (
              <div
                key={entry.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4"
              >
                <div>
                  <span className="inline-block rounded border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-800">
                    {VOCAB_BADGE_LABELS[entry.entryType]}
                  </span>
                  <h3 className="mt-1.5 font-serif text-lg font-bold text-[#0F294A]">
                    {entry.headword}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-600">{entry.meaning}</p>
                  {entry.relations.length > 0 && (
                    <p className="mt-1 text-[11px] font-medium text-slate-500">
                      Terkait: {entry.relations.map((r) => r.relatedWord).join(', ')}
                    </p>
                  )}
                </div>
                {onOpenVocabularyEntry && (
                  <button
                    type="button"
                    onClick={() => onOpenVocabularyEntry(entry)}
                    className="mt-3 self-start text-xs font-semibold text-blue-700 hover:underline"
                  >
                    Buka di Bank Kosakata &rarr;
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
