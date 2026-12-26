import { useEffect, useState } from 'react';
import { liveDictionaryService } from '../services/kamusService';
import type { DictionarySearchItem } from '../types/kamus';

interface CachedSuggestionResult {
  suggestions: DictionarySearchItem[];
  didYouMean: DictionarySearchItem[];
  expiresAt: number;
}

const suggestionCache = new Map<string, CachedSuggestionResult>();
const SUGGESTION_CACHE_TTL_MS = 5 * 60_000;
const MAX_CACHE_ENTRIES = 120;

export function useDictionarySearch(query: string) {
  const [suggestions, setSuggestions] = useState<DictionarySearchItem[]>([]);
  const [didYouMean, setDidYouMean] = useState<DictionarySearchItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      setDidYouMean([]);
      setError(null);
      setIsLoading(false);
      return;
    }

    const cacheKey = trimmed.toLowerCase();
    const cached = suggestionCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      setSuggestions(cached.suggestions);
      setDidYouMean(cached.didYouMean);
      setError(null);
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();
    setIsLoading(true);
    setError(null);

    const timer = setTimeout(async () => {
      try {
        const data = await liveDictionaryService.suggest(trimmed, controller.signal);
        const nextSuggestions = data.suggestions || [];
        const nextDidYouMean = data.didYouMean || [];
        if (suggestionCache.size >= MAX_CACHE_ENTRIES && !suggestionCache.has(cacheKey)) {
          const oldestKey = suggestionCache.keys().next().value;
          if (oldestKey) suggestionCache.delete(oldestKey);
        }
        suggestionCache.set(cacheKey, {
          suggestions: nextSuggestions,
          didYouMean: nextDidYouMean,
          expiresAt: Date.now() + SUGGESTION_CACHE_TTL_MS,
        });
        setSuggestions(nextSuggestions);
        setDidYouMean(nextDidYouMean);
        setError(null);
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return;
        setSuggestions([]);
        setDidYouMean([]);
        setError(
          (err as Error).message ||
            'Layanan kamus sedang tidak dapat dihubungi. Silakan coba kembali.'
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  return {
    suggestions,
    didYouMean,
    isLoading,
    error,
  };
}
