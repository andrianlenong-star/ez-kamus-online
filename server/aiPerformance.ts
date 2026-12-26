import { ThinkingLevel } from '@google/genai';
import type { DictionaryEntry, DictionaryLookupOutcome } from '../src/types/kamus';

export const AI_STOPWORDS = new Set([
  'apa',
  'apakah',
  'arti',
  'artinya',
  'makna',
  'maknanya',
  'maksud',
  'jelaskan',
  'tolong',
  'bagaimana',
  'mengapa',
  'kenapa',
  'kapan',
  'siapa',
  'mana',
  'kata',
  'dari',
  'yang',
  'dan',
  'atau',
  'dengan',
  'untuk',
  'pada',
  'dalam',
  'ke',
  'di',
  'secara',
  'adalah',
  'merupakan',
  'contoh',
  'contohnya',
  'kalimat',
  'berikan',
  'buatkan',
  'perbedaan',
  'bedanya',
  'persamaan',
  'antara',
  'serta',
  'bahasa',
  'indonesia',
  'lebih',
  'lanjut',
  'singkat',
  'sederhana',
  'penggunaan',
  'penggunaannya',
  'tentang',
  'mirip',
  'sebutkan',
  'perbaiki',
  'ejaan',
  'tata',
  'ini',
  'itu',
  'tersebut',
  'sinonim',
  'antonim',
  'idiom',
  'peribahasa',
  'majas',
  'baku',
  'tidak',
  'bukan',
  'beserta',
  'penjelasan',
]);

export function extractCandidateLookupTerms(promptText: string): string[] {
  const candidates: string[] = [];
  const pushCandidate = (raw: string) => {
    const val = raw.trim();
    if (!val) return;
    if (!candidates.some((c) => c.toLowerCase() === val.toLowerCase())) {
      candidates.push(val);
    }
  };

  const quotedMatches = Array.from(promptText.matchAll(/["“'`]([^"”'`]{2,40})["”'`]/g));
  for (const m of quotedMatches) {
    if (m[1]) pushCandidate(m[1]);
  }

  const kataMatch = promptText.match(/\bkata\s+([a-zA-Z-]{2,32})/i);
  if (kataMatch?.[1] && !AI_STOPWORDS.has(kataMatch[1].toLowerCase())) {
    pushCandidate(kataMatch[1]);
  }

  const tokens = promptText
    .toLowerCase()
    .replace(/[^a-z-\s]/g, ' ')
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 3 && !AI_STOPWORDS.has(t));

  for (const tok of tokens) {
    pushCandidate(tok);
  }

  return candidates.slice(0, 2);
}

export async function resolveFastDictionaryGrounding(
  candidates: string[],
  lookupFn: (candidate: string) => Promise<DictionaryLookupOutcome | null>,
  maxBudgetMs = 1500
): Promise<DictionaryEntry | null> {
  const limited = candidates.slice(0, 2).filter((c) => c.trim().length >= 2);
  if (limited.length === 0) {
    return null;
  }

  let timer: ReturnType<typeof setTimeout> | undefined;
  let settled = false;

  const lookupPromise = new Promise<DictionaryEntry | null>((resolve) => {
    const results: Array<DictionaryEntry | null | undefined> = new Array(limited.length).fill(undefined);
    let completed = 0;

    limited.forEach((candidate, idx) => {
      Promise.resolve()
        .then(() => lookupFn(candidate))
        .then((outcome) => {
          results[idx] = outcome?.status === 'found' && outcome.entry ? outcome.entry : null;
        })
        .catch(() => {
          results[idx] = null;
        })
        .finally(() => {
          completed += 1;
          if (settled) return;

          // Resolve immediately if candidate #0 is found, or if all finished, or if candidate #1 is found and #0 already failed
          const foundEntry =
            results[0] ||
            (results[0] === null ? results.find((r) => Boolean(r)) || null : null);

          if (foundEntry) {
            settled = true;
            resolve(foundEntry);
            return;
          }

          if (completed === limited.length) {
            settled = true;
            resolve(results.find((r) => Boolean(r)) || null);
          }
        });
    });
  });

  const timeoutPromise = new Promise<DictionaryEntry | null>((resolve) => {
    timer = setTimeout(() => {
      settled = true;
      resolve(null);
    }, Math.max(50, maxBudgetMs));
  });

  try {
    return await Promise.race([lookupPromise, timeoutPromise]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export function buildGeminiThinkingConfig(model: string): {
  thinkingConfig?: { thinkingLevel: ThinkingLevel };
} {
  if (/^gemini-helium/i.test(model) || /^gemini-3/i.test(model)) {
    return { thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL } };
  }
  if (/^gemini-4-/i.test(model)) {
    return { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } };
  }
  return {};
}
