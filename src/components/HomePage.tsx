import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Compass,
  Gamepad2,
  Globe,
  GraduationCap,
  Sparkles,
} from 'lucide-react';
import { QuickSearchBox } from './QuickSearchBox';
import type {
  AppSectionItem,
  DictionaryEntry,
  DictionarySource,
  GameType,
  LearningModuleCode,
  WordCategory,
} from '../types/kamus';
import { LEARNING_MODULE_CATALOG } from '../data/seedLearning';
import { GAME_CATALOG } from '../data/seedGames';

interface HomePageProps {
  dailyEntry: DictionaryEntry | null;
  dailySource?: DictionarySource | null;
  categories: WordCategory[];
  popularQueries: Array<{ word: string; slug: string }>;
  userXp: number;
  userLevel: number;
  favoritesCount: number;
  isGuestUser: boolean;
  onNavigate: (section: AppSectionItem['id'], wordSlug?: string) => void;
  onSearchSubmit: (query: string) => void;
  onSelectCategory: (categoryName: string) => void;
  onSelectLearningModule: (code: LearningModuleCode) => void;
  onSelectGame: (gameType: GameType) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  dailyEntry,
  dailySource,
  categories,
  popularQueries,
  userXp,
  userLevel,
  favoritesCount,
  isGuestUser,
  onNavigate,
  onSearchSubmit,
  onSelectCategory,
  onSelectLearningModule,
  onSelectGame,
}) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  return (
    <div className="space-y-12">
      {/* Hero Section + Shared Live Search + Popular Searches */}
      <section className="overflow-visible rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="grid lg:grid-cols-12 lg:items-stretch">
          <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-7">
            <div>
              <p className="text-sm font-semibold text-blue-700">
                EduZone KAMUS · Kenali Kata. Pahami Makna. Kuasai Bahasa.
              </p>
              <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight text-[#0F294A] sm:text-4xl lg:text-[42px] lg:leading-[1.15]">
                Temukan Makna Kata, Perluas Wawasan Bahasa.
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
                Jelajahi kosakata Bahasa Indonesia langsung dari sumber kamus daring, pahami maknanya, dan tingkatkan kemampuan berbahasa melalui pembelajaran interaktif dan teknologi AI.
              </p>

              {/* Shared Dictionary Search Bar */}
              <div className="mt-7">
                <QuickSearchBox
                  id="hero-kamus-search"
                  label="Masukkan kata Bahasa Indonesia yang ingin dicari"
                  placeholder="Ketik kata, misalnya: karunia, hantam, integritas..."
                  variant="hero"
                  onSubmitQuery={onSearchSubmit}
                  onSelectSuggestion={(slug) => onNavigate('kamus', slug)}
                />
              </div>

              {/* Popular Searches */}
              {popularQueries.length > 0 && (
                <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
                  <span className="font-medium text-slate-500">Kata pilihan:</span>
                  {popularQueries.map((item) => (
                    <button
                      key={item.slug}
                      type="button"
                      onClick={() => onNavigate('kamus', item.slug)}
                      className="font-medium text-[#0F294A] underline decoration-slate-300 underline-offset-4 hover:text-blue-700 hover:decoration-blue-600"
                    >
                      {item.word}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="relative min-h-[240px] overflow-hidden rounded-b-2xl bg-slate-100 lg:col-span-5 lg:rounded-r-2xl lg:rounded-bl-none">
            {!heroImgFailed ? (
              <img
                src="/src/assets/images/hero_kamus_editorial_1795081488336.jpg"
                alt="Meja baca perpustakaan modern dengan kamus Bahasa Indonesia terbuka"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full min-h-[240px] flex-col items-center justify-center bg-[#0F294A] p-8 text-center text-white">
                <BookOpen className="h-12 w-12 text-amber-300" />
                <p className="mt-3 font-serif text-xl font-semibold">EduZone KAMUS</p>
                <p className="mt-1 text-sm text-slate-200">Referensi Bahasa Indonesia Terbuka</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Honest Platform Statistics Strip */}
      <section aria-label="Statistik platform" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Sumber Kamus Langsung</p>
          <p className="mt-1 font-serif text-xl font-bold text-[#0F294A]">KamusDaring</p>
          <p className="mt-1 text-xs text-slate-500">Live API · Bukan resmi KBBI</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Modul Pembelajaran</p>
          <p className="mt-1 font-serif text-2xl font-bold text-[#0F294A] tabular-nums">12</p>
          <p className="mt-1 text-xs text-slate-500">Pemula hingga Lanjutan</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Permainan Kosakata</p>
          <p className="mt-1 font-serif text-2xl font-bold text-[#0F294A] tabular-nums">8</p>
          <p className="mt-1 text-xs text-slate-500">Tervalidasi skor &amp; XP</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">
            {isGuestUser ? 'Favorit & Progres' : 'Progres Belajarmu'}
          </p>
          <p className="mt-1 font-serif text-2xl font-bold text-[#0F294A] tabular-nums">
            {userXp} XP
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {isGuestUser
              ? `${favoritesCount} favorit · Masuk untuk simpan XP`
              : `Tingkat ${userLevel} · ${favoritesCount} favorit`}
          </p>
        </div>
      </section>

      {/* Word of the Day (Live Entry) */}
      {dailyEntry ? (
        <section
          aria-labelledby="heading-daily-word"
          className="rounded-2xl border border-amber-200 bg-amber-50/50 p-6 sm:p-8"
        >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-amber-800">
                <span>Kosakata Hari Ini</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-blue-800">
                  <Globe className="h-3.5 w-3.5" />
                  {dailyEntry.source.displayName}
                </span>
              </div>
              <h2
                id="heading-daily-word"
                className="mt-2 font-serif text-3xl font-bold text-[#0F294A]"
              >
                {dailyEntry.headword}
              </h2>
              <p className="mt-1 font-mono text-sm text-slate-600">
                {dailyEntry.syllables}
                {dailyEntry.wordClasses.length > 0
                  ? ` · ${dailyEntry.wordClasses.join(', ')}`
                  : ''}
              </p>
              <p className="mt-3 text-base leading-relaxed text-slate-700">
                {dailyEntry.senses[0]?.definition}
              </p>
              {dailyEntry.senses[0]?.examples?.[0] && (
                <p className="mt-3 text-sm italic text-slate-600">
                  &ldquo;{dailyEntry.senses[0].examples[0]}&rdquo;
                </p>
              )}
            </div>
            <div className="shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('kamus', dailyEntry.slug)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0F294A] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#163A6B] whitespace-nowrap"
              >
                <span>Lihat Detail Kata</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>
      ) : (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
          Gunakan kolom pencarian di atas untuk menelusuri arti kata Bahasa Indonesia langsung dari{' '}
          {dailySource?.displayName || 'sumber kamus daring'}.
        </section>
      )}

      {/* Explore Thematic Starter Topics */}
      <section aria-labelledby="heading-categories">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 id="heading-categories" className="font-serif text-2xl font-bold text-[#0F294A]">
              Jelajahi Topik Kosakata
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Pilih topik tematik untuk memulai penelusuran kata secara langsung di menu Jelajahi Kata.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('jelajahi')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap"
          >
            <Compass className="h-4 w-4" />
            <span>Indeks A–Z</span>
          </button>
        </div>

        {categories.length > 0 && (
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.name)}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-blue-300 hover:bg-slate-50"
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-base font-semibold text-[#0F294A]">{cat.name}</h3>
                    <span className="text-xs font-medium text-blue-700">Panduan Topik</span>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{cat.description}</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Learning Center + Featured Games */}
      <div className="grid gap-8 lg:grid-cols-2">
        <section
          aria-labelledby="heading-learning-preview"
          className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <GraduationCap className="h-5 w-5 text-blue-700" />
              <h2 id="heading-learning-preview" className="font-serif text-xl font-bold text-[#0F294A]">
                Pusat Pembelajaran Terstruktur
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('pembelajaran')}
              className="text-sm font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap"
            >
              Buka Semua
            </button>
          </div>
          <p className="mt-2 text-sm text-slate-600">
            12 modul materi Bahasa Indonesia dari tingkat Pemula hingga Lanjutan, lengkap dengan latihan soal dan pembahasan.
          </p>
          <ul className="mt-5 divide-y divide-slate-100">
            {LEARNING_MODULE_CATALOG.slice(0, 6).map((mod) => (
              <li key={mod.code} className="py-2.5">
                <button
                  type="button"
                  onClick={() => onSelectLearningModule(mod.code)}
                  className="flex w-full items-center justify-between gap-3 text-left text-sm hover:text-blue-700"
                >
                  <span className="font-medium text-slate-800">
                    {mod.code}. {mod.name}
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-labelledby="heading-games-preview"
          className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Gamepad2 className="h-5 w-5 text-blue-700" />
              <h2 id="heading-games-preview" className="font-serif text-xl font-bold text-[#0F294A]">
                Permainan Kosakata Interaktif
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('permainan')}
              className="text-sm font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap"
            >
              Lihat 8 Permainan
            </button>
          </div>
          <p className="mt-2 text-sm text-slate-600">
            Latih ketepatan ejaan, sinonim, antonim, dan pemahaman konteks bacaan sambil mengumpulkan XP dan lencana.
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {GAME_CATALOG.slice(0, 4).map((g) => (
              <button
                key={g.gameType}
                type="button"
                onClick={() => onSelectGame(g.gameType)}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-left transition-colors hover:border-blue-300 hover:bg-white"
              >
                <p className="text-sm font-semibold text-[#0F294A]">{g.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{g.subtitle}</p>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* AI Assistant Introduction */}
      <section
        aria-labelledby="heading-ai-intro"
        className="rounded-2xl border border-slate-200 bg-[#0F294A] p-6 text-white sm:p-10"
      >
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-300">
              <Sparkles className="h-4 w-4" />
              <span>Asisten Bahasa Berbasis AI</span>
            </div>
            <h2 id="heading-ai-intro" className="mt-2 font-serif text-2xl font-bold sm:text-3xl">
              Kenali EduZone AI Bahasa
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-200 sm:text-base">
              Tanyakan perbedaan dua kata yang mirip, minta contoh kalimat sesuai jenjang SD hingga mahasiswa, koreksi ejaan, atau pahami makna majas dan peribahasa dengan rujukan kamus langsung.
            </p>
          </div>
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('kamus-ai')}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-300 whitespace-nowrap"
            >
              <span>Tanya EduZone AI Bahasa</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
