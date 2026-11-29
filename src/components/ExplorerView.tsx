import React, { useEffect, useState } from 'react';
import { AlertCircle, Search, Shuffle, TrendingUp } from 'lucide-react';
import { dictionaryService, liveDictionaryService } from '../services/kamusService';
import type { DictionarySearchItem, WordCategory } from '../types/kamus';

interface ExplorerViewProps {
  categories: WordCategory[];
  initialCategory?: string;
  onSelectWord: (slug: string) => void;
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

const CATEGORY_STARTER_QUERIES: Record<string, string> = {
  Pendidikan: 'pendidikan',
  Sains: 'sains',
  Teknologi: 'teknologi',
  Lingkungan: 'ekosistem',
  'Budaya Indonesia': 'budaya',
  Kesehatan: 'kesehatan',
  Sastra: 'sastra',
  Sejarah: 'sejarah',
  Profesi: 'profesi',
  'Kehidupan sehari-hari': 'gotong royong',
  'Emosi dan karakter': 'empati',
};

const CURATED_COLLECTIONS = [
  {
    title: 'Kata Baku Sering Keliru',
    description: 'Kosakata yang kerap salah dieja dalam tulisan resmi maupun percakapan.',
    slugs: ['apotek', 'analisis', 'kualitas', 'nasihat', 'praktik', 'teknologi', 'kreativitas'],
  },
  {
    title: 'Kosakata Karakter & Etika',
    description: 'Kata-kata kunci pembentukan watak, integritas, dan kepedulian sosial.',
    slugs: ['integritas', 'empati', 'santun', 'bijaksana', 'tekun', 'dedikasi'],
  },
  {
    title: 'Nusantara, Alam & Ilmu',
    description: 'Istilah budaya Indonesia, lingkungan hidup, dan metode ilmiah.',
    slugs: ['aksara', 'bhinneka', 'gotong-royong', 'pinisi', 'ekosistem', 'konservasi', 'khatulistiwa'],
  },
];

export const ExplorerView: React.FC<ExplorerViewProps> = ({
  categories,
  initialCategory = 'Semua',
  onSelectWord,
}) => {
  const [selectedLetter, setSelectedLetter] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [filterQuery, setFilterQuery] = useState<string>('');
  const [appliedQuery, setAppliedQuery] = useState<string>('');
  const [items, setItems] = useState<DictionarySearchItem[]>([]);
  const [popularQueries, setPopularQueries] = useState<Array<{ word: string; slug: string }>>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [randomLoading, setRandomLoading] = useState(false);

  useEffect(() => {
    setSelectedCategory(initialCategory || 'Semua');
  }, [initialCategory]);

  useEffect(() => {
    dictionaryService
      .getTrending()
      .then((d) => setPopularQueries(d.popularQueries || []))
      .catch(() => setPopularQueries([]));
  }, []);

  const effectiveLiveQuery =
    appliedQuery.trim() ||
    (selectedLetter ? selectedLetter.toLowerCase() : '') ||
    (selectedCategory !== 'Semua'
      ? CATEGORY_STARTER_QUERIES[selectedCategory] || selectedCategory.toLowerCase()
      : 'karunia');

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setErrorMsg(null);

    // Note: KamusDaring search endpoint works best with >= 2 chars; for single-letter A-Z filter,
    // use `${letter}a` fallback or the letter directly if supported, gracefully handling results.
    const liveQueryParam =
      effectiveLiveQuery.length === 1 ? `${effectiveLiveQuery}a` : effectiveLiveQuery;

    liveDictionaryService
      .search(liveQueryParam, { limit: 12, signal: controller.signal })
      .then((res) => {
        if (res.status === 'error' || res.status === 'rate_limited') {
          setItems([]);
          setErrorMsg(res.message);
          return;
        }
        let nextItems = res.items || [];
        if (selectedLetter && !appliedQuery.trim()) {
          const filteredByInitial = nextItems.filter((item) =>
            item.headword.toLowerCase().startsWith(selectedLetter.toLowerCase())
          );
          if (filteredByInitial.length > 0) {
            nextItems = filteredByInitial;
          }
        }
        setItems(nextItems);
      })
      .catch((err) => {
        if ((err as Error)?.name === 'AbortError') return;
        setItems([]);
        setErrorMsg(
          (err as Error).message ||
            'Layanan kamus sedang tidak dapat dihubungi. Silakan coba kembali.'
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [effectiveLiveQuery, selectedLetter, appliedQuery]);

  const handleRandomWord = async () => {
    setRandomLoading(true);
    setErrorMsg(null);
    try {
      const data = await liveDictionaryService.getRandomEntry();
      if (data.word?.slug) {
        onSelectWord(data.word.slug);
      }
    } catch (err) {
      setErrorMsg(
        (err as Error).message || 'Tidak dapat memuat kata acak saat ini.'
      );
    } finally {
      setRandomLoading(false);
    }
  };

  const handleFilterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAppliedQuery(filterQuery.trim());
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#0F294A]">Jelajahi Kata</h1>
          <p className="mt-1 text-sm text-slate-600">
            Telusuri kosakata secara langsung dari sumber kamus daring berdasarkan kata kunci, awalan huruf A–Z, topik pemantik, dan koleksi tematik pilihan.
          </p>
        </div>
        <button
          type="button"
          onClick={handleRandomWord}
          disabled={randomLoading}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0F294A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#163A6B] disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          <Shuffle className="h-4 w-4 text-amber-300" />
          <span>{randomLoading ? 'Memilih...' : 'Kata Acak'}</span>
        </button>
      </div>

      {/* Filters Panel */}
      <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5">
        <form onSubmit={handleFilterSubmit} className="flex flex-col gap-2.5 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              aria-label="Cari kata dalam menu Jelajahi Kata"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              placeholder="Ketik kata dasar atau kata turunan untuk dijelajahi..."
              className="h-10 w-full rounded-xl border border-slate-300 bg-slate-50 pl-10 pr-4 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="h-10 rounded-xl bg-[#0F294A] px-5 text-xs font-semibold text-white hover:bg-[#163A6B] whitespace-nowrap"
          >
            Telusuri
          </button>
          {(appliedQuery || selectedLetter || selectedCategory !== 'Semua') && (
            <button
              type="button"
              onClick={() => {
                setFilterQuery('');
                setAppliedQuery('');
                setSelectedLetter('');
                setSelectedCategory('Semua');
              }}
              className="h-10 rounded-xl border border-slate-300 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Reset Filter
            </button>
          )}
        </form>

        <div>
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-700">Telusuri Abjad A–Z</h2>
            {selectedLetter && (
              <button
                type="button"
                onClick={() => setSelectedLetter('')}
                className="text-xs font-semibold text-blue-700 hover:underline"
              >
                Reset Huruf
              </button>
            )}
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {ALPHABET.map((letter) => {
              const active = selectedLetter === letter;
              return (
                <button
                  key={letter}
                  type="button"
                  onClick={() => {
                    setSelectedLetter(active ? '' : letter);
                    setAppliedQuery('');
                  }}
                  className={`h-9 w-9 rounded-lg text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#0F294A] text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {letter}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-700">Topik Pemantik Pencarian</h2>
            <span className="text-xs text-slate-500">
              Menampilkan kata kunci tematik langsung dari KamusDaring
            </span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('Semua');
                setAppliedQuery('');
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                selectedCategory === 'Semua'
                  ? 'bg-[#0F294A] text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              Kata Pilihan Umum
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.name);
                  setSelectedLetter('');
                  setAppliedQuery('');
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  selectedCategory === cat.name
                    ? 'bg-[#0F294A] text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{errorMsg}</p>
        </div>
      )}

      {/* Live Search Word Grid */}
      <section aria-label="Daftar kata hasil penelusuran langsung">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
          <span>
            Menampilkan <strong className="text-[#0F294A] tabular-nums">{items.length}</strong>{' '}
            entri langsung
            {selectedLetter ? ` berawalan "${selectedLetter}"` : ''}
            {selectedCategory !== 'Semua' ? ` untuk topik ${selectedCategory}` : ''}
            {appliedQuery ? ` untuk "${appliedQuery}"` : ''}
          </span>
          <span className="text-xs text-slate-500">Sumber: KamusDaring (kamusdaring.web.id)</span>
        </div>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 animate-pulse rounded-xl border border-slate-200 bg-white" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
            <p className="text-sm font-medium text-slate-700">
              Tidak ditemukan entri untuk kombinasi filter ini pada sumber kamus yang sedang digunakan.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedLetter('');
                setSelectedCategory('Semua');
                setFilterQuery('');
                setAppliedQuery('');
              }}
              className="mt-3 text-sm font-semibold text-blue-700 hover:underline"
            >
              Tampilkan Kata Pilihan
            </button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <button
                key={item.slug}
                type="button"
                onClick={() => onSelectWord(item.slug)}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-blue-300 hover:bg-slate-50"
              >
                <div>
                  <p className="text-xs text-slate-500">
                    {item.syllables || item.match}
                    {item.note ? ` · ${item.note}` : ''}
                  </p>
                  <h3 className="mt-1 font-serif text-xl font-bold text-[#0F294A]">
                    {item.headword}
                  </h3>
                  {item.preview && (
                    <p className="mt-2 line-clamp-2 text-sm text-slate-600">{item.preview}</p>
                  )}
                </div>
                <p className="mt-3 text-xs font-semibold text-blue-700">Buka entri kamus &rarr;</p>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Curated Popular & Thematic Collections */}
      <div className="grid gap-8 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-blue-700" />
            <h2 className="font-serif text-xl font-bold text-[#0F294A]">Kosakata Populer</h2>
          </div>
          {popularQueries.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">Belum ada daftar kata populer.</p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {popularQueries.map((pq, idx) => (
                <li key={pq.slug} className="py-2.5">
                  <button
                    type="button"
                    onClick={() => onSelectWord(pq.slug)}
                    className="flex w-full items-center justify-between text-left hover:text-blue-700"
                  >
                    <span className="text-sm font-semibold text-slate-800">
                      <span className="mr-2 font-mono text-xs text-slate-400 tabular-nums">
                        0{idx + 1}.
                      </span>
                      {pq.word}
                    </span>
                    <span className="text-xs text-blue-700">Lihat entri</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="space-y-4 lg:col-span-7">
          <h2 className="font-serif text-xl font-bold text-[#0F294A]">Koleksi Kosakata Pilihan</h2>
          {CURATED_COLLECTIONS.map((col) => (
            <div key={col.title} className="rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="text-base font-semibold text-[#0F294A]">{col.title}</h3>
              <p className="mt-1 text-sm text-slate-600">{col.description}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {col.slugs.map((slug) => (
                  <button
                    key={slug}
                    type="button"
                    onClick={() => onSelectWord(slug)}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-[#0F294A] hover:border-blue-300 hover:bg-blue-50"
                  >
                    {slug.replace(/-/g, ' ')}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
};
