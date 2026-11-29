import type { LearningModuleContent } from '../types/kamus';

export const SEED_LEARNING_G_TO_L: LearningModuleContent[] = [
  // ==========================================================================
  // MODUL G: MAJAS (10 Materi: 4 Pemula, 3 Menengah, 3 Lanjutan)
  // ==========================================================================
  {
    id: 'learn-g-01',
    materialCode: 'G-01',
    moduleCode: 'G',
    moduleName: 'Majas',
    title: 'Mengenal Majas Personifikasi: Benda Mati Seolah Hidup',
    difficulty: 'Pemula',
    targetAudience: 'SD dan SMP',
    displayOrder: 1,
    learningObjectives: [
      'Mengenali majas personifikasi dalam puisi dan cerita anak.',
      'Menulis kalimat kreatif yang memberi sifat manusia pada alam atau benda.',
    ],
    explanation:
      'Majas personifikasi adalah gaya bahasa yang mengumpamakan benda mati atau gejala alam seakan-akan memiliki sifat, pikiran, atau tindakan seperti manusia—misalnya "angin berbisik", "daun melambai", dan "alarm membangunkan".',
    learningActivity:
      'Amati suasana pagi di halaman rumah atau sekolah, lalu tulis dua kalimat bermajas personifikasi tentang matahari dan pepohonan.',
    examples: [
      {
        prompt: 'Angin malam berbisik lembut di antara dedaunan.',
        explanation: 'Melekatkan tindakan manusia ("berbisik") kepada benda alam ("angin").',
      },
      {
        prompt: 'Ombak berkejaran menyapa bibir pantai senja itu.',
        explanation: 'Ombak digambarkan seolah-olah bisa berkejaran dan menyapa.',
      },
    ],
    relatedWords: ['personifikasi', 'majas', 'kiasan'],
    practiceQuestions: [
      {
        id: 'lg01-q1',
        question: 'Kalimat "Ombak berkejaran menyapa bibir pantai senja itu" mengandung majas...',
        options: ['Personifikasi', 'Litotes', 'Ironi', 'Antitesis'],
        correctAnswer: 'Personifikasi',
        explanation: 'Ombak digambarkan melakukan aktivitas manusia ("berkejaran", "menyapa").',
      },
      {
        id: 'lg01-q2',
        question: 'Manakah kalimat berikut yang menggunakan majas personifikasi?',
        options: [
          'Pena itu menari lincah di atas kertas putih',
          'Ayah membeli dua buah pena di toko buku',
          'Kamar tidur itu berukuran tiga kali empat meter',
          'Suhu udara siang ini mencapai tiga puluh derajat',
        ],
        correctAnswer: 'Pena itu menari lincah di atas kertas putih',
        explanation: 'Pena adalah benda mati yang digambarkan mampu "menari".',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-g-02',
    materialCode: 'G-02',
    moduleCode: 'G',
    moduleName: 'Majas',
    title: 'Majas Simile (Asosiasi) dan Metafora Dasar',
    difficulty: 'Pemula',
    targetAudience: 'SD dan SMP',
    displayOrder: 2,
    learningObjectives: [
      'Membedakan perbandingan langsung (metafora) dari perbandingan berkait kata "seperti/bagai" (simile).',
      'Mengidentifikasi contoh metafora sehari-hari seperti "gudang ilmu" dan "bintang kelas".',
    ],
    explanation:
      'Majas simile membandingkan dua hal berbeda secara eksplisit memakai kata penghubung "seperti", "bagai", "laksana", atau "bak". Sebaliknya, metafora membandingkan dua hal secara langsung tanpa kata penghubung (contoh: "Buku adalah jendela dunia").',
    learningActivity:
      'Ubah kalimat simile "Suaranya merdu bagai buluh perindu" menjadi bentuk metafora langsung, lalu jelaskan perbedaannya.',
    examples: [
      {
        prompt: 'Simile: "Wajahnya berseri bak mentari pagi."',
        explanation: 'Memakai kata pembanding eksplisit "bak".',
      },
      {
        prompt: 'Metafora: "Perpustakaan adalah gudang ilmu bagi para penjelajah aksara."',
        explanation: 'Menyamakan perpustakaan langsung dengan gudang ilmu tanpa kata pembanding.',
      },
    ],
    relatedWords: ['metafora', 'simile', 'aksara'],
    practiceQuestions: [
      {
        id: 'lg02-q1',
        question: 'Kalimat "Buku merupakan jendela dunia bagi siapa pun yang rajin membacanya" bermajas...',
        options: ['Metafora', 'Hiperbola', 'Ironi', 'Paradoks'],
        correctAnswer: 'Metafora',
        explanation: 'Buku disamakan langsung dengan "jendela dunia" tanpa kata penghubung perbandingan.',
      },
      {
        id: 'lg02-q2',
        question: 'Kata penghubung yang menandai majas simile (asosiasi) adalah...',
        options: ['Seperti, bagai, laksana, bak', 'Tetapi, namun, melainkan', 'Supaya, agar, demi', 'Karena, akibat, sebab'],
        correctAnswer: 'Seperti, bagai, laksana, bak',
        explanation: 'Simile membandingkan dua hal berbeda secara terbuka dengan kata pembanding.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-g-03',
    materialCode: 'G-03',
    moduleCode: 'G',
    moduleName: 'Majas',
    title: 'Majas Hiperbola: Melebih-lebihkan untuk Penekanan Rasa',
    difficulty: 'Pemula',
    targetAudience: 'SD dan SMP',
    displayOrder: 3,
    learningObjectives: [
      'Mengenali pernyataan melebih-lebihkan dalam cerita dan puisi.',
      'Membedakan hiperbola sastrawi dari informasi faktual berita.',
    ],
    explanation:
      'Majas hiperbola adalah gaya bahasa yang sengaja melebih-lebihkan kenyataan, jumlah, atau ukuran agar menghasilkan kesan emosional yang kuat, misalnya "suaranya menggelegar membelah angkasa" atau "tugas menumpuk setinggi gunung".',
    learningActivity:
      'Tulis dua kalimat bermajas hiperbola untuk menggambarkan betapa senangnya perasaan saat berlibur bersama keluarga.',
    examples: [
      {
        prompt: 'Teriakan kegembiraan penonton seakan mengguncang stadion.',
        explanation: 'Melebih-lebihkan kekuatan suara demi menekankan suasana meriah.',
      },
      {
        prompt: 'Ia bekerja siang malam hingga keringatnya membanjiri sawah.',
        explanation: 'Menggambarkan kesungguhan luar biasa dengan gambaran berlebih.',
      },
    ],
    relatedWords: ['hiperbola', 'ekspresif', 'intensitas'],
    practiceQuestions: [
      {
        id: 'lg03-q1',
        question: 'Kalimat yang menggunakan majas hiperbola adalah...',
        options: [
          'Harga kebutuhan pokok meroket setinggi langit menjelang hari raya',
          'Harga beras di pasar induk naik dua ribu rupiah per kilogram',
          'Petani memanen padi pada awal musim kemarau',
          'Ibu membeli sayur bayam dan wortel di warung',
        ],
        correctAnswer: 'Harga kebutuhan pokok meroket setinggi langit menjelang hari raya',
        explanation: 'Ungkapan "meroket setinggi langit" melebih-lebihkan kenaikan harga.',
      },
      {
        id: 'lg03-q2',
        question: 'Tujuan utama pemakaian majas hiperbola dalam puisi atau cerita adalah...',
        options: [
          'Menegaskan dan memperkuat kesan emosional pembaca',
          'Menuliskan data statistik laboratorium secara akurat',
          'Menghindari pemakaian kata sifat sama sekali',
          'Merendahkan diri secara berlebihan',
        ],
        correctAnswer: 'Menegaskan dan memperkuat kesan emosional pembaca',
        explanation: 'Hiperbola efektif menghidupkan intensitas rasa pada teks kreatif.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-g-04',
    materialCode: 'G-04',
    moduleCode: 'G',
    moduleName: 'Majas',
    title: 'Majas Pengulangan (Repetisi) dan Penegasan Sederhana',
    difficulty: 'Pemula',
    targetAudience: 'SD dan SMP',
    displayOrder: 4,
    learningObjectives: [
      'Memahami cara pengulangan kata memberi irama dan penegasan gagasan.',
      'Mengenal majas repetisi dan klimaks dalam pidato atau puisi.',
    ],
    explanation:
      'Majas repetisi mengulang kata atau frasa penting secara sadar dalam satu kalimat atau bait agar pendengar menangkap penekanannya—misalnya: "Kita harus belajar, terus belajar, dan tak berhenti belajar demi masa depan."',
    learningActivity:
      'Buatlah 3 baris kalimat pidato penyemangat kelas menggunakan teknik pengulangan kata kunci (repetisi).',
    examples: [
      {
        prompt: 'Disiplin di rumah, disiplin di sekolah, dan disiplin di jalan raya.',
        explanation: 'Pengulangan kata "disiplin" menegaskan bahwa nilai itu berlaku menyeluruh.',
      },
      {
        prompt: 'Mari kita jaga bersama, kita rawat bersama, dan kita lestarikan bersama.',
        explanation: 'Menciptakan ritme ajakan yang kuat dalam pidato.',
      },
    ],
    relatedWords: ['repetisi', 'klimaks', 'retoris'],
    practiceQuestions: [
      {
        id: 'lg04-q1',
        question: 'Ciri utama majas repetisi dalam pidato adalah...',
        options: [
          'Mengulang kata atau frasa yang sama secara terarah untuk menegaskan pesan',
          'Menghilangkan seluruh kata penghubung',
          'Menggunakan kata bermakna berlawanan untuk menyindir',
          'Mengganti tokoh cerita dengan nama hewan',
        ],
        correctAnswer: 'Mengulang kata atau frasa yang sama secara terarah untuk menegaskan pesan',
        explanation: 'Repetisi memberi penekanan irama dan fokus ingatan audiens.',
      },
      {
        id: 'lg04-q2',
        question: 'Kalimat "Semua orang—dari anak-anak, remaja, hingga orang tua—membutuhkan literasi digital" termasuk majas penegasan jenis...',
        options: ['Klimaks', 'Ironi', 'Litotes', 'Eufemisme'],
        correctAnswer: 'Klimaks',
        explanation: 'Klimaks menyusun gagasan secara bertingkat dari hal kecil/muda menuju cakupan yang semakin tinggi/luas.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-g-05',
    materialCode: 'G-05',
    moduleCode: 'G',
    moduleName: 'Majas',
    title: 'Majas Sindiran: Ironi, Sinisme, dan Sarkasme',
    difficulty: 'Menengah',
    targetAudience: 'SMP dan SMA',
    displayOrder: 5,
    learningObjectives: [
      'Membedakan tingkat kehalusan hingga ketajaman sindiran dalam ironi, sinisme, dan sarkasme.',
      'Menganalisis konteks etika komunikasi saat memakai majas sindiran.',
    ],
    explanation:
      'Majas sindiran bertingkat dari yang paling halus hingga paling tajam: Ironi menyindir dengan memuji secara berlawanan ("Rapi sekali kamarmu, buku berserakan di mana-mana"); Sinisme menyindir secara langsung agak getir; sedangkan Sarkasme memakai ungkapan kasar yang menusuk perasaan.',
    learningActivity:
      'Ubah sindiran kasar menjadi kalimat ironi yang santun namun tetap menyampaikan koreksi yang jelas.',
    examples: [
      {
        prompt: 'Ironi: "Wah, rajin sekali kamu datang, acaranya sudah hampir selesai!"',
        explanation: 'Menyatakan kebalikan dari fakta keterlambatan dengan nada menyindir halus.',
      },
      {
        prompt: 'Sinisme: "Sulit dipercaya ia peduli kebersihan kalau sampah saja dibuang sembarangan."',
        explanation: 'Menunjukkan ketidakpercayaan atau keraguan secara langsung.',
      },
    ],
    relatedWords: ['ironi', 'sinisme', 'sarkasme'],
    practiceQuestions: [
      {
        id: 'lg05-q1',
        question: 'Pernyataan "Tulisanmu bagus sekali, sampai tidak seorang pun bisa membacanya" termasuk majas...',
        options: ['Ironi', 'Litotes', 'Personifikasi', 'Pleonasme'],
        correctAnswer: 'Ironi',
        explanation: 'Ironi menyampaikan kritik melalui pujian yang bertolak belakang dengan kenyataan.',
      },
      {
        id: 'lg05-q2',
        question: 'Urutan majas sindiran dari yang paling halus hingga paling kasar adalah...',
        options: [
          'Ironi → Sinisme → Sarkasme',
          'Sarkasme → Ironi → Sinisme',
          'Sinisme → Ironi → Sarkasme',
          'Litotes → Hiperbola → Metafora',
        ],
        correctAnswer: 'Ironi → Sinisme → Sarkasme',
        explanation: 'Ironi bernada halus/terselubung, sinisme lebih terbuka dan getir, sarkasme paling kasar.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-g-06',
    materialCode: 'G-06',
    moduleCode: 'G',
    moduleName: 'Majas',
    title: 'Majas Litotes dan Eufemisme: Kerendahan Hati & Kesantunan Bahasa',
    difficulty: 'Menengah',
    targetAudience: 'SMP dan SMA',
    displayOrder: 6,
    learningObjectives: [
      'Memahami majas litotes yang merendahkan mutu demi kesopanan.',
      'Mengenali majas eufemisme untuk memperhalus ungkapan yang sensitif.',
    ],
    explanation:
      'Litotes mengecilkan kenyataan untuk bersikap rendah hati ("Silakan mampir ke gubuk kami yang sempit ini", padahal rumahnya luas). Sementara itu, eufemisme mengganti kata yang dirasa kasar atau menyakitkan dengan ungkapan lebih halus ("pramuwisma", "disabilitas", "bebas tugas").',
    learningActivity:
      'Temukan 3 contoh eufemisme dalam berita televisi atau surat edaran resmi, lalu jelaskan kata dasar yang diperhalus.',
    examples: [
      {
        prompt: 'Litotes: "Terimalah bingkisan yang tak seberapa ini sebagai tanda terima kasih."',
        explanation: 'Merendahkan nilai pemberian agar terasa santun, kebalikan dari hiperbola.',
      },
      {
        prompt: 'Eufemisme: "Perusahaan terpaksa merumahkan sejumlah pegawai sementara waktu."',
        explanation: 'Memperhalus istilah pemberhentian/pengurangan tenaga kerja.',
      },
    ],
    relatedWords: ['litotes', 'eufemisme', 'santun'],
    practiceQuestions: [
      {
        id: 'lg06-q1',
        question: 'Ungkapan tuan rumah "Mari nikmati hidangan alakadarnya ini" padahal meja penuh masakan lezat termasuk majas...',
        options: ['Litotes', 'Hiperbola', 'Metafora', 'Sarkasme'],
        correctAnswer: 'Litotes',
        explanation: 'Litotes menyatakan sesuatu lebih rendah dari keadaan sebenarnya demi kesantunan.',
      },
      {
        id: 'lg06-q2',
        question: 'Penggunaan istilah "tunanetra" atau "penyandang disabilitas" alih-alih kata kasar termasuk majas...',
        options: ['Eufemisme', 'Ironi', 'Paradoks', 'Sinekdoke'],
        correctAnswer: 'Eufemisme',
        explanation: 'Eufemisme menghaluskan pilihan kata agar menghormati martabat sesama.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-g-07',
    materialCode: 'G-07',
    moduleCode: 'G',
    moduleName: 'Majas',
    title: 'Majas Pertentangan: Antitesis dan Paradoks',
    difficulty: 'Menengah',
    targetAudience: 'SMP dan SMA',
    displayOrder: 7,
    learningObjectives: [
      'Membedakan antitesis (pasangan kata berlawanan sejajar) dari paradoks (pertentangan batin/situasi nyata).',
      'Menganalisis efek dramatis majas pertentangan dalam cerpen dan esai.',
    ],
    explanation:
      'Antitesis memadukan dua kata berlawanan dalam satu struktur sejajar ("Tua muda, kaya miskin, semua hadir bergotong royong"). Paradoks mempertemukan dua pernyataan yang tampak bertentangan secara logika lahiriah tetapi benar secara batin ("Ia merasa kesepian di tengah riuhnya kota besar").',
    learningActivity:
      'Tulis satu kalimat antitesis tentang keberagaman peserta acara dan satu kalimat paradoks tentang perasaan seseorang.',
    examples: [
      {
        prompt: 'Paradoks: "Hatiku terasa sunyi meski berada di tengah keramaian pesta."',
        explanation: 'Pertentangan antara kondisi batin ("sunyi") dan situasi sekitar ("keramaian").',
      },
      {
        prompt: 'Antitesis: "Bukan hanya kemenangan atau kekalahan, melainkan kejujuran yang utama."',
        explanation: 'Menghadirkan pasangan antonim "kemenangan" dan "kekalahan".',
      },
    ],
    relatedWords: ['paradoks', 'antitesis', 'kontradiksi'],
    practiceQuestions: [
      {
        id: 'lg07-q1',
        question: 'Kalimat "Ia tetap merasa miskin di tengah timbunan harta benda karena hatinya tak pernah bersyukur" mengandung majas...',
        options: ['Paradoks', 'Sinekdoke', 'Personifikasi', 'Aliterasi'],
        correctAnswer: 'Paradoks',
        explanation: 'Paradoks mempertentangkan dua hal yang sepintas bertolak belakang namun mengandung kebenaran makna.',
      },
      {
        id: 'lg07-q2',
        question: 'Kalimat "Baik di kala suka maupun duka, sahabat sejati selalu mendampingi" memakai majas...',
        options: ['Antitesis', 'Sarkasme', 'Metonimia', 'Hiperbola'],
        correctAnswer: 'Antitesis',
        explanation: 'Antitesis menyandingkan pasangan kata berlawanan makna ("suka" dan "duka").',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-g-08',
    materialCode: 'G-08',
    moduleCode: 'G',
    moduleName: 'Majas',
    title: 'Majas Metonimia dan Sinekdoke (Pars Pro Toto & Totem Pro Parte)',
    difficulty: 'Lanjutan',
    targetAudience: 'SMA dan Mahasiswa',
    displayOrder: 8,
    learningObjectives: [
      'Membedakan metonimia (merek/atribut) dari sinekdoke.',
      'Mengidentifikasi pars pro toto (sebagian untuk seluruh) dan totem pro parte (seluruh untuk sebagian).',
    ],
    explanation:
      'Metonimia menyebut merek, pencipta, atau ciri khas sebagai pengganti bendanya ("Ayah membaca Chairil Anwar", maksudnya buku puisi karyanya). Sinekdoke terbagi dua: pars pro toto menyebut sebagian untuk keseluruhan ("Setiap kepala wajib menjaga ketertiban"), dan totem pro parte menyebut keseluruhan untuk sebagian ("Indonesia menjuarai turnamen bulu tangkis", padahal diwakili tim nasional).',
    learningActivity:
      'Cari dua contoh headline berita olahraga yang menggunakan sinekdoke totem pro parte dan satu contoh pars pro toto.',
    examples: [
      {
        prompt: 'Totem pro parte: "Indonesia meraih medali emas pada cabang panahan."',
        explanation: 'Menyebut seluruh negara "Indonesia" untuk merujuk pada atlet wakilnya.',
      },
      {
        prompt: 'Pars pro toto: "Hingga sore ini, batang hidungnya belum terlihat juga."',
        explanation: 'Menyebut sebagian tubuh ("batang hidung") untuk mewakili kehadiran orang secara utuh.',
      },
    ],
    relatedWords: ['metonimia', 'sinekdoke', 'atribut'],
    practiceQuestions: [
      {
        id: 'lg08-q1',
        question: 'Kalimat "Indonesia berhasil melaju ke babak final Piala Asia" merupakan contoh majas...',
        options: [
          'Sinekdoke totem pro parte',
          'Sinekdoke pars pro toto',
          'Litotes',
          'Pleonasme',
        ],
        correctAnswer: 'Sinekdoke totem pro parte',
        explanation: 'Nama keseluruhan negara digunakan untuk mewakili sekelompok atlet/tim nasional.',
      },
      {
        id: 'lg08-q2',
        question: 'Jika seseorang berkata "Saya suka membaca Pram", maksudnya membaca karya Pramoedya Ananta Toer. Ini disebut majas...',
        options: ['Metonimia', 'Personifikasi', 'Ironi', 'Antiklimaks'],
        correctAnswer: 'Metonimia',
        explanation: 'Metonimia memakai nama pengarang atau merek untuk mewakili produk/karyanya.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-g-09',
    materialCode: 'G-09',
    moduleCode: 'G',
    moduleName: 'Majas',
    title: 'Majas Alusio, Alegori, dan Pertanyaan Retoris',
    difficulty: 'Lanjutan',
    targetAudience: 'SMA dan Mahasiswa',
    displayOrder: 9,
    learningObjectives: [
      'Mengenali majas alusio (rujukan peristiwa/tokoh terkenal) dan alegori (kiasan utuh dalam cerita).',
      'Menerapkan pertanyaan retoris dalam esai persuasif.',
    ],
    explanation:
      'Alusio merujuk secara tersirat pada tokoh, mitos, atau peristiwa terkenal agar pembaca menghubungkannya ("Apakah kita hendak menjadi Malin Kundang di era modern?"). Pertanyaan retoris berupa tanya yang tidak membutuhkan jawaban karena jawabannya sudah nyata ("Siapa yang tidak ingin hidup di negeri yang adil dan damai?").',
    learningActivity:
      'Susun satu paragraf pembuka pidato dengan satu pertanyaan retoris dan satu rujukan alusio sejarah Nusantara.',
    examples: [
      {
        prompt: 'Retoris: "Masihkah kita tega mengotori sungai yang menghidupi kita sendiri?"',
        explanation: 'Bertujuan menggugah kesadaran pendengar, bukan menuntut jawaban lisan.',
      },
      {
        prompt: 'Alusio: "Kota ini bangkit bagai burung feniks dari abu kebakaran."',
        explanation: 'Merujuk pada legenda burung feniks sebagai simbol kebangkitan.',
      },
    ],
    relatedWords: ['alegori', 'alusio', 'retoris'],
    practiceQuestions: [
      {
        id: 'lg09-q1',
        question: 'Fungsi utama pertanyaan retoris dalam naskah pidato persuasif adalah...',
        options: [
          'Mengajak pendengar merenung dan menyetujui gagasan secara batiniah',
          'Menguji hafalan audiens tentang tanggal sejarah',
          'Meminta audiens mengangkat tangan satu per satu',
          'Menunjukkan bahwa pembicara lupa materi',
        ],
        correctAnswer: 'Mengajak pendengar merenung dan menyetujui gagasan secara batiniah',
        explanation: 'Pertanyaan retoris bersifat penegasan persuasif karena jawabannya sudah jelas.',
      },
      {
        id: 'lg09-q2',
        question: 'Karya sastra seperti fabel yang keseluruhan ceritanya merupakan kiasan utuh nilai moral manusia disebut memakai majas...',
        options: ['Alegori', 'Hiperbola', 'Antitesis', 'Sinisme'],
        correctAnswer: 'Alegori',
        explanation: 'Alegori membangun kiasan berkesinambungan melalui rangkaian peristiwa atau tokoh lambang.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-g-10',
    materialCode: 'G-10',
    moduleCode: 'G',
    moduleName: 'Majas',
    title: 'Analisis Efek Estetis Majas dalam Puisi dan Prosa Indonesia',
    difficulty: 'Lanjutan',
    targetAudience: 'Mahasiswa, Guru, dan Penulis',
    displayOrder: 10,
    learningObjectives: [
      'Menelaah kombinasi majas dalam memunculkan citraan dan suasana batin karya sastra.',
      'Menghindari pemakaian majas yang berlebihan di dalam naskah ilmiah.',
    ],
    explanation:
      'Dalam karya sastra modern, penyair sering memadukan metafora, personifikasi, dan sinestesia (pertukaran tanggapan indra, seperti "kata-kata yang manis" atau "senyum yang hangat") untuk memperkaya daya bayang. Namun, pada karya ilmiah murni, diksi lugas tetap harus diutamakan agar bebas tafsir ganda.',
    learningActivity:
      'Analisis dua bait puisi karya penyair Indonesia pilihanmu, tandai minimal dua jenis majas serta jelaskan citraan yang dibangunnya.',
    examples: [
      {
        prompt: 'Sinestesia: "Sambutan hangat dan tutur kata yang manis menenangkan tamu."',
        explanation: 'Mempertukarkan indra peraba ("hangat") dan pengecap ("manis") untuk kesan psikologis.',
      },
      {
        prompt: 'Sastra vs Ilmiah: Majas memperindah puisi, namun laporan riset menuntut bahasa denotatif.',
        explanation: 'Memahami batas laras sangat penting bagi penulis terampil.',
      },
    ],
    relatedWords: ['sinestesia', 'citraan', 'estetika'],
    practiceQuestions: [
      {
        id: 'lg10-q1',
        question: 'Ungkapan "suaranya terasa sangat dingin dan tajam di telinga" memakai majas pertukaran indra yang disebut...',
        options: ['Sinestesia', 'Litotes', 'Pleonasme', 'Metonimia'],
        correctAnswer: 'Sinestesia',
        explanation: 'Sinestesia memadukan tanggapan indra pendengaran dengan peraba ("dingin/tajam").',
      },
      {
        id: 'lg10-q2',
        question: 'Kapan penggunaan majas figuratif sebaiknya dibatasi atau dihindari?',
        options: [
          'Dalam penulisan laporan laboratorium, peraturan hukum, dan dokumen teknis resmi',
          'Dalam penulisan cerpen bertema persahabatan',
          'Dalam penulisan puisi bertema alam',
          'Dalam penulisan novel sastra remaja',
        ],
        correctAnswer: 'Dalam penulisan laporan laboratorium, peraturan hukum, dan dokumen teknis resmi',
        explanation: 'Naskah teknis dan hukum mengutamakan ketepatan makna tunggal (denotatif).',
      },
    ],
    isPublished: true,
  },

  // ==========================================================================
  // MODUL H: AKRONIM (10 Materi: 4 Pemula, 3 Menengah, 3 Lanjutan)
  // ==========================================================================
  {
    id: 'learn-h-01',
    materialCode: 'H-01',
    moduleCode: 'H',
    moduleName: 'Akronim',
    title: 'Mengenal Apa Itu Akronim dan Cara Melafalkannya',
    difficulty: 'Pemula',
    targetAudience: 'SD dan SMP',
    displayOrder: 1,
    learningObjectives: [
      'Memahami pengertian akronim sebagai kependekan yang dilafalkan seperti kata biasa.',
      'Mengenali akronim populer di sekolah dan dunia digital seperti daring, luring, dan ponseld/ponsel.',
    ],
    explanation:
      'Akronim adalah kependekan gabungan huruf awal atau suku kata yang ditulis dan dilafalkan sebagai sebuah kata wajar (bukan dieja huruf per huruf). Contohnya: "daring" (dalam jaringan), "luring" (luar jaringan), dan "ponsel" (telepon seluler).',
    learningActivity:
      'Catat 5 akronim sehari-hari di sekolah atau media sosial, lalu tuliskan kepanjangan lengkapnya.',
    examples: [
      {
        prompt: 'daring = dalam jaringan; luring = luar jaringan',
        explanation: 'Dilafalkan langsung sebagai satu kata ("da-ring", "lu-ring").',
      },
      {
        prompt: 'ponsel = telepon seluler; pemilu = pemilihan umum',
        explanation: 'Dibentuk dari suku kata pembentuknya dan menjadi kata umum.',
      },
    ],
    relatedWords: ['daring', 'luring', 'ponsel'],
    practiceQuestions: [
      {
        id: 'lh01-q1',
        question: 'Ciri paling khas yang membedakan akronim dari singkatan biasa adalah...',
        options: [
          'Akronim dilafalkan sebagai kata utuh yang wajar, bukan dieja huruf demi huruf',
          'Akronim selalu diakhiri tanda titik di setiap huruf',
          'Akronim hanya boleh ditulis dengan angka Romawi',
          'Akronim tidak memiliki kepanjangan sama sekali',
        ],
        correctAnswer: 'Akronim dilafalkan sebagai kata utuh yang wajar, bukan dieja huruf demi huruf',
        explanation: 'Misalnya "pemilu" dibaca utuh "pe-mi-lu", berbeda dengan "KTP" yang dieja huruf per huruf.',
      },
      {
        id: 'lh01-q2',
        question: 'Kepanjangan dari akronim "luring" adalah...',
        options: ['Luar jaringan', 'Lurus ringan', 'Luar ruangan', 'Luncur ringkas'],
        correctAnswer: 'Luar jaringan',
        explanation: 'Luring adalah padanan "offline" (luar jaringan), pasangan dari daring (dalam jaringan).',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-h-02',
    materialCode: 'H-02',
    moduleCode: 'H',
    moduleName: 'Akronim',
    title: 'Akronim Sehari-hari di Lingkungan Sekolah & Rumah',
    difficulty: 'Pemula',
    targetAudience: 'SD dan SMP',
    displayOrder: 2,
    learningObjectives: [
      'Mengidentifikasi akronim umum seperti posyandu, puskesmas, sembako, dan pramuka.',
      'Menulis akronim bukan nama diri dengan huruf kecil seluruhnya.',
    ],
    explanation:
      'Banyak kosakata yang terasa seperti kata tunggal ternyata merupakan akronim! Misalnya "sembako" (sembilan bahan pokok), "tilang" (bukti pelanggaran), "pramuka" (praja muda karana), dan "cerpen" (cerita pendek).',
    learningActivity:
      'Tebak kepanjangan dari akronim "cerpen", "puskesmas", "pemilu", dan "tilang", lalu periksa di Kamus EduZone.',
    examples: [
      {
        prompt: 'cerpen (cerita pendek) & cergam (cerita bergambar)',
        explanation: 'Akronim kategori umum selalu ditulis huruf kecil di tengah kalimat.',
      },
      {
        prompt: 'puskesmas (pusat kesehatan masyarakat)',
        explanation: 'Contoh akronim layanan publik yang akrab di masyarakat.',
      },
    ],
    relatedWords: ['cerpen', 'puskesmas', 'sembako'],
    practiceQuestions: [
      {
        id: 'lh02-q1',
        question: 'Kata "sembako" merupakan akronim dari...',
        options: [
          'Sembilan bahan pokok',
          'Semua bahan konsumsi',
          'Sumber bahan kota',
          'Serba bahan ekonomi',
        ],
        correctAnswer: 'Sembilan bahan pokok',
        explanation: 'Sembako terbentuk dari suku kata "semb-ilan ba-han po-ko-k".',
      },
      {
        id: 'lh02-q2',
        question: 'Di antara kata berikut, manakah yang merupakan akronim dari "cerita pendek"?',
        options: ['cerpen', 'cergam', 'novel', 'puisi'],
        correctAnswer: 'cerpen',
        explanation: 'Cerpen berasal dari penggabungan suku kata "cer-ita pen-dek".',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-h-03',
    materialCode: 'H-03',
    moduleCode: 'H',
    moduleName: 'Akronim',
    title: 'Akronim Nama Wilayah dan Lembaga yang Dikenal Luas',
    difficulty: 'Pemula',
    targetAudience: 'SD, SMP, dan Umum',
    displayOrder: 3,
    learningObjectives: [
      'Mengenal akronim geografis seperti Jabodetabek, Jatim, dan Jabar.',
      'Memahami penggunaan huruf kapital pada akronim nama diri.',
    ],
    explanation:
      'Akronim nama kota/wilayah atau organisasi sering dibentuk dari suku kata agar mudah diucapkan, seperti "Jabodetabek" (Jakarta, Bogor, Depok, Tangerang, Bekasi) dan "Kaltim" (Kalimantan Timur). Karena merupakan nama diri, huruf pertamanya ditulis kapital.',
    learningActivity:
      'Buat daftar 4 akronim nama provinsi atau kawasan di Indonesia lengkap dengan huruf kapital yang benar.',
    examples: [
      {
        prompt: 'Jabodetabek (Jakarta, Bogor, Depok, Tangerang, Bekasi)',
        explanation: 'Akronim nama diri dari gabungan suku kata diawali huruf kapital.',
      },
      {
        prompt: 'Sumbar (Sumatera Barat) & Sulsel (Sulawesi Selatan)',
        explanation: 'Memudahkan penyebutan wilayah dalam berita dan geografi.',
      },
    ],
    relatedWords: ['akronim', 'kapital', 'geografi'],
    practiceQuestions: [
      {
        id: 'lh03-q1',
        question: 'Penulisan akronim nama kawasan dari Jakarta, Bogor, Depok, Tangerang, dan Bekasi yang benar adalah...',
        options: ['Jabodetabek', 'JABODETABEK', 'jabodetabek', 'Jabo.De.Ta.Bek'],
        correctAnswer: 'Jabodetabek',
        explanation: 'Akronim nama diri gabungan suku kata hanya diawali satu huruf kapital.',
      },
      {
        id: 'lh03-q2',
        question: 'Manakah yang merupakan contoh akronim nama lembaga/organisasi dari gabungan suku kata?',
        options: ['Bulog (Badan Urusan Logistik)', 'KTP', 'UUD', 'SD'],
        correctAnswer: 'Bulog (Badan Urusan Logistik)',
        explanation: 'Bulog dibaca sebagai satu kata utuh dari gabungan suku kata Bu-log.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-h-04',
    materialCode: 'H-04',
    moduleCode: 'H',
    moduleName: 'Akronim',
    title: 'Akronim dalam Teknologi dan Media Pembelajaran',
    difficulty: 'Pemula',
    targetAudience: 'SD, SMP, dan Umum',
    displayOrder: 4,
    learningObjectives: [
      'Mengenal akronim istilah digital seperti surel, posel, gawai, dan warganet/netizen (padanan).',
      'Menggunakan istilah teknologi berbahasa Indonesia yang baku.',
    ],
    explanation:
      'Perkembangan teknologi melahirkan banyak akronim Indonesia yang ringkas, seperti "surel" (surat elektronik) sebagai padanan email, "laman" dan "tautan", serta "posko" (pos komando) dan "iptek" (ilmu pengetahuan dan teknologi).',
    learningActivity:
      'Susun 3 kalimat instruksi pengiriman tugas sekolah memakai akronim "daring", "luring", dan "surel".',
    examples: [
      {
        prompt: 'surel = surat elektronik',
        explanation: 'Padanan baku untuk surat yang dikirim melalui jaringan internet.',
      },
      {
        prompt: 'iptek = ilmu pengetahuan dan teknologi',
        explanation: 'Akronim bukan nama diri sehingga seluruh hurufnya ditulis kecil.',
      },
    ],
    relatedWords: ['surel', 'iptek', 'daring'],
    practiceQuestions: [
      {
        id: 'lh04-q1',
        question: 'Apa kepanjangan dan penulisan tepat untuk akronim padanan kata "email"?',
        options: ['surel (surat elektronik)', 'SUREL (Surat Elektronik)', 'su-rel', 'sur.el.'],
        correctAnswer: 'surel (surat elektronik)',
        explanation: 'Surel bukan nama diri sehingga ditulis seluruhnya huruf kecil tanpa titik.',
      },
      {
        id: 'lh04-q2',
        question: 'Dalam kalimat "Kemajuan ... mendorong lahirnya alat kesehatan canggih", akronim baku yang tepat adalah...',
        options: ['iptek', 'IPTEK', 'Ip.Tek', 'ip-tek'],
        correctAnswer: 'iptek',
        explanation: 'Iptek adalah akronim umum bukan nama diri sehingga ditulis huruf kecil.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-h-05',
    materialCode: 'H-05',
    moduleCode: 'H',
    moduleName: 'Akronim',
    title: 'Pembentukan dan Penulisan Akronim yang Benar (EYD V)',
    difficulty: 'Menengah',
    targetAudience: 'SMP, SMA, dan Umum',
    displayOrder: 5,
    learningObjectives: [
      'Membedakan tiga aturan penulisan akronim dalam EYD V.',
      'Menentukan kapan akronim ditulis kapital semua, kapital awal saja, atau huruf kecil semua.',
    ],
    explanation:
      'EYD V membagi penulisan akronim menjadi tiga pola baku: (1) Nama diri dari gabungan HURUF AWAL saja ditulis KAPITAL SEMUA tanpa titik ("BIN", "LIPI", "SIM", "PASI"); (2) Nama diri dari gabungan SUKU KATA/huruf dan suku kata diawali KAPITAL pada huruf pertama saja ("Bappenas", "Kemendikdasmen", "Kalteng"); (3) Bukan nama diri ditulis HURUF KECIL SEMUA ("daring", "pemilu", "tilang").',
    learningActivity:
      'Kelompokkan 6 akronim berikut berdasarkan tiga aturan EYD V: SIM, Bappenas, pemilu, KOWANI, radar, Posyandu/posyandu.',
    examples: [
      {
        prompt: 'Daring (dalam jaringan) & Luring (luar jaringan)',
        incorrectForm: 'DARING / LURING',
        explanation: 'Akronim bukan nama diri ditulis seluruhnya dengan huruf kecil.',
      },
      {
        prompt: 'Kemendikdasmen / Bappenas',
        incorrectForm: 'BAPPENAS',
        explanation: 'Akronim nama diri yang berasal dari gabungan suku kata diawali satu huruf kapital.',
      },
    ],
    relatedWords: ['akronim', 'eyd', 'lembaga'],
    practiceQuestions: [
      {
        id: 'lh05-q1',
        question: 'Manakah contoh akronim bukan nama diri yang penulisannya tepat?',
        options: ['daring', 'DARING', 'D.A.R.I.N.G', 'Da-Ring'],
        correctAnswer: 'daring',
        explanation: 'Akronim bukan nama diri (dalam jaringan) ditulis dengan huruf kecil semua.',
      },
      {
        id: 'lh05-q2',
        question: 'Mengapa "Bappenas" ditulis hanya dengan huruf B kapital, sedangkan "SIM" ditulis kapital semua?',
        options: [
          'Bappenas gabungan suku kata nama diri, sedangkan SIM gabungan huruf awal nama diri',
          'Bappenas bukan kata baku, sedangkan SIM kata serapan',
          'SIM berasal dari bahasa daerah, sedangkan Bappenas dari bahasa asing',
          'Keduanya boleh ditulis dengan huruf kecil semua',
        ],
        correctAnswer: 'Bappenas gabungan suku kata nama diri, sedangkan SIM gabungan huruf awal nama diri',
        explanation: 'Aturan EYD V membedakan gabungan huruf awal (kapital semua) vs gabungan suku kata (kapital awal saja).',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-h-06',
    materialCode: 'H-06',
    moduleCode: 'H',
    moduleName: 'Akronim',
    title: 'Akronim Nama Diri Gabungan Huruf Awal vs Suku Kata',
    difficulty: 'Menengah',
    targetAudience: 'SMP dan SMA',
    displayOrder: 6,
    learningObjectives: [
      'Menghindari kekeliruan menulis "BAPPENAS" atau "Pemilu" di tengah kalimat.',
      'Menyunting teks pengumuman dan berita agar penulisan akronim seragam.',
    ],
    explanation:
      'Di media massa masih sering dijumpai penulisan kapital seluruhnya pada akronim suku kata seperti "BULOG" atau "PEMILU". Menurut kaidah ejaan resmi, cukup tulis "Bulog" (nama lembaga dari suku kata) dan "pemilu" (bukan nama diri, huruf kecil). Sementara "LAN" (Lembaga Administrasi Negara) dan "PASI" (Persatuan Atletik Seluruh Indonesia) ditulis kapital semua karena murni huruf awal.',
    learningActivity:
      'Sunting kalimat ini sesuai EYD V: "PEMILU tahun ini diselenggarakan sesuai arahan BAPPENAS dan BULOG."',
    examples: [
      {
        prompt: 'Bulog, Bappenas, Kowani (kapital di huruf pertama saja)',
        incorrectForm: 'BULOG, BAPPENAS, KOWANI',
        explanation: 'Dibentuk dari suku kata nama lembaga sehingga cukup kapital di awal.',
      },
      {
        prompt: 'LAN, BIG, BIN, SIM (kapital seluruhnya)',
        explanation: 'Dibentuk dari deretan huruf awal tiap kata pembentuk nama diri dan dilafalkan sebagai kata.',
      },
    ],
    relatedWords: ['kapital', 'pemilu', 'instansi'],
    practiceQuestions: [
      {
        id: 'lh06-q1',
        question: 'Penulisan kalimat berita yang sesuai EYD V adalah...',
        options: [
          'Pelaksanaan pemilu berjalan tertib dan dipantau oleh Bawaslu.',
          'Pelaksanaan PEMILU berjalan tertib dan dipantau oleh BAWASLU.',
          'Pelaksanaan Pemilu berjalan tertib dan dipantau oleh BAWASLU.',
          'Pelaksanaan pemilu berjalan tertib dan dipantau oleh bawaslu.',
        ],
        correctAnswer: 'Pelaksanaan pemilu berjalan tertib dan dipantau oleh Bawaslu.',
        explanation: '"pemilu" bukan nama diri (huruf kecil), sedangkan "Bawaslu" (Badan Pengawas Pemilu) akronim nama lembaga gabungan suku kata (kapital awal).',
      },
      {
        id: 'lh06-q2',
        question: 'Akronim berikut yang tepat ditulis dengan huruf kapital seluruhnya adalah...',
        options: ['SIM (Surat Izin Mengemudi)', 'Bappenas', 'Kalteng', 'Puskesmas'],
        correctAnswer: 'SIM (Surat Izin Mengemudi)',
        explanation: 'SIM terdiri atas huruf awal S-I-M dan merupakan nama diri dokumen resmi.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-h-07',
    materialCode: 'H-07',
    moduleCode: 'H',
    moduleName: 'Akronim',
    title: 'Akronim Serapan dan Akronim Dunia Sains (Radar, Laser, Sonar)',
    difficulty: 'Menengah',
    targetAudience: 'SMP, SMA, dan Umum',
    displayOrder: 7,
    learningObjectives: [
      'Mengetahui bahwa kata sains populer seperti radar, laser, dan sonar berawal dari akronim.',
      'Menulis istilah akronim sains yang telah menjadi kata benda umum dengan huruf kecil.',
    ],
    explanation:
      'Sejumlah istilah ilmiah internasional sebenarnya lahir sebagai akronim lalu membaku menjadi kata umum Bahasa Indonesia: "radar" (radio detecting and ranging), "laser" (light amplification by stimulated emission of radiation), dan "sonar" (sound navigation and ranging). Semuanya ditulis huruf kecil.',
    learningActivity:
      'Telusuri asal kata "radar", "laser", dan "modem" di Kamus EduZone lalu catat definisinya.',
    examples: [
      {
        prompt: 'radar, laser, sonar, modem (bukan nama diri)',
        incorrectForm: 'RADAR, LASER',
        explanation: 'Meski berawal dari akronim teknis Inggris, kata-kata ini telah membaku sebagai nomina umum berhuruf kecil.',
      },
      {
        prompt: 'rubik vs batik vs komputer — bedakan kata biasa dengan akronim',
        explanation: 'Tidak semua kata pendek adalah akronim; cek etimologi kata sebelum menafsirkannya.',
      },
    ],
    relatedWords: ['radar', 'laser', 'sonar'],
    practiceQuestions: [
      {
        id: 'lh07-q1',
        question: 'Penulisan kata serapan yang berasal dari akronim teknologi dalam kalimat berita yang benar adalah...',
        options: [
          'Kapal penelitian memetakan dasar laut menggunakan gelombang sonar.',
          'Kapal penelitian memetakan dasar laut menggunakan gelombang S.O.N.A.R.',
          'Kapal penelitian memetakan dasar laut menggunakan gelombang SONAR.',
          'Kapal penelitian memetakan dasar laut menggunakan gelombang "So-Nar".',
        ],
        correctAnswer: 'Kapal penelitian memetakan dasar laut menggunakan gelombang sonar.',
        explanation: 'Sonar telah menjadi kata benda umum (bukan nama diri) sehingga ditulis huruf kecil.',
      },
      {
        id: 'lh07-q2',
        question: 'Manakah di antara kata berikut yang BUKAN merupakan akronim?',
        options: ['Kamus', 'Radar', 'Tilang', 'Pemilu'],
        correctAnswer: 'Kamus',
        explanation: 'Kamus adalah kata tunggal serapan dari Arab (qamus), bukan gabungan suku kata/huruf.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-h-08',
    materialCode: 'H-08',
    moduleCode: 'H',
    moduleName: 'Akronim',
    title: 'Akronim Produk Budaya, Bahasa Gaul, vs Akronim Resmi Negara',
    difficulty: 'Lanjutan',
    targetAudience: 'SMA dan Mahasiswa',
    displayOrder: 8,
    learningObjectives: [
      'Membedakan akronim baku yang terdaftar di kamus dari akronim informal musiman.',
      'Menjaga laras formal naskah dengan menghindari akronim tidak baku.',
    ],
    explanation:
      'Bahasa Indonesia lisan sangat produktif menciptakan akronim informal seperti "baper", "mager", atau "gercep". Akronim ragam cakapan tersebut wajar di komunikasi santai, tetapi dalam skripsi, surat dinas, atau laporan resmi wajib diganti padanan bakunya ("terbawa perasaan", "malas bergerak", "sigap").',
    learningActivity:
      'Buat tabel berisi 5 akronim ragam cakapan populer dan padanan kata baku resminya untuk keperluan penulisan ilmiah.',
    examples: [
      {
        prompt: 'Ragam resmi: "Petugas bertindak sigap menolong warga."',
        incorrectForm: 'Petugas bertindak gercep menolong warga.',
        explanation: '"gercep" (gerak cepat) merupakan akronim cakapan yang tidak sesuai untuk laporan resmi.',
      },
      {
        prompt: 'Ragam resmi: "Rapat koordinasi membahas anggaran."',
        incorrectForm: 'Rakor membahas anggaran.',
        explanation: 'Dalam dokumen formal tingkat tinggi, uraikan kepanjangannya lebih dulu sebelum menyingkat.',
      },
    ],
    relatedWords: ['sigap', 'ragam', 'cakapan'],
    practiceQuestions: [
      {
        id: 'lh08-q1',
        question: 'Mengapa akronim informal seperti "mager" dan "baper" sebaiknya tidak dipakai dalam karya tulis ilmiah?',
        options: [
          'Karena termasuk ragam cakapan tidak baku sehingga menyalahi laras bahasa akademik',
          'Karena huruf penyusunnya lebih dari lima huruf',
          'Karena semua akronim dilarang dalam karya tulis ilmiah',
          'Karena berasal dari unsur kata kerja aktif',
        ],
        correctAnswer: 'Karena termasuk ragam cakapan tidak baku sehingga menyalahi laras bahasa akademik',
        explanation: 'Karya ilmiah menuntut ragam bahasa resmi dan kosakata baku.',
      },
      {
        id: 'lh08-q2',
        question: 'Cara terbaik memperkenalkan akronim lembaga dalam paragraf pertama laporan resmi adalah...',
        options: [
          'Menuliskan kepanjangan lengkapnya dahulu diikuti akronim di dalam tanda kurung',
          'Langsung memakai akronim tanpa penjelasan di seluruh halaman',
          'Menulisnya dengan huruf miring seluruhnya',
          'Menambahkan tanda titik setelah setiap suku kata',
        ],
        correctAnswer: 'Menuliskan kepanjangan lengkapnya dahulu diikuti akronim di dalam tanda kurung',
        explanation: 'Contoh: Badan Perencanaan Pembangunan Nasional (Bappenas).',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-h-09',
    materialCode: 'H-09',
    moduleCode: 'H',
    moduleName: 'Akronim',
    title: 'Kaedah Pengimbuhan dan Pemenggalan pada Akronim',
    difficulty: 'Lanjutan',
    targetAudience: 'SMA, Mahasiswa, dan Editor',
    displayOrder: 9,
    learningObjectives: [
      'Menulis bentuk berimbuhan dari akronim baku dengan tepat (menilang, didaringkan, pemilu).',
      'Memahami kapan tanda hubung dipakai saat akronim berkapital bertemu imbuhan.',
    ],
    explanation:
      'Akronim bukan nama diri yang sudah mapan dapat diberi imbuhan layaknya kata dasar biasa: "tilang → menilang, ditilang", "daring → didaringkan", "sinetron → persinetronan". Namun, apabila akronim atau singkatan berhuruf kapital mendapat imbuhan, pisahkan dengan tanda hubung sebelum akronim ("di-SIM-kan", "me-PHK-kan").',
    learningActivity:
      'Bentuklah kata kerja pasif atau aktif yang benar dari kata dasar akronim: tilang, sensor/sinetron, dan SMS/PHK.',
    examples: [
      {
        prompt: 'Pelanggar lalu lintas itu ditilang petugas.',
        explanation: '"tilang" berimbuhan di- ditulis serangkai huruf kecil.',
      },
      {
        prompt: 'Kebijakan itu di-Bappenas-kan / di-PHK-kan (memakai tanda hubung).',
        explanation: 'Sesuai EYD V, imbuhan yang dirangkai dengan bentuk berhuruf kapital wajib dipisahkan tanda hubung.',
      },
    ],
    relatedWords: ['imbuhan', 'tanda hubung', 'tilang'],
    practiceQuestions: [
      {
        id: 'lh09-q1',
        question: 'Penulisan bentuk berimbuhan pada akronim bukan nama diri yang tepat adalah...',
        options: [
          'Pengendara yang menerobos lampu merah langsung ditilang petugas.',
          'Pengendara yang menerobos lampu merah langsung di-TILANG petugas.',
          'Pengendara yang menerobos lampu merah langsung di tilang petugas.',
          'Pengendara yang menerobos lampu merah langsung di-tilang petugas.',
        ],
        correctAnswer: 'Pengendara yang menerobos lampu merah langsung ditilang petugas.',
        explanation: 'Akronim umum "tilang" mendapat awalan di- secara serangkai tanpa tanda hubung.',
      },
      {
        id: 'lh09-q2',
        question: 'Apabila bentuk singkatan atau akronim kapital diberi awalan dan akhiran, aturan tanda hubungnya adalah...',
        options: [
          'Menggunakan tanda hubung di antara imbuhan dan unsur kapital (misalnya: me-SIM-kan)',
          'Menulis semuanya tanpa spasi dan tanda hubung (meSIMkan)',
          'Mengganti seluruh huruf kapital menjadi miring',
          'Menulis tanda titik setelah imbuhan (me.SIM.kan)',
        ],
        correctAnswer: 'Menggunakan tanda hubung di antara imbuhan dan unsur kapital (misalnya: me-SIM-kan)',
        explanation: 'EYD V mewajibkan tanda hubung untuk merangkai unsur berhuruf nonkapital dengan huruf kapital.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-h-10',
    materialCode: 'H-10',
    moduleCode: 'H',
    moduleName: 'Akronim',
    title: 'Merancang Akronim Komunikatif untuk Program & Gerakan Literasi',
    difficulty: 'Lanjutan',
    targetAudience: 'Mahasiswa dan Profesional',
    displayOrder: 10,
    learningObjectives: [
      'Merumuskan kriteria akronim yang mudah diingat, etis, dan mengikuti kaidah fonotaktik Indonesia.',
      'Mengevaluasi efektivitas akronim nama program resmi.',
    ],
    explanation:
      'EYD V memberi panduan penting dalam penciptaan akronim baru: jumlah suku kata sebaiknya tidak melebihi jumlah suku kata yang lazim pada kata Indonesia, dan gabungan huruf atau suku kata harus memperhatikan keserasian vokal-konsonan sehingga mudah dilafalkan serta tidak bermakna negatif.',
    learningActivity:
      'Rancang satu nama program literasi sekolah beserta akronimnya yang ringkas (2–3 suku kata), bermakna positif, dan tulis sesuai kaidah EYD V.',
    examples: [
      {
        prompt: 'Gernas Baku (Gerakan Nasional Orang Tua Membacakan Buku)',
        explanation: 'Ringkas, mudah diucapkan, dan tidak menimbulkan konotasi keliru.',
      },
      {
        prompt: 'Posyandu (Pos Pelayanan Terpadu)',
        explanation: 'Menjaga keseimbangan suku kata khas Bahasa Indonesia (pos-yan-du).',
      },
    ],
    relatedWords: ['fonotaktik', 'program', 'literasi'],
    practiceQuestions: [
      {
        id: 'lh10-q1',
        question: 'Syarat utama penciptaan akronim program baru yang baik menurut pedoman ejaan adalah...',
        options: [
          'Jumlah suku katanya wajar, mudah dilafalkan, dan serasi vokal-konsonannya',
          'Memiliki minimal delapan suku kata agar terdengar rumit',
          'Menggabungkan angka dan tanda baca acak di tengah kata',
          'Sulit diucapkan agar terkesan sangat teknis',
        ],
        correctAnswer: 'Jumlah suku katanya wajar, mudah dilafalkan, dan serasi vokal-konsonannya',
        explanation: 'Akronim yang baik bersifat ringkas, komunikatif, dan selaras kaidah bunyi bahasa Indonesia.',
      },
      {
        id: 'lh10-q2',
        question: 'Penulisan akronim nama program baru "Taman Bacaan Ceria" ("Tabacer") di dalam berita adalah...',
        options: ['Tabacer', 'TABACER', 'tabacer', 'Ta.Ba.Cer'],
        correctAnswer: 'Tabacer',
        explanation: 'Sebagai nama diri program yang dibentuk dari suku kata, huruf awalnya saja yang kapital.',
      },
    ],
    isPublished: true,
  },

  // ==========================================================================
  // MODUL I: SINGKATAN (10 Materi: 4 Pemula, 3 Menengah, 3 Lanjutan)
  // ==========================================================================
  {
    id: 'learn-i-01',
    materialCode: 'I-01',
    moduleCode: 'I',
    moduleName: 'Singkatan',
    title: 'Memahami Pengertian Singkatan dan Perbedaannya dengan Akronim',
    difficulty: 'Pemula',
    targetAudience: 'SD dan SMP',
    displayOrder: 1,
    learningObjectives: [
      'Membedakan singkatan (dilafalkan huruf demi huruf) dari akronim.',
      'Mengenal singkatan sehari-hari seperti SD, SMP, KTP, dan NKRI.',
    ],
    explanation:
      'Singkatan adalah bentuk pendek berupa satu huruf atau lebih yang dilafalkan huruf demi huruf (seperti "KTP" dibaca ka-te-pe, "SD" dibaca es-de) atau dilafalkan sesuai bentuk lengkapnya (seperti "hlm." dibaca halaman, "kg" dibaca kilogram).',
    learningActivity:
      'Kelompokkan daftar ini ke dalam Singkatan atau Akronim: KTP, pemilu, UUD, ponsel, DPR, tilang.',
    examples: [
      {
        prompt: 'NKRI, KTP, UUD, SD (tanpa tanda titik)',
        incorrectForm: 'K.T.P. / S.D.',
        explanation: 'Singkatan nama lembaga negara, dokumen resmi, dan badan organisasi ditulis kapital semua TANPA titik.',
      },
      {
        prompt: 'hlm. (halaman), tgl. (tanggal)',
        explanation: 'Singkatan umum satu kata diakhiri satu tanda titik.',
      },
    ],
    relatedWords: ['singkatan', 'lembaga', 'dokumen'],
    practiceQuestions: [
      {
        id: 'li01-q1',
        question: 'Penulisan singkatan nama lembaga dan dokumen resmi negara yang benar menurut EYD V adalah...',
        options: ['KTP dan MPR', 'K.T.P. dan M.P.R.', 'Ktp dan Mpr', 'K.T.P dan M.P.R'],
        correctAnswer: 'KTP dan MPR',
        explanation: 'Singkatan nama lembaga dan dokumen resmi ditulis kapital seluruhnya tanpa tanda titik.',
      },
      {
        id: 'li01-q2',
        question: 'Mengapa "KTP" disebut singkatan, bukan akronim?',
        options: [
          'Karena KTP dilafalkan huruf demi huruf (ka-te-pe), bukan sebagai kata biasa',
          'Karena KTP hanya terdiri dari dua huruf',
          'Karena KTP berasal dari bahasa asing',
          'Karena KTP selalu ditulis dengan huruf kecil',
        ],
        correctAnswer: 'Karena KTP dilafalkan huruf demi huruf (ka-te-pe), bukan sebagai kata biasa',
        explanation: 'Singkatan alfabetis dieja per nama hurufnya.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-i-02',
    materialCode: 'I-02',
    moduleCode: 'I',
    moduleName: 'Singkatan',
    title: 'Singkatan Nama Orang dan Sapaan Umum (Sdr., Bapak, M. Hatta)',
    difficulty: 'Pemula',
    targetAudience: 'SD dan SMP',
    displayOrder: 2,
    learningObjectives: [
      'Menulis singkatan nama diri atau nama keluarga secara baku.',
      'Mengetahui aturan tanda titik dan spasi pada singkatan nama orang.',
    ],
    explanation:
      'Singkatan nama orang, gelar, sapaan, jabatan, atau pangkat diikuti tanda titik di belakang setiap unsur singkatan tersebut—misalnya "Moh. Hatta", "W.R. Supratman" atau "W. R. Supratman", serta sapaan "Sdr." (Saudara) dan "Bpk." (Bapak).',
    learningActivity:
      'Tuliskan tiga nama pahlawan nasional yang memiliki nama depan disingkat dengan tanda titik yang benar.',
    examples: [
      {
        prompt: 'A.H. Nasution atau Abdul Haris Nasution',
        explanation: 'Setiap huruf singkatan nama diri diikuti tanda titik.',
      },
      {
        prompt: 'Kepada Yth. Sdr. Raka Pratama',
        explanation: 'Sapaan singkat "Sdr." dan "Yth." masing-masing diakhiri satu tanda titik.',
      },
    ],
    relatedWords: ['sapaan', 'gelar', 'surat'],
    practiceQuestions: [
      {
        id: 'li02-q1',
        question: 'Penulisan singkatan sapaan "Saudara" dalam pembuka surat yang baku adalah...',
        options: ['Sdr.', 'Sdr', 'S.d.r.', 'sdr.'],
        correctAnswer: 'Sdr.',
        explanation: 'Singkatan sapaan yang terdiri atas tiga huruf diikuti satu tanda titik di akhir.',
      },
      {
        id: 'li02-q2',
        question: 'Manakah penulisan singkatan nama pahlawan yang tepat?',
        options: ['Moh. Hatta', 'Moh Hatta', 'M.oh. Hatta', 'MOH Hatta'],
        correctAnswer: 'Moh. Hatta',
        explanation: 'Singkatan nama depan "Moh." wajib diikuti tanda titik sebelum nama belakang.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-i-03',
    materialCode: 'I-03',
    moduleCode: 'I',
    moduleName: 'Singkatan',
    title: 'Singkatan Satuan Ukuran, Takaran, Timbangan, dan Mata Uang',
    difficulty: 'Pemula',
    targetAudience: 'SD dan SMP',
    displayOrder: 3,
    learningObjectives: [
      'Memahami bahwa lambang kimia, satuan ukuran, dan mata uang TIDAK memakai tanda titik.',
      'Menulis kg, cm, m, l, Rp, dan km dengan ejaan standar.',
    ],
    explanation:
      'Aturan penting yang sering dilanggar dalam soal maupun papan iklan adalah lambang satuan ukuran, takaran, timbangan, dan mata uang TIDAK diikuti tanda titik! Contoh benar: "5 kg", "10 cm", "2 km", dan "Rp50.000,00" (kecuali bila mengakhiri kalimat baru ditutup titik akhir kalimat).',
    learningActivity:
      'Perbaiki daftar belanja berikut agar sesuai EYD V: "Beras 5 kg., Gula 2 kg., Kain 150 cm., Harga Rp. 75.000,-".',
    examples: [
      {
        prompt: 'Jarak rumah ke sekolah adalah 3 km.',
        incorrectForm: 'Jarak rumah ke sekolah adalah 3 km.. / 3 km. jauhnya.',
        explanation: '"km" tanpa titik; tanda titik di akhir hanyalah titik penutup kalimat.',
      },
      {
        prompt: 'Rp50.000,00 (tanpa titik setelah Rp, tanpa spasi sebelum angka)',
        incorrectForm: 'Rp. 50.000,-',
        explanation: 'Penulisan lambang rupiah resmi dalam EYD V adalah Rp diikuti angka langsung.',
      },
    ],
    relatedWords: ['kilogram', 'meter', 'rupiah'],
    practiceQuestions: [
      {
        id: 'li03-q1',
        question: 'Penulisan satuan berat dan mata uang yang benar sesuai EYD V adalah...',
        options: [
          'Berat paket 4 kg dengan biaya kirim Rp18.000,00.',
          'Berat paket 4 kg. dengan biaya kirim Rp. 18.000,-.',
          'Berat paket 4 k.g. dengan biaya kirim Rp 18.000.',
          'Berat paket 4 Kg dengan biaya kirim Rp.18.000,00.',
        ],
        correctAnswer: 'Berat paket 4 kg dengan biaya kirim Rp18.000,00.',
        explanation: 'Satuan ukur ("kg") ditulis huruf kecil tanpa titik, dan "Rp" tanpa titik langsung diikuti angka.',
      },
      {
        id: 'li03-q2',
        question: 'Singkatan satuan panjang "sentimeter" yang baku adalah...',
        options: ['cm', 'cm.', 'Cm.', 'c.m.'],
        correctAnswer: 'cm',
        explanation: 'Lambang satuan internasional ditulis huruf kecil tanpa tanda titik.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-i-04',
    materialCode: 'I-04',
    moduleCode: 'I',
    moduleName: 'Singkatan',
    title: 'Singkatan Umum dalam Daftar Pustaka & Buku Pelajaran',
    difficulty: 'Pemula',
    targetAudience: 'SD, SMP, dan Umum',
    displayOrder: 4,
    learningObjectives: [
      'Mengenali arti singkatan hlm., No., Cet., dan Ed. di dalam buku.',
      'Menggunakan singkatan tersebut dengan tanda titik yang tepat.',
    ],
    explanation:
      'Saat membaca buku pelajaran atau katalog perpustakaan, kita sering menemui singkatan baku seperti "hlm." (halaman), "No." (nomor), "Cet." (cetakan), "Vol." (volume), dan "Ed." (edisi). Semuanya ditulis diakhiri satu tanda titik.',
    learningActivity:
      'Buka satu buku teks sekolahmu dan temukan minimal 3 singkatan informasi penerbitan pada halaman hak cipta.',
    examples: [
      {
        prompt: 'Lihat uraian lengkap pada hlm. 45.',
        incorrectForm: 'Lihat uraian lengkap pada hal. 45.',
        explanation: 'Singkatan baku "halaman" dalam EYD V adalah "hlm.", bukan "hal.".',
      },
      {
        prompt: 'Cet. ke-2, Vol. 3, No. 14',
        explanation: 'Membantu meringkas keterangan bibliografi secara seragam.',
      },
    ],
    relatedWords: ['halaman', 'bibliografi', 'edisi'],
    practiceQuestions: [
      {
        id: 'li04-q1',
        question: 'Singkatan baku untuk kata "halaman" dalam rujukan buku menurut EYD V adalah...',
        options: ['hlm.', 'hal.', 'h.l.m.', 'hlmn.'],
        correctAnswer: 'hlm.',
        explanation: 'Pedoman EYD V menetapkan "hlm." sebagai singkatan resmi kata halaman.',
      },
      {
        id: 'li04-q2',
        question: 'Singkatan "No." pada "Rumah No. 12" berarti...',
        options: ['Nomor', 'Nota', 'Nominal', 'Norma'],
        correctAnswer: 'Nomor',
        explanation: 'No. merupakan singkatan kata nomor (diakhiri satu titik).',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-i-05',
    materialCode: 'I-05',
    moduleCode: 'I',
    moduleName: 'Singkatan',
    title: 'Aturan Tanda Titik pada Singkatan Dua Huruf vs Tiga Huruf atau Lebih',
    difficulty: 'Menengah',
    targetAudience: 'SMA, Mahasiswa, dan Profesional',
    displayOrder: 5,
    learningObjectives: [
      'Menempatkan tanda titik dengan benar pada singkatan umum surat-menyurat.',
      'Membedakan pola titik pada singkatan dua huruf ("a.n.", "s.d.") dengan tiga huruf ("dkk.", "dll.", "Yth.").',
    ],
    explanation:
      'Dalam EYD V, singkatan umum dua huruf yang berasal dari gabungan kata ditulis dengan tanda titik pada MASING-MASING huruf: "a.n." (atas nama), "d.a." (dengan alamat), "u.b." (untuk beliau), dan "s.d." (sampai dengan — BUKAN s/d). Sementara itu, singkatan umum tiga huruf atau lebih hanya memakai SATU tanda titik di akhir: "dkk." (dan kawan-kawan), "dll." (dan lain-lain), "dsb." (dan sebagainya), "Yth." (Yang terhormat).',
    learningActivity:
      'Sunting kalimat surat ini: "Yth Bapak Kepala Sekolah, kegiatan berlangsung tanggal 1 s/d 5 Mei atas nama (a/n) panitia dkk"',
    examples: [
      {
        prompt: 'a.n. (atas nama), s.d. (sampai dengan), d.a. (dengan alamat)',
        incorrectForm: 'a/n, s/d, d/a',
        explanation: 'Singkatan umum dua huruf masing-masing diikuti tanda titik tanpa garis miring.',
      },
      {
        prompt: 'dkk. (dan kawan-kawan), hlm. (halaman), Yth. (Yang terhormat)',
        incorrectForm: 'd.k.k., y.t.h.',
        explanation: 'Singkatan tiga huruf atau lebih diikuti satu tanda titik di akhir.',
      },
    ],
    relatedWords: ['surat resmi', 'pedoman', 'ejaan'],
    practiceQuestions: [
      {
        id: 'li05-q1',
        question: 'Penulisan singkatan "sampai dengan" yang sesuai kaidah ejaan adalah...',
        options: ['s.d.', 's/d', 'sd.', 's.d'],
        correctAnswer: 's.d.',
        explanation: 'Singkatan gabungan dua kata umum ditulis dengan tanda titik di tiap huruf tanpa garis miring: s.d.',
      },
      {
        id: 'li05-q2',
        question: 'Manakah penulisan singkatan "atas nama" dan "dan lain-lain" yang seluruhnya tepat?',
        options: ['a.n. dan dll.', 'a/n dan d.l.l.', 'an. dan dll', 'a.n dan dll.'],
        correctAnswer: 'a.n. dan dll.',
        explanation: 'Dua huruf memakai dua titik (a.n.), tiga huruf atau lebih memakai satu titik di akhir (dll.).',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-i-06',
    materialCode: 'I-06',
    moduleCode: 'I',
    moduleName: 'Singkatan',
    title: 'Penulisan Gelar Akademik dan Jabatan Menurut EYD V',
    difficulty: 'Menengah',
    targetAudience: 'SMA, Mahasiswa, dan Profesional',
    displayOrder: 6,
    learningObjectives: [
      'Menulis gelar sarjana, magister, doktor, dan profesi dengan koma serta tanda titik yang benar.',
      'Menghindari kesalahan spasi atau titik ganda pada deretan gelar.',
    ],
    explanation:
      'Setiap gelar yang diletakkan di belakang nama dipisahkan dari nama oleh tanda KOMA, dan setiap unsur singkatan gelar diikuti tanda titik (contoh: "Ratna Sari, S.Pd., M.Hum." atau "Dr. Budi Santoso, S.H., M.H."). Perhatikan bahwa "Dr." (Doktor, gelar akademik S-3) diawali D kapital, berbeda dengan "dr." (dokter medis) yang diawali huruf kecil.',
    learningActivity:
      'Tuliskan dengan ejaan sempurna contoh nama lengkap dengan gelar: sarjana pendidikan, magister sains, dan dokter medis.',
    examples: [
      {
        prompt: 'Dr. Budi Santoso, M.Pd. (Doktor, Magister Pendidikan)',
        incorrectForm: 'Dr Budi Santoso M.Pd',
        explanation: 'Tanda koma memisahkan nama dan gelar di belakang; tiap unsur singkatan gelar bertitik.',
      },
      {
        prompt: 'dr. Citra Dewi (dokter medis) vs Dr. Citra Dewi (Doktor)',
        explanation: 'Huruf pertama d kecil (dr.) menandai profesi dokter, D kapital (Dr.) menandai gelar Doktor.',
      },
    ],
    relatedWords: ['sarjana', 'doktor', 'magister'],
    practiceQuestions: [
      {
        id: 'li06-q1',
        question: 'Penulisan nama dan gelar akademik sarjana humaniora yang benar adalah...',
        options: [
          'Ahmad Fauzan, S.Hum.',
          'Ahmad Fauzan S.Hum',
          'Ahmad Fauzan, SHum.',
          'Ahmad Fauzan S. Hum.',
        ],
        correctAnswer: 'Ahmad Fauzan, S.Hum.',
        explanation: 'Antara nama dan gelar ada koma, lalu S.Hum. bertitik pada setiap unsur singkatannya.',
      },
      {
        id: 'li06-q2',
        question: 'Apa perbedaan penulisan "dr." dan "Dr." dalam EYD V?',
        options: [
          '"dr." adalah singkatan profesi dokter, sedangkan "Dr." adalah gelar akademik Doktor',
          '"dr." dipakai di akhir nama, sedangkan "Dr." hanya untuk surat pribadi',
          'Keduanya memiliki arti sama dan bebas dipilih',
          '"Dr." singkatan dari Daring, sedangkan "dr." singkatan dari dari',
        ],
        correctAnswer: '"dr." adalah singkatan profesi dokter, sedangkan "Dr." adalah gelar akademik Doktor',
        explanation: 'Kapitalisasi membedakan profesi dokter umum/medis (dr.) dengan derajat Doktor (Dr.).',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-i-07',
    materialCode: 'I-07',
    moduleCode: 'I',
    moduleName: 'Singkatan',
    title: 'Singkatan Surat-Menyurat Dinas dan Alamat Resmi',
    difficulty: 'Menengah',
    targetAudience: 'SMA, Mahasiswa, dan Profesional',
    displayOrder: 7,
    learningObjectives: [
      'Menulis bagian alamat surat dengan singkatan yang tepat (Yth., Jln./Jl., RT/RW, No.).',
      'Menghindari pengulangan kata seperti "Kepada Yth." yang berlebihan.',
    ],
    explanation:
      'Dalam surat dinas, tidak perlu menulis "Kepada Yth." sekaligus—cukup "Yth." diikuti nama jabatan atau orang tanpa sapaan ganda ("Yth. Kepala SMPN 1 Nusantara", bukan "Kepada Yth. Bapak Kepala..."). Untuk nama jalan pada alamat surat, boleh disingkat "Jln." atau ditulis utuh "Jalan", sedangkan "RT" dan "RW" ditulis kapital tanpa titik.',
    learningActivity:
      'Susunlah satu bagian alamat tujuan surat undangan seminar sekolah sepanjang 4 baris sesuai EYD V.',
    examples: [
      {
        prompt: 'Yth. Direktur Perpustakaan Daerah\nJln. Merdeka No. 10\nJakarta Pusat',
        incorrectForm: 'Kepada Yth. Bapak Direktur Perpustakaan Daerah',
        explanation: '"Yth." sudah bermakna ditujukan kepada yang terhormat sehingga kata "Kepada" mubazir.',
      },
      {
        prompt: 'RT 03/RW 05 Kelurahan Sukamaju',
        explanation: 'RT dan RW ditulis kapital tanpa tanda titik.',
      },
    ],
    relatedWords: ['surat dinas', 'alamat', 'redaksi'],
    practiceQuestions: [
      {
        id: 'li07-q1',
        question: 'Pembuka alamat tujuan surat dinas yang paling efektif dan baku adalah...',
        options: [
          'Yth. Ketua Komite Sekolah',
          'Kepada Yth. Bapak Ketua Komite Sekolah',
          'Kepada Yang Terhormat Yth. Ketua Komite',
          'Yth: Ketua Komite Sekolah',
        ],
        correctAnswer: 'Yth. Ketua Komite Sekolah',
        explanation: 'Hindari pemborosan "Kepada Yth." dan gunakan tanda titik setelah "Yth.", bukan titik dua.',
      },
      {
        id: 'li07-q2',
        question: 'Penulisan singkatan Rukun Tetangga dan Rukun Warga yang benar adalah...',
        options: ['RT 02/RW 04', 'R.T. 02/R.W. 04', 'Rt 02/Rw 04', 'rt.02/rw.04'],
        correctAnswer: 'RT 02/RW 04',
        explanation: 'Singkatan organisasi masyarakat atau satuan wilayah administratif semacam RT/RW ditulis kapital tanpa titik.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-i-08',
    materialCode: 'I-08',
    moduleCode: 'I',
    moduleName: 'Singkatan',
    title: 'Singkatan Khusus Akademik & Rujukan Ilmiah (et al., ibid., op. cit.)',
    difficulty: 'Lanjutan',
    targetAudience: 'Mahasiswa dan Peneliti',
    displayOrder: 8,
    learningObjectives: [
      'Memahami arti dan cara penulisan singkatan kutipan ilmiah seperti dkk., et al., dan terj.',
      'Menjaga konsistensi huruf miring pada singkatan ungkapan Latin ilmiah.',
    ],
    explanation:
      'Dalam catatan kaki dan daftar pustaka akademik, singkatan berbahasa Indonesia ditulis tegak ("dkk." = dan kawan-kawan, "hlm." = halaman, "terj." = terjemahan, "peny." = penyunting), sedangkan singkatan yang masih mempertahankan bentuk Latin ditulis miring (*et al.* = dan kawan-kawan, *ibid.* = pada sumber yang sama persis di atasnya).',
    learningActivity:
      'Tulis satu contoh catatan kaki atau kutipan in-teks memakai padanan Indonesia "dkk." secara tepat.',
    examples: [
      {
        prompt: 'Santoso dkk. (2024, hlm. 12) menyatakan...',
        explanation: 'Penulisan bahasa Indonesia diutamakan memakai "dkk." (tegak) alih-alih "et al." jika menulis karya berbahasa Indonesia.',
      },
      {
        prompt: 'ibid. (ibidem — pada karya yang sama dikutip berurutan)',
        explanation: 'Singkatan istilah asing/Latin dalam teks Indonesia dicetak miring beserta titik akhirnya.',
      },
    ],
    relatedWords: ['kutipan', 'catatan kaki', 'referensi'],
    practiceQuestions: [
      {
        id: 'li08-q1',
        question: 'Jika menulis artikel berbahasa Indonesia dan ingin merujuk buku yang ditulis empat pengarang, bentuk singkatan Indonesia yang tepat adalah...',
        options: ['dkk.', 'd.k.k.', 'dsb.', 'dll.'],
        correctAnswer: 'dkk.',
        explanation: '"dkk." (dan kawan-kawan) merujuk pada penulis tambahan, sedangkan "dll." untuk benda/hal.',
      },
      {
        id: 'li08-q2',
        question: 'Bentuk singkatan "dll." dan "dsb." di tengah kalimat harus diperlakukan tepat. Mana yang khusus untuk merujuk orang?',
        options: ['dkk.', 'dll.', 'dst.', 'tsb.'],
        correctAnswer: 'dkk.',
        explanation: '"dkk." selalu digunakan untuk menyebut orang atau penulis lainnya.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-i-09',
    materialCode: 'I-09',
    moduleCode: 'I',
    moduleName: 'Singkatan',
    title: 'Singkatan di Akhir Kalimat: Aturan Tidak Menggandakan Tanda Titik',
    difficulty: 'Lanjutan',
    targetAudience: 'SMA, Mahasiswa, dan Editor',
    displayOrder: 9,
    learningObjectives: [
      'Menerapkan aturan penghilangan titik ganda saat singkatan bertitik menutup kalimat berita.',
      'Membedakan pemakaian tanda tanya/tanda seru setelah singkatan bertitik.',
    ],
    explanation:
      'Apabila sebuah kalimat pernyataan berakhir dengan singkatan yang sudah memiliki tanda titik (seperti "dll.", "dsb.", "hlm.", atau "S.Pd."), JANGAN menulis dua titik berurutan (".."). Satu tanda titik berfungsi ganda menutup singkatan sekaligus mengakhiri kalimat. Namun, jika kalimat berakhir dengan tanda tanya atau tanda seru, tanda titik singkatan tetap ditulis sebelum tanda tanya/seru ("Apakah Anda membawa buku catatan, pensil, dll.?").',
    learningActivity:
      'Perbaiki dua kalimat berikut: "Kami membeli kertas, pena, map, dll.." dan "Apakah acara dimulai pukul 08.00 WIB.?"',
    examples: [
      {
        prompt: 'Kami mempelajari sinonim, antonim, majas, dsb.',
        incorrectForm: 'Kami mempelajari sinonim, antonim, majas, dsb..',
        explanation: 'Tidak boleh ada dua tanda titik berturut-turut di akhir kalimat pernyataan.',
      },
      {
        prompt: 'Apakah kamu sudah membaca bab 1, bab 2, dst.?',
        explanation: 'Tanda titik singkatan dipertahankan di depan tanda tanya atau tanda seru.',
      },
    ],
    relatedWords: ['tanda baca', 'kalimat berita', 'penyuntingan'],
    practiceQuestions: [
      {
        id: 'li09-q1',
        question: 'Kalimat manakah yang penulisan tanda baca akhirnya benar?',
        options: [
          'Di perpustakaan tersedia kamus, ensiklopedia, atlas, dsb.',
          'Di perpustakaan tersedia kamus, ensiklopedia, atlas, dsb..',
          'Di perpustakaan tersedia kamus, ensiklopedia, atlas, dsb',
          'Di perpustakaan tersedia kamus, ensiklopedia, atlas, d.s.b..',
        ],
        correctAnswer: 'Di perpustakaan tersedia kamus, ensiklopedia, atlas, dsb.',
        explanation: 'Satu tanda titik di belakang "dsb." sekaligus menutup kalimat pernyataan.',
      },
      {
        id: 'li09-q2',
        question: 'Penulisan kalimat tanya yang diakhiri singkatan "dll." adalah...',
        options: [
          'Sudahkah kita menyiapkan meja, kursi, pengeras suara, dll.?',
          'Sudahkah kita menyiapkan meja, kursi, pengeras suara, dll?',
          'Sudahkah kita menyiapkan meja, kursi, pengeras suara, dll..?',
          'Sudahkah kita menyiapkan meja, kursi, pengeras suara, dll?.',
        ],
        correctAnswer: 'Sudahkah kita menyiapkan meja, kursi, pengeras suara, dll.?',
        explanation: 'Tanda titik milik singkatan "dll." tetap hadir diikuti langsung tanda tanya (?).',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-i-10',
    materialCode: 'I-10',
    moduleCode: 'I',
    moduleName: 'Singkatan',
    title: 'Tata Tulis Singkatan Terpadu dalam Dokumen Hukum & Administrasi',
    difficulty: 'Lanjutan',
    targetAudience: 'Mahasiswa dan Profesional',
    displayOrder: 10,
    learningObjectives: [
      'Menyunting naskah perjanjian, notulen, dan peraturan bebas dari singkatan liar.',
      'Menyeragamkan penulisan nomor peraturan (UU, PP, Perpres) dan waktu (WIB, WITA, WIT).',
    ],
    explanation:
      'Dalam naskah administrasi negara dan hukum, hindari singkatan buatan sendiri seperti "yg", "utk", "dgn", atau "tsb." di tengah paragraf formal—tulislah lengkap ("yang", "untuk", "dengan", "tersebut"). Singkatan zona waktu Indonesia ditulis kapital tanpa titik ("WIB", "WITA", "WIT"), serta perhatikan pemakaian "UU No. 20 Tahun 2003" secara konsisten.',
    learningActivity:
      'Ubah notulen singkat berikut menjadi bahasa baku tanpa singkatan liar: "Rapat dimulai pkl 09.00 w.i.b utk membahas juklak kegiatan tsb."',
    examples: [
      {
        prompt: 'Pukul 09.00 WIB (bukan "09.00 w.i.b." dan bukan "09:00")',
        incorrectForm: 'pkl 09:00 w.i.b.',
        explanation: 'Pemisah jam dan menit di Indonesia menggunakan tanda titik (09.00), diikuti zona waktu kapital tanpa titik (WIB).',
      },
      {
        prompt: 'Tulis utuh kata hubung: yang, untuk, dengan, terhadap',
        incorrectForm: 'yg, utk, dgn, thd',
        explanation: 'Singkatan pesan singkat tidak layak digunakan pada dokumen formal atau makalah.',
      },
    ],
    relatedWords: ['notulen', 'administrasi', 'formal'],
    practiceQuestions: [
      {
        id: 'li10-q1',
        question: 'Penulisan waktu dan zona waktu Indonesia bagian tengah yang baku adalah...',
        options: ['Pukul 14.30 WITA', 'Pukul 14:30 W.I.T.A.', 'Pkl 14.30 Wita', 'Jam 14:30 wita'],
        correctAnswer: 'Pukul 14.30 WITA',
        explanation: 'Jam memakai titik (14.30) dan singkatan zona waktu ditulis kapital seluruhnya tanpa titik (WITA).',
      },
      {
        id: 'li10-q2',
        question: 'Manakah kebiasaan penulisan yang harus dihindari dalam laporan resmi dan surat keputusan?',
        options: [
          'Memakai singkatan pesan singkat seperti "yg", "utk", "dgn", dan "tsb."',
          'Menuliskan "a.n." saat mewakili pejabat penanda tangan',
          'Menuliskan "UUD 1945" dengan huruf kapital tanpa titik',
          'Menulis "No." sebelum nomor surat resmi',
        ],
        correctAnswer: 'Memakai singkatan pesan singkat seperti "yg", "utk", "dgn", dan "tsb."',
        explanation: 'Kata tugas dan kata ganti dalam naskah resmi wajib ditulis lengkap.',
      },
    ],
    isPublished: true,
  },

  // ==========================================================================
  // MODUL J: KATA SERAPAN (10 Materi: 4 Pemula, 3 Menengah, 3 Lanjutan)
  // ==========================================================================
  {
    id: 'learn-j-01',
    materialCode: 'J-01',
    moduleCode: 'J',
    moduleName: 'Kata Serapan',
    title: 'Mengenal Apa Itu Kata Serapan dari Bahasa Daerah dan Asing',
    difficulty: 'Pemula',
    targetAudience: 'SD dan SMP',
    displayOrder: 1,
    learningObjectives: [
      'Menyadari bahwa Bahasa Indonesia diperkaya kata serapan dari bahasa daerah dan bahasa asing.',
      'Mengenali contoh serapan akrab seperti "pantai", "batik", "kursi", dan "televisi".',
    ],
    explanation:
      'Kata serapan adalah kata yang berasal dari bahasa lain (baik bahasa daerah Nusantara seperti Jawa, Sunda, Minangkabau, maupun bahasa asing seperti Sanskerta, Arab, Belanda, Portugis, dan Inggris) yang telah diadopsi atau disesuaikan ke dalam perbendaharaan Bahasa Indonesia.',
    learningActivity:
      'Cari kata "batik", "kursi", dan "jendela" di Kamus EduZone untuk melihat informasi bahasa asalnya.',
    examples: [
      {
        prompt: 'Jendela ← Portugis "janela"; Meja ← Portugis "mesa"',
        explanation: 'Banyak kosakata peralatan rumah tangga diserap melalui interaksi sejarah.',
      },
      {
        prompt: 'Batik, Canggih, Nyeri ← Bahasa daerah (Jawa/Sunda)',
        explanation: 'Bahasa daerah turut memperkaya kata baku Bahasa Indonesia modern.',
      },
    ],
    relatedWords: ['jendela', 'batik', 'canggih'],
    practiceQuestions: [
      {
        id: 'lj01-q1',
        question: 'Sumber utama kata serapan dalam Bahasa Indonesia berasal dari...',
        options: [
          'Bahasa daerah Nusantara dan berbagai bahasa asing',
          'Hanya bahasa Inggris saja',
          'Bahasa buatan komputer',
          'Hanya kata-kata singkatan',
        ],
        correctAnswer: 'Bahasa daerah Nusantara dan berbagai bahasa asing',
        explanation: 'Bahasa Indonesia berkembang secara dinamis dari akar Melayu, bahasa daerah, dan bahasa asing.',
      },
      {
        id: 'lj01-q2',
        question: 'Kata "nyeri" dan "canggih" merupakan sumbangan kosakata penting dari...',
        options: ['Bahasa daerah di Nusantara', 'Bahasa Yunani kuno', 'Bahasa Latin modern', 'Bahasa Jerman'],
        correctAnswer: 'Bahasa daerah di Nusantara',
        explanation: 'Kosakata daerah seperti Sunda dan Jawa memperkaya perbendaharaan baku.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-j-02',
    materialCode: 'J-02',
    moduleCode: 'J',
    moduleName: 'Kata Serapan',
    title: 'Kata Serapan dari Bahasa Sanskerta dan Arab dalam Kehidupan Sehari-hari',
    difficulty: 'Pemula',
    targetAudience: 'SD dan SMP',
    displayOrder: 2,
    learningObjectives: [
      'Mengenali kata serapan dari Sanskerta (bahasa, aksara, guru, negara) dan Arab (ilmu, kitab, adab, kabar).',
      'Memahami bagaimana kata-kata ini melebur sempurna dalam ejaan Indonesia.',
    ],
    explanation:
      'Jauh sebelum era modern, Bahasa Melayu dan Indonesia menyerap ribuan kosakata ilmu pengetahuan dan budaya dari bahasa Sanskerta ("bahasa", "siswa", "guru", "sastra", "warta") dan bahasa Arab ("ilmu", "adab", "kabar", "hakim", "musyawarah").',
    learningActivity:
      'Buatlah 2 kalimat masing-masing memuat kata serapan Sanskerta ("guru", "siswa", "sastra") dan Arab ("ilmu", "adab", "musyawarah").',
    examples: [
      {
        prompt: 'Bahasa, Siswa, Negara, Sastra ← Sanskerta',
        explanation: 'Menunjukkan pengaruh peradaban klasik pada bidang pendidikan dan kenegaraan.',
      },
      {
        prompt: 'Ilmu, Adab, Akhlak, Musyawarah ← Arab',
        explanation: 'Digunakan luas dalam kehidupan sosial, hukum, dan tata krama.',
      },
    ],
    relatedWords: ['bahasa', 'musyawarah', 'adab'],
    practiceQuestions: [
      {
        id: 'lj02-q1',
        question: 'Kata "guru", "siswa", dan "negara" diserap sejak berabad lampau dari bahasa...',
        options: ['Sanskerta', 'Belanda', 'Portugis', 'Prancis'],
        correctAnswer: 'Sanskerta',
        explanation: 'Banyak kosakata dasar pendidikan dan pemerintahan awal berasal dari bahasa Sanskerta.',
      },
      {
        id: 'lj02-q2',
        question: 'Manakah kelompok kata berikut yang berasal dari serapan bahasa Arab?',
        options: [
          'Ilmu, adab, kabar, musyawarah',
          'Kantor, apotek, buku, lampu',
          'Sepatu, bendera, gereja, keju',
          'Komputer, internet, gawai, aplikasi',
        ],
        correctAnswer: 'Ilmu, adab, kabar, musyawarah',
        explanation: 'Keempat kata tersebut merupakan serapan mapan dari bahasa Arab.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-j-03',
    materialCode: 'J-03',
    moduleCode: 'J',
    moduleName: 'Kata Serapan',
    title: 'Kata Serapan dari Bahasa Belanda dan Portugis',
    difficulty: 'Pemula',
    targetAudience: 'SD dan SMP',
    displayOrder: 3,
    learningObjectives: [
      'Mengenali kosakata serapan Belanda (kantor, gratis, koran, polisi) dan Portugis (bendera, sepatu, mentega).',
      'Menghindari kesalahan ejaan serapan Belanda seperti "kwalitas" dan "apotik".',
    ],
    explanation:
      'Interaksi niaga dan sejarah kolonial membawa banyak kata Portugis dan Belanda ke dalam Bahasa Indonesia. Dari Portugis kita mengenal "bendera", "sepatu", "sepeda/roda", "keju", dan "mentega"; dari Belanda kita menyerap "kantor", "buku", "gratis", "kulkas", dan "karcis".',
    learningActivity:
      'Cari makna dan asal kata "bendera" atau "kantor" melalui pencarian Kamus EduZone.',
    examples: [
      {
        prompt: 'Sepatu (Portugis: sapato), Bendera (Portugis: bandeira)',
        explanation: 'Disesuaikan pelafalan dan penulisannya dengan lidah Nusantara.',
      },
      {
        prompt: 'Kantor (Belanda: kantoor), Gratis (Belanda: gratis)',
        explanation: 'Vokal panjang Belanda "oo" menjadi "o" tunggal ("kantor").',
      },
    ],
    relatedWords: ['bendera', 'sepatu', 'kantor'],
    practiceQuestions: [
      {
        id: 'lj03-q1',
        question: 'Kata "kantoor" dari bahasa Belanda diserap secara baku ke Bahasa Indonesia menjadi...',
        options: ['Kantor', 'Kantur', 'Kanter', 'Kantoor'],
        correctAnswer: 'Kantor',
        explanation: 'Vokal ganda "oo" dalam kata Belanda disesuaikan menjadi satu huruf "o".',
      },
      {
        id: 'lj03-q2',
        question: 'Pasangan kata serapan dari bahasa Portugis yang telah menjadi kosakata umum Indonesia adalah...',
        options: ['Bendera, keju, sepatu', 'Aplikasi, sistem, data', 'Ilmu, hakim, kabar', 'Aksara, surya, bumi'],
        correctAnswer: 'Bendera, keju, sepatu',
        explanation: 'Ketiganya berakar dari bahasa Portugis (bandeira, queijo, sapato).',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-j-04',
    materialCode: 'J-04',
    moduleCode: 'J',
    moduleName: 'Kata Serapan',
    title: 'Serapan Istilah Harian Modern & Padanannya',
    difficulty: 'Pemula',
    targetAudience: 'SD, SMP, dan Umum',
    displayOrder: 4,
    learningObjectives: [
      'Mengenal bentuk serapan yang sudah baku seperti "foto", "telepon", "ekspor", dan "impor".',
      'Mengutamakan padanan Indonesia bila tersedia (misalnya unduh untuk download, unggah untuk upload).',
    ],
    explanation:
      'Bahasa Indonesia menerima istilah modern melalui penyesuaian ejaan (seperti "photo → foto", "telephone → telepon", "export → ekspor") sekaligus menciptakan padanan kreatif Nusantara seperti "unduh" (download), "unggah" (upload), "gawai" (gadget), dan "tetikus" (mouse).',
    learningActivity:
      'Ganti kata asing berikut dalam kalimatmu menjadi padanan Indonesia yang baku: download, upload, deadline, offline.',
    examples: [
      {
        prompt: 'Mengunduh berkas tugas dari portal sekolah.',
        incorrectForm: 'Mendownload file tugas dari portal sekolah.',
        explanation: 'Memanfaatkan padanan resmi "unduh" dan "berkas".',
      },
      {
        prompt: 'Foto (bukan "poto"), Telepon (bukan "telpon")',
        incorrectForm: 'poto, telpon',
        explanation: 'Mengikuti pola penyesuaian baku ph → f dan tetap mempertahankan vokal e.',
      },
    ],
    relatedWords: ['unduh', 'unggah', 'gawai'],
    practiceQuestions: [
      {
        id: 'lj04-q1',
        question: 'Padanan Bahasa Indonesia yang baku untuk kata "upload" dan "download" berturut-turut adalah...',
        options: [
          'Unggah dan unduh',
          'Unduh dan unggah',
          'Kirim dan tarik',
          'Masuk dan keluar',
        ],
        correctAnswer: 'Unggah dan unduh',
        explanation: 'Unggah berarti mengirim ke jaringan (upload), sedangkan unduh berarti mengambil dari jaringan (download).',
      },
      {
        id: 'lj04-q2',
        question: 'Bentuk serapan baku dari "export" dan "photo" dalam Bahasa Indonesia adalah...',
        options: ['Ekspor dan foto', 'Eksport dan photo', 'Expor dan poto', 'Ekspor dan poto'],
        correctAnswer: 'Ekspor dan foto',
        explanation: 'Gugus x menjadi ks, konsonan akhir t pada -rt sering tanggal (ekspor), dan ph menjadi f (foto).',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-j-05',
    materialCode: 'J-05',
    moduleCode: 'J',
    moduleName: 'Kata Serapan',
    title: 'Empat Cara Penyerapan: Adopsi, Adaptasi, Penerjemahan, dan Kreasi',
    difficulty: 'Menengah',
    targetAudience: 'SMP dan SMA',
    displayOrder: 5,
    learningObjectives: [
      'Membedakan proses adopsi (utuh), adaptasi (ubah ejaan), penerjemahan, dan kreasi.',
      'Mengklasifikasikan contoh kata seperti "bus/radio", "organisasi", "uji coba", dan "efektif".',
    ],
    explanation:
      'Penyerapan kata asing berjalan lewat empat jalur: (1) Adopsi — diserap utuh tanpa ubah ejaan ("radio", "film", "radar"); (2) Adaptasi — ejaan/lafal disesuaikan ("organization → organisasi", "system → sistem"); (3) Penerjemahan langsung ("try out → uji coba", "download → unduh"); (4) Kreasi — menciptakan konsep sepadan ("effective → efektif" atau istilah "swafoto" untuk selfie).',
    learningActivity:
      'Klasifikasikan kata "data", "teknologi", "uji coba", dan "swafoto" ke dalam empat jenis proses penyerapan di atas.',
    examples: [
      {
        prompt: 'Adopsi: "film", "video", "internet", "editor"',
        explanation: 'Bentuk tulisan sama dengan bahasa sumber, cukup dilafalkan dengan fonologi Indonesia.',
      },
      {
        prompt: 'Penerjemahan: "spare part → suku cadang"; "try out → uji coba"',
        explanation: 'Mengalihkan makna kata asing ke padanan kata Indonesia.',
      },
    ],
    relatedWords: ['adopsi', 'adaptasi', 'swafoto'],
    practiceQuestions: [
      {
        id: 'lj05-q1',
        question: 'Kata "organization" yang diserap menjadi "organisasi" melalui penyesuaian ejaan dan pelafalan disebut proses...',
        options: ['Adaptasi', 'Adopsi murni', 'Akronimisasi', 'Reduplikasi'],
        correctAnswer: 'Adaptasi',
        explanation: 'Adaptasi mengubah bentuk tulisan/bunyi kata asing agar sesuai kaidah ejaan Indonesia.',
      },
      {
        id: 'lj05-q2',
        question: 'Pasangan kata berikut yang termasuk penyerapan dengan cara penerjemahan atau kreasi padanan adalah...',
        options: [
          'Swafoto (selfie) dan suku cadang (spare part)',
          'Radio dan film',
          'Bank dan golf',
          'Data dan status',
        ],
        correctAnswer: 'Swafoto (selfie) dan suku cadang (spare part)',
        explanation: 'Keduanya menerjemahkan/menciptakan bentuk baru berbahasa Indonesia alih-alih mengeja ulang kata asing.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-j-06',
    materialCode: 'J-06',
    moduleCode: 'J',
    moduleName: 'Kata Serapan',
    title: 'Kaidah Penyesuaian Konsonan Asing (c, ch, q, x, ph, th)',
    difficulty: 'Menengah',
    targetAudience: 'SMP dan SMA',
    displayOrder: 6,
    learningObjectives: [
      'Menerapkan perubahan konsonan asing saat diserap ke Bahasa Indonesia.',
      'Menghindari kesalahan ejaan pada kata seperti teknologi, psikologi, akuarium, dan metode.',
    ],
    explanation:
      'Dalam EYD V, konsonan ganda dan gugus asing disederhanakan: "ph → f" (physic → fisik), "ch (bunyi k) → k" (technology → teknologi, bukan tekhnologi!), "th → t" (method → metode, theme → tema), "q → k" (quality → kualitas, aquarium → akuarium), dan "cc → k/ks" (access → akses).',
    learningActivity:
      'Ubah 5 kata sumber Inggris berikut menjadi kata serapan Indonesia baku: psychology, pharmacy, quota, technique, character.',
    examples: [
      {
        prompt: 'Technology → Teknologi; Psychology → Psikologi (ch menjadi k, tanpa h)',
        incorrectForm: 'tekhnologi, psikhologi',
        explanation: 'Gugus konsonan "ch" yang dilafalkan /k/ diserap menjadi huruf "k" saja.',
      },
      {
        prompt: 'Quality → Kualitas; Aquarium → Akuarium (qu menjadi ku)',
        incorrectForm: 'kwalitas, aquariun',
        explanation: 'Huruf "q" sebelum "u" diserap menjadi "ku".',
      },
    ],
    relatedWords: ['teknologi', 'kualitas', 'akuarium'],
    practiceQuestions: [
      {
        id: 'lj06-q1',
        question: 'Berdasarkan kaidah penyerapan "ch" menjadi "k", manakah penulisan yang baku?',
        options: [
          'Teknologi dan psikologi',
          'Tekhnologi dan psikhologi',
          'Technology dan psikologi',
          'Teknolohi dan psikologi',
        ],
        correctAnswer: 'Teknologi dan psikologi',
        explanation: 'Gugus "ch" dari bahasa asal diserap sederhana menjadi "k" tanpa huruf "h".',
      },
      {
        id: 'lj06-q2',
        question: 'Bentuk baku serapan kata "pharmacy" dan "method" dalam Bahasa Indonesia adalah...',
        options: ['Farmasi dan metode', 'Pharmasi dan methode', 'Farmasi dan metoda', 'Parmasi dan metode'],
        correctAnswer: 'Farmasi dan metode',
        explanation: 'Gugus "ph" berubah menjadi "f" dan "th" menjadi "t".',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-j-07',
    materialCode: 'J-07',
    moduleCode: 'J',
    moduleName: 'Kata Serapan',
    title: 'Penyesuaian Vokal dan Akhiran Asing (-tion, -ty, -ic, -ism)',
    difficulty: 'Menengah',
    targetAudience: 'SMP dan SMA',
    displayOrder: 7,
    learningObjectives: [
      'Menyerap akhiran ilmiah Inggris/Belanda dengan tepat: -tion → -si, -ty → -tas, -ism → -isme, -ic → -ik/-is.',
      'Membedakan kata benda (-ik: logika, fisika, teknik) dan kata sifat (-is: logis, praktis, kritis).',
    ],
    explanation:
      'Akhiran asing memiliki pola padanan yang sangat teratur: "-tion → -si" (communication → komunikasi), "-ty → -tas" (university → universitas), "-ism → -isme" (optimism → optimisme), dan "-ist → -is" (journalist → jurnalis). Khusus "-ic/-ical", perhatikan apakah menjadi nomina ("ekonomi", "logika") atau adjektiva berakhiran "-is" ("logis", "ekonomis", "teoretis" — bukan teoritis!).',
    learningActivity:
      'Konversikan kata sifat dari nomina berikut: praktik → ..., teori → ..., sistem → ..., ekonomi → ....',
    examples: [
      {
        prompt: 'Teori → Teoretis (Baku) — bukan "teoritis"',
        incorrectForm: 'teoritis',
        explanation: 'Diserap dari "theoretisch / theoretical" yang mempertahankan huruf "e" di tengah.',
      },
      {
        prompt: 'Sistem → Sistematis; Logika → Logis',
        explanation: 'Akhiran "-is" membentuk kata sifat baku.',
      },
    ],
    relatedWords: ['teoretis', 'logis', 'komunikasi'],
    practiceQuestions: [
      {
        id: 'lj07-q1',
        question: 'Bentuk kata sifat serapan baku yang berarti "berdasarkan teori" adalah...',
        options: ['Teoretis', 'Teoritis', 'Teoretik', 'Teoristis'],
        correctAnswer: 'Teoretis',
        explanation: 'Kaidah penyerapan menetapkan bentuk baku "teoretis" (bukan teoritis).',
      },
      {
        id: 'lj07-q2',
        question: 'Pasangan perubahan akhiran serapan yang tepat menurut EYD V adalah...',
        options: [
          '-tion → -si dan -ty → -tas',
          '-tion → -tiong dan -ty → -ti',
          '-ism → -is dan -ic → -isme',
          '-logy → -logi dan -ph → -p',
        ],
        correctAnswer: '-tion → -si dan -ty → -tas',
        explanation: 'Contoh: "information → informasi", "creativity → kreativitas".',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-j-08',
    materialCode: 'J-08',
    moduleCode: 'J',
    moduleName: 'Kata Serapan',
    title: 'Adaptasi Kata Serapan yang Mengalami Penyempitan atau Perluasan Makna',
    difficulty: 'Lanjutan',
    targetAudience: 'SMA dan Mahasiswa',
    displayOrder: 8,
    learningObjectives: [
      'Memahami pergeseran makna ketika kata diserap ke Bahasa Indonesia.',
      'Menganalisis contoh seperti "bujet/anggaran", "karier", "kompeten", dan "sarjana".',
    ],
    explanation:
      'Ketika diserap lintas budaya, makna kata bisa menyempit, meluas, atau bergeser. Kata Sanskerta "sarjana" awalnya bermakna orang bijak/cendekia secara umum, kini menyempit merujuk pada lulusan strata satu perguruan tinggi. Sebaliknya, kata "bapak/ibu" meluas menjadi sapaan hormat umum di luar ikatan darah.',
    learningActivity:
      'Bandingkan arti kata "sarjana" dan "saudara" di asal bahasanya dengan makna modern dalam Bahasa Indonesia.',
    examples: [
      {
        prompt: 'Sarjana (Sanskerta: orang pandai/utama → Indonesia: lulusan S-1)',
        explanation: 'Contoh penyempitan makna (spesialisasi) setelah diserap menjadi istilah pendidikan.',
      },
      {
        prompt: 'Motor / Mobil (Meluas di Indonesia sebagai jenis kendaraan khusus)',
        explanation: 'Dalam bahasa sumber, "motor" berarti mesin penggerak umum, di Indonesia menyempit jadi sepeda motor.',
      },
    ],
    relatedWords: ['sarjana', 'makna', 'spesialisasi'],
    practiceQuestions: [
      {
        id: 'lj08-q1',
        question: 'Kata "sarjana" yang dahulu bermakna orang bijak namun kini khusus merujuk lulusan perguruan tinggi mengalami gejala...',
        options: ['Penyempitan makna', 'Perluasan makna', 'Sinestesia', 'Peyorasi'],
        correctAnswer: 'Penyempitan makna',
        explanation: 'Cakupan arti kata menjadi lebih khusus atau sempit dibanding makna asalnya.',
      },
      {
        id: 'lj08-q2',
        question: 'Dalam menulis laporan akademik berbahasa Indonesia, mengapa kata "karier" (bukan karir) dan "manajemen" (bukan managemen) harus diutamakan?',
        options: [
          'Keduanya merupakan ejaan adaptasi baku yang tercantum dalam kamus resmi',
          'Keduanya tidak pernah dipakai dalam bahasa Inggris maupun Belanda',
          'Keduanya hanya boleh digunakan sebagai nama lembaga',
          'Ejaan "karir" merupakan akronim tidak baku',
        ],
        correctAnswer: 'Keduanya merupakan ejaan adaptasi baku yang tercantum dalam kamus resmi',
        explanation: 'Penyerapan Belanda "carrière" menjadi "karier", dan "management" menjadi "manajemen".',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-j-09',
    materialCode: 'J-09',
    moduleCode: 'J',
    moduleName: 'Kata Serapan',
    title: 'Menulis Istilah Asing yang Belum Diserap Secara Baku (Huruf Miring)',
    difficulty: 'Lanjutan',
    targetAudience: 'SMA, Mahasiswa, dan Editor',
    displayOrder: 9,
    learningObjectives: [
      'Menentukan kapan kata asing wajib dicetak miring vs kapan ditulis tegak.',
      'Mengenal padanan istilah teknologi informasi resmi (laman, peladen, peramban, daring).',
    ],
    explanation:
      'Menurut EYD V, kata atau ungkapan bahasa asing maupun bahasa daerah yang BELUM diserap ke dalam Bahasa Indonesia ditulis menggunakan huruf MIRING (*italic*)—misalnya "*work from home*", "*machine learning*". Sebaliknya, kata yang SUDAH diserap baku ("server/peladen", "aplikasi", "audit", "komputer") ditulis huruf TEGAK.',
    learningActivity:
      'Sunting kalimat ini: "Tim IT mengembangkan backend aplikasi memakai cloud dan memantau status server secara realtime."',
    examples: [
      {
        prompt: 'Teknologi *machine learning* membantu analisis data.',
        explanation: 'Ungkapan bahasa Inggris yang belum terserap baku ditulis miring.',
      },
      {
        prompt: 'Gunakan peramban terbaru untuk membuka laman perpustakaan.',
        explanation: 'Padanan Indonesia baku "peramban" (browser) dan "laman" (web page) ditulis tegak tanpa miring.',
      },
    ],
    relatedWords: ['peramban', 'peladen', 'laman'],
    practiceQuestions: [
      {
        id: 'lj09-q1',
        question: 'Bagaimana perlakuan tipografi terhadap kata bahasa Inggris yang belum terserap baku di tengah artikel Bahasa Indonesia?',
        options: [
          'Dicetak miring (italic)',
          'Ditulis dengan huruf kapital semua',
          'Diberi garis bawah dan tanda seru',
          'Diapit tanda kurung siku tanpa dicetak miring',
        ],
        correctAnswer: 'Dicetak miring (italic)',
        explanation: 'EYD V menetapkan penggunaan huruf miring untuk ungkapan bahasa asing atau daerah yang belum dibakukan.',
      },
      {
        id: 'lj09-q2',
        question: 'Padanan baku Bahasa Indonesia untuk istilah teknologi "browser" dan "server" adalah...',
        options: [
          'Peramban dan peladen',
          'Pencari dan penyimpan',
          'Gawai dan tetikus',
          'Tautan dan posel',
        ],
        correctAnswer: 'Peramban dan peladen',
        explanation: 'Istilah resmi bidang teknologi informasi menetapkan "peramban" (browser) dan "peladen" (server).',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-j-10',
    materialCode: 'J-10',
    moduleCode: 'J',
    moduleName: 'Kata Serapan',
    title: 'Penyuntingan Serapan Kembar: Memilih Bentuk Baku di Tengah Keragaman',
    difficulty: 'Lanjutan',
    targetAudience: 'Mahasiswa dan Profesional',
    displayOrder: 10,
    learningObjectives: [
      'Menghindari bentuk kembar serapan yang membingungkan: "masjid/mesjid", "atlet/atlit", "jadwal/jadual", "ekstrem/ekstrim".',
      'Memilih ejaan yang telah distandardisasi sesuai kaidah serapan modern.',
    ],
    explanation:
      'Sering muncul dua variasi ejaan dalam masyarakat karena jalur serapan berbeda (misalnya jalur lisan vs tulisan, atau Belanda vs Inggris). Bentuk baku resmi yang dipilih antara lain: "atlet" (bukan atlit), "ekstrem" (bukan ekstrim), "masjid" (bukan mesjid), "subjek" (bukan subyek), dan "efektif" (bukan efektip).',
    learningActivity:
      'Uji 6 pasang kata serapan berikut dan tandai bentuk bakunya: atlet/atlit, ekstrem/ekstrim, bus/bis, cokelat/coklat, masjid/mesjid, meterai/materai.',
    examples: [
      {
        prompt: 'Atlet, Ekstrem, Bus, Cokelat, Meterai (Baku)',
        incorrectForm: 'atlit, ekstrim, bis, coklat, materai',
        explanation: 'Semua mengikuti ejaan standar kamus resmi.',
      },
      {
        prompt: 'Karier, Februari, November (Baku)',
        incorrectForm: 'karir, Pebruari, Nopember',
        explanation: 'Mengikuti pola penyesuaian f dan v serta vokal "ie" pada karier.',
      },
    ],
    relatedWords: ['atlet', 'ekstrem', 'meterai', 'cokelat'],
    practiceQuestions: [
      {
        id: 'lj10-q1',
        question: 'Kelompok kata serapan yang seluruhnya baku adalah...',
        options: [
          'Atlet, ekstrem, bus, meterai, Februari',
          'Atlit, ekstrim, bis, materai, Pebruari',
          'Atlet, ekstrim, bus, materai, Februari',
          'Atlit, ekstrem, bis, meterai, Nopember',
        ],
        correctAnswer: 'Atlet, ekstrem, bus, meterai, Februari',
        explanation: 'Kelima kata tersebut adalah ejaan standar baku dalam kamus.',
      },
      {
        id: 'lj10-q2',
        question: 'Penulisan baku untuk kudapan manis dari biji kakao adalah...',
        options: ['Cokelat', 'Coklat', 'Choklat', 'Cokelaat'],
        correctAnswer: 'Cokelat',
        explanation: 'Ejaan baku dalam Bahasa Indonesia adalah "cokelat" (tiga suku kata: co-ke-lat).',
      },
    ],
    isPublished: true,
  },

  // ==========================================================================
  // MODUL K: ETIMOLOGI (10 Materi: 4 Pemula, 3 Menengah, 3 Lanjutan)
  // ==========================================================================
  {
    id: 'learn-k-01',
    materialCode: 'K-01',
    moduleCode: 'K',
    moduleName: 'Etimologi',
    title: 'Mengenal Ilmu Etimologi: Melacak Jejak Kelahiran Kata',
    difficulty: 'Pemula',
    targetAudience: 'SD dan SMP',
    displayOrder: 1,
    learningObjectives: [
      'Memahami pengertian etimologi secara sederhana sebagai ilmu asal-usul kata.',
      'Mengetahui bahwa kata menyimpan kisah sejarah budaya di balik bunyinya.',
    ],
    explanation:
      'Etimologi adalah cabang ilmu bahasa yang menyelidiki asal-usul suatu kata serta perubahan bentuk dan maknanya sepanjang zaman. Mengetahui etimologi membuat belajar kosakata terasa seperti membaca cerita sejarah yang hidup.',
    learningActivity:
      'Pilih dua kata favoritmu (misalnya "aksara" dan "nusantara") lalu periksa catatan asal bahasanya di Kamus EduZone.',
    examples: [
      {
        prompt: 'Aksara ← Sanskerta akṣara (tidak musnah / kekal / abadi)',
        explanation: 'Mencerminkan betapa tulis-menulis dihargai untuk mengabadikan ilmu melampaui usia manusia.',
      },
      {
        prompt: 'Pustaka ← Sanskerta pustaka (naskah, kitab, buku)',
        explanation: 'Menjadi akar kata berimbuhan "perpustakaan" dan "pustakawan".',
      },
    ],
    relatedWords: ['etimologi', 'aksara', 'pustaka'],
    practiceQuestions: [
      {
        id: 'lk01-q1',
        question: 'Ilmu yang mempelajari asal-usul kata dan perkembangan maknanya sepanjang sejarah disebut...',
        options: ['Etimologi', 'Ortografi', 'Tipografi', 'Geologi'],
        correctAnswer: 'Etimologi',
        explanation: 'Etimologi menelusuri riwayat lahir dan berubahnya suatu kata.',
      },
      {
        id: 'lk01-q2',
        question: 'Kata "pustaka" yang menjadi akar kata "perpustakaan" diserap dari bahasa...',
        options: ['Sanskerta', 'Belanda', 'Portugis', 'Jepang'],
        correctAnswer: 'Sanskerta',
        explanation: 'Pustaka berasal dari bahasa Sanskerta yang berarti kitab atau naskah.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-k-02',
    materialCode: 'K-02',
    moduleCode: 'K',
    moduleName: 'Etimologi',
    title: 'Asal-Usul Kata "Nusantara", "Bahasa", dan "Merdeka"',
    difficulty: 'Pemula',
    targetAudience: 'SD dan SMP',
    displayOrder: 2,
    learningObjectives: [
      'Mengetahui arti historis unsur pembentuk kata "Nusantara" (nusa + antara).',
      'Memahami akar makna kata "bahasa" dan "merdeka" dalam sejarah Asia Tenggara.',
    ],
    explanation:
      'Kata "Nusantara" berasal dari kata Jawa Kuno/Sanskerta *nusa* (pulau) dan *antara* (luar/seberang/antara), yang pada masa Majapahit merujuk wilayah kepulauan. Kata "merdeka" berakar dari kata Sanskerta *maharddhika* (sangat makmur/luhur/bebas dari perbudakan), dan "bahasa" dari *bhāṣā* (ujaran atau tutur kata).',
    learningActivity:
      'Tuliskan rangkuman 3 kalimat tentang makna filosofis kata "Nusantara" dan "Merdeka" di buku catatanmu.',
    examples: [
      {
        prompt: 'Nusantara = nusa (pulau) + antara (seberang/penghubung)',
        explanation: 'Menggambarkan kesatuan gugusan pulau-pulau.',
      },
      {
        prompt: 'Merdeka ← maharddhika (kebebasan dan keluhuran)',
        explanation: 'Berkembang dari makna kemuliaan status menjadi kemerdekaan bangsa.',
      },
    ],
    relatedWords: ['nusantara', 'merdeka', 'bahasa'],
    practiceQuestions: [
      {
        id: 'lk02-q1',
        question: 'Secara etimologis, unsur "nusa" dalam kata Nusantara berarti...',
        options: ['Pulau', 'Gunung', 'Sungai', 'Awan'],
        correctAnswer: 'Pulau',
        explanation: 'Nusa bermakna pulau atau tanah air kepulauan.',
      },
      {
        id: 'lk02-q2',
        question: 'Kata "merdeka" berakar dari kata Sanskerta "maharddhika" yang bermakna...',
        options: ['Sangat mulia, berdaulat, dan bebas', 'Terikat peraturan ketat', 'Takluk oleh kerajaan lain', 'Bersembunyi di hutan'],
        correctAnswer: 'Sangat mulia, berdaulat, dan bebas',
        explanation: 'Dalam sejarahnya berkembang menjadi arti bebas dari penjajahan atau perbudakan.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-k-03',
    materialCode: 'K-03',
    moduleCode: 'K',
    moduleName: 'Etimologi',
    title: 'Jejak Jalur Rempah dalam Kosakata Sehari-hari',
    difficulty: 'Pemula',
    targetAudience: 'SD dan SMP',
    displayOrder: 3,
    learningObjectives: [
      'Menemukan jejak hubungan dagang Nusantara lewat asal kata benda harian.',
      'Mengenali pengaruh Tionghoa, Tamil, Arab, dan Portugis di dapur dan pasar.',
    ],
    explanation:
      'Pelabuhan Nusantara berabad-abad menjadi persinggahan pedagang dunia, sehingga nama barang dan pangan ikut tercatat dalam etimologi kata kita: dari Hokkian/Tionghoa hadir kata "teh", "tahu", "lumpia", dan "teko"; dari Tamil hadir "kedai", "kapal", dan "logam"; dari Portugis hadir "mentega" dan "keju".',
    learningActivity:
      'Periksa dapur atau kantin sekolah, catat 4 nama benda atau makanan yang berasal dari serapan jalur perdagangan.',
    examples: [
      {
        prompt: 'Kapal & Kedai ← Bahasa Tamil (kappal, kaṭai)',
        explanation: 'Bukti hubungan maritim dan perdagangan kuno Nusantara dengan India Selatan.',
      },
      {
        prompt: 'Teh & Teko ← Bahasa Hokkian / Tionghoa (tê, tê-ko)',
        explanation: 'Menunjukkan penyebaran budaya minum teh melalui jaringan dagang.',
      },
    ],
    relatedWords: ['kapal', 'kedai', 'logam'],
    practiceQuestions: [
      {
        id: 'lk03-q1',
        question: 'Kata "kapal" dan "kedai" menunjukkan jejak sejarah perdagangan antara Nusantara dan penutur bahasa...',
        options: ['Tamil', 'Belanda', 'Yunani', 'Prancis'],
        correctAnswer: 'Tamil',
        explanation: 'Perdagangan maritim masa lampau membawa banyak kosakata dagang Tamil ke bahasa Melayu.',
      },
      {
        id: 'lk03-q2',
        question: 'Kata "teh" dan "teko" masuk ke dalam kosakata Nusantara melalui interaksi budaya dengan penutur...',
        options: ['Tionghoa (Hokkian)', 'Portugis', 'Jerman', 'Spanyol'],
        correctAnswer: 'Tionghoa (Hokkian)',
        explanation: 'Istilah teh (tê) dan wadah penyeduhnya (tê-ko) berasal dari dialek Hokkian.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-k-04',
    materialCode: 'K-04',
    moduleCode: 'K',
    moduleName: 'Etimologi',
    title: 'Etimologi Kata Ilmu Pengetahuan: Kamus, Sekolah, & Matematika',
    difficulty: 'Pemula',
    targetAudience: 'SD dan SMP',
    displayOrder: 4,
    learningObjectives: [
      'Mengenal asal kata "kamus" (Arab: qamus/samudra luas), "sekolah" (Yunani: schole/waktu luang belajar), dan "matematika".',
      'Menginspirasi rasa ingin tahu melalui kisah makna di balik alat belajar.',
    ],
    explanation:
      'Tahukah kamu mengapa kitab kosakata disebut "kamus"? Kata ini berakar dari bahasa Arab *qāmūs* yang awalnya bermakna "lautan atau samudra yang sangat luas"—mengibaratkan luasnya lautan kata! Sementara kata "sekolah" berasal dari Yunani *scholē* yang berarti waktu luang yang dipakai untuk berdiskusi dan mencari ilmu.',
    learningActivity:
      'Tulis satu fakta menarik tentang asal kata "kamus" dan "sekolah" untuk dibagikan di mading kelas.',
    examples: [
      {
        prompt: 'Kamus ← Arab qāmūs (samudra luas)',
        explanation: 'Menggambarkan kekayaan tak bertepi khazanah kata suatu bahasa.',
      },
      {
        prompt: 'Sekolah ← Yunani scholē (waktu senggang untuk belajar/berfilsafat)',
        explanation: 'Masuk lewat bahasa Latin dan Portugis ("escola") serta Belanda ("school").',
      },
    ],
    relatedWords: ['kamus', 'sekolah', 'filsafat'],
    practiceQuestions: [
      {
        id: 'lk04-q1',
        question: 'Secara etimologis, kata "kamus" (qāmūs) pada mulanya mengibaratkan perbendaharaan kata seperti...',
        options: ['Samudra atau lautan yang luas', 'Puncak gunung berapi', 'Gedung bertingkat tinggi', 'Alat tulis dari bambu'],
        correctAnswer: 'Samudra atau lautan yang luas',
        explanation: 'Qamus berarti lautan dalam, melambangkan keluasan khazanah kosakata.',
      },
      {
        id: 'lk04-q2',
        question: 'Kata "sekolah" berakar dari kata Yunani "scholē" yang pada awalnya berarti...',
        options: [
          'Waktu luang yang dimanfaatkan untuk belajar dan berdiskusi',
          'Gedung ujian bertingkat',
          'Aturan baris-berbaris',
          'Pasar buku tua',
        ],
        correctAnswer: 'Waktu luang yang dimanfaatkan untuk belajar dan berdiskusi',
        explanation: 'Dari bahasa Yunani menyebar melalui bahasa Latin (schola) dan Portugis/Belanda.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-k-05',
    materialCode: 'K-05',
    moduleCode: 'K',
    moduleName: 'Etimologi',
    title: 'Akar Kata Yunani dan Latin dalam Istilah Ilmiah (Geo-, Bio-, Krono-)',
    difficulty: 'Menengah',
    targetAudience: 'SMP, SMA, dan Mahasiswa',
    displayOrder: 5,
    learningObjectives: [
      'Menebak makna istilah ilmiah baru berdasarkan morfem akar Yunani-Latin.',
      'Mengenali akar bio- (hidup), geo- (bumi), khronos (waktu), dan logos (ilmu/uraian).',
    ],
    explanation:
      'Sebagian besar istilah IPA dan IPS modern dirakit dari akar kata Yunani serta Latin. Jika kita memahami bahwa *khronos* = waktu, *logos* = uraian/ilmu, *bio* = hidup, *geo* = bumi, dan *tele* = jauh, maka kata seperti "kronologi", "biografi", "geografi", dan "telekomunikasi" langsung mudah dipahami tanpa menghafal buta.',
    learningActivity:
      'Uraikan arti unsur pembentuk kata berikut berdasarkan akarnya: kronologi, biografi, hidrologi, termometer.',
    examples: [
      {
        prompt: 'Kronologi ← Yunani khronos (waktu) + logos (uraian)',
        explanation: 'Akar kata "khronos" membantu kita memahami kata serumpun seperti "kronis" dan "sinkron".',
      },
      {
        prompt: 'Biografi ← bios (hidup) + graphein (menulis)',
        explanation: 'Riwayat hidup seseorang yang ditulis secara runtut.',
      },
    ],
    relatedWords: ['kronologi', 'biografi', 'geografi'],
    practiceQuestions: [
      {
        id: 'lk05-q1',
        question: 'Berdasarkan akar kata Yunani *khronos* (waktu) dan *syn-* (bersama), arti kata "sinkron" adalah...',
        options: [
          'Terjadi atau berjalan pada waktu yang bersamaan dan selaras',
          'Terlambat dari jadwal yang ditentukan',
          'Berjarak sangat jauh di luar angkasa',
          'Berukuran sangat kecil dan tersembunyi',
        ],
        correctAnswer: 'Terjadi atau berjalan pada waktu yang bersamaan dan selaras',
        explanation: 'Akar *khronos* berkaitan erat dengan waktu, demikian juga pada kronologi dan kronik.',
      },
      {
        id: 'lk05-q2',
        question: 'Jika *hydro* berarti air dan *logos* berarti ilmu, maka "hidrologi" adalah ilmu tentang...',
        options: ['Air, pergerakan, dan persebarannya di bumi', 'Lapisan batuan gunung api', 'Pola cuaca di atmosfer luar', 'Perubahan bunyi bahasa'],
        correctAnswer: 'Air, pergerakan, dan persebarannya di bumi',
        explanation: 'Pemahaman akar Yunani membantu menafsirkan ribuan istilah keilmuan.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-k-06',
    materialCode: 'K-06',
    moduleCode: 'K',
    moduleName: 'Etimologi',
    title: 'Eponim: Kata yang Lahir dari Nama Tokoh Sejarah dan Ilmuwan',
    difficulty: 'Menengah',
    targetAudience: 'SMP, SMA, dan Umum',
    displayOrder: 6,
    learningObjectives: [
      'Mengenal konsep eponim dalam etimologi (kata yang berasal dari nama tokoh/tempat).',
      'Memahami asal kata algoritma, volt, watt, dan celsius.',
    ],
    explanation:
      'Banyak istilah sains dan teknologi merupakan *eponim*—yakni kata yang diturunkan dari nama penemu atau tokoh sejarah. Contoh paling masyhur ialah "algoritma" dari nama matematikawan abad ke-9 Muhammad ibn Musa al-Khwarizmi (*Algoritmi*), serta satuan listrik "volt" (Alessandro Volta) dan "watt" (James Watt).',
    learningActivity:
      'Cari 3 eponim lain dalam pelajaran fisika atau geografi (misalnya diesel, pasteurisasi, celsius) dan tuliskan nama tokoh di baliknya.',
    examples: [
      {
        prompt: 'Algoritma ← Al-Khwarizmi ("Algoritmi")',
        explanation: 'Karya aljabar dan metode hitung sistematisnya menjadi dasar istilah algoritma modern.',
      },
      {
        prompt: 'Pasteurisasi ← Louis Pasteur',
        explanation: 'Proses pemanasan susu/cairan untuk membunuh kuman dinamai menurut penemunya.',
      },
    ],
    relatedWords: ['algoritma', 'eponim', 'ilmuwan'],
    practiceQuestions: [
      {
        id: 'lk06-q1',
        question: 'Kata "algoritma" berasal dari pelafalan Latin nama ilmuwan abad ke-9, yaitu...',
        options: ['Muhammad ibn Musa al-Khwarizmi', 'Aristoteles', 'Mpu Tantular', 'Ibn Sina'],
        correctAnswer: 'Muhammad ibn Musa al-Khwarizmi',
        explanation: 'Pelafalan Latin dari nama Al-Khwarizmi ("Algoritmi") melahirkan istilah algoritma.',
      },
      {
        id: 'lk06-q2',
        question: 'Kata yang berasal dari nama tokoh atau penemu seperti "volt" dan "pasteurisasi" disebut...',
        options: ['Eponim', 'Antonim', 'Akronim', 'Homofon'],
        correctAnswer: 'Eponim',
        explanation: 'Eponim adalah kata atau istilah yang diturunkan dari nama orang atau tokoh.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-k-07',
    materialCode: 'K-07',
    moduleCode: 'K',
    moduleName: 'Etimologi',
    title: 'Perbandingan Bahasa Kerabat Austronesia (Melayu, Jawa, Sunda, Tagalog)',
    difficulty: 'Menengah',
    targetAudience: 'SMP dan SMA',
    displayOrder: 7,
    learningObjectives: [
      'Mengetahui bahwa Bahasa Indonesia termasuk rumpun bahasa Austronesia.',
      'Mengamati kemiripan kata kerabat seperti mata, lima, batu, langit, dan rumah.',
    ],
    explanation:
      'Bahasa Indonesia tidak berdiri terpisah; ia berada satu keluarga besar dengan bahasa Jawa, Sunda, Minangkabau, Bugis, Bali, hingga Tagalog dan Malagasi dalam rumpun Austronesia. Kata-kata purba Austronesia seperti *mata*, *lima*, *batu*, *langit*, dan *api* bertahan nyaris utuh di seluruh Nusantara.',
    learningActivity:
      'Tanyakan kepada teman dari latar bahasa daerah berbeda apa kata untuk "mata", "lima", dan "batu" di daerah mereka, lalu bandingkan!',
    examples: [
      {
        prompt: 'Lima (Indonesia/Melayu) ≈ Lima (Jawa, Bugis, Tagalog)',
        explanation: 'Menunjukkan kekerabatan genetik bahasa-bahasa Nusantara dalam rumpun Austronesia.',
      },
      {
        prompt: 'Langit (Indonesia/Melayu) ≈ Langit (Sunda, Tagalog)',
        explanation: 'Kosakata inti alam mewarisi akar Proto-Austronesia yang sama.',
      },
    ],
    relatedWords: ['austronesia', 'kerabat', 'melayu'],
    practiceQuestions: [
      {
        id: 'lk07-q1',
        question: 'Bahasa Indonesia bersama bahasa Jawa, Sunda, Bugis, dan Tagalog termasuk dalam satu keluarga bahasa besar bernama...',
        options: ['Rumpun Austronesia', 'Rumpun Indo-Eropa', 'Rumpun Semit', 'Rumpun Sino-Tibet'],
        correctAnswer: 'Rumpun Austronesia',
        explanation: 'Sebagian besar bahasa di kepulauan Nusantara, Taiwan asli, hingga Polinesia serumpun dalam Austronesia.',
      },
      {
        id: 'lk07-q2',
        question: 'Mengapa kata bilangan "lima" dan kata "mata" sangat mirip di banyak bahasa Nusantara?',
        options: [
          'Karena diturunkan dari bahasa leluhur Austronesia yang sama',
          'Karena baru diciptakan pada abad ke-20',
          'Karena diserap langsung dari bahasa Latin',
          'Karena merupakan akronim perdagangan modern',
        ],
        correctAnswer: 'Karena diturunkan dari bahasa leluhur Austronesia yang sama',
        explanation: 'Kosakata inti anggota tubuh, bilangan dasar, dan alam paling stabil mempertahankan warisan purbanya.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-k-08',
    materialCode: 'K-08',
    moduleCode: 'K',
    moduleName: 'Etimologi',
    title: 'Perubahan Makna Kata Sepanjang Zaman: Ameliorasi dan Peyorasi',
    difficulty: 'Lanjutan',
    targetAudience: 'SMA dan Mahasiswa',
    displayOrder: 8,
    learningObjectives: [
      'Membedakan ameliorasi (peningkatan nilai rasa) dari peyorasi (penurunan nilai rasa).',
      'Menganalisis alasan sosial-budaya di balik bergesernya nilai kata dalam sejarah.',
    ],
    explanation:
      'Makna kata tidak statis; nilai rasanya bisa naik (*ameliorasi*) atau turun (*peyorasi*). Kata "wanita" dan "pramuniaga" mengalami ameliorasi karena dirasa lebih menghormati dibanding padanan lamanya, sedangkan kata "gerombolan" dan "oknum" mengalami peyorasi karena sering dipakai dalam konteks kejahatan atau pelanggaran.',
    learningActivity:
      'Cari riwayat perubahan makna kata "canggih" (yang dahulu bermakna suka mengomel/rewel dalam bahasa Melayu lama menjadi modern/rumit berteknologi tinggi).',
    examples: [
      {
        prompt: 'Canggih (dahulu: banyak cakap/sukar diatur → kini: modern & mutakhir) [Ameliorasi]',
        explanation: 'Nilai rasanya naik menjadi pujian atas kecerdasan teknologi.',
      },
      {
        prompt: 'Gerombolan (dahulu: kawanan/kumpulan netral → kini: kawanan pengacau) [Peyorasi]',
        explanation: 'Pergeseran konteks sejarah membuatnya bernuansa negatif.',
      },
    ],
    relatedWords: ['ameliorasi', 'peyorasi', 'canggih'],
    practiceQuestions: [
      {
        id: 'lk08-q1',
        question: 'Pergeseran nilai rasa kata dari netral menjadi berkonotasi lebih rendah atau negatif seperti kata "gerombolan" disebut...',
        options: ['Peyorasi', 'Ameliorasi', 'Asosiasi', 'Generalisasi'],
        correctAnswer: 'Peyorasi',
        explanation: 'Peyorasi adalah penurunan nilai rasa suatu kata dibandingkan makna lamanya.',
      },
      {
        id: 'lk08-q2',
        question: 'Kata "canggih" yang dahulu berarti cerewet/rewel dan kini bermakna mutakhir atau rumit berteknologi tinggi merupakan contoh...',
        options: ['Ameliorasi', 'Peyorasi', 'Sinestesia', 'Eponim'],
        correctAnswer: 'Ameliorasi',
        explanation: 'Ameliorasi membuat kata baru atau makna barunya dirasa lebih baik dan positif.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-k-09',
    materialCode: 'K-09',
    moduleCode: 'K',
    moduleName: 'Etimologi',
    title: 'Menghindari Etimologi Rakyat (Folk Etymology) yang Keliru',
    difficulty: 'Lanjutan',
    targetAudience: 'Mahasiswa dan Peneliti',
    displayOrder: 9,
    learningObjectives: [
      'Memahami bahaya menebak asal-usul kata hanya berdasarkan kemiripan bunyi sepintas (etimologi rakyat).',
      'Membuktikan etimologi secara ilmiah melalui kamus dan catatan historis.',
    ],
    explanation:
      '*Etimologi rakyat* (folk etymology) ialah kecenderungan mengaitkan asal sebuah kata dengan kata lain yang kebetulan mirip bunyinya tanpa bukti sejarah—misalnya mengira "kereta" atau nama tempat berasal dari singkatan lucu masa kini, padahal kata aslinya sudah tercatat ratusan tahun sebelum istilah modern ada.',
    learningActivity:
      'Uji klaim asal kata populer yang sering beredar di media sosial dengan memeriksa catatan etimologi resmi di kamus.',
    examples: [
      {
        prompt: 'Lumbung / Lugu / Lurah: tidak berasal dari singkatan modern melainkan kata asli Nusantara.',
        explanation: 'Membuktikan perlunya rujukan filologi dan kamus etimologi, bukan tebakan bunyi.',
      },
      {
        prompt: 'Kamus ← Arab qāmūs (bukan singkatan "kata muat semua")',
        explanation: 'Jejak sejarah tertulis membuktikan asal kata jauh sebelum akronim modern.',
      },
    ],
    relatedWords: ['filologi', 'historis', 'verifikasi'],
    practiceQuestions: [
      {
        id: 'lk09-q1',
        question: 'Apa yang dimaksud dengan "etimologi rakyat" (folk etymology)?',
        options: [
          'Penafsiran asal kata secara tebak-tebakan berdasarkan kemiripan bunyi atau cerita rekaan tanpa bukti ilmiah',
          'Ilmu meneliti kosakata daerah di kepulauan terpencil',
          'Kajian perubahan bunyi berdasarkan naskah kuno yang sahih',
          'Proses penyerapan kata ilmiah dari bahasa Yunani',
        ],
        correctAnswer: 'Penafsiran asal kata secara tebak-tebakan berdasarkan kemiripan bunyi atau cerita rekaan tanpa bukti ilmiah',
        explanation: 'Peneliti bahasa mengandalkan naskah historis dan hukum perubahan bunyi, bukan kisah cocoklogi.',
      },
      {
        id: 'lk09-q2',
        question: 'Cara paling sahih memverifikasi asal-usul suatu kata adalah...',
        options: [
          'Merujuk kamus etimologi, bukti naskah tertua, dan pola perubahan bunyi bahasa kerabat',
          'Membuat kepanjangan akronim yang terdengar lucu',
          'Menanyakan tebakan pertama orang di jalan',
          'Mengubah ejaan kata agar mirip bahasa Inggris',
        ],
        correctAnswer: 'Merujuk kamus etimologi, bukti naskah tertua, dan pola perubahan bunyi bahasa kerabat',
        explanation: 'Kajian etimologi ilmiah bertumpu pada korpus tertulis dan linguistik historis komparatif.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-k-10',
    materialCode: 'K-10',
    moduleCode: 'K',
    moduleName: 'Etimologi',
    title: 'Kosakata Kembar Etimologis (Doublets) dalam Bahasa Indonesia',
    difficulty: 'Lanjutan',
    targetAudience: 'Mahasiswa dan Guru Bahasa',
    displayOrder: 10,
    learningObjectives: [
      'Memahami kata kembar etimologis (dua kata berbeda bentuk & makna yang berasal dari satu akar sejarah yang sama).',
      'Mengenal contoh seperti "akta / aksi", "kamar / kamera", dan "pesta / festival".',
    ],
    explanation:
      'Dalam perjalanan sejarah, satu kata akar yang sama bisa masuk ke Bahasa Indonesia lewat dua jalur dan zaman berbeda sehingga melahirkan dua kata berbeda (*doublet*): misalnya Latin *camera* masuk lewat Belanda menjadi "kamar" (ruangan) dan masuk lewat bahasa modern menjadi "kamera" (alat potret); Sanskerta *bhakti* dan jalur serapan lainnya memperkaya ragam nuansa.',
    learningActivity:
      'Telusuri pasangan kata "kamar vs kamera" serta "kertas vs kartu" untuk melihat bagaimana akar sama melahirkan fungsi berbeda.',
    examples: [
      {
        prompt: 'Kamar (ruang tidur/kerja) & Kamera (alat potret) ← Latin camera (ruang berkubah)',
        explanation: 'Keduanya bertunas dari akar sejarah sama melalui dua jalur waktu dan bidang berbeda.',
      },
      {
        prompt: 'Bank (lembaga keuangan) & Bangku (tempat duduk) ← Italia banca (meja penukar uang)',
        explanation: 'Menunjukkan perjalanan budaya perdagangan Eropa yang diadaptasi Nusantara.',
      },
    ],
    relatedWords: ['kamera', 'kamar', 'etimologi'],
    practiceQuestions: [
      {
        id: 'lk10-q1',
        question: 'Pasangan kata "kamar" dan "kamera" berakar dari kata Latin yang sama (*camera*) namun berbeda arti karena...',
        options: [
          'Masuk ke Bahasa Indonesia melalui jalur sejarah dan bidang pemakaian yang berbeda',
          'Salah satunya merupakan kata typo dalam kamus cetak',
          'Keduanya memiliki arti yang benar-benar identik saat ini',
          'Kamera merupakan singkatan dari kata kamar',
        ],
        correctAnswer: 'Masuk ke Bahasa Indonesia melalui jalur sejarah dan bidang pemakaian yang berbeda',
        explanation: 'Fenomena kata kembar etimologis (doublet) memperkaya kosakata dengan fungsi lebih spesifik.',
      },
      {
        id: 'lk10-q2',
        question: 'Pasangan kata "bank" dan "bangku" mempunyai keterkaitan sejarah karena dahulu penukar uang di Italia bekerja di atas...',
        options: ['Meja atau bangku panjang (banca)', 'Menara pelabuhan batu', 'Perahu layar kayu', 'Brankas baja modern'],
        correctAnswer: 'Meja atau bangku panjang (banca)',
        explanation: 'Dari kata *banca* tumbuh kata "bangku" (lewat Portugis *banco*) dan "bank" (lembaga uang).',
      },
    ],
    isPublished: true,
  },

  // ==========================================================================
  // MODUL L: PENGGUNAAN KATA DALAM KALIMAT (10 Materi: 4 Pemula, 3 Menengah, 3 Lanjutan)
  // ==========================================================================
  {
    id: 'learn-l-01',
    materialCode: 'L-01',
    moduleCode: 'L',
    moduleName: 'Penggunaan Kata dalam Kalimat',
    title: 'Syarat Kalimat Tunggal Utuh: Subjek dan Predikat Jelas',
    difficulty: 'Pemula',
    targetAudience: 'SD dan SMP',
    displayOrder: 1,
    learningObjectives: [
      'Memastikan setiap kalimat memiliki minimal Subjek (S) dan Predikat (P) yang jelas.',
      'Menghindari kalimat buntung yang diawali kata depan seperti "Bagi siswa..." sebagai subjek.',
    ],
    explanation:
      'Kalimat dasar yang baik sekurang-kurangnya terdiri atas Subjek (pelaku/pokok pembicaraan) dan Predikat (tindakan/keadaan). Kesalahan klasik ialah meletakkan kata depan di depan Subjek ("Bagi para peserta harap berkumpul") sehingga kalimat kehilangan Subjek yang sah.',
    learningActivity:
      'Perbaiki tiga pengumuman berikut agar memiliki Subjek yang jelas: "Di sekolah mengadakan lomba", "Untuk siswa kelas VII diharapkan hadir", "Kepada hadirin dimohon berdiri".',
    examples: [
      {
        prompt: 'Para peserta dimohon hadir tepat waktu.',
        incorrectForm: 'Bagi para peserta dimohon hadir tepat waktu.',
        explanation: 'Menghilangkan kata depan "Bagi" memulihkan frasa "Para peserta" menjadi Subjek yang sah.',
      },
      {
        prompt: 'Sekolah kami mengadakan pameran buku.',
        incorrectForm: 'Di sekolah kami mengadakan pameran buku.',
        explanation: 'Kata "Di" membuat unsur awal berubah menjadi keterangan tempat, bukan Subjek.',
      },
    ],
    relatedWords: ['subjek', 'predikat', 'kalimat'],
    practiceQuestions: [
      {
        id: 'll01-q1',
        question: 'Kalimat pengumuman manakah yang memiliki Subjek dan Predikat yang benar?',
        options: [
          'Seluruh anggota pramuka wajib membawa buku catatan.',
          'Bagi seluruh anggota pramuka wajib membawa buku catatan.',
          'Untuk seluruh anggota pramuka agar membawa buku catatan.',
          'Kepada seluruh anggota pramuka supaya membawa buku catatan.',
        ],
        correctAnswer: 'Seluruh anggota pramuka wajib membawa buku catatan.',
        explanation: 'Subjeknya jelas ("Seluruh anggota pramuka") tanpa terhalang kata depan.',
      },
      {
        id: 'll01-q2',
        question: 'Kalimat "Di kelas sedang berdiskusi tentang majas" tidak efektif karena...',
        options: [
          'Tidak memiliki Subjek karena didahului kata depan "Di"',
          'Tidak memiliki kata kerja sama sekali',
          'Menggunakan kata serapan asing',
          'Terdiri lebih dari lima kata',
        ],
        correctAnswer: 'Tidak memiliki Subjek karena didahului kata depan "Di"',
        explanation: 'Perbaikan: "Para siswa di kelas sedang berdiskusi tentang majas."',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-l-02',
    materialCode: 'L-02',
    moduleCode: 'L',
    moduleName: 'Penggunaan Kata dalam Kalimat',
    title: 'Menghindari Pemborosan Kata (Pleonasme) Sehari-hari',
    difficulty: 'Pemula',
    targetAudience: 'SD, SMP, dan Umum',
    displayOrder: 2,
    learningObjectives: [
      'Mengenali pemborosan makna ganda seperti "naik ke atas", "turun ke bawah", dan "agar supaya".',
      'Menyunting kalimat menjadi hemat namun tetap utuh maknanya.',
    ],
    explanation:
      'Kehematan kata merupakan syarat kalimat efektif. Hindari menyandingkan dua kata yang bermakna sama atau sudah tersirat satu sama lain—misalnya "naik ke atas" (cukup "naik"), "maju ke depan" (cukup "maju"), "agar supaya" (pilih salah satu: "agar" atau "supaya"), dan "para siswa-siswa" (cukup "para siswa").',
    learningActivity:
      'Coret kata yang mubazir pada kalimat: "Agar supaya cepat selesai, para tamu-tamu masuk ke dalam aula sambil mundur ke belakang."',
    examples: [
      {
        prompt: 'Para peserta musyawarah berdiskusi dengan tertib.',
        incorrectForm: 'Para peserta-peserta saling berdiskusi bersama-sama.',
        explanation: '"para" sudah jamak dan "berdiskusi" sudah mengandung makna saling bertukar pikiran.',
      },
      {
        prompt: 'Ia naik ke lantai dua untuk mengambil kamus.',
        incorrectForm: 'Ia naik ke atas ke lantai dua untuk mengambil kamus.',
        explanation: '"naik" otomatis berarah ke atas.',
      },
    ],
    relatedWords: ['pleonasme', 'efektif', 'jamak'],
    practiceQuestions: [
      {
        id: 'll02-q1',
        question: 'Kalimat manakah yang paling efektif dan tidak mengalami pemborosan kata?',
        options: [
          'Peneliti menganalisis data hasil pengamatan secara cermat.',
          'Peneliti melakukan analisis terhadap data-data hasil daripada pengamatan.',
          'Para peneliti-peneliti saling berkolaborasi bersama.',
          'Agar supaya jelas, mari kita baca ulang lagi.',
        ],
        correctAnswer: 'Peneliti menganalisis data hasil pengamatan secara cermat.',
        explanation: 'Strukturnya ringkas, aktif, bebas pengulangan jamak yang berlebihan, dan memakai kata baku "menganalisis".',
      },
      {
        id: 'll02-q2',
        question: 'Perbaikan yang tepat untuk frasa tidak efektif "banyak buku-buku cerita" adalah...',
        options: ['Banyak buku cerita', 'Banyak sekali buku-buku cerita', 'Beberapa banyak buku-buku cerita', 'Para buku-buku cerita'],
        correctAnswer: 'Banyak buku cerita',
        explanation: 'Kata "banyak" sudah menandai jumlah jamak sehingga kata benda setelahnya tidak perlu diulang.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-l-03',
    materialCode: 'L-03',
    moduleCode: 'L',
    moduleName: 'Penggunaan Kata dalam Kalimat',
    title: 'Ketepatan Kata Penghubung Sederhana: Dan, Atau, Tetapi, Karena',
    difficulty: 'Pemula',
    targetAudience: 'SD dan SMP',
    displayOrder: 3,
    learningObjectives: [
      'Membedakan fungsi penghubung penjumlahan (dan), pilihan (atau), pertentangan (tetapi), serta sebab (karena).',
      'Menggunakan tanda koma secara tepat sebelum kata "tetapi", "melainkan", dan "sedangkan".',
    ],
    explanation:
      'Kata penghubung (konjungsi) mengikat hubungan logis antarbagian kalimat. Gunakan "melainkan" berpasangan dengan "bukan", gunakan "tetapi" dengan "tidak" atau sebagai pertentangan umum, serta selalu bubuhkan tanda koma SEBELUM kata penghubung intrakalimat "tetapi", "melainkan", dan "sedangkan".',
    learningActivity:
      'Lengkapi 4 kalimat rumpang memakai konjungsi "tetapi", "melainkan", "sedangkan", dan "karena" dengan tanda koma yang benar.',
    examples: [
      {
        prompt: 'Ia bukan pemalas, melainkan sedang kelelahan setelah kerja bakti.',
        incorrectForm: 'Ia bukan pemalas, tetapi sedang kelelahan.',
        explanation: 'Pasangan baku pengingkaran nomina "bukan ..." adalah "melainkan ...".',
      },
      {
        prompt: 'Rani gemar membaca puisi, sedangkan adiknya menyukai cerita petualangan.',
        explanation: 'Tanda koma diletakkan tepat sebelum "sedangkan".',
      },
    ],
    relatedWords: ['konjungsi', 'koma', 'melainkan'],
    practiceQuestions: [
      {
        id: 'll03-q1',
        question: 'Penulisan kalimat yang tepat menggunakan pasangan pengingkaran adalah...',
        options: [
          'Ia tidak pergi ke taman, melainkan tetap belajar di perpustakaan.',
          'Ia bukan pergi ke taman tetapi tetap belajar di perpustakaan.',
          'Ia bukan hanya membaca melainkan menulis pula tanpa koma.',
          'Ia tidak marah melainkan ia tersenyum saja tanpa alasan.',
        ],
        correctAnswer: 'Ia tidak pergi ke taman, melainkan tetap belajar di perpustakaan.',
        explanation: 'Tanda koma wajib hadir sebelum "melainkan" dalam kalimat majemuk pertentangan.',
      },
      {
        id: 'll03-q2',
        question: 'Kata penghubung yang tepat sebelum frasa "ayahnya bekerja di laboratorium" pada "Ibu mengajar di SMP, ... ayahnya bekerja di laboratorium" adalah...',
        options: ['sedangkan', 'sehingga', 'supaya', 'karena'],
        correctAnswer: 'sedangkan',
        explanation: 'Menyatakan perbandingan sejajar antara dua subjek berbeda dengan koma sebelum "sedangkan".',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-l-04',
    materialCode: 'L-04',
    moduleCode: 'L',
    moduleName: 'Penggunaan Kata dalam Kalimat',
    title: 'Memilih Kata yang Tepat Konteksnya (Diksi & Kolokasi Dasar)',
    difficulty: 'Pemula',
    targetAudience: 'SD dan SMP',
    displayOrder: 4,
    learningObjectives: [
      'Membedakan kata bermakna mirip sesuai objeknya: membawa/memikul/menjinjing, melihat/menonton.',
      'Menghindari pencampuran kata ragam santai ke dalam tulisan tugas sekolah.',
    ],
    explanation:
      'Setiap kata memiliki pasangan alami (kolokasi) agar terdengar wajar dan tepat arti. Misalnya, kita "membawa/menjinjing" tas plastik dengan tangan, "menggendong" bayi atau ransel di punggung, "memikul" karung di bahu, dan "menonton" pertunjukan teater.',
    learningActivity:
      'Tentukan kata kerja yang paling tepat untuk: ... bendera di tiang (mengibarkan), ... nasihat guru (menyimak), ... koper (menenteng/menyeret).',
    examples: [
      {
        prompt: 'Kakak menggendong adiknya sambil menjinjing keranjang buah.',
        explanation: 'Menunjukkan ketepatan visual gerak sesuai kata kerja Bahasa Indonesia.',
      },
      {
        prompt: 'Peserta didik menyimak paparan narasumber dengan saksama.',
        incorrectForm: 'Peserta didik nonton paparan narasumber.',
        explanation: '"menyimak" sesuai untuk laras belajar formal.',
      },
    ],
    relatedWords: ['diksi', 'kolokasi', 'konteks'],
    practiceQuestions: [
      {
        id: 'll04-q1',
        question: 'Kata kerja yang paling tepat melengkapi kalimat "Pak Tani ... seikat kayu bakar di atas bahunya" adalah...',
        options: ['memikul', 'menjinjing', 'menuntun', 'menyuapi'],
        correctAnswer: 'memikul',
        explanation: 'Memikul bermakna membawa beban di atas bahu.',
      },
      {
        id: 'll04-q2',
        question: 'Dalam kalimat berita resmi tentang upacara bendera, diksi yang tepat adalah...',
        options: [
          'Pasukan pengibar mengibarkan Sang Merah Putih dengan khidmat.',
          'Pasukan pengibar menaik-naikkan bendera dengan santai.',
          'Pasukan pengibar menggantung bendera di tiang atas.',
          'Pasukan pengibar memegang bendera sambil ngobrol.',
        ],
        correctAnswer: 'Pasukan pengibar mengibarkan Sang Merah Putih dengan khidmat.',
        explanation: 'Mengibarkan dan khidmat merupakan pilihan kata baku sesuai suasana resmi upacara.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-l-05',
    materialCode: 'L-05',
    moduleCode: 'L',
    moduleName: 'Penggunaan Kata dalam Kalimat',
    title: 'Kesejajaran Bentuk Kata (Paralelisme) dalam Kalimat Majemuk',
    difficulty: 'Menengah',
    targetAudience: 'SMP dan SMA',
    displayOrder: 5,
    learningObjectives: [
      'Menjaga kesamaan jenis dan imbuhan kata pada perincian atau predikat berangkai.',
      'Menyunting kalimat yang mencampur awalan aktif "me-" dengan pasif "di-" secara tidak logis.',
    ],
    explanation:
      'Paralelisme menuntut unsur-unsur yang berperan setara menggunakan bentuk kata yang sama. Jika unsur pertama berupa nomina berimbuhan *peN-...-an* ("pengumpulan"), unsur berikutnya juga harus nomina setara ("pengolahan", "penyajian"), bukan tiba-tiba berubah menjadi verba ("mengumpulkan, mengolah, dan disajikan").',
    learningActivity:
      'Perbaiki kalimat tidak paralel berikut: "Tahap penelitian meliputi merumuskan masalah, pengumpulan data, menganalisis temuan, dan laporan disusun."',
    examples: [
      {
        prompt: 'Paralel: "Tahap penelitian meliputi perumusan masalah, pengumpulan data, dan analisis temuan."',
        incorrectForm: 'Tahap penelitian meliputi merumuskan masalah, pengumpulan data, dan menganalisis temuan.',
        explanation: 'Seluruh perincian memakai pola nomina abstrak yang sejajar.',
      },
      {
        prompt: 'Paralel: "Membaca buku memperluas wawasan dan melatih empati."',
        explanation: 'Kedua predikat sama-sama berbentuk verba aktif meN-.',
      },
    ],
    relatedWords: ['paralelisme', 'imbuhan', 'struktur'],
    practiceQuestions: [
      {
        id: 'll05-q1',
        question: 'Kalimat manakah yang memenuhi syarat kesejajaran bentuk kata (paralelisme)?',
        options: [
          'Tugas editor ialah menyunting naskah, memeriksa ejaan, dan menyeragamkan kutipan.',
          'Tugas editor ialah menyunting naskah, pemeriksaan ejaan, dan kutipan diseragamkan.',
          'Tugas editor ialah penyuntingan naskah, memeriksa ejaan, dan menyeragamkan kutipan.',
          'Tugas editor ialah menyunting naskah, memeriksa ejaan, dan penyeragaman kutipan.',
        ],
        correctAnswer: 'Tugas editor ialah menyunting naskah, memeriksa ejaan, dan menyeragamkan kutipan.',
        explanation: 'Ketiga perincian menggunakan bentuk kata kerja aktif berawalan meN- secara konsisten.',
      },
      {
        id: 'll05-q2',
        question: 'Bagaimana memperbaiki kalimat "Program itu bertujuan meningkatkan literasi dan untuk memberdayakan perpustakaan desa"?',
        options: [
          'Menghilangkan kata "untuk" sebelum "memberdayakan" agar sejajar dengan "meningkatkan"',
          'Mengubah "meningkatkan" menjadi "ditingkatkan"',
          'Menambahkan kata "supaya" di belakang "literasi"',
          'Mengganti "dan" menjadi "atau"',
        ],
        correctAnswer: 'Menghilangkan kata "untuk" sebelum "memberdayakan" agar sejajar dengan "meningkatkan"',
        explanation: 'Keduanya sejajar bergantung pada predikat "bertujuan".',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-l-06',
    materialCode: 'L-06',
    moduleCode: 'L',
    moduleName: 'Penggunaan Kata dalam Kalimat',
    title: 'Menghindari Kalimat Ambigu (Taksa) dan Kesalahan Peletakan Keterangan',
    difficulty: 'Menengah',
    targetAudience: 'SMP dan SMA',
    displayOrder: 6,
    learningObjectives: [
      'Mendeteksi makna ganda akibat urutan kata yang rancu ("Istri kepala sekolah yang ramah", "Anak pejabat yang baru dilantik").',
      'Memperbaiki posisi frasa atau tanda koma agar kalimat bermakna tunggal.',
    ],
    explanation:
      'Frasa majemuk yang diberi keterangan pewatas di belakang sering menimbulkan dua tafsir. Misalnya, "Lukisan siswa yang terkenal itu dipajang" bisa berarti lukisannya yang terkenal atau siswanya yang terkenal. Penataan ulang ("Lukisan terkenal karya siswa itu dipajang") menghilangkan keraguan pembaca.',
    learningActivity:
      'Tulis dua tafsir berbeda dari frasa "Kucing tetangga saya yang nakal", lalu perbaiki menjadi dua kalimat tegas yang tidak ambigu.',
    examples: [
      {
        prompt: 'Jelas: "Tahun ini, perusahaan membuka cabang baru." atau "Perusahaan membuka cabang baru tahun ini."',
        explanation: 'Menghindari penumpukan keterangan yang memutus hubungan subjek dan predikat.',
      },
      {
        prompt: 'Jelas: "Buku sejarah terbaru milik Dina hilang."',
        incorrectForm: 'Buku sejarah Dina yang baru hilang.',
        explanation: 'Bentuk taksa menimbulkan keraguan apakah bukunya baru atau baru saja hilang.',
      },
    ],
    relatedWords: ['ambigu', 'taksa', 'jelas'],
    practiceQuestions: [
      {
        id: 'll06-q1',
        question: 'Mengapa kalimat "Rumah paman saya yang luas dijual" berpotensi menimbulkan makna ganda (taksa)?',
        options: [
          'Kata sifat "yang luas" dapat menafsirkan rumahnya, atau salah dipahami merujuk pada frasa terdekatnya',
          'Kata "dijual" tidak boleh menjadi predikat kalimat pasif',
          'Kata "rumah" adalah kata serapan dari bahasa asing',
          'Kalimat tersebut tidak mengandung huruf kapital',
        ],
        correctAnswer: 'Kata sifat "yang luas" dapat menafsirkan rumahnya, atau salah dipahami merujuk pada frasa terdekatnya',
        explanation: 'Lebih tegas ditulis "Rumah luas milik paman saya dijual".',
      },
      {
        id: 'll06-q2',
        question: 'Perbaikan paling tegas untuk menghindari taksa pada "Siswa baru membaca kamus di perpustakaan" jika maksudnya murid pindahan adalah...',
        options: [
          'Siswa pindahan baru itu sedang membaca kamus di perpustakaan.',
          'Siswa yang baru membaca kamus itu di perpustakaan.',
          'Baru siswa membaca kamus di perpustakaan.',
          'Kamus baru dibaca siswa di perpustakaan.',
        ],
        correctAnswer: 'Siswa pindahan baru itu sedang membaca kamus di perpustakaan.',
        explanation: '"Siswa baru membaca" bisa berarti "baru saja mulai membaca" atau "murid baru". Pemisahan keterangan membuatnya tegas.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-l-07',
    materialCode: 'L-07',
    moduleCode: 'L',
    moduleName: 'Penggunaan Kata dalam Kalimat',
    title: 'Penggunaan Kata Penghubung Antarkalimat vs Intrakalimat',
    difficulty: 'Menengah',
    targetAudience: 'SMA dan Mahasiswa',
    displayOrder: 7,
    learningObjectives: [
      'Membedakan konjungsi intrakalimat (sedangkan, melainkan, sehingga) dari konjungsi antarkalimat (namun, oleh karena itu, selain itu).',
      'Meletakkan tanda koma setelah konjungsi antarkalimat di awal kalimat.',
    ],
    explanation:
      'Kesalahan tersering dalam paragraf ialah memakai konjungsi intrakalimat ("sedangkan", "sehingga", "karena") sebagai awal kalimat baru, atau lupa membubuhkan tanda koma setelah konjungsi antarkalimat ("Namun,", "Oleh karena itu,", "Meskipun demikian,", "Selain itu,"). Ingat: "Sedangkan" dan "Sehingga" berada di TENGAH kalimat; "Namun," dan "Akan tetapi," berada di AWAL kalimat baru diikuti koma!',
    learningActivity:
      'Gabungkan atau perbaiki dua kalimat ini: "Hujan turun deras. Sehingga acara dipindah ke aula. Tetapi, semangat peserta tetap tinggi."',
    examples: [
      {
        prompt: 'Hujan turun sangat deras. Oleh karena itu, upacara dipindahkan ke aula.',
        incorrectForm: 'Hujan turun sangat deras. Sehingga upacara dipindahkan ke aula.',
        explanation: '"Sehingga" tidak boleh mengawali kalimat baru; gunakan konjungsi antarkalimat "Oleh karena itu," diikuti koma.',
      },
      {
        prompt: 'Rencana sudah matang. Namun, kami tetap menyiapkan cadangan waktu.',
        incorrectForm: 'Rencana sudah matang. Namun kami tetap menyiapkan cadangan waktu.',
        explanation: 'Konjungsi antarkalimat "Namun," di awal kalimat wajib diikuti tanda koma.',
      },
    ],
    relatedWords: ['intrakalimat', 'antarkalimat', 'kohesi'],
    practiceQuestions: [
      {
        id: 'll07-q1',
        question: 'Penulisan konjungsi antarkalimat yang 100% sesuai kaidah EYD V adalah...',
        options: [
          'Persiapan sudah maksimal. Meskipun demikian, tim tetap memeriksa ulang peralatan.',
          'Persiapan sudah maksimal. Sedangkan tim tetap memeriksa ulang peralatan.',
          'Persiapan sudah maksimal. Namun tim tetap memeriksa ulang peralatan.',
          'Persiapan sudah maksimal. Tetapi, tim tetap memeriksa ulang peralatan.',
        ],
        correctAnswer: 'Persiapan sudah maksimal. Meskipun demikian, tim tetap memeriksa ulang peralatan.',
        explanation: '"Meskipun demikian," adalah konjungsi antarkalimat sah dan wajib diikuti tanda koma.',
      },
      {
        id: 'll07-q2',
        question: 'Di antara pilihan berikut, kata mana yang HANYA berfungsi di dalam kalimat (tidak mengawali kalimat mandiri)?',
        options: ['sehingga dan sedangkan', 'namun dan oleh karena itu', 'selain itu dan bahkan', 'dengan demikian dan lagi pula'],
        correctAnswer: 'sehingga dan sedangkan',
        explanation: 'Sehingga dan sedangkan menghubungkan klausa di dalam satu kalimat, bukan antar kalimat terpisah.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-l-08',
    materialCode: 'L-08',
    moduleCode: 'L',
    moduleName: 'Penggunaan Kata dalam Kalimat',
    title: 'Kalimat Efektif, Pilihan Diksi, dan Konteks Formal Akademik',
    difficulty: 'Lanjutan',
    targetAudience: 'SMA, Mahasiswa, dan Profesional',
    displayOrder: 8,
    learningObjectives: [
      'Menghilangkan interferensi bahasa percakapan ("di mana", "yang mana", "daripada") yang salah tempat.',
      'Menulis kalimat argumentatif padat, logis, dan objektif.',
    ],
    explanation:
      'Dalam penulisan makalah dan laporan resmi, sering muncul terjemahan harfiah struktur asing yang kaku seperti penggunaan kata tanya "di mana" atau "yang mana" sebagai kata penghubung ("Sekolah di mana ia belajar...", seharusnya "Sekolah tempat ia belajar..."), serta "daripada" yang dipakai padahal bukan perbandingan ("Tujuan daripada penelitian...", cukup "Tujuan penelitian...").',
    learningActivity:
      'Sunting kalimat berikut: "Berikut adalah hasil daripada diskusi di mana seluruh anggota telah menyetujuinya."',
    examples: [
      {
        prompt: 'Tujuan penelitian ini adalah memetakan kosakata serapan.',
        incorrectForm: 'Tujuan daripada penelitian ini adalah untuk memetakan daripada kosakata serapan.',
        explanation: '"daripada" hanya digunakan untuk membandingkan dua hal (misalnya: "lebih baik A daripada B").',
      },
      {
        prompt: 'Desa tempat kami meneliti memiliki perpustakaan aktif.',
        incorrectForm: 'Desa di mana kami meneliti memiliki perpustakaan aktif.',
        explanation: 'Gunakan kata "tempat" alih-alih kata tanya "di mana" sebagai penghubung lokasi.',
      },
    ],
    relatedWords: ['objektif', 'logis', 'interferensi'],
    practiceQuestions: [
      {
        id: 'll08-q1',
        question: 'Kalimat akademik manakah yang bebas dari pemakaian kata penghubung "di mana" dan "daripada" yang keliru?',
        options: [
          'Ruangan tempat peserta berdiskusi dilengkapi proyektor dan papan tulis.',
          'Ruangan di mana peserta berdiskusi dilengkapi daripada proyektor.',
          'Hasil daripada rapat di mana telah disepakati bersama sangat bermanfaat.',
          'Buku yang mana dipinjam kemarin telah dikembalikan ke rak.',
        ],
        correctAnswer: 'Ruangan tempat peserta berdiskusi dilengkapi proyektor dan papan tulis.',
        explanation: 'Kata "tempat" tepat menghubungkan keterangan lokasi tanpa kerancuan kata tanya.',
      },
      {
        id: 'll08-q2',
        question: 'Kapan kata "daripada" boleh digunakan secara baku?',
        options: [
          'Untuk membandingkan dua hal atau keadaan (misalnya: membaca lebih baik daripada melamun)',
          'Sebagai pengganti kata "dari" di semua frasa kepunyaan',
          'Untuk mengawali setiap kalimat dalam abstrak skripsi',
          'Sebagai kata penghubung penambah di akhir kalimat',
        ],
        correctAnswer: 'Untuk membandingkan dua hal atau keadaan (misalnya: membaca lebih baik daripada melamun)',
        explanation: 'Fungsi baku "daripada" adalah penanda perbandingan, bukan pemilikan atau objek.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-l-09',
    materialCode: 'L-09',
    moduleCode: 'L',
    moduleName: 'Penggunaan Kata dalam Kalimat',
    title: 'Menjaga Kelogisan Nalar dalam Kalimat Majemuk Bertingkat',
    difficulty: 'Lanjutan',
    targetAudience: 'SMA, Mahasiswa, dan Penulis',
    displayOrder: 9,
    learningObjectives: [
      'Menghindari kalimat tidak logis seperti "Waktu dan tempat kami persilakan" atau "Yang membawa ponsel harap dimatikan".',
      'Memastikan subjek pelaku selaras dengan makna kata kerja predikat.',
    ],
    explanation:
      'Sebuah kalimat boleh tampak rapi ejaannya tetapi cacat secara nalar (*tidak logis*). Contoh klasik di acara sekolah adalah "Waktu dan tempat kami persilakan" (padahal yang dipersilakan berbicara adalah pembicara/tamu, bukan jam dan kursinya!), atau "Pengendara yang memakai sandal jepit dilarang masuk ke bengkel" vs "Sepeda motor yang belum dicuci harap dimatikan".',
    learningActivity:
      'Perbaiki dua kalimat tak logis ini: "Untuk mempersingkat waktu, kita langsung saja" dan "Waktu dan tempat kami persilakan kepada Bapak Kepala Sekolah."',
    examples: [
      {
        prompt: 'Logis: "Bapak Kepala Sekolah kami persilakan menyampaikan sambutan."',
        incorrectForm: 'Waktu dan tempat kami persilakan kepada Bapak Kepala Sekolah.',
        explanation: 'Yang memiliki kesanggupan berbicara adalah pembicaranya, bukan "waktu dan tempat".',
      },
      {
        prompt: 'Logis: "Untuk menghemat waktu, acara langsung kita mulai."',
        incorrectForm: 'Untuk mempersingkat waktu, acara langsung kita mulai.',
        explanation: 'Waktu tidak dapat diperpendek/dipersingkat panjang durasi fisiknya; yang dapat dilakukan adalah mengefisienkan/menghematnya.',
      },
    ],
    relatedWords: ['logika', 'penalaran', 'sambutan'],
    practiceQuestions: [
      {
        id: 'll09-q1',
        question: 'Kalimat pembawa acara yang paling logis dan santun menurut kaidah bahasa adalah...',
        options: [
          'Kepada Ibu Direktur, kami persilakan menyampaikan sambutan.',
          'Waktu dan tempat kami persilakan kepada Ibu Direktur.',
          'Untuk mempersingkat waktu, waktu kami serahkan sepenuhnya.',
          'Yang membawa pengeras suara harap dimatikan segera.',
        ],
        correctAnswer: 'Kepada Ibu Direktur, kami persilakan menyampaikan sambutan.',
        explanation: 'Menujukan kata kerja "persilakan" langsung kepada manusia (pembicara), bukan benda abstrak.',
      },
      {
        id: 'll09-q2',
        question: 'Mengapa kalimat "Untuk mengefisienkan waktu, rapat segera kita buka" lebih logis daripada "Untuk mempersingkat waktu..."?',
        options: [
          'Karena durasi waktu berjalan tetap, yang dapat dihemat atau diefisienkan adalah pemakaiannya',
          'Karena kata "waktu" tidak boleh berada di anak kalimat',
          'Karena kata "singkat" merupakan kata tidak baku',
          'Karena "efisien" hanya dipakai di kalimat pasif',
        ],
        correctAnswer: 'Karena durasi waktu berjalan tetap, yang dapat dihemat atau diefisienkan adalah pemakaiannya',
        explanation: 'Ketepatan nalar memilih kata kerja "menghemat" atau "mengefisienkan" alih-alih "mempersingkat".',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-l-10',
    materialCode: 'L-10',
    moduleCode: 'L',
    moduleName: 'Penggunaan Kata dalam Kalimat',
    title: 'Kohesi dan Koherensi: Merangkai Kalimat Menjadi Paragraf Padu',
    difficulty: 'Lanjutan',
    targetAudience: 'Mahasiswa dan Profesional',
    displayOrder: 10,
    learningObjectives: [
      'Membedakan kohesi (kepaduan bentuk antar kalimat lewat rujukan kata & konjungsi) dari koherensi (kepaduan alur makna).',
      'Menghindari kalimat sumbang yang merusak kesatuan paragraf.',
    ],
    explanation:
      'Kalimat yang efektif barulah bahan baku; ia harus dirajut ke dalam paragraf yang memiliki *kohesi* (ikatan gramatikal memakai kata ganti "-nya", "hal tersebut", "mereka", serta konjungsi antarkalimat) dan *koherensi* (kesatuan gagasan logis di sekeliling satu kalimat utama tanpa disisipi kalimat sumbang).',
    learningActivity:
      'Tulis satu paragraf 4 kalimat tentang pentingnya kamus digital: 1 kalimat utama + 3 kalimat penjelas yang dihubungkan oleh penanda kohesi yang halus.',
    examples: [
      {
        prompt: 'Literasi kosakata memperkaya daya ungkap siswa. Hal tersebut tampak ketika mereka mampu memilih diksi tepat saat berdebat. Selain itu, kebiasaan memeriksa kamus mencegah salah eja dalam karya tulis.',
        explanation: 'Frasa rujukan "Hal tersebut", kata ganti "mereka", dan konjungsi "Selain itu," mengikat seluruh kalimat dengan padu.',
      },
      {
        prompt: 'Hindari kalimat sumbang yang melompat ke topik harga kantin di tengah paragraf tentang tata bahasa.',
        explanation: 'Menjaga koherensi satu gagasan utama per paragraf.',
      },
    ],
    relatedWords: ['kohesi', 'koherensi', 'paragraf'],
    practiceQuestions: [
      {
        id: 'll10-q1',
        question: 'Alat kebahasaan yang menciptakan ikatan bentuk antar kalimat dalam sebuah paragraf (seperti kata rujukan "hal itu", kata ganti "mereka", dan konjungsi antarkalimat) disebut...',
        options: ['Kohesi', 'Hiperbola', 'Eponim', 'Ambiguitas'],
        correctAnswer: 'Kohesi',
        explanation: 'Kohesi merupakan kepaduan hubungan bentuk bahasa secara gramatikal maupun leksikal antar kalimat.',
      },
      {
        id: 'll10-q2',
        question: 'Apa akibatnya jika sebuah paragraf mengandung satu kalimat yang topiknya menyimpang jauh dari gagasan utama?',
        options: [
          'Koherensi (kepaduan makna) paragraf tersebut terganggu oleh kalimat sumbang',
          'Paragraf otomatis menjadi lebih ilmiah dan akurat',
          'Jumlah kata menjadi cukup untuk judul buku',
          'Ejaan setiap kata berubah menjadi kata tidak baku',
        ],
        correctAnswer: 'Koherensi (kepaduan makna) paragraf tersebut terganggu oleh kalimat sumbang',
        explanation: 'Setiap paragraf baik hanya mengembangkan satu gagasan utama secara runtut.',
      },
    ],
    isPublished: true,
  },
];
