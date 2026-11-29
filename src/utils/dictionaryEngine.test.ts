import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractIndonesianStemCandidates,
  levenshteinDistance,
  parseAndValidateDictionaryCsv,
  searchDictionaryEntries,
  slugifyWord,
} from './dictionaryEngine';
import type { WordEntry } from '../types/kamus';

const sampleEntries: WordEntry[] = [
  {
    id: '1',
    word: 'integritas',
    slug: 'integritas',
    pronunciation: '/in.te.gri.tas/',
    syllables: 'in-teg-ri-tas',
    partOfSpeech: 'Nomina (n)',
    definitions: [
      {
        id: 'd1',
        order: 1,
        partOfSpeech: 'Nomina (n)',
        text: 'Mutu, sifat, atau keadaan yang menunjukkan kesatuan yang utuh sehingga memiliki potensi dan kemampuan yang memancarkan kewibawaan dan kejujuran.',
        usageLabel: 'formal',
        sourceAttribution: 'Tim Redaksi EduZone KAMUS',
        sourceType: 'editorial',
        isVerified: true,
      },
    ],
    synonyms: ['kejujuran', 'ketulusan', 'keutuhan'],
    antonyms: ['kecurangan', 'kemunafikan'],
    rootWord: 'integritas',
    derivedWords: ['berintegritas'],
    examples: [{ id: 'e1', sentence: 'Pemimpin yang berintegritas selalu menjaga amanah.', contextLabel: 'Formal' }],
    figurativeMeanings: [],
    idioms: [],
    relatedWords: ['etika', 'amanah'],
    category: 'Emosi dan karakter',
    sourceAttribution: 'Tim Redaksi EduZone KAMUS',
    sourceType: 'editorial',
    verificationStatus: 'published',
    isStandard: true,
    nonStandardForms: [],
    searchCount: 150,
    updatedAt: '2026-11-01T00:00:00Z',
  },
  {
    id: '2',
    word: 'apotek',
    slug: 'apotek',
    pronunciation: '/a.po.tek/',
    syllables: 'a-po-tek',
    partOfSpeech: 'Nomina (n)',
    definitions: [
      {
        id: 'd2',
        order: 1,
        partOfSpeech: 'Nomina (n)',
        text: 'Toko tempat meramu dan menjual obat berdasarkan resep dokter serta memperdagangkan barang medis.',
        usageLabel: 'baku',
        sourceAttribution: 'Tim Redaksi EduZone KAMUS',
        sourceType: 'editorial',
        isVerified: true,
      },
    ],
    synonyms: ['rumah obat'],
    antonyms: [],
    rootWord: 'apotek',
    derivedWords: ['apoteker'],
    examples: [{ id: 'e2', sentence: 'Ibu menebus resep dokter di apotek dekat rumah.', contextLabel: 'Sehari-hari' }],
    figurativeMeanings: [],
    idioms: [],
    relatedWords: ['kesehatan'],
    category: 'Kesehatan',
    sourceAttribution: 'Tim Redaksi EduZone KAMUS',
    sourceType: 'editorial',
    verificationStatus: 'published',
    isStandard: true,
    nonStandardForms: ['apotik'],
    searchCount: 90,
    updatedAt: '2026-11-01T00:00:00Z',
  },
  {
    id: '3',
    word: 'draf internal',
    slug: 'draf-internal',
    pronunciation: '/draf/',
    syllables: 'draf',
    partOfSpeech: 'Nomina (n)',
    definitions: [
      {
        id: 'd3',
        order: 1,
        partOfSpeech: 'Nomina (n)',
        text: 'Rancangan sementara yang masih ditinjau redaksi.',
        sourceAttribution: 'Redaksi',
        sourceType: 'editorial',
        isVerified: false,
      },
    ],
    synonyms: [],
    antonyms: [],
    derivedWords: [],
    examples: [],
    figurativeMeanings: [],
    idioms: [],
    relatedWords: [],
    category: 'Pendidikan',
    sourceAttribution: 'Redaksi',
    sourceType: 'editorial',
    verificationStatus: 'draft',
    isStandard: true,
    nonStandardForms: [],
    searchCount: 0,
    updatedAt: '2026-11-01T00:00:00Z',
  },
];

