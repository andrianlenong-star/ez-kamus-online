import React, { useState } from 'react';
import { AlertCircle, Loader2, Search } from 'lucide-react';
import { useDictionarySearch } from '../hooks/useDictionarySearch';

interface QuickSearchBoxProps {
  id: string;
  label: string;
  placeholder: string;
  variant: 'header' | 'hero';
  onSubmitQuery: (query: string) => void;
  onSelectSuggestion: (slug: string, word: string) => void;
}

export const QuickSearchBox: React.FC<QuickSearchBoxProps> = ({
  id,
  label,
  placeholder,
  variant,
  onSubmitQuery,
  onSelectSuggestion,
}) => {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const { suggestions, didYouMean, isLoading, error } = useDictionarySearch(query);

  const trimmed = query.trim();
  const showPanel = open && trimmed.length >= 2;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trimmed) return;
    setOpen(false);
    onSubmitQuery(trimmed);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={variant === 'header' ? 'relative hidden sm:block w-full max-w-md' : 'relative w-full'}
      role="search"
    >
      <label htmlFor={id} className="sr-only">
        {label}
      </label>

      <div className={variant === 'hero' ? 'flex flex-col gap-2.5 sm:flex-row' : 'relative flex items-center'}>
        <div className="relative flex-1">
          <Search
            className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-slate-400 ${
              variant === 'hero' ? 'left-4 h-5 w-5' : 'left-3 h-4 w-4'
            }`}
          />
          <input
            id={id}
            type="search"
            value={query}
            onFocus={() => setOpen(true)}
            onBlur={() => setTimeout(() => setOpen(false), 180)}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            placeholder={placeholder}
            aria-autocomplete="list"
            aria-expanded={showPanel}
            className={
              variant === 'hero'
                ? 'h-12 w-full rounded-xl border border-slate-300 bg-slate-50 pl-11 pr-4 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none'
                : 'h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none'
            }
          />
          {variant === 'header' && (
            <button
              type="submit"
              aria-label="Cari kata"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md bg-[#0F294A] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#163A6B]"
            >
              Cari
            </button>
          )}
        </div>

        {variant === 'hero' && (
          <button
            type="submit"
            className="h-12 rounded-xl bg-[#0F294A] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#163A6B] whitespace-nowrap shrink-0"
          >
            Cari Kata
          </button>
        )}
      </div>

      {showPanel && (
        <div
          role="listbox"
          className={`absolute left-0 right-0 z-40 rounded-xl border border-slate-200 bg-white shadow-lg ${
            variant === 'hero' ? 'top-13 sm:right-32' : 'top-11'
          }`}
        >
          {isLoading ? (
            <div className="flex items-center gap-2 px-4 py-3 text-xs text-slate-500">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-600" />
              <span>Mencari kata &ldquo;{trimmed}&rdquo;...</span>
            </div>
          ) : error ? (
            <div className="flex items-start gap-2 px-4 py-3 text-xs text-red-700">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{error}</span>
            </div>
          ) : suggestions.length > 0 ? (
            <div className="py-1">
              {suggestions.map((s, idx) => (
                <button
                  key={`${s.slug}-${idx}`}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setQuery(s.headword);
                    setOpen(false);
                    onSelectSuggestion(s.slug, s.headword);
                  }}
                  className="flex w-full items-center justify-between gap-3 px-3.5 py-2 text-left text-sm hover:bg-slate-50"
                >
                  <div className="min-w-0">
                    <span className="font-semibold text-[#0F294A]">{s.headword}</span>
                    {s.preview && (
                      <p className="truncate text-xs text-slate-500">{s.preview}</p>
                    )}
                  </div>
                  <span className="shrink-0 text-xs text-slate-500">
                    {s.syllables || s.note || s.match}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="space-y-2 px-4 py-3 text-xs">
              <p className="text-slate-600">
                Tidak ditemukan entri untuk &ldquo;{trimmed}&rdquo; pada saran cepat.
              </p>
              {didYouMean.length > 0 && (
                <div>
                  <p className="font-semibold text-slate-700">Mungkin maksud Anda:</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {didYouMean.map((sug, idx) => (
                      <button
                        key={`${sug.slug}-${idx}`}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setQuery(sug.headword);
                          setOpen(false);
                          onSelectSuggestion(sug.slug, sug.headword);
                        }}
                        className="rounded-md border border-blue-200 bg-blue-50 px-2 py-1 font-semibold text-blue-900 hover:bg-blue-100"
                      >
                        {sug.headword}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  setOpen(false);
                  onSubmitQuery(trimmed);
                }}
                className="font-semibold text-blue-700 hover:underline"
              >
                Lihat seluruh hasil pencarian untuk &ldquo;{trimmed}&rdquo; &rarr;
              </button>
            </div>
          )}
        </div>
      )}
    </form>
  );
};
