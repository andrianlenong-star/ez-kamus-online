import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Compass,
  Gamepad2,
  GraduationCap,
  Heart,
  Home,
  Library,
  Menu,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { QuickSearchBox } from './QuickSearchBox';
import type { AppSectionItem, UserProfileState } from '../types/kamus';

interface LayoutShellProps {
  activeSection: AppSectionItem['id'];
  onNavigate: (section: AppSectionItem['id'], wordSlug?: string) => void;
  onSearchSubmit: (query: string) => void;
  userProfile: UserProfileState | null;
  isAdminAuthorized: boolean;
  isSupabaseMode: boolean;
  schemaError?: string | null;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{
  id: AppSectionItem['id'];
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'beranda', label: 'Beranda', icon: Home },
  { id: 'kamus', label: 'Kamus', icon: BookOpen },
  { id: 'jelajahi', label: 'Jelajahi Kata', icon: Compass },
  { id: 'bank-kosakata', label: 'Bank Kosakata', icon: Library },
  { id: 'pembelajaran', label: 'Pembelajaran', icon: GraduationCap },
  { id: 'kamus-ai', label: 'Kamus AI', icon: Sparkles },
  { id: 'permainan', label: 'Permainan', icon: Gamepad2 },
  { id: 'favorit', label: 'Favorit', icon: Heart },
  { id: 'profil', label: 'Profil Saya', icon: User },
];

export const LayoutShell: React.FC<LayoutShellProps> = ({
  activeSection,
  onNavigate,
  onSearchSubmit,
  userProfile,
  isAdminAuthorized,
  isSupabaseMode,
  schemaError,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const renderSidebarLinks = (onAfterClick?: () => void) => (
    <nav aria-label="Navigasi utama EduZone KAMUS" className="flex-1 space-y-1 px-3 py-4">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = activeSection === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              onNavigate(item.id);
              onAfterClick?.();
            }}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F294A] ${
              active
                ? 'bg-[#0F294A] text-white'
                : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-amber-300' : 'text-slate-500'}`} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col border-r border-slate-200 bg-white">
        <div className="flex h-16 items-center border-b border-slate-200 px-5">
          <button
            type="button"
            onClick={() => onNavigate('beranda')}
            className="flex items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F294A]"
          >
            <img
              src="/assets/aistudio/Logo_EduZone_6696d678.png"
              alt="Logo EduZone KAMUS"
              className="h-9 w-9 shrink-0 rounded-xl object-cover shadow-xs"
            />
            <span className="font-serif text-lg font-bold tracking-tight text-[#0F294A] whitespace-nowrap">
              EduZone KAMUS
            </span>
          </button>
        </div>

        {renderSidebarLinks()}

        <div className="border-t border-slate-200 p-4">
          <p className="text-xs font-medium text-slate-600">
            {isSupabaseMode ? 'Tersambung ke Supabase' : 'Mode Pengembangan Lokal'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Akses kamus &amp; pembelajaran gratis untuk semua pengguna.
          </p>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Menu navigasi">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative flex w-72 max-w-[85vw] flex-col bg-white shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4">
              <div className="flex items-center gap-2.5">
                <img
                  src="/assets/aistudio/Logo_EduZone_6696d678.png"
                  alt="Logo EduZone KAMUS"
                  className="h-8 w-8 shrink-0 rounded-lg object-cover"
                />
                <span className="font-serif text-lg font-bold text-[#0F294A]">EduZone KAMUS</span>
              </div>
              <button
                type="button"
                aria-label="Tutup menu navigasi"
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderSidebarLinks(() => setMobileMenuOpen(false))}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar (Single row, <= 64px height) */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 lg:px-8">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <button
              type="button"
              aria-label="Buka menu navigasi"
              onClick={() => setMobileMenuOpen(true)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('beranda')}
              className="flex items-center gap-2 lg:hidden shrink-0"
            >
              <img
                src="/assets/aistudio/Logo_EduZone_6696d678.png"
                alt="Logo EduZone KAMUS"
                className="h-7 w-7 shrink-0 rounded-lg object-cover"
              />
              <span className="font-serif text-base font-bold text-[#0F294A] whitespace-nowrap">
                EduZone KAMUS
              </span>
            </button>

            {/* Global Quick Dictionary Search */}
            <QuickSearchBox
              id="topbar-kamus-search"
              label="Cari kata di EduZone KAMUS"
              placeholder="Cari kata baku, sinonim, atau istilah..."
              variant="header"
              onSubmitQuery={onSearchSubmit}
              onSelectSuggestion={(slug) => onNavigate('kamus', slug)}
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('profil')}
              aria-label={userProfile ? `Profil ${userProfile.displayName}` : 'Profil dan Masuk'}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-[#0F294A] hover:bg-slate-50 whitespace-nowrap shrink-0 sm:px-3.5"
            >
              <User className="h-4 w-4 text-blue-600 shrink-0" />
              <span className="hidden sm:inline">
                {userProfile ? userProfile.displayName : 'Tamu · Masuk'}
              </span>
              <span className="sm:hidden">{userProfile ? 'Profil' : 'Masuk'}</span>
              {userProfile && (
                <span className="text-slate-500 tabular-nums">· {userProfile.xp} XP</span>
              )}
            </button>
          </div>
        </header>

        {schemaError && (
          <div
            role="alert"
            className="border-b border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-950 lg:px-8"
          >
            <div className="mx-auto flex max-w-6xl items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <div>
                <p className="font-semibold">Konfigurasi Skema Basis Data Supabase Diperlukan</p>
                <p className="mt-0.5 text-amber-900">
                  {schemaError} Setelah menjalankan migrasi SQL, muat ulang halaman atau buka Dasbor Admin untuk mengisi data editorial awal.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Main Viewport */}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>

        {/* Clean Footer */}
        <footer className="border-t border-slate-200 bg-white px-4 py-8 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-6xl flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-serif text-base font-bold text-[#0F294A]">EduZone KAMUS</p>
              <p className="mt-1 text-sm text-slate-600">
                Kenali Kata. Pahami Makna. Kuasai Bahasa.
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Pencarian kamus langsung terhubung ke sumber kamus daring (bukan layanan resmi Badan Bahasa / KBBI) dengan atribusi sumber yang transparan.
              </p>
            </div>
            <div className="flex flex-wrap gap-5 text-sm font-medium text-slate-600">
              <button type="button" onClick={() => onNavigate('kamus')} className="hover:text-[#0F294A]">
                Kamus
              </button>
              <button type="button" onClick={() => onNavigate('jelajahi')} className="hover:text-[#0F294A]">
                Jelajahi Kata
              </button>
              <button type="button" onClick={() => onNavigate('bank-kosakata')} className="hover:text-[#0F294A]">
                Bank Kosakata
              </button>
              <button type="button" onClick={() => onNavigate('pembelajaran')} className="hover:text-[#0F294A]">
                Pembelajaran
              </button>
              <button type="button" onClick={() => onNavigate('kamus-ai')} className="hover:text-[#0F294A]">
                EduZone AI Bahasa
              </button>
              <button type="button" onClick={() => onNavigate('permainan')} className="hover:text-[#0F294A]">
                Permainan
              </button>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};