test('slugifyWord normalizes spaces and punctuation', () => {
  assert.equal(slugifyWord('Gotong Royong!'), 'gotong-royong');
});

test('levenshteinDistance detects typos accurately', () => {
  assert.equal(levenshteinDistance('integritas', 'integrtas'), 1);
  assert.equal(levenshteinDistance('apotek', 'apotek'), 0);
});

test('extractIndonesianStemCandidates strips affixes and clitics', () => {
  assert.ok(extractIndonesianStemCandidates('menghantamkan').includes('hantam'));
  assert.ok(extractIndonesianStemCandidates('berintegritas').includes('integritas'));
  assert.ok(extractIndonesianStemCandidates('kata-katanya').includes('kata'));
});

test('searchDictionaryEntries excludes drafts from public search and matches non-standard forms', () => {
  const draftResult = searchDictionaryEntries(sampleEntries, { query: 'draf' });
  assert.equal(draftResult.total, 0);

  const nonStdResult = searchDictionaryEntries(sampleEntries, { query: 'apotik' });
  assert.equal(nonStdResult.items[0]?.word, 'apotek');
});

test('searchDictionaryEntries supports case-insensitive, derived, related, and prefix matching', () => {
  const upperRes = searchDictionaryEntries(sampleEntries, { query: 'INTEGRITAS' });
  assert.equal(upperRes.items[0]?.word, 'integritas');

  const derivedRes = searchDictionaryEntries(sampleEntries, { query: 'apoteker' });
  assert.equal(derivedRes.items[0]?.word, 'apotek');

  const relatedRes = searchDictionaryEntries(sampleEntries, { query: 'amanah' });
  assert.equal(relatedRes.items[0]?.word, 'integritas');

  const prefixRes = searchDictionaryEntries(sampleEntries, { query: 'apo' });
  assert.equal(prefixRes.items[0]?.word, 'apotek');
});

test('searchDictionaryEntries handles fuzzy match and didYouMean typo suggestions', () => {
  const fuzzyResult = searchDictionaryEntries(sampleEntries, { query: 'integrtas' });
  assert.equal(fuzzyResult.items.length, 1);
  assert.equal(fuzzyResult.items[0]?.word, 'integritas');

  const suggestionResult = searchDictionaryEntries(sampleEntries, { query: 'intgrts' });
  assert.equal(suggestionResult.items.length, 0);
  assert.equal(suggestionResult.didYouMean[0]?.word, 'integritas');
});

test('parseAndValidateDictionaryCsv validates columns, duplicates, and existing slugs', () => {
  const csv = [
    'word,part_of_speech,definition,category,synonyms,antonyms,example,status',
    'Resiliensi,Nomina (n),Kemampuan beradaptasi dan pulih dari kesulitan.,Emosi dan karakter,ketahanan;daya lenting,kerapuhan,Resiliensi siswa meningkat.,published',
    'Integritas,Nomina (n),Duplikat yang sudah ada di DB.,Emosi dan karakter,,,,draft',
    'Resiliensi,Nomina (n),Duplikat di dalam CSV.,Emosi dan karakter,,,,draft',
    'TanpaKategori,Nomina (n),Definisi tanpa kategori,,,,,draft',
  ].join('\n');

  const res = parseAndValidateDictionaryCsv(csv, new Set(['integritas', 'apotek']));
  assert.equal(res.validRows.length, 1);
  assert.equal(res.validRows[0].slug, 'resiliensi');
  assert.equal(res.duplicates.length, 2);
  assert.equal(res.errors.length, 1);
});
