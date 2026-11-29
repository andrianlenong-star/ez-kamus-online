import type { VerificationStatus, WordEntry } from '../types/kamus';

export function slugifyWord(word: string): string {
  return word
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function levenshteinDistance(a: string, b: string): number {
  const s = a.toLowerCase();
  const t = b.toLowerCase();
  if (s === t) return 0;
  if (s.length === 0) return t.length;
  if (t.length === 0) return s.length;

  const prev = new Array<number>(t.length + 1);
  const curr = new Array<number>(t.length + 1);

  for (let j = 0; j <= t.length; j++) {
    prev[j] = j;
  }

  for (let i = 1; i <= s.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= t.length; j++) {
      const cost = s[i - 1] === t[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= t.length; j++) {
      prev[j] = curr[j];
    }
  }
  return prev[t.length];
}

export function extractIndonesianStemCandidates(term: string): string[] {
  const clean = term.toLowerCase().trim().replace(/[^a-z-\s]/g, '');
  if (!clean) return [];

  const candidates = new Set<string>([clean]);

  // Handle reduplication (e.g. "kata-kata" -> "kata")
  if (clean.includes('-')) {
    const parts = clean.split('-').filter(Boolean);
    if (parts.length === 2 && parts[0] === parts[1] && parts[0].length >= 2) {
      candidates.add(parts[0]);
    }
    for (const p of parts) {
      if (p.length >= 3) candidates.add(p);
    }
  }

  // Strip clitics (-lah, -kah, -tah, -pun, -ku, -mu, -nya)
  const withoutClitics = new Set<string>([...candidates]);
  for (const base of candidates) {
    for (const clitic of ['lah', 'kah', 'tah', 'pun', 'nya', 'ku', 'mu']) {
      if (base.length > clitic.length + 2 && base.endsWith(clitic)) {
        withoutClitics.add(base.slice(0, -clitic.length));
      }
    }
  }

  // Strip derivational suffixes (-kan, -an, -i)
  const suffixVariants = new Set<string>([...withoutClitics]);
  for (const base of withoutClitics) {
    for (const suf of ['kan', 'an', 'i']) {
      if (base.length > suf.length + 2 && base.endsWith(suf)) {
        suffixVariants.add(base.slice(0, -suf.length));
      }
    }
  }

  // Strip common Indonesian prefixes (meN-, peN-, ber-, ter-, per-, di-, ke-, se-)
  const addPrefixStripped = (word: string) => {
    const rules: Array<[string, string[]]> = [
      ['meng', ['', 'k']],
      ['meny', ['s']],
      ['men', ['', 't']],
      ['mem', ['', 'p']],
      ['me', ['']],
      ['peng', ['', 'k']],
      ['peny', ['s']],
      ['pen', ['', 't']],
      ['pem', ['', 'p']],
      ['pe', ['']],
      ['ber', ['', 'r']],
      ['bel', ['']],
      ['be', ['']],
      ['ter', ['', 'r']],
      ['per', ['', 'r']],
      ['di', ['']],
      ['ke', ['']],
      ['se', ['']],
    ];
    for (const [pref, restores] of rules) {
      if (word.startsWith(pref) && word.length > pref.length + 2) {
        const rest = word.slice(pref.length);
        for (const r of restores) {
          const stem = `${r}${rest}`;
          if (stem.length >= 3) suffixVariants.add(stem);
        }
      }
    }
  };

  for (const base of [...suffixVariants]) {
    addPrefixStripped(base);
  }

  // Apply suffix strip once more after prefix strip (e.g. "menghantamkan" -> "hantam")
  for (const base of [...suffixVariants]) {
    for (const suf of ['kan', 'an', 'i']) {
      if (base.length > suf.length + 2 && base.endsWith(suf)) {
        suffixVariants.add(base.slice(0, -suf.length));
      }
    }
  }

  return [...suffixVariants];
}

function diceBigramSimilarity(a: string, b: string): number {
  if (a === b) return 1;
  if (a.length < 2 || b.length < 2) return 0;
  const bigramsA = new Map<string, number>();
  for (let i = 0; i < a.length - 1; i++) {
    const bg = a.slice(i, i + 2);
    bigramsA.set(bg, (bigramsA.get(bg) || 0) + 1);
  }
  let intersection = 0;
  for (let i = 0; i < b.length - 1; i++) {
    const bg = b.slice(i, i + 2);
    const count = bigramsA.get(bg) || 0;
    if (count > 0) {
      intersection++;
      bigramsA.set(bg, count - 1);
    }
  }
  return (2 * intersection) / (a.length - 1 + (b.length - 1));
}

export interface DictionarySearchOptions {
  query?: string;
  category?: string;
  letter?: string;
  includeUnpublished?: boolean;
  statusFilter?: VerificationStatus | 'all';
  page?: number;
  pageSize?: number;
}

export interface DictionarySearchResult {
  items: WordEntry[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  didYouMean: WordEntry[];
}

export function searchDictionaryEntries(
  entries: WordEntry[],
  options: DictionarySearchOptions = {}
): DictionarySearchResult {
  const {
    query = '',
    category = '',
    letter = '',
    includeUnpublished = false,
    statusFilter = 'all',
    page = 1,
    pageSize = 12,
  } = options;

  const cleanQuery = query.trim().toLowerCase();
  const cleanCategory = category.trim().toLowerCase();
  const cleanLetter = letter.trim().toLowerCase();

  let pool = entries.filter((entry) => {
    if (!includeUnpublished) {
      if (entry.verificationStatus !== 'published' && entry.verificationStatus !== 'verified') {
        return false;
      }
    }
    if (statusFilter !== 'all' && entry.verificationStatus !== statusFilter) {
      return false;
    }
    if (cleanCategory && cleanCategory !== 'semua') {
      if (entry.category.toLowerCase() !== cleanCategory) {
        return false;
      }
    }
    if (cleanLetter) {
      if (!entry.word.toLowerCase().startsWith(cleanLetter)) {
        return false;
      }
    }
    return true;
  });

  if (cleanQuery) {
    const queryStems = extractIndonesianStemCandidates(cleanQuery);

    const scored = pool
      .map((entry) => {
        const w = entry.word.toLowerCase();
        const root = (entry.rootWord || '').toLowerCase().trim();
        const derived = entry.derivedWords.map((d) => d.toLowerCase().trim()).filter(Boolean);
        const related = entry.relatedWords.map((r) => r.toLowerCase().trim()).filter(Boolean);
        const synonyms = entry.synonyms.map((s) => s.toLowerCase().trim()).filter(Boolean);
        const antonyms = entry.antonyms.map((a) => a.toLowerCase().trim()).filter(Boolean);
        const nonStd = entry.nonStandardForms.map((n) => n.toLowerCase().trim()).filter(Boolean);

        const defMatch = entry.definitions.some((d) =>
          d.text.toLowerCase().includes(cleanQuery)
        );
        const exMatch = entry.examples.some((ex) =>
          ex.sentence.toLowerCase().includes(cleanQuery)
        );

        let score = 0;
        if (w === cleanQuery) {
          score = 1000;
        } else if (nonStd.includes(cleanQuery)) {
          score = 920;
        } else if (root && root === cleanQuery) {
          score = 880;
        } else if (derived.includes(cleanQuery)) {
          score = 840;
        } else if (synonyms.includes(cleanQuery) || related.includes(cleanQuery) || antonyms.includes(cleanQuery)) {
          score = 760;
        } else if (
          queryStems.some(
            (stem) =>
              stem !== cleanQuery &&
              (w === stem || (root && root === stem) || derived.includes(stem))
          )
        ) {
          score = 720;
        } else if (w.startsWith(cleanQuery)) {
          score = 680 - Math.min(w.length, 40);
        } else if ((root && root.startsWith(cleanQuery)) || derived.some((d) => d.startsWith(cleanQuery))) {
          score = 620 - Math.min(w.length, 40);
        } else if (w.includes(cleanQuery)) {
          score = 540;
        } else if (
          derived.some((d) => d.includes(cleanQuery)) ||
          related.some((r) => r.includes(cleanQuery)) ||
          synonyms.some((s) => s.includes(cleanQuery)) ||
          antonyms.some((a) => a.includes(cleanQuery))
        ) {
          score = 430;
        } else if (defMatch || exMatch) {
          score = 220;
        } else if (cleanQuery.length >= 4) {
          const candidates = [w, ...(root ? [root] : []), ...derived, ...nonStd];
          let bestDist = Infinity;
          for (const cand of candidates) {
            if (Math.abs(cand.length - cleanQuery.length) <= 2) {
              const dist = levenshteinDistance(cleanQuery, cand);
              if (dist < bestDist) bestDist = dist;
            }
          }
          if (bestDist <= 2 && bestDist < cleanQuery.length - 2) {
            score = 160 - bestDist * 40;
          }
        }
        return { entry, score };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score || a.entry.word.localeCompare(b.entry.word, 'id'));

    pool = scored.map((s) => s.entry);
  } else {
    pool = [...pool].sort((a, b) => a.word.localeCompare(b.word, 'id'));
  }

  let didYouMean: WordEntry[] = [];
  if (cleanQuery && pool.length === 0) {
    const publishedPool = entries.filter(
      (e) =>
        includeUnpublished ||
        e.verificationStatus === 'published' ||
        e.verificationStatus === 'verified'
    );
    const queryStems = extractIndonesianStemCandidates(cleanQuery);
    const maxDist = Math.max(3, Math.floor(cleanQuery.length * 0.45));

    didYouMean = publishedPool
      .map((entry) => {
        const terms = [
          entry.word.toLowerCase(),
          ...(entry.rootWord ? [entry.rootWord.toLowerCase()] : []),
          ...entry.derivedWords.map((d) => d.toLowerCase()),
          ...entry.nonStandardForms.map((n) => n.toLowerCase()),
        ];

        let bestDist = Infinity;
        let bestSim = 0;
        for (const t of terms) {
          for (const qs of queryStems) {
            const dist = levenshteinDistance(qs, t);
            if (dist < bestDist) bestDist = dist;
            const sim = diceBigramSimilarity(qs, t);
            if (sim > bestSim) bestSim = sim;
          }
        }
        const prefixBoost =
          cleanQuery.length >= 2 && entry.word.toLowerCase().startsWith(cleanQuery.slice(0, 2))
            ? 0.25
            : 0;
        const rankScore = bestSim + prefixBoost - bestDist * 0.12;
        return { entry, dist: bestDist, sim: bestSim, rankScore };
      })
      .filter((item) => item.dist <= maxDist || item.sim >= 0.35)
      .sort(
        (a, b) =>
          b.rankScore - a.rankScore ||
          a.dist - b.dist ||
          b.entry.searchCount - a.entry.searchCount
      )
      .slice(0, 5)
      .map((item) => item.entry);
  }

  const safePageSize = Math.max(1, Math.min(50, pageSize));
  const total = pool.length;
  const totalPages = Math.max(1, Math.ceil(total / safePageSize));
  const safePage = Math.max(1, Math.min(page, totalPages));
  const start = (safePage - 1) * safePageSize;

  return {
    items: pool.slice(start, start + safePageSize),
    total,
    page: safePage,
    pageSize: safePageSize,
    totalPages,
    didYouMean,
  };
}

export interface CsvImportRow {
  rowNumber: number;
  word: string;
  slug: string;
  partOfSpeech: string;
  definition: string;
  category: string;
  synonyms: string[];
  antonyms: string[];
  example: string;
  pronunciation: string;
  verificationStatus: VerificationStatus;
}

export interface CsvImportValidationResult {
  validRows: CsvImportRow[];
  duplicates: Array<{ rowNumber: number; word: string; reason: string }>;
  errors: Array<{ rowNumber: number; message: string }>;
  totalDataRows: number;
}

function splitCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export function parseAndValidateDictionaryCsv(
  csvText: string,
  existingSlugs: Set<string>
): CsvImportValidationResult {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length === 0) {
    return {
      validRows: [],
      duplicates: [],
      errors: [{ rowNumber: 1, message: 'Berkas CSV kosong.' }],
      totalDataRows: 0,
    };
  }

  const headers = splitCsvLine(lines[0]).map((h) => h.toLowerCase());
  const required = ['word', 'part_of_speech', 'definition', 'category'];
  const missingCols = required.filter((col) => !headers.includes(col));

  if (missingCols.length > 0) {
    return {
      validRows: [],
      duplicates: [],
      errors: [
        {
          rowNumber: 1,
          message: `Kolom wajib tidak lengkap: ${missingCols.join(', ')}. Kolom wajib: word, part_of_speech, definition, category.`,
        },
      ],
      totalDataRows: Math.max(0, lines.length - 1),
    };
  }

  const idx = (name: string) => headers.indexOf(name);
  const seenSlugsInFile = new Set<string>();
  const validRows: CsvImportRow[] = [];
  const duplicates: Array<{ rowNumber: number; word: string; reason: string }> = [];
  const errors: Array<{ rowNumber: number; message: string }> = [];

  for (let i = 1; i < lines.length; i++) {
    const rowNumber = i + 1;
    const cols = splitCsvLine(lines[i]);
    const word = (cols[idx('word')] || '').trim();
    const partOfSpeech = (cols[idx('part_of_speech')] || '').trim();
    const definition = (cols[idx('definition')] || '').trim();
    const category = (cols[idx('category')] || '').trim();

    if (!word || !partOfSpeech || !definition || !category) {
      errors.push({
        rowNumber,
        message: 'Kolom wajib (word, part_of_speech, definition, category) tidak boleh kosong.',
      });
      continue;
    }

    const slug = slugifyWord(word);
    if (!slug) {
      errors.push({ rowNumber, message: `Kata "${word}" tidak menghasilkan slug valid.` });
      continue;
    }

    if (existingSlugs.has(slug)) {
      duplicates.push({
        rowNumber,
        word,
        reason: 'Sudah terdaftar di database kamus.',
      });
      continue;
    }

    if (seenSlugsInFile.has(slug)) {
      duplicates.push({
        rowNumber,
        word,
        reason: 'Duplikat di dalam berkas CSV yang sama.',
      });
      continue;
    }

    seenSlugsInFile.add(slug);

    const synRaw = idx('synonyms') >= 0 ? cols[idx('synonyms')] || '' : '';
    const antRaw = idx('antonyms') >= 0 ? cols[idx('antonyms')] || '' : '';
    const example = idx('example') >= 0 ? cols[idx('example')] || '' : '';
    const pronunciation = idx('pronunciation') >= 0 ? cols[idx('pronunciation')] || '' : '';
    const statusRaw = idx('status') >= 0 ? (cols[idx('status')] || '').toLowerCase() : 'draft';
    const verificationStatus: VerificationStatus =
      statusRaw === 'published' || statusRaw === 'verified' || statusRaw === 'review'
        ? statusRaw
        : 'draft';

    validRows.push({
      rowNumber,
      word,
      slug,
      partOfSpeech,
      definition,
      category,
      synonyms: synRaw
        .split(';')
        .map((s) => s.trim())
        .filter(Boolean),
      antonyms: antRaw
        .split(';')
        .map((s) => s.trim())
        .filter(Boolean),
      example,
      pronunciation,
      verificationStatus,
    });
  }

  return {
    validRows,
    duplicates,
    errors,
    totalDataRows: Math.max(0, lines.length - 1),
  };
}
