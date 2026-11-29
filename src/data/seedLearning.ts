import type { LearningModuleContent } from '../types/kamus.js';
import { SEED_LEARNING_A_TO_F } from './seedLearningMaterialsAtoF.js';
import { SEED_LEARNING_G_TO_L } from './seedLearningMaterialsGtoL.js';

export const LEARNING_MODULE_CATALOG: Array<{
  code: LearningModuleContent['moduleCode'];
  name: string;
  summary: string;
}> = [
  { code: 'A', name: 'Kosakata Hari Ini', summary: 'Pemahaman kata kunci harian lengkap dengan pemakaian nyata.' },
  { code: 'B', name: 'Sinonim', summary: 'Mengenal persamaan makna dan nuansa pilihan kata.' },
  { code: 'C', name: 'Antonim', summary: 'Memahami pertentangan makna untuk ketepatan argumen.' },
  { code: 'D', name: 'Kata Baku dan Tidak Baku', summary: 'Membedakan ejaan standar PUEBI/EYD V dari bentuk percakapan.' },
  { code: 'E', name: 'Idiom', summary: 'Ungkapan khas yang maknanya tidak sama dengan arti harfiah kata.' },
  { code: 'F', name: 'Peribahasa', summary: 'Kearifan tradisional Nusantara dalam kalimat ringkas penuh nasihat.' },
  { code: 'G', name: 'Majas', summary: 'Gaya bahasa kiasan untuk menghidupkan karya tulis dan sastra.' },
  { code: 'H', name: 'Akronim', summary: 'Gabungan huruf atau suku kata yang dilafalkan sebagai kata utuh.' },
  { code: 'I', name: 'Singkatan', summary: 'Penulisan ringkas nama lembaga, gelar, atau satuan resmi.' },
  { code: 'J', name: 'Kata Serapan', summary: 'Adaptasi kata dari bahasa daerah dan bahasa asing ke Bahasa Indonesia.' },
  { code: 'K', name: 'Etimologi', summary: 'Menelusuri asal-usul dan sejarah perkembangan makna kata.' },
  { code: 'L', name: 'Penggunaan Kata dalam Kalimat', summary: 'Ketepatan struktur, konteks formal, dan kohesi kalimat.' },
];

export const SEED_LEARNING_MODULES: LearningModuleContent[] = [
  ...SEED_LEARNING_A_TO_F,
  ...SEED_LEARNING_G_TO_L,
];
