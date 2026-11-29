import React from 'react';
import { BookOpen, Home } from 'lucide-react';
import type { AppSectionItem } from '../types/kamus';

interface NotFoundViewProps {
  requestedPath: string;
  onNavigate: (section: AppSectionItem['id']) => void;
}

export const NotFoundView: React.FC<NotFoundViewProps> = ({ requestedPath, onNavigate }) => {
  return (
    <section className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center">
      <p className="font-mono text-sm font-semibold text-blue-700">404 · Halaman Tidak Ditemukan</p>
      <h1 className="mt-2 font-serif text-3xl font-bold text-[#0F294A]">
        Tautan tidak tersedia di EduZone KAMUS
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-slate-600">
        Alamat <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs">{requestedPath}</code> tidak cocok dengan halaman mana pun. Silakan kembali ke Beranda atau cari kosakata langsung di Kamus.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => onNavigate('beranda')}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0F294A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#163A6B]"
        >
          <Home className="h-4 w-4" />
          <span>Kembali ke Beranda</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('kamus')}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <BookOpen className="h-4 w-4" />
          <span>Buka Kamus</span>
        </button>
      </div>
    </section>
  );
};
