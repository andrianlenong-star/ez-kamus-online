import { useEffect, useState } from 'react';
import { liveDictionaryService } from '../services/kamusService';
import type { DictionarySearchItem } from '../types/kamus';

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

    const controller = new AbortController();
    setIsLoading(true);
    setError(null);

    const timer = setTimeout(async () => {
      try {
        const data = await liveDictionaryService.suggest(trimmed, controller.signal);
        setSuggestions(data.suggestions || []);
        setDidYouMean(data.didYouMean || []);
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
    }, 280);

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
