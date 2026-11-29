import type { GameCategoryConfig, GameType } from '../types/kamus';

export const GAME_REGISTRY: Record<GameType, GameCategoryConfig> = {
  tebak_arti: {
    gameType: 'tebak_arti',
    title: 'Tebak Arti Kata',
    subtitle: 'Uji pemahaman makna kosakata populer dan akademik Bahasa Indonesia.',
    instructions:
      'Pilih definisi yang paling tepat untuk setiap kata yang muncul sebelum waktu 90 detik berakhir. Setiap jawaban benar bernilai 10 poin.',
    hasTimer: true,
    timerSeconds: 90,
    questionsPerSession: 10,
    pointsPerCorrect: 10,
    maxScore: 100,
    supportsDifficulty: true,
    gameplayMode: 'multiple_choice',
  },
  tebak_gambar: {
    gameType: 'tebak_gambar',
    title: 'Tebak Kata dari Gambar',
    subtitle: 'Kenali istilah Bahasa Indonesia yang tepat dari ilustrasi visual.',
    instructions:
      'Amati setiap ilustrasi pendidikan yang tampil tanpa batas waktu, lalu pilih kosakata Bahasa Indonesia yang paling akurat.',
    hasTimer: false,
    timerSeconds: 0,
    questionsPerSession: 10,
    pointsPerCorrect: 10,
    maxScore: 100,
    supportsDifficulty: false,
    gameplayMode: 'image_choice',
  },
  sinonim_challenge: {
    gameType: 'sinonim_challenge',
    title: 'Sinonim Challenge',
    subtitle: 'Temukan padanan kata bernuansa makna yang paling tepat.',
    instructions:
      'Pilih sinonim yang paling selaras maknanya dengan kata kunci dalam batas waktu 75 detik.',
    hasTimer: true,
    timerSeconds: 75,
    questionsPerSession: 10,
    pointsPerCorrect: 10,
    maxScore: 100,
    supportsDifficulty: true,
    gameplayMode: 'multiple_choice',
  },
  antonim_challenge: {
    gameType: 'antonim_challenge',
    title: 'Antonim Challenge',
    subtitle: 'Tentukan lawan kata yang akurat sesuai konteks dan kelas kata.',
    instructions:
      'Pilih antonim atau lawan kata yang paling tepat sebelum waktu 75 detik berakhir.',
    hasTimer: true,
    timerSeconds: 75,
    questionsPerSession: 10,
    pointsPerCorrect: 10,
    maxScore: 100,
    supportsDifficulty: true,
    gameplayMode: 'multiple_choice',
  },
  kata_baku: {
    gameType: 'kata_baku',
    title: 'Kata Baku Challenge',
    subtitle: 'Bedakan ejaan standar resmi Bahasa Indonesia dari bentuk tidak baku.',
    instructions:
      'Pilih bentuk kata baku yang sesuai kaidah resmi Bahasa Indonesia dalam waktu 75 detik.',
    hasTimer: true,
    timerSeconds: 75,
    questionsPerSession: 10,
    pointsPerCorrect: 10,
    maxScore: 100,
    supportsDifficulty: true,
    gameplayMode: 'multiple_choice',
  },
  susun_huruf: {
    gameType: 'susun_huruf',
    title: 'Susun Huruf',
    subtitle: 'Rangkai huruf acak menjadi kata Bahasa Indonesia yang utuh.',
    instructions:
      'Klik, seret-lepas, atau ketik ubin huruf yang tersedia untuk menyusun kata sesuai petunjuk makna. Gunakan tombol Petunjuk bila perlu.',
    hasTimer: false,
    timerSeconds: 0,
    questionsPerSession: 10,
    pointsPerCorrect: 10,
    maxScore: 100,
    supportsDifficulty: false,
    gameplayMode: 'word_builder',
  },
  lengkapi_kalimat: {
    gameType: 'lengkapi_kalimat',
    title: 'Lengkapi Kalimat',
    subtitle: 'Pilih diksi paling tepat untuk mengisi bagian rumpang.',
    instructions:
      'Baca kalimat secara cermat tanpa batas waktu dan pilih kata yang membuat kalimat efektif, gramatikal, serta bermakna tepat.',
    hasTimer: false,
    timerSeconds: 0,
    questionsPerSession: 10,
    pointsPerCorrect: 10,
    maxScore: 100,
    supportsDifficulty: false,
    gameplayMode: 'context_cloze',
  },
  tebak_paragraf: {
    gameType: 'tebak_paragraf',
    title: 'Tebak Makna dalam Paragraf',
    subtitle: 'Tafsirkan arti kata berdasarkan konteks bacaan utuh.',
    instructions:
      'Baca paragraf edukatif yang disajikan, perhatikan kata yang disorot, lalu pilih makna kontekstual yang paling tepat.',
    hasTimer: false,
    timerSeconds: 0,
    questionsPerSession: 10,
    pointsPerCorrect: 10,
    maxScore: 100,
    supportsDifficulty: false,
    gameplayMode: 'paragraph_highlight',
  },
};

export const GAME_LIST: GameCategoryConfig[] = [
  GAME_REGISTRY.tebak_arti,
  GAME_REGISTRY.tebak_gambar,
  GAME_REGISTRY.sinonim_challenge,
  GAME_REGISTRY.antonim_challenge,
  GAME_REGISTRY.kata_baku,
  GAME_REGISTRY.susun_huruf,
  GAME_REGISTRY.lengkapi_kalimat,
  GAME_REGISTRY.tebak_paragraf,
];

export function getGameConfig(gameType: GameType): GameCategoryConfig {
  return GAME_REGISTRY[gameType] || GAME_REGISTRY.tebak_arti;
}

export function isValidGameType(value: string): value is GameType {
  return Object.prototype.hasOwnProperty.call(GAME_REGISTRY, value);
}
