import type { AppSectionItem, DictionaryEntry, WordEntry } from '../types/kamus';

const BASE_TITLE = 'EduZone KAMUS – Kamus Bahasa Indonesia Cerdas & Pembelajaran Interaktif';
const BASE_DESC =
  'Temukan makna kata Bahasa Indonesia, sinonim, antonim, peribahasa, permainan kosakata, dan asisten EduZone AI Bahasa secara gratis.';

function getEntryWord(entry: DictionaryEntry | WordEntry): string {
  return 'headword' in entry ? entry.headword : entry.word;
}

function getEntryDefinition(entry: DictionaryEntry | WordEntry): string {
  return 'senses' in entry ? entry.senses[0]?.definition || '' : entry.definitions[0]?.text || '';
}

function getEntryWordClass(entry: DictionaryEntry | WordEntry): string {
  return 'wordClasses' in entry
    ? entry.wordClasses.join(', ') || 'Kosakata'
    : entry.partOfSpeech;
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(url: string) {
  let el = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', url);
}

function upsertWordJsonLd(word: DictionaryEntry | WordEntry | null, canonicalUrl: string) {
  const existing = document.getElementById('eduzone-word-jsonld');
  if (!word) {
    if (existing) existing.remove();
    return;
  }

  const script = existing || document.createElement('script');
  script.id = 'eduzone-word-jsonld';
  script.setAttribute('type', 'application/ld+json');
  script.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'DefinedTerm',
    name: getEntryWord(word),
    description: getEntryDefinition(word),
    url: canonicalUrl,
    inDefinedTermSet: {
      '@type': 'DefinedTermSet',
      name: 'EduZone KAMUS',
    },
  });
  if (!existing) {
    document.head.appendChild(script);
  }
}

export function updatePageSeo(
  section: AppSectionItem['id'],
  activeWord: DictionaryEntry | WordEntry | null
) {
  const origin = window.location.origin;
  const canonicalUrl =
    section === 'kamus' && activeWord
      ? `${origin}/kamus/${activeWord.slug}`
      : `${origin}${window.location.pathname}`;

  const noIndexSections: AppSectionItem['id'][] = [
    'admin',
    'profil',
    'reset-password',
    'favorit',
    'kamus-ai',
    'not-found',
  ];
  const robotsValue = noIndexSections.includes(section) ? 'noindex, nofollow' : 'index, follow';

  let title = BASE_TITLE;
  let description = BASE_DESC;

  if (section === 'not-found') {
    title = 'Halaman Tidak Ditemukan (404) | EduZone KAMUS';
    description = 'Tautan yang Anda tuju tidak tersedia di EduZone KAMUS.';
  } else if (section === 'reset-password') {
    title = 'Atur Ulang Kata Sandi | EduZone KAMUS';
    description = 'Halaman pemulihan dan pengaturan ulang kata sandi akun EduZone KAMUS.';
  } else if (section === 'kamus' && activeWord) {
    const wordText = getEntryWord(activeWord);
    const wordClass = getEntryWordClass(activeWord);
    const firstDef = getEntryDefinition(activeWord);
    title = `Arti Kata "${wordText}" – Kamus Bahasa Indonesia | EduZone KAMUS`;
    description = `${wordText} (${wordClass}): ${firstDef}`.slice(0, 158);
  } else if (section === 'jelajahi') {
    title = 'Jelajahi Kata A–Z & Kategori Kosakata | EduZone KAMUS';
    description =
      'Telusuri kosakata Bahasa Indonesia berdasarkan abjad, kategori topik, kata populer, dan koleksi tematik.';
  } else if (section === 'bank-kosakata') {
    title = 'Bank Kosakata & Ungkapan (Sinonim, Antonim, Peribahasa, Idiom) | EduZone KAMUS';
    description =
      'Pelajari 400+ kosakata sinonim, antonim, peribahasa, dan idiom Bahasa Indonesia lengkap dengan contoh kalimat dan latihan interaktif.';
  } else if (section === 'pembelajaran') {
    title = 'Pusat Pembelajaran Bahasa Indonesia | EduZone KAMUS';
    description =
      'Pelajari sinonim, antonim, kata baku, idiom, peribahasa, majas, akronim, dan etimologi secara interaktif.';
  } else if (section === 'permainan') {
    title = 'Permainan Kosakata Bahasa Indonesia | EduZone KAMUS';
    description =
      'Asah penguasaan Bahasa Indonesia melalui 8 permainan kosakata interaktif dengan poin XP dan lencana belajar.';
  } else if (section === 'kamus-ai') {
    title = 'EduZone AI Bahasa – Asisten Bahasa Indonesia | EduZone KAMUS';
  } else if (section === 'admin') {
    title = 'Dasbor Administrator | EduZone KAMUS';
  }

  document.title = title;
  upsertMeta('name', 'description', description);
  upsertMeta('name', 'robots', robotsValue);
  upsertMeta('property', 'og:title', title);
  upsertMeta('property', 'og:description', description);
  upsertMeta('property', 'og:url', canonicalUrl);
  upsertCanonical(canonicalUrl);
  upsertWordJsonLd(section === 'kamus' ? activeWord : null, canonicalUrl);
}
