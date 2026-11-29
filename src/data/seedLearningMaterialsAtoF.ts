import type { LearningModuleContent } from '../types/kamus';

export const SEED_LEARNING_A_TO_F: LearningModuleContent[] = [
  // ==========================================================================
  // MODUL A: KOSAKATA HARI INI (10 Materi: 4 Pemula, 3 Menengah, 3 Lanjutan)
  // ==========================================================================
  {
    id: 'learn-a-01',
    materialCode: 'A-01',
    moduleCode: 'A',
    moduleName: 'Kosakata Hari Ini',
    title: 'Memahami Kata Kunci Karakter: Integritas & Empati',
    difficulty: 'Pemula',
    targetAudience: 'SD, SMP, dan Umum',
    displayOrder: 1,
    learningObjectives: [
      'Memahami arti dasar kata integritas dan empati secara tepat.',
      'Menggunakan kedua kata tersebut dalam kalimat positif sehari-hari.',
    ],
    explanation:
      'Kosakata karakter membantu kita menamai nilai kebaikan. "Integritas" merujuk pada keselarasan antara perkataan jujur dan perbuatan nyata, sedangkan "empati" adalah kemampuan ikut merasakan suasana hati orang lain.',
    learningActivity:
      'Tuliskan satu contoh pengalaman pribadi ketika Anda atau teman Anda menerapkan sikap integritas dan satu momen kepedulian penuh empati di sekolah atau lingkungan rumah.',
    examples: [
      {
        prompt: 'Siswa berintegritas tetap jujur saat mengerjakan ujian tanpa pengawasan.',
        explanation: 'Menunjukkan kesatuan antara kejujuran hati dan tindakan nyata.',
      },
      {
        prompt: 'Raka menunjukkan empati dengan mendengarkan keluh kesah temannya.',
        explanation: 'Menunjukkan kepedulian terhadap perasaan orang lain.',
      },
    ],
    relatedWords: ['integritas', 'empati', 'amanah'],
    practiceQuestions: [
      {
        id: 'la01-q1',
        question: 'Kalimat manakah yang paling tepat menggambarkan sikap integritas?',
        options: [
          'Mengembalikan dompet yang ditemukan di halaman sekolah kepada pemiliknya',
          'Menyalin jawaban teman ketika guru sedang keluar kelas',
          'Menunda tugas kelompok sampai menit terakhir',
          'Mengabaikan aturan perpustakaan saat tidak ada petugas',
        ],
        correctAnswer: 'Mengembalikan dompet yang ditemukan di halaman sekolah kepada pemiliknya',
        explanation: 'Integritas tercermin saat seseorang memilih bersikap jujur meski tidak diawasi.',
      },
      {
        id: 'la01-q2',
        question: 'Apa perbedaan utama empati dan apati?',
        options: [
          'Empati berarti peduli dan ikut merasakan, sedangkan apati berarti acuh tak acuh',
          'Empati hanya dipakai untuk karya sastra, apati untuk sains',
          'Keduanya memiliki arti yang sama persis',
          'Empati berarti marah, apati berarti gembira',
        ],
        correctAnswer: 'Empati berarti peduli dan ikut merasakan, sedangkan apati berarti acuh tak acuh',
        explanation: 'Apati adalah lawan makna dari empati atau kepedulian terhadap sesama.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-a-02',
    materialCode: 'A-02',
    moduleCode: 'A',
    moduleName: 'Kosakata Hari Ini',
    title: 'Kata Kunci Kemandirian: Prakarsa & Tangguh',
    difficulty: 'Pemula',
    targetAudience: 'SD dan SMP',
    displayOrder: 2,
    learningObjectives: [
      'Mengenal makna kata prakarsa sebagai inisiatif positif.',
      'Membedakan kata tangguh dari sekadar keras kepala.',
    ],
    explanation:
      '"Prakarsa" berarti tindakan atau ikhtiar mula-mula untuk memelopori suatu kebaikan tanpa harus menunggu perintah. "Tangguh" menggambarkan daya tahan yang kuat serta pantang menyerah saat menghadapi tantangan.',
    learningActivity:
      'Cari entri kata "prakarsa" dan "tangguh" di Kamus EduZone, lalu susun dua kalimat ajakan kegiatan kelas menggunakan kedua kata tersebut.',
    examples: [
      {
        prompt: 'Gerakan bank sampah di kelas berawal dari prakarsa para siswa.',
        explanation: 'Menegaskan bahwa siswa mengambil langkah pertama secara sukarela.',
      },
      {
        prompt: 'Pelari itu tetap tangguh menyelesaikan lintasan meski hujan deras.',
        explanation: 'Menggambarkan ketahanan fisik dan mental menghadapi hambatan.',
      },
    ],
    relatedWords: ['prakarsa', 'tangguh', 'inisiatif'],
    practiceQuestions: [
      {
        id: 'la02-q1',
        question: 'Kata yang paling dekat maknanya dengan "inisiatif mula-mula" adalah...',
        options: ['Prakarsa', 'Halangan', 'Kelalaian', 'Keraguan'],
        correctAnswer: 'Prakarsa',
        explanation: 'Prakarsa bermakna usaha atau langkah awal untuk memulai sesuatu yang baik.',
      },
      {
        id: 'la02-q2',
        question: 'Sifat tangguh paling tepat ditunjukkan oleh...',
        options: [
          'Siswa yang bangkit berlatih lagi setelah gagal di lomba pertama',
          'Siswa yang berhenti belajar karena mendapat satu nilai kurang',
          'Siswa yang selalu menyalahkan cuaca saat terlambat',
          'Siswa yang enggan mencoba materi baru',
        ],
        correctAnswer: 'Siswa yang bangkit berlatih lagi setelah gagal di lomba pertama',
        explanation: 'Ketangguhan tampak pada ketekunan dan daya juang untuk pulih dari kegagalan.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-a-03',
    materialCode: 'A-03',
    moduleCode: 'A',
    moduleName: 'Kosakata Hari Ini',
    title: 'Kosakata Kehidupan Bermasyarakat: Gotong Royong & Toleransi',
    difficulty: 'Pemula',
    targetAudience: 'SD, SMP, dan Umum',
    displayOrder: 3,
    learningObjectives: [
      'Menjelaskan konsep gotong royong dan toleransi dalam kehidupan warga.',
      'Mengidentifikasi konteks pemakaian kedua kata dalam berita dan teks sosial.',
    ],
    explanation:
      '"Gotong royong" adalah kerja bersama-sama dan saling bantu untuk kepentingan umum. Sementara itu, "toleransi" bermakna sikap menenggang, menghargai, dan membiarkan pendirian atau keyakinan yang berbeda dengan diri kita tetap dihormati.',
    learningActivity:
      'Amati lingkungan sekolah atau RT Anda, lalu catat dua kegiatan nyata yang mencerminkan gotong royong dan dua sikap yang menunjukkan toleransi.',
    examples: [
      {
        prompt: 'Warga bergotong royong membersihkan saluran air sebelum musim hujan tiba.',
        explanation: 'Kerja bakti dilakukan bersama demi keselamatan seluruh warga.',
      },
      {
        prompt: 'Toleransi antarumat beragama menjaga kerukunan lingkungan.',
        explanation: 'Menekankan sikap saling menghormati perbedaan keyakinan.',
      },
    ],
    relatedWords: ['gotong royong', 'toleransi', 'kerukunan'],
    practiceQuestions: [
      {
        id: 'la03-q1',
        question: 'Makna utama dari ungkapan "gotong royong" adalah...',
        options: [
          'Bekerja bersama-sama dan tolong-menolong untuk tujuan bersama',
          'Bekerja sendirian agar cepat selesai tanpa bantuan orang lain',
          'Menyerahkan seluruh pekerjaan kepada ketua kelompok',
          'Bersaing ketat demi mendapatkan hadiah pribadi',
        ],
        correctAnswer: 'Bekerja bersama-sama dan tolong-menolong untuk tujuan bersama',
        explanation: 'Gotong royong menekankan semangat kebersamaan dan saling meringankan beban.',
      },
      {
        id: 'la03-q2',
        question: 'Sikap toleransi dalam diskusi kelas tampak saat kita...',
        options: [
          'Mendengarkan pendapat teman yang berbeda dengan tenang dan sopan',
          'Memotong pembicaraan teman yang tidak sependapat',
          'Menolak bekerja sama dengan siswa dari daerah lain',
          'Memaksakan pendapat sendiri tanpa alasan',
        ],
        correctAnswer: 'Mendengarkan pendapat teman yang berbeda dengan tenang dan sopan',
        explanation: 'Menghargai perbedaan pandangan secara santun adalah wujud nyata toleransi.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-a-04',
    materialCode: 'A-04',
    moduleCode: 'A',
    moduleName: 'Kosakata Hari Ini',
    title: 'Kosakata Alam & Rasa Syukur: Karunia & Lestari',
    difficulty: 'Pemula',
    targetAudience: 'SD dan SMP',
    displayOrder: 4,
    learningObjectives: [
      'Memahami arti kata karunia dan lestari dalam konteks pelestarian alam.',
      'Merangkai paragraf pendek tentang menjaga lingkungan dengan kedua kata kunci.',
    ],
    explanation:
      '"Karunia" berarti pemberian atau anugerah yang mendatangkan kebaikan, seperti kesuburan tanah dan air bersih. "Lestari" berarti tetap seperti keadaan semula, tidak berubah, dan terjaga keberlangsungannya hingga generasi mendatang.',
    learningActivity:
      'Buka Kamus EduZone untuk mengecek kelas kata "karunia" dan "lestari", lalu buat satu poster ajakan hemat air memakai dua kata tersebut.',
    examples: [
      {
        prompt: 'Hutan hujan tropis merupakan karunia alam yang wajib kita jaga.',
        explanation: 'Menggambarkan hutan sebagai anugerah berharga bagi kehidupan.',
      },
      {
        prompt: 'Penanaman bakau dilakukan agar ekosistem pesisir tetap lestari.',
        explanation: 'Menunjukkan usaha agar kondisi pantai tetap terjaga dan bertahan lama.',
      },
    ],
    relatedWords: ['karunia', 'lestari', 'ekosistem'],
    practiceQuestions: [
      {
        id: 'la04-q1',
        question: 'Kalimat yang menggunakan kata "lestari" secara tepat adalah...',
        options: [
          'Kita harus merawat terumbu karang agar keindahannya tetap lestari',
          'Buku itu lestari di atas meja karena lupa dibawa pulang',
          'Suara petir terdengar sangat lestari pada malam hari',
          'Ia berlari lestari menuju garis finis',
        ],
        correctAnswer: 'Kita harus merawat terumbu karang agar keindahannya tetap lestari',
        explanation: 'Lestari bermakna tetap terpelihara, bertahan lama, dan tidak punah.',
      },
      {
        id: 'la04-q2',
        question: 'Arti paling tepat dari kata "karunia" adalah...',
        options: ['Pemberian atau anugerah yang membawa kebaikan', 'Kerugian akibat bencana', 'Larangan resmi', 'Beban berat'],
        correctAnswer: 'Pemberian atau anugerah yang membawa kebaikan',
        explanation: 'Karunia bermakna anugerah atau pemberian berharga yang patut disyukuri.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-a-05',
    materialCode: 'A-05',
    moduleCode: 'A',
    moduleName: 'Kosakata Hari Ini',
    title: 'Kosakata Literasi Digital: Kredibel & Verifikasi',
    difficulty: 'Menengah',
    targetAudience: 'SMP, SMA, dan Umum',
    displayOrder: 5,
    learningObjectives: [
      'Memahami makna kredibel dan verifikasi dalam membaca berita daring.',
      'Menerapkan kosakata literasi informasi dalam teks tanggapan kritis.',
    ],
    explanation:
      'Di era informasi cepat, "kredibel" berarti dapat dipercaya dan memiliki dasar fakta yang kuat. "Verifikasi" adalah proses pemeriksaan kebenaran laporan atau data melalui sumber rujukan yang sahih sebelum menyebarkannya.',
    learningActivity:
      'Pilih satu informasi yang sering beredar di media sosial, lalu tuliskan tiga langkah verifikasi singkat untuk menilai apakah sumbernya kredibel.',
    examples: [
      {
        prompt: 'Jurnalis hanya mengutip narasumber yang kredibel dan memiliki rekam jejak jelas.',
        explanation: 'Menekankan kelayakan sumber untuk dipercaya publik.',
      },
      {
        prompt: 'Lakukan verifikasi data sebelum meneruskan pesan berantai.',
        explanation: 'Mengajak memeriksa fakta terlebih dahulu agar terhindar dari hoaks.',
      },
    ],
    relatedWords: ['kredibel', 'verifikasi', 'literasi'],
    practiceQuestions: [
      {
        id: 'la05-q1',
        question: 'Langkah yang tepat ketika menemukan berita mencurigakan tanpa sumber jelas adalah melakukan...',
        options: ['Verifikasi fakta', 'Penyebaran langsung', 'Penghakiman sepihak', 'Pengabaian tanda baca'],
        correctAnswer: 'Verifikasi fakta',
        explanation: 'Verifikasi adalah pemeriksaan kebenaran informasi dengan membandingkan bukti dan sumber resmi.',
      },
      {
        id: 'la05-q2',
        question: 'Sumber informasi disebut kredibel apabila...',
        options: [
          'Memiliki bukti akurat, transparan, dan dapat dipertanggungjawabkan',
          'Menggunakan judul sensasional tanpa data pendukung',
          'Hanya berisi pendapat pribadi yang emosional',
          'Tidak mencantumkan penulis dan tanggal terbit',
        ],
        correctAnswer: 'Memiliki bukti akurat, transparan, dan dapat dipertanggungjawabkan',
        explanation: 'Kredibilitas lahir dari keakuratan data dan keterpercayaan sumber.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-a-06',
    materialCode: 'A-06',
    moduleCode: 'A',
    moduleName: 'Kosakata Hari Ini',
    title: 'Kosakata Daya Juang Modern: Resiliensi & Adaptif',
    difficulty: 'Menengah',
    targetAudience: 'SMP dan SMA',
    displayOrder: 6,
    learningObjectives: [
      'Menjelaskan hubungan makna antara resiliensi dan sikap adaptif.',
      'Menggunakan kedua istilah secara tepat dalam esai pengembangan diri.',
    ],
    explanation:
      '"Resiliensi" berarti kemampuan lentur dan kuat untuk pulih kembali dari tekanan atau kesulitan. Kata "adaptif" menggambarkan kesanggupan menyesuaikan diri secara cepat dan cerdas terhadap perubahan situasi baru.',
    learningActivity:
      'Identifikasi satu perubahan besar dalam cara belajar Anda (misalnya pembelajaran daring) dan uraikan dalam tiga kalimat bagaimana sikap adaptif dan resiliensi membantu Anda.',
    examples: [
      {
        prompt: 'Resiliensi komunitas terlihat ketika mereka segera memulihkan ekonomi pascabencana.',
        explanation: 'Menggambarkan ketahanan dan daya pulih masyarakat.',
      },
      {
        prompt: 'Kurikulum yang adaptif menumbuhkan keterampilan abad ke-21.',
        explanation: 'Menunjukkan kemampuan menyesuaikan diri terhadap tuntutan zaman.',
      },
    ],
    relatedWords: ['resiliensi', 'adaptif', 'inovasi'],
    practiceQuestions: [
      {
        id: 'la06-q1',
        question: 'Kata "adaptif" dalam kalimat "Usaha kecil perlu adaptif terhadap teknologi pembayaran digital" berarti...',
        options: [
          'Mampu menyesuaikan diri dengan perubahan baru',
          'Menolak segala bentuk pembaruan sistem',
          'Mempertahankan cara lama tanpa evaluasi',
          'Menghentikan layanan pelanggan sementara',
        ],
        correctAnswer: 'Mampu menyesuaikan diri dengan perubahan baru',
        explanation: 'Adaptif berarti mudah menyesuaikan diri dengan keadaan atau lingkungan baru.',
      },
      {
        id: 'la06-q2',
        question: 'Istilah yang paling tepat menggambarkan kemampuan bangkit dari keterpurukan adalah...',
        options: ['Resiliensi', 'Kemandekan', 'Kerapuhan', 'Kelengahan'],
        correctAnswer: 'Resiliensi',
        explanation: 'Resiliensi merujuk pada kelenturan mental dan daya pulih menghadapi tekanan.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-a-07',
    materialCode: 'A-07',
    moduleCode: 'A',
    moduleName: 'Kosakata Hari Ini',
    title: 'Kosakata Kerja Tim & Inovasi: Sinergi & Kolaborasi',
    difficulty: 'Menengah',
    targetAudience: 'SMP, SMA, dan Mahasiswa',
    displayOrder: 7,
    learningObjectives: [
      'Membedakan kerja sama biasa dengan sinergi yang menghasilkan nilai tambah.',
      'Menggunakan kata kolaborasi dan sinergi dalam laporan kegiatan.',
    ],
    explanation:
      '"Kolaborasi" berarti perbuatan bekerja sama untuk membuat sesuatu atau mencapai tujuan bersama. Sementara itu, "sinergi" menekankan gabungan kekuatan dua pihak atau lebih yang menghasilkan dampak lebih besar dibandingkan jika masing-masing bekerja sendiri.',
    learningActivity:
      'Rancang pembagian peran untuk sebuah proyek kelompok 4 orang, lalu jelaskan mengapa kolaborasi mereka menciptakan sinergi.',
    examples: [
      {
        prompt: 'Kolaborasi antara pustakawan dan guru meningkatkan minat baca siswa.',
        explanation: 'Menunjukkan kerja sama terpadu lintas peran di sekolah.',
      },
      {
        prompt: 'Sinergi tim desain dan pemrogram melahirkan aplikasi edukasi yang ramah pengguna.',
        explanation: 'Gabungan keahlian menghasilkan karya yang jauh lebih unggul.',
      },
    ],
    relatedWords: ['sinergi', 'kolaborasi', 'terpadu'],
    practiceQuestions: [
      {
        id: 'la07-q1',
        question: 'Ciri utama dari tercapainya "sinergi" dalam sebuah tim adalah...',
        options: [
          'Hasil gabungan kerja tim lebih besar dan efektif daripada kerja terpisah',
          'Semua anggota mengerjakan bagian yang persis sama tanpa koordinasi',
          'Hanya satu orang yang mengambil seluruh peran penting',
          'Komunikasi antaranggota dikurangi agar tidak berdebat',
        ],
        correctAnswer: 'Hasil gabungan kerja tim lebih besar dan efektif daripada kerja terpisah',
        explanation: 'Sinergi bermakna kegiatan gabungan yang menghasilkan efek lipat ganda.',
      },
      {
        id: 'la07-q2',
        question: 'Kalimat yang tepat menggunakan kata "kolaborasi" adalah...',
        options: [
          'Pameran seni itu merupakan hasil kolaborasi dua sekolah menengah',
          'Ia mengalami kolaborasi karena kurang tidur semalam',
          'Harga sayuran kolaborasi di pasar pagi sangat murah',
          'Pesawat itu mendarat dengan kolaborasi yang mulus',
        ],
        correctAnswer: 'Pameran seni itu merupakan hasil kolaborasi dua sekolah menengah',
        explanation: 'Kolaborasi berarti kerja sama produktif antarindividu atau lembaga.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-a-08',
    materialCode: 'A-08',
    moduleCode: 'A',
    moduleName: 'Kosakata Hari Ini',
    title: 'Kosakata Kajian Kebijakan: Akuntabel & Transparansi',
    difficulty: 'Lanjutan',
    targetAudience: 'SMA, Mahasiswa, dan Profesional',
    displayOrder: 8,
    learningObjectives: [
      'Memahami makna tata kelola akuntabel dan transparansi dalam teks formal.',
      'Menyusun kalimat argumentatif mengenai tata kelola organisasi.',
    ],
    explanation:
      '"Akuntabel" berarti dapat dipertanggungjawabkan secara jelas sesuai aturan dan bukti nyata. "Transparansi" merujuk pada keterbukaan informasi sehingga pihak terkait dapat memantau proses dan penggunaan sumber daya secara objektif.',
    learningActivity:
      'Susun satu paragraf usulan pelaporan kas OSIS atau organisasi kampus yang menekankan prinsip akuntabel dan transparansi.',
    examples: [
      {
        prompt: 'Laporan keuangan organisasi harus disusun secara akuntabel dan tepat waktu.',
        explanation: 'Setiap pengeluaran memiliki bukti sah dan dapat dipertanggungjawabkan.',
      },
      {
        prompt: 'Transparansi seleksi beasiswa menumbuhkan kepercayaan publik.',
        explanation: 'Keterbukaan kriteria dan hasil membuat proses penilaian adil.',
      },
    ],
    relatedWords: ['akuntabel', 'transparansi', 'integritas'],
    practiceQuestions: [
      {
        id: 'la08-q1',
        question: 'Pengelolaan dana kegiatan disebut akuntabel apabila...',
        options: [
          'Setiap pemasukan dan pengeluaran tercatat rapi dan dapat dipertanggungjawabkan',
          'Laporan hanya diketahui oleh satu pengurus secara tertutup',
          'Kuitansi pembelian dibuang setelah acara berakhir',
          'Anggaran diperkirakan tanpa catatan tertulis',
        ],
        correctAnswer: 'Setiap pemasukan dan pengeluaran tercatat rapi dan dapat dipertanggungjawabkan',
        explanation: 'Akuntabel berarti siap dan mampu mempertanggungjawabkan tindakan maupun laporan.',
      },
      {
        id: 'la08-q2',
        question: 'Hubungan antara transparansi dan kepercayaan publik adalah...',
        options: [
          'Keterbukaan informasi meningkatkan rasa percaya masyarakat',
          'Transparansi selalu membuat proses administrasi menjadi rahasia',
          'Transparansi menghambat penyusunan bukti transaksi',
          'Kepercayaan publik tumbuh tanpa adanya keterbukaan informasi',
        ],
        correctAnswer: 'Keterbukaan informasi meningkatkan rasa percaya masyarakat',
        explanation: 'Transparansi menghilangkan kecurigaan karena data dapat diakses secara wajar.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-a-09',
    materialCode: 'A-09',
    moduleCode: 'A',
    moduleName: 'Kosakata Hari Ini',
    title: 'Kosakata Akademik & Penelitian: Hipotesis & Paradigma',
    difficulty: 'Lanjutan',
    targetAudience: 'SMA dan Mahasiswa',
    displayOrder: 9,
    learningObjectives: [
      'Membedakan hipotesis penelitian dari asumsi semata.',
      'Memahami pemakaian kata paradigma dalam wacana ilmiah dan sosial.',
    ],
    explanation:
      '"Hipotesis" adalah jawaban sementara atas masalah penelitian yang masih harus dibuktikan kebenarannya melalui pengumpulan data. "Paradigma" adalah kerangka berpikir atau model teori yang menjadi dasar cara pandang suatu bidang ilmu.',
    learningActivity:
      'Baca abstrak sebuah artikel ilmiah singkat, lalu rumuskan satu contoh hipotesis sederhana dan identifikasi paradigma penelitiannya.',
    examples: [
      {
        prompt: 'Peneliti menguji hipotesis bahwa membaca rutin 20 menit memperkaya kosakata.',
        explanation: 'Dugaan ilmiah yang dapat diuji secara terukur.',
      },
      {
        prompt: 'Pendidikan modern mengalami pergeseran paradigma dari hafalan menuju penalaran.',
        explanation: 'Menunjukkan perubahan kerangka berpikir utama dalam dunia pendidikan.',
      },
    ],
    relatedWords: ['hipotesis', 'paradigma', 'empiris'],
    practiceQuestions: [
      {
        id: 'la09-q1',
        question: 'Mengapa hipotesis disebut "jawaban sementara"?',
        options: [
          'Karena kebenarannya masih perlu diuji melalui data dan pengamatan ilmiah',
          'Karena tidak boleh diubah meskipun bukti di lapangan berbeda',
          'Karena hanya berlaku pada karya fiksi sastra',
          'Karena disusun setelah laporan penelitian selesai dicetak',
        ],
        correctAnswer: 'Karena kebenarannya masih perlu diuji melalui data dan pengamatan ilmiah',
        explanation: 'Hipotesis dirumuskan sebelum pengujian untuk diverifikasi oleh data empiris.',
      },
      {
        id: 'la09-q2',
        question: 'Makna paling tepat dari kata "paradigma" adalah...',
        options: [
          'Kerangka berpikir atau sudut pandang dasar dalam memahami persoalan',
          'Daftar pustaka di akhir buku teks',
          'Alat ukur suhu di laboratorium fisika',
          'Kesalahan ketik pada naskah resmi',
        ],
        correctAnswer: 'Kerangka berpikir atau sudut pandang dasar dalam memahami persoalan',
        explanation: 'Paradigma berfungsi sebagai model atau kerangka teori utama suatu disiplin.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-a-10',
    materialCode: 'A-10',
    moduleCode: 'A',
    moduleName: 'Kosakata Hari Ini',
    title: 'Kosakata Analisis Strategis: Katalis & Mitigasi',
    difficulty: 'Lanjutan',
    targetAudience: 'Mahasiswa dan Profesional',
    displayOrder: 10,
    learningObjectives: [
      'Memahami penggunaan figuratif kata katalis dalam konteks sosial dan ekonomi.',
      'Menggunakan kata mitigasi secara tepat untuk pengurangan risiko.',
    ],
    explanation:
      'Selain bermakna zat pemercepat reaksi kimia, "katalis" secara luas berarti faktor atau tokoh yang mempercepat terjadinya perubahan. "Mitigasi" bermakna tindakan terencana untuk mengurangi dampak buruk atau risiko suatu bahaya.',
    learningActivity:
      'Tuliskan rencana mitigasi sederhana menghadapi banjir di kawasan perkotaan dalam 3 poin menggunakan kata "mitigasi" dan "katalis".',
    examples: [
      {
        prompt: 'Akses internet cepat menjadi katalis tumbuhnya ekonomi kreatif di daerah.',
        explanation: 'Mempercepat lahirnya inovasi dan usaha masyarakat.',
      },
      {
        prompt: 'Pembuatan biopori merupakan bagian dari mitigasi banjir lingkungan.',
        explanation: 'Langkah pencegahan untuk memperkecil risiko genangan air.',
      },
    ],
    relatedWords: ['katalis', 'mitigasi', 'preventif'],
    practiceQuestions: [
      {
        id: 'la10-q1',
        question: 'Dalam kalimat "Literasi membaca adalah katalis kemajuan riset nasional", arti kata katalis adalah...',
        options: [
          'Pemicu yang mempercepat tercapainya perubahan atau kemajuan',
          'Hambatan utama yang memperlambat kemajuan',
          'Pengganti seluruh fasilitas laboratorium',
          'Catatan kaki pada jurnal ilmiah',
        ],
        correctAnswer: 'Pemicu yang mempercepat tercapainya perubahan atau kemajuan',
        explanation: 'Secara kiasan, katalis adalah pihak atau faktor pemercepat perubahan.',
      },
      {
        id: 'la10-q2',
        question: 'Kegiatan yang paling tepat disebut sebagai "mitigasi risiko" adalah...',
        options: [
          'Melakukan simulasi evakuasi dan membangun tanggul sebelum musim banjir',
          'Menunggu bencana terjadi baru memikirkan jalur keluar',
          'Menutup informasi prakiraan cuaca dari warga sekitar',
          'Membangun gudang tepat di tepi tebing yang rawan longsor',
        ],
        correctAnswer: 'Melakukan simulasi evakuasi dan membangun tanggul sebelum musim banjir',
        explanation: 'Mitigasi berfokus pada pengurangan dampak dan kesiapsiagaan sebelum risiko terjadi.',
      },
    ],
    isPublished: true,
  },

  // ==========================================================================
  // MODUL B: SINONIM (10 Materi: 4 Pemula, 3 Menengah, 3 Lanjutan)
  // ==========================================================================
  {
    id: 'learn-b-01',
    materialCode: 'B-01',
    moduleCode: 'B',
    moduleName: 'Sinonim',
    title: 'Ketepatan Nuansa Sinonim dalam Kalimat',
    difficulty: 'Pemula',
    targetAudience: 'SD dan SMP',
    displayOrder: 1,
    learningObjectives: [
      'Mengidentifikasi pasangan kata bersinonim secara tepat.',
      'Menghindari pengulangan kata yang membosankan dalam paragraf.',
    ],
    explanation:
      'Sinonim adalah kata-kata yang memiliki makna mirip atau sepadan. Meski maknanya berdekatan, setiap sinonim memiliki nuansa konteks tersendiri (misalnya kata "santun" lebih menekankan tata krama daripada sekadar "halus").',
    learningActivity:
      'Pilih satu paragraf cerita pendek Anda yang mengulang kata "bagus" atau "rajin", lalu ganti dengan sinonim yang lebih kaya maknanya.',
    examples: [
      {
        prompt: 'Tekun ≈ Gigih ≈ Ulet',
        explanation: 'Ketiganya menggambarkan kesungguhan, namun "ulet" menekankan daya tahan menghadapi rintangan.',
      },
      {
        prompt: 'Inovasi ≈ Pembaruan ≈ Terobosan',
        explanation: 'Membantu memvariasikan penulisan esai ilmiah atau laporan.',
      },
    ],
    relatedWords: ['tekun', 'kualitas', 'arif'],
    practiceQuestions: [
      {
        id: 'lb01-q1',
        question: 'Sinonim yang paling tepat untuk kata "kualitas" dalam konteks mutu produk adalah...',
        options: ['Mutu', 'Kuantitas', 'Ukuran', 'Harga'],
        correctAnswer: 'Mutu',
        explanation: 'Kualitas merujuk pada taraf atau mutu baik-buruknya suatu barang atau jasa.',
      },
      {
        id: 'lb01-q2',
        question: 'Kata manakah yang bersinonim dengan "bijaksana"?',
        options: ['Arif', 'Gegabah', 'Terburu-buru', 'Kasar'],
        correctAnswer: 'Arif',
        explanation: 'Arif berarti bijaksana, cerdik, dan berilmu dalam menimbang keputusan.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-b-02',
    materialCode: 'B-02',
    moduleCode: 'B',
    moduleName: 'Sinonim',
    title: 'Sinonim Kata Sifat Dasar Sehari-hari',
    difficulty: 'Pemula',
    targetAudience: 'SD dan SMP',
    displayOrder: 2,
    learningObjectives: [
      'Mengenal sinonim kata sifat umum seperti pintar, gembira, dan cepat.',
      'Memilih kata sifat yang selaras dengan suasana kalimat.',
    ],
    explanation:
      'Kata sifat menggambarkan keadaan atau watak sesuatu. Mengenal sinonim kata sifat—seperti cerdas/pandai, riang/sukacita, atau tangkas/cekatan—membuat deskripsi karangan terasa jauh lebih hidup dan tepat sasaran.',
    learningActivity:
      'Cocokkan 5 kata sifat sehari-hari (pandai, berani, bersih, indah, lelah) dengan masing-masing 2 sinonimnya lalu uji di Kamus EduZone.',
    examples: [
      {
        prompt: 'Cerdik ≈ Pandai ≈ Cerdas',
        explanation: '"Cerdas" menonjolkan ketajaman berpikir, sedangkan "cerdik" menekankan kelincahan mencari akal.',
      },
      {
        prompt: 'Riang ≈ Gembira ≈ Sukacita',
        explanation: '"Sukacita" sering digunakan untuk suasana perayaan atau ungkapan yang lebih khidmat.',
      },
    ],
    relatedWords: ['cerdas', 'sukacita', 'cekatan'],
    practiceQuestions: [
      {
        id: 'lb02-q1',
        question: 'Sinonim yang paling sesuai untuk kata "cekatan" adalah...',
        options: ['Tangkas', 'Lamban', 'Lesu', 'Ceroboh'],
        correctAnswer: 'Tangkas',
        explanation: 'Cekatan dan tangkas sama-sama berarti cepat dan terampil dalam bertindak.',
      },
      {
        id: 'lb02-q2',
        question: 'Manakah sinonim yang tepat untuk kata "elok" saat mendeskripsikan pemandangan alam?',
        options: ['Indah', 'Suram', 'Kusam', 'Bising'],
        correctAnswer: 'Indah',
        explanation: 'Elok bermakna baik, bagus, atau indah dipandang.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-b-03',
    materialCode: 'B-03',
    moduleCode: 'B',
    moduleName: 'Sinonim',
    title: 'Sinonim Kata Kerja Aktivitas Belajar dan Berbicara',
    difficulty: 'Pemula',
    targetAudience: 'SD dan SMP',
    displayOrder: 3,
    learningObjectives: [
      'Memvariasikan kata kerja umum seperti melihat, berkata, dan mencatat.',
      'Membedakan ketepatan kata kerja untuk situasi santai vs resmi.',
    ],
    explanation:
      'Dalam menyusun cerita atau laporan pengamatan, kita sering memakai kata "melihat" dan "berkata" secara berulang. Sinonim seperti "mengamati", "memandang", "menyampaikan", atau "mengungkapkan" membuat gagasan lebih akurat.',
    learningActivity:
      'Ubah kalimat "Guru berkata bahwa siswa harus melihat papan tulis" menggunakan dua pasangan sinonim yang lebih formal.',
    examples: [
      {
        prompt: 'Melihat ≈ Mengamati ≈ Menyaksikan',
        explanation: '"Mengamati" bermakna melihat dengan penuh ketelitian untuk memperoleh data.',
      },
      {
        prompt: 'Berkata ≈ Menuturkan ≈ Mengutarakan',
        explanation: '"Menuturkan" tepat dipakai untuk menceritakan kejadian secara runtut.',
      },
    ],
    relatedWords: ['mengamati', 'menuturkan', 'menyimak'],
    practiceQuestions: [
      {
        id: 'lb03-q1',
        question: 'Jika siswa memperhatikan penjelasan guru dengan saksama, kata kerja yang paling tepat adalah...',
        options: ['Menyimak', 'Melirik', 'Mengabaikan', 'Menunda'],
        correctAnswer: 'Menyimak',
        explanation: 'Menyimak berarti mendengarkan dan memperhatikan dengan sungguh-sungguh.',
      },
      {
        id: 'lb03-q2',
        question: 'Sinonim dari kata "merangkum" saat menyusun catatan pelajaran adalah...',
        options: ['Meringkas', 'Memperpanjang', 'Menghapus', 'Membatalkan'],
        correctAnswer: 'Meringkas',
        explanation: 'Merangkum dan meringkas sama-sama berarti menyarikan pokok uraian agar singkat.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-b-04',
    materialCode: 'B-04',
    moduleCode: 'B',
    moduleName: 'Sinonim',
    title: 'Sinonim Kata Benda Lingkungan & Sosial',
    difficulty: 'Pemula',
    targetAudience: 'SD dan SMP',
    displayOrder: 4,
    learningObjectives: [
      'Mengenal padanan kata benda seperti manfaat, aturan, dan tempat.',
      'Memilih kata benda bersinonim yang serasi dengan struktur kalimat.',
    ],
    explanation:
      'Banyak kata benda populer memiliki sinonim yang memperjelas maksud pembicara, misalnya "manfaat" dengan "faedah" atau "kegunaan", serta "aturan" dengan "kaidah" atau "ketentuan".',
    learningActivity:
      'Buat tiga kalimat pendek tentang tata tertib perpustakaan memakai variasi kata "aturan", "ketentuan", dan "pedoman".',
    examples: [
      {
        prompt: 'Manfaat ≈ Faedah ≈ Guna',
        explanation: 'Menunjukkan nilai kebaikan atau kegunaan suatu hal.',
      },
      {
        prompt: 'Wujud ≈ Bentuk ≈ Rupa',
        explanation: '"Wujud" sering dipakai untuk sesuatu yang nyata tampak maupun konsep hasil kerja.',
      },
    ],
    relatedWords: ['faedah', 'kaidah', 'pedoman'],
    practiceQuestions: [
      {
        id: 'lb04-q1',
        question: 'Sinonim kata "faedah" yang sering dijumpai dalam teks pelajaran adalah...',
        options: ['Manfaat', 'Kerugian', 'Hambatan', 'Bahaya'],
        correctAnswer: 'Manfaat',
        explanation: 'Faedah bermakna guna atau manfaat bagi seseorang atau masyarakat.',
      },
      {
        id: 'lb04-q2',
        question: 'Kata yang bersinonim dengan "pedoman" dalam konteks bekerja adalah...',
        options: ['Panduan', 'Larangan', 'Rintangan', 'Kelalaian'],
        correctAnswer: 'Panduan',
        explanation: 'Pedoman adalah hal pokok yang menjadi dasar atau panduan bertindak.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-b-05',
    materialCode: 'B-05',
    moduleCode: 'B',
    moduleName: 'Sinonim',
    title: 'Sinonim Mutlak dan Sinonim Mirip Konteksnya',
    difficulty: 'Menengah',
    targetAudience: 'SMP dan SMA',
    displayOrder: 5,
    learningObjectives: [
      'Membedakan sinonim yang dapat saling menggantikan secara penuh dan yang terbatas kolokasi.',
      'Menghindari kesalahan penyulihan kata dalam kalimat resmi.',
    ],
    explanation:
      'Tidak semua kata bersinonim dapat saling bertukar di setiap kalimat. Misalnya, "wafat", "meninggal", dan "gugur" bermakna sama tetapi terikat konteks penghormatan: "gugur" lazim bagi pahlawan di medan tugas, bukan untuk hewan peliharaan.',
    learningActivity:
      'Bandingkan pasangan sinonim "melihat / menatap" dan "hemat / pelit", lalu tuliskan perbedaan nuansa emosinya.',
    examples: [
      {
        prompt: 'Gugur (pahlawan) vs Mangkat (raja) vs Mati (umum)',
        explanation: 'Memiliki medan makna serupa tetapi berbeda nilai rasa sosial dan penghormatan.',
      },
      {
        prompt: 'Keringat ≈ Peluh',
        explanation: 'Bersinonim dekat, namun "peluh" lebih bernuansa puitis dan sastra.',
      },
    ],
    relatedWords: ['peluh', 'gugur', 'kolokasi'],
    practiceQuestions: [
      {
        id: 'lb05-q1',
        question: 'Mengapa kata "peluh" dan "keringat" tidak selalu terasa sama dalam teks laporan medis?',
        options: [
          'Karena "peluh" cenderung bernuansa sastra, sedangkan "keringat" netral/umum',
          'Karena keduanya merupakan antonim',
          'Karena "peluh" merupakan kata serapan Inggris',
          'Karena "keringat" hanya dipakai dalam puisi lama',
        ],
        correctAnswer: 'Karena "peluh" cenderung bernuansa sastra, sedangkan "keringat" netral/umum',
        explanation: 'Sinonim dibedakan pula oleh ragam laras bahasa (sastra vs ilmiah/umum).',
      },
      {
        id: 'lb05-q2',
        question: 'Sinonim yang paling tepat untuk kata "hemat" tanpa konotasi negatif adalah...',
        options: ['Cermat', 'Kikir', 'Boros', 'Pelit'],
        correctAnswer: 'Cermat',
        explanation: 'Kikir dan pelit berkonotasi negatif, sedangkan cermat mempertahankan makna positif hemat.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-b-06',
    materialCode: 'B-06',
    moduleCode: 'B',
    moduleName: 'Sinonim',
    title: 'Sinonim dalam Teks Berita & Tajuk Rencana',
    difficulty: 'Menengah',
    targetAudience: 'SMP, SMA, dan Umum',
    displayOrder: 6,
    learningObjectives: [
      'Mengenali kosakata jurnalistik seperti dampak, kendala, dan upaya.',
      'Menyunting kalimat berita agar lugas dengan pilihan sinonim tepat.',
    ],
    explanation:
      'Penulisan berita menuntut kejelasan dan variasi kata agar pembaca mudah memahami peristiwa. Kata seperti "upaya" (ikhtiar, usaha), "kendala" (hambatan, rintangan), dan "dampak" (pengaruh, imbas) sering dipakai bergantian secara cermat.',
    learningActivity:
      'Baca satu berita pendidikan, garisi kata "upaya" atau "kendala", lalu uji apakah sinonimnya mengubah ketepatan kalimat.',
    examples: [
      {
        prompt: 'Kendala ≈ Hambatan ≈ Rintangan',
        explanation: 'Menggambarkan faktor penghalang kelancaran suatu program.',
      },
      {
        prompt: 'Realisasi ≈ Perwujudan ≈ Pelaksanaan',
        explanation: 'Menunjukkan perubahan rencana menjadi kenyataan nyata.',
      },
    ],
    relatedWords: ['kendala', 'upaya', 'realisasi'],
    practiceQuestions: [
      {
        id: 'lb06-q1',
        question: 'Dalam kalimat "Distribusi logistik sempat mengalami kendala cuaca", sinonim kata kendala adalah...',
        options: ['Hambatan', 'Keuntungan', 'Percepatan', 'Dukungan'],
        correctAnswer: 'Hambatan',
        explanation: 'Kendala berarti faktor yang menghalangi atau membatasi pencapaian sasaran.',
      },
      {
        id: 'lb06-q2',
        question: 'Sinonim kata "esensial" dalam tajuk rencana tentang pendidikan dasar adalah...',
        options: ['Mendasar', 'Tambahan', 'Sampingan', 'Sementara'],
        correctAnswer: 'Mendasar',
        explanation: 'Esensial berarti sangat prinsipil, hakiki, dan mendasar.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-b-07',
    materialCode: 'B-07',
    moduleCode: 'B',
    moduleName: 'Sinonim',
    title: 'Sinonim Kata Keterangan Intensitas & Waktu',
    difficulty: 'Menengah',
    targetAudience: 'SMP dan SMA',
    displayOrder: 7,
    learningObjectives: [
      'Menguasai sinonim kata keterangan seperti segera, senantiasa, dan mutlak.',
      'Meningkatkan ketepatan nuansa waktu dan kepastian dalam argumen.',
    ],
    explanation:
      'Kata keterangan memengaruhi ketegasan pernyataan. "Senantiasa" dan "selalu" menyatakan keberlanjutan, sedangkan "seketika" dan "serta-merta" menegaskan sesuatu berlangsung langsung tanpa jeda.',
    learningActivity:
      'Ganti kata "selalu" dan "cepat-cepat" dalam dua kalimat pengumuman sekolah menjadi padanan yang lebih tertata.',
    examples: [
      {
        prompt: 'Senantiasa ≈ Selalu ≈ Terus-menerus',
        explanation: '"Senantiasa" bernada lebih santun dan formal dalam pidato atau surat.',
      },
      {
        prompt: 'Lazim ≈ Umum ≈ Biasa',
        explanation: 'Menggambarkan kebiasaan yang sudah diterima masyarakat luas.',
      },
    ],
    relatedWords: ['senantiasa', 'lazim', 'serta-merta'],
    practiceQuestions: [
      {
        id: 'lb07-q1',
        question: 'Sinonim yang tepat untuk kata "lazim" pada ungkapan "prosedur yang lazim dipakai" adalah...',
        options: ['Umum', 'Aneh', 'Langka', 'Terlarang'],
        correctAnswer: 'Umum',
        explanation: 'Lazim berarti sudah biasa, lumrah, atau umum dilakukan.',
      },
      {
        id: 'lb07-q2',
        question: 'Kata "senantiasa" dalam kalimat pembuka pidato dapat disinonimkan dengan...',
        options: ['Selalu', 'Jarang', 'Sesekali', 'Pernah'],
        correctAnswer: 'Selalu',
        explanation: 'Senantiasa bermakna selalu atau tiada henti-hentinya.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-b-08',
    materialCode: 'B-08',
    moduleCode: 'B',
    moduleName: 'Sinonim',
    title: 'Sinonim Kosakata Akademik & Tes Kebahasaan',
    difficulty: 'Lanjutan',
    targetAudience: 'SMA, Mahasiswa, dan Umum',
    displayOrder: 8,
    learningObjectives: [
      'Mengidentifikasi sinonim kata serapan dan istilah ilmiah tingkat lanjut.',
      'Menjawab soal padanan kata berstandar UTBK/seleksi akademik.',
    ],
    explanation:
      'Pada teks akademik, banyak istilah yang bersinonim dengan kosakata Indonesia asli atau istilah serapan lain—misalnya "eksplisit" (tersurat), "implisit" (tersirat), "koheren" (selaras/padu), dan "komprehensif" (menyeluruh).',
    learningActivity:
      'Kumpulkan 5 kata akademik (eksplisit, komprehensif, valid, ambigu, relevan) lalu cek padanan Indonesianya di Kamus EduZone.',
    examples: [
      {
        prompt: 'Komprehensif ≈ Menyeluruh ≈ Lengkap',
        explanation: 'Menunjukkan cakupan kajian yang luas dan utuh dari berbagai sisi.',
      },
      {
        prompt: 'Ambigu ≈ Taksa ≈ Bermakna ganda',
        explanation: 'Kalimat ambigu menimbulkan lebih dari satu penafsiran.',
      },
    ],
    relatedWords: ['komprehensif', 'taksa', 'eksplisit'],
    practiceQuestions: [
      {
        id: 'lb08-q1',
        question: 'Sinonim bahasa Indonesia asli yang tepat untuk kata "ambigu" adalah...',
        options: ['Taksa', 'Lugas', 'Jelas', 'Tunggal'],
        correctAnswer: 'Taksa',
        explanation: 'Taksa berarti mempunyai lebih dari satu makna sehingga meragukan (ambigu).',
      },
      {
        id: 'lb08-q2',
        question: 'Kata "eksplisit" bersinonim paling dekat dengan...',
        options: ['Tersurat', 'Tersirat', 'Tersembunyi', 'Tersamar'],
        correctAnswer: 'Tersurat',
        explanation: 'Eksplisit berarti dinyatakan secara gamblang atau tersurat.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-b-09',
    materialCode: 'B-09',
    moduleCode: 'B',
    moduleName: 'Sinonim',
    title: 'Sinonim Ragam Sastra & Klasik Nusantara',
    difficulty: 'Lanjutan',
    targetAudience: 'SMA dan Mahasiswa',
    displayOrder: 9,
    learningObjectives: [
      'Mengenali padanan puitis untuk kosakata umum dalam puisi dan prosa.',
      'Memahami kekuatan efek estetis pilihan diksi bersinonim.',
    ],
    explanation:
      'Karya sastra sering meminjam sinonim arkaik atau puitis agar rima dan irama terasa mendalam, seperti "baskara/mentari" (matahari), "kalbu/sanubari" (hati), serta "sukma/jiwa" (roh).',
    learningActivity:
      'Tulis empat baris puisi pendek tentang senja dengan memilih minimal dua sinonim ragam sastra seperti "mentari", "kalbu", atau "bayu".',
    examples: [
      {
        prompt: 'Bayu ≈ Angin',
        explanation: '"Bayu" menghadirkan nuansa lembut dan puitis dalam larik sajak.',
      },
      {
        prompt: 'Sanubari ≈ Kalbu ≈ Lubuk hati',
        explanation: 'Menggambarkan perasaan terdalam seseorang.',
      },
    ],
    relatedWords: ['bayu', 'sanubari', 'baskara'],
    practiceQuestions: [
      {
        id: 'lb09-q1',
        question: 'Dalam puisi lama, kata "bayu" merupakan sinonim puitis dari...',
        options: ['Angin', 'Api', 'Hujan', 'Awan'],
        correctAnswer: 'Angin',
        explanation: 'Bayu dalam ragam sastra berarti angin atau hembusan udara.',
      },
      {
        id: 'lb09-q2',
        question: 'Pasangan kata bersinonim dalam ragam sastra yang paling tepat adalah...',
        options: ['Kalbu dan sanubari', 'Langit dan bumi', 'Siang dan malam', 'Hulu dan hilir'],
        correctAnswer: 'Kalbu dan sanubari',
        explanation: 'Kalbu dan sanubari sama-sama merujuk pada hati nurani atau batin.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-b-10',
    materialCode: 'B-10',
    moduleCode: 'B',
    moduleName: 'Sinonim',
    title: 'Nuansa Konotasi Positif, Netral, dan Negatif pada Sinonim',
    difficulty: 'Lanjutan',
    targetAudience: 'Mahasiswa dan Profesional',
    displayOrder: 10,
    learningObjectives: [
      'Menilai muatan konotasi di balik kata-kata yang bersinonim.',
      'Memilih diksi yang etis dan objektif untuk penulisan hukum maupun editorial.',
    ],
    explanation:
      'Dua kata dengan makna dasar (denotasi) mirip dapat memiliki nilai rasa (konotasi) yang bertolak belakang. Misalnya, "kelompok" bersifat netral, sedangkan "gerombolan" berkonotasi negatif; "wafat" hormat, sedangkan "tewas" umumnya untuk peristiwa tragis.',
    learningActivity:
      'Bandingkan kalimat berita memakai kata "tunakarya" vs "pengangguran", dan "karyawan" vs "buruh", lalu catat perbedaan kesan pembaca.',
    examples: [
      {
        prompt: 'Ramping (positif) vs Kurus (netral) vs Kerempeng (negatif)',
        explanation: 'Ketiganya merujuk pada ukuran tubuh kecil, namun nilai rasanya jauh berbeda.',
      },
      {
        prompt: 'Wawancara (formal/netral) vs Interogasi (menekan)',
        explanation: 'Pilihan kata memengaruhi objektivitas berita.',
      },
    ],
    relatedWords: ['denotasi', 'konotasi', 'lugas'],
    practiceQuestions: [
      {
        id: 'lb10-q1',
        question: 'Manakah kata bersinonim yang memiliki nilai rasa paling netral dan sopan untuk berita resmi?',
        options: ['Tunawisma', 'Gelandangan liar', 'Kaum kumuh', 'Orang buangan'],
        correctAnswer: 'Tunawisma',
        explanation: 'Tunawisma (tidak memiliki tempat tinggal tetap) dipakai sebagai istilah baku yang menghormati martabat manusia.',
      },
      {
        id: 'lb10-q2',
        question: 'Mengapa penulis editorial harus cermat membedakan kata "ekonomis" dan "pelit"?',
        options: [
          'Keduanya memiliki nilai konotasi berbeda meski berkaitan dengan pengelolaan uang',
          'Keduanya tidak berhubungan dengan pengeluaran sama sekali',
          'Kata "ekonomis" hanya dipakai di bidang pertanian',
          'Kata "pelit" merupakan bentuk baku dari "ekonomis"',
        ],
        correctAnswer: 'Keduanya memiliki nilai konotasi berbeda meski berkaitan dengan pengelolaan uang',
        explanation: 'Ekonomis bermakna efisien dan bernilai positif, sementara pelit bermakna kikir.',
      },
    ],
    isPublished: true,
  },

  // ==========================================================================
  // MODUL C: ANTONIM (10 Materi: 4 Pemula, 3 Menengah, 3 Lanjutan)
  // ==========================================================================
  {
    id: 'learn-c-01',
    materialCode: 'C-01',
    moduleCode: 'C',
    moduleName: 'Antonim',
    title: 'Mengenal Antonim Dasar dalam Kehidupan Sehari-hari',
    difficulty: 'Pemula',
    targetAudience: 'SD dan SMP',
    displayOrder: 1,
    learningObjectives: [
      'Menemukan lawan kata dari kata benda, sifat, dan arah umum.',
      'Menggunakan pasangan antonim untuk memperjelas perbandingan sederhana.',
    ],
    explanation:
      'Antonim adalah kata yang memiliki arti berlawanan dengan kata lain. Mengenali pasangan antonim seperti "terang ↔ gelap", "ramai ↔ sepi", dan "hemat ↔ boros" membantu kita menyampaikan kontras gagasan secara jelas.',
    learningActivity:
      'Temukan lawan kata untuk kata "hemat", "jujur", "terbit", dan "untung", lalu cek masing-masing di Kamus EduZone.',
    examples: [
      {
        prompt: 'Hemat ↔ Boros',
        explanation: 'Hemat berhati-hati dalam membelanjakan sesuatu, sedangkan boros berlebihan.',
      },
      {
        prompt: 'Terbit ↔ Terbenam',
        explanation: 'Menggambarkan arah berlawanan peredaran matahari pada pagi dan sore hari.',
      },
    ],
    relatedWords: ['hemat', 'boros', 'terbit'],
    practiceQuestions: [
      {
        id: 'lc01-q1',
        question: 'Antonim yang paling tepat untuk kata "longgar" adalah...',
        options: ['Sempit', 'Lebar', 'Luas', 'Ringan'],
        correctAnswer: 'Sempit',
        explanation: 'Longgar berarti lapang atau tidak pas benar; lawannya adalah sempit atau ketat.',
      },
      {
        id: 'lc01-q2',
        question: 'Lawan kata dari "untung" dalam kegiatan jual beli adalah...',
        options: ['Rugi', 'Laba', 'Modal', 'Diskon'],
        correctAnswer: 'Rugi',
        explanation: 'Untung (laba) berlawanan makna dengan rugi.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-c-02',
    materialCode: 'C-02',
    moduleCode: 'C',
    moduleName: 'Antonim',
    title: 'Antonim Kata Sifat Watak dan Perilaku',
    difficulty: 'Pemula',
    targetAudience: 'SD dan SMP',
    displayOrder: 2,
    learningObjectives: [
      'Memasangkan kata sifat watak positif dan negatif secara tepat.',
      'Menghindari kekeliruan menukar antonim dengan bentuk ingkar semata.',
    ],
    explanation:
      'Antonim watak membantu mendeskripsikan tokoh cerita secara hidup, misalnya "rendah hati ↔ angkuh", "sabar ↔ pemarah", serta "tekun ↔ malas".',
    learningActivity:
      'Buatlah perbandingan dua tokoh cerita pendek memakai minimal dua pasang antonim watak.',
    examples: [
      {
        prompt: 'Rendah hati ↔ Angkuh / Sombong',
        explanation: 'Menegaskan kontras antara kesederhanaan sikap dan kecongkakan.',
      },
      {
        prompt: 'Optimistis ↔ Pesimistis',
        explanation: 'Berpengharapan baik menghadapi masa depan berlawanan dengan selalu berprasangka buruk/putus asa.',
      },
    ],
    relatedWords: ['angkuh', 'optimistis', 'pesimistis'],
    practiceQuestions: [
      {
        id: 'lc02-q1',
        question: 'Antonim yang tepat untuk sifat "rendah hati" adalah...',
        options: ['Angkuh', 'Santun', 'Ramah', 'Tulus'],
        correctAnswer: 'Angkuh',
        explanation: 'Rendah hati berarti tidak sombong; lawannya adalah angkuh atau congkak.',
      },
      {
        id: 'lc02-q2',
        question: 'Lawan kata dari sikap "pesimistis" adalah...',
        options: ['Optimistis', 'Gugup', 'Ragu', 'Cemas'],
        correctAnswer: 'Optimistis',
        explanation: 'Optimistis berarti berpandangan penuh harapan positif, kebalikan dari pesimistis.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-c-03',
    materialCode: 'C-03',
    moduleCode: 'C',
    moduleName: 'Antonim',
    title: 'Antonim Kata Kerja Gerak dan Perubahan Keadaan',
    difficulty: 'Pemula',
    targetAudience: 'SD dan SMP',
    displayOrder: 3,
    learningObjectives: [
      'Mengenali kata kerja berlawanan arah maupun hasil.',
      'Menerapkan antonim kata kerja dalam petunjuk langkah atau laporan.',
    ],
    explanation:
      'Banyak kata kerja berpasangan sebagai proses berkebalikan, misalnya "membuka ↔ menutup", "menaikkan ↔ menurunkan", "menerima ↔ menolak", dan "menghemat ↔ menghamburkan".',
    learningActivity:
      'Tuliskan 4 pasang kata kerja berlawanan yang sering Anda temui pada petunjuk alat elektronik atau tata tertib kelas.',
    examples: [
      {
        prompt: 'Menambah ↔ Mengurangi',
        explanation: 'Dua tindakan berlawanan dalam perhitungan maupun penulisan teks.',
      },
      {
        prompt: 'Memuji ↔ Mencela',
        explanation: 'Menyatakan kebaikan seseorang berlawanan dengan mengkritik tajam secara merendahkan.',
      },
    ],
    relatedWords: ['menolak', 'mencela', 'meningkat'],
    practiceQuestions: [
      {
        id: 'lc03-q1',
        question: 'Antonim kata "melarang" dalam kalimat aturan adalah...',
        options: ['Mengizinkan', 'Menghalangi', 'Menolak', 'Membatasi'],
        correctAnswer: 'Mengizinkan',
        explanation: 'Melarang berarti tidak memperbolehkan, sedangkan lawannya adalah mengizinkan.',
      },
      {
        id: 'lc03-q2',
        question: 'Lawan kata dari "menyebar" saat membahas pola partikel adalah...',
        options: ['Memusat', 'Meluas', 'Berpencar', 'Mengalir'],
        correctAnswer: 'Memusat',
        explanation: 'Menyebar berarti terpencar ke berbagai arah; lawannya adalah memusat atau terkumpul.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-c-04',
    materialCode: 'C-04',
    moduleCode: 'C',
    moduleName: 'Antonim',
    title: 'Antonim Posisi, Ruang, dan Waktu',
    difficulty: 'Pemula',
    targetAudience: 'SD dan SMP',
    displayOrder: 4,
    learningObjectives: [
      'Mengenal antonim letak geografis dan urutan waktu.',
      'Memahami istilah hulu–hilir dan awal–akhir dalam bacaan.',
    ],
    explanation:
      'Selain kata "atas–bawah" dan "pagi–malam", Bahasa Indonesia memiliki antonim ruang dan waktu yang sangat khas seperti "hulu ↔ hilir" pada aliran sungai serta "lampau ↔ mendatang" pada rentang waktu.',
    learningActivity:
      'Gambarkan garis aliran sungai sederhana, lalu beri label "hulu" dan "hilir" beserta satu contoh kalimat untuk masing-masing.',
    examples: [
      {
        prompt: 'Hulu ↔ Hilir',
        explanation: 'Hulu adalah bagian atas sungai (sumber mata air), sedangkan hilir adalah bagian muara.',
      },
      {
        prompt: 'Sementara ↔ Permanen',
        explanation: 'Menunjukkan perbedaan lama waktu keberlakuan suatu status.',
      },
    ],
    relatedWords: ['hulu', 'hilir', 'permanen'],
    practiceQuestions: [
      {
        id: 'lc04-q1',
        question: 'Bagian sungai yang terletak dekat dengan sumber mata air disebut hulu. Antonimnya adalah...',
        options: ['Hilir', 'Puncak', 'Lembah', 'Tebing'],
        correctAnswer: 'Hilir',
        explanation: 'Hilir adalah bagian sungai sebelah muara, berlawanan letaknya dengan hulu.',
      },
      {
        id: 'lc04-q2',
        question: 'Lawan kata dari "temporer" atau sementara adalah...',
        options: ['Permanen', 'Singkat', 'Sesaat', 'Darurat'],
        correctAnswer: 'Permanen',
        explanation: 'Permanen berarti tetap dan berlangsung terus-menerus.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-c-05',
    materialCode: 'C-05',
    moduleCode: 'C',
    moduleName: 'Antonim',
    title: 'Hubungan Antonim dan Kontras Makna',
    difficulty: 'Menengah',
    targetAudience: 'SMP dan SMA',
    displayOrder: 5,
    learningObjectives: [
      'Membedakan antonim mutlak, antonim gradual, dan antonim relasional.',
      'Memilih lawan kata yang sesuai konteks kalimat argumentatif.',
    ],
    explanation:
      'Antonim adalah kata yang maknanya berlawanan dengan kata lain. Dalam penulisan argumentatif, kontras antonim memperjelas gagasan yang sedang dibandingkan, seperti antonim bertingkat (panas–dingin) maupun antonim timbal balik (menjual–membeli).',
    learningActivity:
      'Kelompokkan 6 pasang antonim berikut ke dalam jenis mutlak, gradual, atau relasional: hidup–mati, tinggi–rendah, guru–murid, analisis–sintesis, jauh–dekat, benar–salah.',
    examples: [
      {
        prompt: 'Analisis ↔ Sintesis',
        explanation: 'Analisis mengurai bagian pokok, sedangkan sintesis memadukan unsur menjadi kesatuan baru.',
      },
      {
        prompt: 'Resiliensi ↔ Kerapuhan',
        explanation: 'Resiliensi menunjukkan ketahanan bangkit, sedangkan kerapuhan menunjukkan ketidakstabilan.',
      },
    ],
    relatedWords: ['analisis', 'sintesis', 'stagnasi'],
    practiceQuestions: [
      {
        id: 'lc05-q1',
        question: 'Lawan kata yang paling tepat untuk "stagnasi" adalah...',
        options: ['Inovasi dan kemajuan', 'Kemandekan', 'Kebekuan', 'Kelesuan'],
        correctAnswer: 'Inovasi dan kemajuan',
        explanation: 'Stagnasi berarti keadaan terhenti; lawannya adalah pembaruan, inovasi, atau kemajuan.',
      },
      {
        id: 'lc05-q2',
        question: 'Pasangan manakah yang tergolong antonim gradual (bertingkat, ada keadaan tengah)?',
        options: ['Panas ↔ Dingin', 'Hidup ↔ Mati', 'Ganjil ↔ Genap', 'Hadir ↔ Absen'],
        correctAnswer: 'Panas ↔ Dingin',
        explanation: 'Antara panas dan dingin masih terdapat tingkatan seperti hangat atau sejuk.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-c-06',
    materialCode: 'C-06',
    moduleCode: 'C',
    moduleName: 'Antonim',
    title: 'Antonim Mutlak, Gradual, dan Relasional',
    difficulty: 'Menengah',
    targetAudience: 'SMP dan SMA',
    displayOrder: 6,
    learningObjectives: [
      'Mengidentifikasi hubungan timbal balik pada antonim relasional.',
      'Menyusun argumen kontras tanpa menyalahi jenis perlawanan kata.',
    ],
    explanation:
      'Antonim relasional menuntut keberadaan dua peran yang saling mengandaikan, seperti "penjual ↔ pembeli" dan "pemberi ↔ penerima". Sebaliknya, antonim mutlak tidak mengenal tingkat antara, seperti "lulus ↔ tidak lulus" atau "hidup ↔ mati".',
    learningActivity:
      'Buatlah 3 contoh antonim relasional dari lingkungan sekolah atau pasar, lalu jelaskan hubungan timbal baliknya.',
    examples: [
      {
        prompt: 'Guru ↔ Murid (Relasional)',
        explanation: 'Keduanya saling melengkapi dalam hubungan peran belajar-mengajar.',
      },
      {
        prompt: 'Asli ↔ Palsu (Mutlak)',
        explanation: 'Sesuatu yang asli tidak bisa sekaligus palsu.',
      },
    ],
    relatedWords: ['asli', 'relasional', 'kontras'],
    practiceQuestions: [
      {
        id: 'lc06-q1',
        question: 'Pasangan kata berikut yang merupakan antonim relasional adalah...',
        options: ['Pengirim ↔ Penerima', 'Besar ↔ Kecil', 'Terang ↔ Gelap', 'Tebal ↔ Tipis'],
        correctAnswer: 'Pengirim ↔ Penerima',
        explanation: 'Peran pengirim selalu berpasangan timbal balik dengan pihak penerima.',
      },
      {
        id: 'lc06-q2',
        question: 'Mengapa "luas ↔ sempit" bukan antonim mutlak?',
        options: [
          'Karena penyangkalan "tidak luas" tidak otomatis berarti sangat sempit (ada ukuran sedang)',
          'Karena kedua kata memiliki arti yang sama persis',
          'Karena kedua kata bukan berasal dari bahasa Indonesia',
          'Karena keduanya merupakan kata kerja transitif',
        ],
        correctAnswer: 'Karena penyangkalan "tidak luas" tidak otomatis berarti sangat sempit (ada ukuran sedang)',
        explanation: 'Adanya gradasi ukuran di tengah menandai antonim gradual.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-c-07',
    materialCode: 'C-07',
    moduleCode: 'C',
    moduleName: 'Antonim',
    title: 'Antonim dalam Teks Sains, Ekonomi, dan Geografi',
    difficulty: 'Menengah',
    targetAudience: 'SMP dan SMA',
    displayOrder: 7,
    learningObjectives: [
      'Mengenal pasangan istilah keilmuan yang berlawanan (surplus–defisit, konduktor–isolator).',
      'Membaca grafik dan tabel perbandingan secara akurat melalui antonim istilah.',
    ],
    explanation:
      'Dalam mata pelajaran sekolah, antonim sering menjadi kunci memahami konsep: "surplus ↔ defisit" pada ekonomi, "ekspor ↔ impor" dalam perdagangan, "konveksi/konduktor ↔ isolator" pada fisika, serta "endogen ↔ eksogen" pada geografi.',
    learningActivity:
      'Tulis satu kalimat berita ekonomi yang memuat pasangan antonim "surplus" dan "defisit" secara benar.',
    examples: [
      {
        prompt: 'Surplus ↔ Defisit',
        explanation: 'Surplus berarti kelebihan anggaran/hasil, sedangkan defisit berarti kekurangan.',
      },
      {
        prompt: 'Homogen ↔ Heterogen',
        explanation: 'Seragam (sejenis) berlawanan dengan beragam (berbeda jenis).',
      },
    ],
    relatedWords: ['surplus', 'defisit', 'heterogen'],
    practiceQuestions: [
      {
        id: 'lc07-q1',
        question: 'Jika suatu negara mengalami kelebihan nilai ekspor dibandingkan impor, neraca dagangnya disebut surplus. Lawannya adalah...',
        options: ['Defisit', 'Laba', 'Inflasi', 'Investasi'],
        correctAnswer: 'Defisit',
        explanation: 'Defisit adalah kekurangan akibat belanja atau impor melebihi pemasukan.',
      },
      {
        id: 'lc07-q2',
        question: 'Antonim dari campuran yang bersifat "homogen" (serba sama) adalah...',
        options: ['Heterogen', 'Monoton', 'Tunggal', 'Seragam'],
        correctAnswer: 'Heterogen',
        explanation: 'Heterogen bermakna terdiri atas berbagai unsur yang berbeda sifat atau berlainan jenis.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-c-08',
    materialCode: 'C-08',
    moduleCode: 'C',
    moduleName: 'Antonim',
    title: 'Antonim Kosakata Akademik dan Penalaran Kritis',
    difficulty: 'Lanjutan',
    targetAudience: 'SMA, Mahasiswa, dan Umum',
    displayOrder: 8,
    learningObjectives: [
      'Menentukan lawan kata istilah akademik tingkat lanjut dengan tepat.',
      'Menguji kepekaan makna kata abstrak dan serapan ilmiah.',
    ],
    explanation:
      'Istilah ilmiah abstrak kerap diujikan dalam tes kemampuan verbal, seperti "deduksi ↔ induksi", "konkret ↔ abstrak", "subjektif ↔ objektif", dan "ortodoks ↔ progresif/modern".',
    learningActivity:
      'Jelaskan perbedaan penalaran "deduksi" dan "induksi" beserta satu contoh singkat masing-masing.',
    examples: [
      {
        prompt: 'Deduksi ↔ Induksi',
        explanation: 'Deduksi menarik simpulan dari umum ke khusus; induksi dari khusus ke umum.',
      },
      {
        prompt: 'Objektif ↔ Subjektif',
        explanation: 'Berdasarkan fakta nyata tanpa bias pribadi berlawanan dengan penilaian berdasarkan selera/perasaan pribadi.',
      },
    ],
    relatedWords: ['objektif', 'abstrak', 'deduksi'],
    practiceQuestions: [
      {
        id: 'lc08-q1',
        question: 'Antonim yang tepat untuk kata "skeptis" adalah...',
        options: ['Yakin / Percaya', 'Ragu-ragu', 'Curiga', 'Sangsi'],
        correctAnswer: 'Yakin / Percaya',
        explanation: 'Skeptis bermakna kurang percaya atau ragu-ragu; lawannya adalah yakin atau percaya.',
      },
      {
        id: 'lc08-q2',
        question: 'Penilaian yang hanya didasarkan pada selera pribadi bersifat subjektif. Lawannya adalah...',
        options: ['Objektif', 'Emosional', 'Tendensius', 'Sepihak'],
        correctAnswer: 'Objektif',
        explanation: 'Objektif berarti memandang keadaan sebenarnya tanpa dipengaruhi pendapat pribadi.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-c-09',
    materialCode: 'C-09',
    moduleCode: 'C',
    moduleName: 'Antonim',
    title: 'Antonim Istilah Hukum, Etika, dan Sosial Lanjutan',
    difficulty: 'Lanjutan',
    targetAudience: 'Mahasiswa dan Profesional',
    displayOrder: 9,
    learningObjectives: [
      'Memahami perlawanan istilah seperti legal–ilegal, absolut–relatif, serta inklusif–eksklusif.',
      'Menerapkan kontras kata dalam penulisan artikel opini atau makalah.',
    ],
    explanation:
      'Ketepatan memilih antonim dalam wacana publik sangat krusial. Misalnya, kebijakan "inklusif" (merangkul semua pihak) berlawanan dengan "eksklusif" (tertutup/khusus kalangan tertentu), sementara "kasual/informal" berlawanan dengan "resmi/formal".',
    learningActivity:
      'Cari makna kata "inklusif" dan "eksklusif" di Kamus EduZone, lalu tulis satu kalimat perbandingan mengenai akses pendidikan.',
    examples: [
      {
        prompt: 'Inklusif ↔ Eksklusif',
        explanation: 'Layanan pendidikan inklusif terbuka bagi semua peserta didik tanpa diskriminasi.',
      },
      {
        prompt: 'Absolut ↔ Relatif / Nisbi',
        explanation: 'Mutlak tanpa syarat berlawanan dengan tergantung perbandingan.',
      },
    ],
    relatedWords: ['inklusif', 'eksklusif', 'nisbi'],
    practiceQuestions: [
      {
        id: 'lc09-q1',
        question: 'Antonim bahasa Indonesia untuk kata "absolut" adalah...',
        options: ['Nisbi / Relatif', 'Mutlak', 'Pasti', 'Tetap'],
        correctAnswer: 'Nisbi / Relatif',
        explanation: 'Nisbi berarti bergantung pada hal lain atau tidak mutlak (relatif).',
      },
      {
        id: 'lc09-q2',
        question: 'Kebijakan sekolah yang menerima seluruh latar belakang anak disebut inklusif. Antonimnya adalah...',
        options: ['Eksklusif', 'Terbuka', 'Merata', 'Adil'],
        correctAnswer: 'Eksklusif',
        explanation: 'Eksklusif bermakna terpisah dari yang lain atau khusus untuk kelompok terbatas.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-c-10',
    materialCode: 'C-10',
    moduleCode: 'C',
    moduleName: 'Antonim',
    title: 'Pembentukan Antonim Melalui Awalan Berlawanan',
    difficulty: 'Lanjutan',
    targetAudience: 'SMA, Mahasiswa, dan Guru',
    displayOrder: 10,
    learningObjectives: [
      'Mengidentifikasi awalan pembentuk lawan makna seperti non-, tuna-, pasca-, pra-, dan anti-.',
      'Menghindari kesalahan gabungan prefiks tidak baku dalam tulisan formal.',
    ],
    explanation:
      'Selain kata dasar yang berbeda, antonim sering dibentuk dengan unsur terikat yang berlawanan fungsi, misalnya "pra- ↔ pasca-" (sebelum ↔ sesudah), "pro- ↔ kontra-" (mendukung ↔ menentang), serta penulisan serangkai "non-" dan "anti-" yang harus dirangkai dengan kata dasar.',
    learningActivity:
      'Tulis bentuk lawan makna yang tepat menggunakan prefiks terikat untuk: prasejarah, proaktif, legal, dan formal.',
    examples: [
      {
        prompt: 'Pramodern ↔ Pascamodern / Prakerja ↔ Pascakerja',
        explanation: 'Unsur terikat pra- dan pasca- selalu ditulis serangkai dengan kata yang mengikutinya.',
      },
      {
        prompt: 'Formal ↔ Nonformal',
        explanation: 'Ditulis serangkai "nonformal", bukan dipisah "non formal" dan bukan "non-formal".',
      },
    ],
    relatedWords: ['prasejarah', 'pascapanen', 'nonformal'],
    practiceQuestions: [
      {
        id: 'lc10-q1',
        question: 'Penulisan bentuk antonim dari "formal" dengan unsur terikat "non-" yang sesuai EYD V adalah...',
        options: ['Nonformal', 'Non formal', 'Non-formal', 'Non-Formal'],
        correctAnswer: 'Nonformal',
        explanation: 'Unsur terikat seperti non-, pasca-, dan pra- ditulis serangkai dengan kata dasar nonkapital.',
      },
      {
        id: 'lc10-q2',
        question: 'Pasangan unsur terikat yang bermakna "sebelum" dan "sesudah" adalah...',
        options: ['Pra- ↔ Pasca-', 'Pro- ↔ Kontra-', 'Swas- ↔ Trans-', 'Mono- ↔ Poli-'],
        correctAnswer: 'Pra- ↔ Pasca-',
        explanation: 'Pra- bermakna sebelum/di muka, sedangkan pasca- bermakna sesudah.',
      },
    ],
    isPublished: true,
  },

  // ==========================================================================
  // MODUL D: KATA BAKU DAN TIDAK BAKU (10 Materi: 4 Pemula, 3 Menengah, 3 Lanjutan)
  // ==========================================================================
  {
    id: 'learn-d-01',
    materialCode: 'D-01',
    moduleCode: 'D',
    moduleName: 'Kata Baku dan Tidak Baku',
    title: 'Menguasai Kata Baku Sesuai Kaidah Ejaan Resmi',
    difficulty: 'Pemula',
    targetAudience: 'Pelajar, Mahasiswa, dan Umum',
    displayOrder: 1,
    learningObjectives: [
      'Mengenali kesalahan penulisan yang sering terjadi dalam kehidupan sehari-hari.',
      'Menggunakan kata baku untuk surat resmi, karya ilmiah, dan ujian.',
    ],
    explanation:
      'Kata baku adalah kata yang penulisan dan pelafalannya mengikuti kaidah tata bahasa serta ejaan Bahasa Indonesia yang disempurnakan (EYD V). Bentuk tidak baku sering muncul karena pengaruh dialek lisan atau penyerapan yang belum disesuaikan.',
    learningActivity:
      'Periksa 3 papan nama atau poster di sekitar Anda, catat apakah ada kata tidak baku seperti "apotik" atau "praktek", lalu tuliskan perbaikannya.',
    examples: [
      {
        prompt: 'Apotek (Baku) — bukan "apotik"',
        incorrectForm: 'apotik',
        explanation: 'Diserap dari bahasa Belanda "apotheek" yang vokal akhirnya menyesuaikan menjadi "-ek".',
      },
      {
        prompt: 'Praktik (Baku) — bukan "praktek"',
        incorrectForm: 'praktek',
        explanation: 'Bentuk bakunya menggunakan vokal "i" (praktik), selaras dengan kata turunannya "praktikum".',
      },
      {
        prompt: 'Nasihat (Baku) — bukan "nasehat"',
        incorrectForm: 'nasehat',
        explanation: 'Sesuai kaidah serapan baku, vokal pada suku kedua tetap "i": nasihat.',
      },
    ],
    relatedWords: ['apotek', 'praktik', 'nasihat', 'kreativitas'],
    practiceQuestions: [
      {
        id: 'ld01-q1',
        question: 'Manakah pasangan kata baku yang seluruhnya benar?',
        options: [
          'Analisis, kualitas, nasihat, praktik',
          'Analisa, kwalitas, nasehat, praktek',
          'Analisis, kwalitas, nasihat, praktek',
          'Analisa, kualitas, nasehat, praktik',
        ],
        correctAnswer: 'Analisis, kualitas, nasihat, praktik',
        explanation: 'Keempat kata tersebut merupakan bentuk baku standar dalam penulisan ilmiah dan resmi.',
      },
      {
        id: 'ld01-q2',
        question: 'Penulisan baku untuk kata yang berarti daya cipta adalah...',
        options: ['Kreativitas', 'Kreatifitas', 'Kreatipitas', 'Kreasiitas'],
        correctAnswer: 'Kreativitas',
        explanation: 'Akhiran serapan "-ivity" menjadi "-ivitas" (bukan "-ifitas"), meski kata dasarnya "kreatif".',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-d-02',
    materialCode: 'D-02',
    moduleCode: 'D',
    moduleName: 'Kata Baku dan Tidak Baku',
    title: 'Kata Baku pada Vokal "i" dan "e" yang Sering Tertukar',
    difficulty: 'Pemula',
    targetAudience: 'SD, SMP, dan Umum',
    displayOrder: 2,
    learningObjectives: [
      'Membedakan bentuk baku seperti hakikat, sistem, teknik, dan antre.',
      'Menghindari pelafalan tidak baku yang terbawa ke dalam tulisan.',
    ],
    explanation:
      'Banyak kata sering salah tulis karena pengucapan sehari-hari menukar huruf "i" dan "e". Contoh baku yang wajib diingat: "sistem" (bukan sistim), "hakikat" (bukan hakekat), "teknik" (bukan tehnik), dan "antre" (bukan antri).',
    learningActivity:
      'Uji dirimu dengan menuliskan 5 kalimat menggunakan kata sistem, antre, teknik, hakikat, dan cendera mata.',
    examples: [
      {
        prompt: 'Sistem (Baku) — bukan "sistim"',
        incorrectForm: 'sistim',
        explanation: 'Sesuai kaidah penyesuaian akhiran asing "-em" tetap ditulis "sistem".',
      },
      {
        prompt: 'Antre (Baku) — bukan "antri"',
        incorrectForm: 'antri',
        explanation: 'Kata dasarnya berakhir huruf "e" (antre), dan turunannya adalah "antrean".',
      },
    ],
    relatedWords: ['sistem', 'antre', 'hakikat', 'teknik'],
    practiceQuestions: [
      {
        id: 'ld02-q1',
        question: 'Penulisan kata baku yang tepat untuk deretan orang yang menunggu giliran adalah...',
        options: ['Antrean', 'Antrian', 'Anterian', 'Antriyan'],
        correctAnswer: 'Antrean',
        explanation: 'Karena kata dasarnya "antre", bentuk berimbuhan -an yang baku adalah "antrean".',
      },
      {
        id: 'ld02-q2',
        question: 'Pilih kelompok kata baku yang seluruhnya benar:',
        options: [
          'Sistem, hakikat, teknik',
          'Sistim, hakekat, tehnik',
          'Sistem, hakekat, teknik',
          'Sistim, hakikat, tehnik',
        ],
        correctAnswer: 'Sistem, hakikat, teknik',
        explanation: 'Penulisan baku adalah sistem (bukan sistim), hakikat (bukan hakekat), dan teknik (bukan tehnik).',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-d-03',
    materialCode: 'D-03',
    moduleCode: 'D',
    moduleName: 'Kata Baku dan Tidak Baku',
    title: 'Penggunaan Huruf "f", "v", dan "p" yang Tepat',
    difficulty: 'Pemula',
    targetAudience: 'SD, SMP, dan Umum',
    displayOrder: 3,
    learningObjectives: [
      'Menghindari pergantian bunyi "f" menjadi "p" dalam kata baku (paham vs hafal, pikir vs aktif).',
      'Mengenal perubahan "f" menjadi "v" pada bentuk berakhiran "-itas".',
    ],
    explanation:
      'Dalam bahasa lisan di sejumlah daerah, huruf "f" kerap diucapkan "p", sehingga muncul bentuk tidak baku seperti "napas" vs "nafas" (yang baku: napas), sementara "hafal", "aktif", "efektif", dan "maaf" tetap memakai huruf "f". Perhatikan pula kata dasarnya memakai "f" (aktif, efektif), tetapi bentuk nomina berakhiran "-itas" memakai "v" (aktivitas, efektivitas)!',
    learningActivity:
      'Bandingkan di Kamus EduZone pasangan "aktif – aktivitas", "efektif – efektivitas", dan "napas – hafal".',
    examples: [
      {
        prompt: 'Aktif → Aktivitas (Baku) — bukan "aktifitas"',
        incorrectForm: 'aktifitas',
        explanation: 'Huruf "f" di akhir kata dasar berubah menjadi "v" saat bertemu akhiran "-itas".',
      },
      {
        prompt: 'Hafal (Baku) — bukan "hapal"',
        incorrectForm: 'hapal',
        explanation: 'Kata serapan dari Arab ini mempertahankan huruf "f" pada kata bakunya: hafal.',
      },
    ],
    relatedWords: ['aktivitas', 'efektivitas', 'hafal', 'napas'],
    practiceQuestions: [
      {
        id: 'ld03-q1',
        question: 'Bentuk baku dari kata yang berarti kegiatan atau keaktifan adalah...',
        options: ['Aktivitas', 'Aktifitas', 'Aktipitas', 'Aktivitasan'],
        correctAnswer: 'Aktivitas',
        explanation: 'Penyerapan akhiran "-ivity" ke Bahasa Indonesia selalu ditulis "-ivitas".',
      },
      {
        id: 'ld03-q2',
        question: 'Penulisan kata baku yang benar untuk "mengingat di luar kepala" dan "udara yang dihirup" adalah...',
        options: ['Hafal dan napas', 'Hapal dan nafas', 'Hafal dan nafas', 'Hapal dan napas'],
        correctAnswer: 'Hafal dan napas',
        explanation: 'Bentuk baku dalam kamus adalah "hafal" (dengan f) dan "napas" (dengan p).',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-d-04',
    materialCode: 'D-04',
    moduleCode: 'D',
    moduleName: 'Kata Baku dan Tidak Baku',
    title: 'Penulisan Kata Ganti, Kata Depan "di", dan Awalan "di-"',
    difficulty: 'Pemula',
    targetAudience: 'SD dan SMP',
    displayOrder: 4,
    learningObjectives: [
      'Membedakan kata depan "di" (tempat) yang dipisah dari imbuhan "di-" (kata kerja pasif) yang dirangkai.',
      'Menyunting tulisan yang sering menggabungkan "dirumah" atau memisah "di baca".',
    ],
    explanation:
      'Kesalahan paling sering di media sosial adalah mencampur "di" sebagai kata depan dan "di-" sebagai awalan. Kaidahnya sederhana: jika menunjukkan tempat atau waktu, pisahkan ("di sekolah", "di atas"); jika membentuk kata kerja pasif yang bisa diubah ke bentuk aktif "me-", gabungkan ("dibaca" ↔ "membaca", "ditulis" ↔ "menulis").',
    learningActivity:
      'Ubah kalimat "Surat itu di kirim kerumah nenek di desa" sehingga seluruh pemakaian "di" dan "ke" menjadi baku.',
    examples: [
      {
        prompt: 'Buku itu dibaca di perpustakaan.',
        incorrectForm: 'Buku itu di baca diperpustakaan.',
        explanation: '"dibaca" dirangkai karena verba pasif (membaca), sedangkan "di perpustakaan" dipisah karena nama tempat.',
      },
      {
        prompt: 'Kunci diletakkan di atas meja.',
        incorrectForm: 'Kunci di letakkan diatas meja.',
        explanation: '"diletakkan" adalah kata kerja pasif (meletakkan), "di atas" menunjukkan letak ruang.',
      },
    ],
    relatedWords: ['perpustakaan', 'kaidah', 'ejaan'],
    practiceQuestions: [
      {
        id: 'ld04-q1',
        question: 'Kalimat manakah yang penulisan kata depan "di" dan awalan "di-" seluruhnya benar?',
        options: [
          'Lukisan itu dipajang di dinding aula sekolah',
          'Lukisan itu di pajang didinding aula sekolah',
          'Lukisan itu dipajang didinding aula sekolah',
          'Lukisan itu di pajang di dinding aula sekolah',
        ],
        correctAnswer: 'Lukisan itu dipajang di dinding aula sekolah',
        explanation: '"dipajang" (memajang) adalah awalan kata kerja pasif, sedangkan "di dinding" menunjukkan tempat.',
      },
      {
        id: 'ld04-q2',
        question: 'Manakah penulisan yang baku untuk menyatakan arah tujuan?',
        options: ['Ke luar negeri', 'Keluar negeri', 'Keluargari', 'Ke-luar negeri'],
        correctAnswer: 'Ke luar negeri',
        explanation: '"ke luar" menunjukkan arah (lawan dari "di dalam"), sehingga penulisannya dipisah.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-d-05',
    materialCode: 'D-05',
    moduleCode: 'D',
    moduleName: 'Kata Baku dan Tidak Baku',
    title: 'Kata Baku pada Gugus Konsonan & Peluluhan Awalan "meN-"',
    difficulty: 'Menengah',
    targetAudience: 'SMP dan SMA',
    displayOrder: 5,
    learningObjectives: [
      'Memahami hukum K-T-S-P dalam pengimbuhan awalan meN-.',
      'Membedakan kapan huruf awal luluh (memengaruhi, memesona) dan kapan tidak luluh (memprakarsai).',
    ],
    explanation:
      'Sesuai hukum K-T-S-P, kata dasar berawalan huruf k, t, s, atau p yang diikuti huruf vokal pada suku pertama akan LULUH saat mendapat awalan meN-, misalnya: meN- + pengaruh = memengaruhi (bukan mempengaruhi), meN- + pesona = memesona (bukan mempesona), meN- + terjemah + -kan = menerjemahkan (bukan menterjemahkan).',
    learningActivity:
      'Bentuklah verba aktif berawalan meN- dari kata dasar berikut sesuai hukum K-T-S-P: percaya, survei, kritik, produksi.',
    examples: [
      {
        prompt: 'Memengaruhi (Baku) — bukan "mempengaruhi"',
        incorrectForm: 'mempengaruhi',
        explanation: 'Huruf awal "p" diikuti vokal "e" pada kata dasar "pengaruh" luluh setelah awalan meN-.',
      },
      {
        prompt: 'Memproduksi (Baku) — bukan "memroduksi"',
        incorrectForm: 'memroduksi',
        explanation: 'Kata dasar "produksi" berawalan gugus konsonan "pr-" (konsonan + konsonan), sehingga tidak luluh.',
      },
    ],
    relatedWords: ['memengaruhi', 'memesona', 'menerjemahkan'],
    practiceQuestions: [
      {
        id: 'ld05-q1',
        question: 'Bentuk kata kerja aktif baku dari kata dasar "pesona" dengan awalan meN- adalah...',
        options: ['Memesona', 'Mempesona', 'Menpesona', 'Mepesona'],
        correctAnswer: 'Memesona',
        explanation: 'Kata dasar "pesona" diawali p + vokal e, sehingga huruf "p" luluh menjadi "memesona".',
      },
      {
        id: 'ld05-q2',
        question: 'Mengapa kata "memprakarsai" tidak meluluhkan huruf "p"?',
        options: [
          'Karena kata dasarnya diawali gugus dua konsonan (pr-), bukan konsonan + vokal',
          'Karena kata "prakarsa" adalah singkatan',
          'Karena semua kata serapan tidak pernah luluh',
          'Karena awalan meN- selalu mempertahankan huruf p',
        ],
        correctAnswer: 'Karena kata dasarnya diawali gugus dua konsonan (pr-), bukan konsonan + vokal',
        explanation: 'Gugus konsonan seperti pr-, kr-, tr-, dan st- mempertahankan konsonan awalnya saat mendapat awalan meN-.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-d-06',
    materialCode: 'D-06',
    moduleCode: 'D',
    moduleName: 'Kata Baku dan Tidak Baku',
    title: 'Kata Baku dalam Dokumen Resmi, Surat, dan Laporan',
    difficulty: 'Menengah',
    targetAudience: 'SMP, SMA, dan Umum',
    displayOrder: 6,
    learningObjectives: [
      'Menghindari bentuk tidak baku seperti ijin, kwalitas, jadual, dan sekedar.',
      'Menyunting surat dinas dan laporan kegiatan siswa agar sesuai kaidah baku.',
    ],
    explanation:
      'Dalam surat undangan, proposal, maupun laporan resmi, sering terselip kata tidak baku seperti "ijin" (baku: izin), "jadual" (baku: jadwal), "sekedar" (baku: sekadar), "resiko" (baku: risiko), dan "obyek" (baku: objek).',
    learningActivity:
      'Sunting kalimat berikut menjadi baku: "Sekedar mengingatkan, jadual kegiatan akan ditinjau kembali tanpa mengambil resiko."',
    examples: [
      {
        prompt: 'Izin dan Jadwal (Baku) — bukan "ijin" dan "jadual"',
        incorrectForm: 'ijin, jadual',
        explanation: 'Menggunakan huruf z pada izin dan huruf w pada jadwal sesuai pedoman kata baku.',
      },
      {
        prompt: 'Sekadar dan Risiko (Baku) — bukan "sekedar" dan "resiko"',
        incorrectForm: 'sekedar, resiko',
        explanation: 'Kata dasar "kadar" menjadi "sekadar"; "risiko" menggunakan vokal "i".',
      },
    ],
    relatedWords: ['izin', 'jadwal', 'sekadar', 'risiko'],
    practiceQuestions: [
      {
        id: 'ld06-q1',
        question: 'Kalimat surat resmi manakah yang 100% menggunakan kata baku?',
        options: [
          'Kami memohon izin menggunakan aula sesuai jadwal yang tertera.',
          'Kami memohon ijin menggunakan aula sesuai jadual yang tertera.',
          'Kami memohon izin menggunakan aula sesuai jadual yang tertera.',
          'Kami memohon ijin menggunakan aula sesuai jadwal yang tertera.',
        ],
        correctAnswer: 'Kami memohon izin menggunakan aula sesuai jadwal yang tertera.',
        explanation: 'Bentuk baku yang benar adalah "izin" dan "jadwal".',
      },
      {
        id: 'ld06-q2',
        question: 'Bentuk baku dari kata "resiko", "obyek", dan "sekedar" berturut-turut adalah...',
        options: [
          'Risiko, objek, sekadar',
          'Resiko, objek, sekadar',
          'Risiko, obyek, sekedar',
          'Risiko, objek, sekedar',
        ],
        correctAnswer: 'Risiko, objek, sekadar',
        explanation: 'Penyerapan huruf j (objek), i (risiko), dan akar kata kadar (sekadar) menjadi patokan bakunya.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-d-07',
    materialCode: 'D-07',
    moduleCode: 'D',
    moduleName: 'Kata Baku dan Tidak Baku',
    title: 'Penulisan Kata Majemuk dan Gabungan Kata Baku',
    difficulty: 'Menengah',
    targetAudience: 'SMP, SMA, dan Umum',
    displayOrder: 7,
    learningObjectives: [
      'Membedakan gabungan kata yang ditulis terpisah vs serangkai.',
      'Menghindari kesalahan menggabungkan "terimakasih" atau memisah "beasiswa".',
    ],
    explanation:
      'Sesuai EYD V, gabungan kata umumnya ditulis terpisah ("terima kasih", "tanggung jawab", "kerja sama", "sumber daya"). Gabungan kata hanya ditulis serangkai jika sudah padu benar (seperti "olahraga", "matahari", "beasiswa", "kacamata") atau jika mendapat awalan DAN akhiran sekaligus ("mempertanggungjawabkan").',
    learningActivity:
      'Tulis bentuk baku dari: ber + tanggung jawab, meng + kerja sama + kan, dan terima kasih.',
    examples: [
      {
        prompt: 'Terima kasih & Kerja sama (Terpisah), Bekerja sama (Terpisah)',
        incorrectForm: 'terimakasih, kerjasama',
        explanation: 'Mendapat awalan saja tetap ditulis terpisah ("bekerja sama", "bertanggung jawab").',
      },
      {
        prompt: 'Mempertanggungjawabkan & Mengomunikasikan (Serangkai)',
        explanation: 'Apabila mendapat awalan dan akhiran sekaligus (konfiks), gabungan kata ditulis serangkai.',
      },
    ],
    relatedWords: ['kerja sama', 'tanggung jawab', 'olahraga'],
    practiceQuestions: [
      {
        id: 'ld07-q1',
        question: 'Manakah penulisan gabungan kata yang tepat sesuai EYD V?',
        options: [
          'Terima kasih atas kerja sama yang telah terjalin dengan baik.',
          'Terimakasih atas kerjasama yang telah terjalin dengan baik.',
          'Terima kasih atas kerjasama yang telah terjalin dengan baik.',
          'Terimakasih atas kerja sama yang telah terjalin dengan baik.',
        ],
        correctAnswer: 'Terima kasih atas kerja sama yang telah terjalin dengan baik.',
        explanation: '"terima kasih" dan "kerja sama" ditulis terpisah karena belum mendapat konfiks.',
      },
      {
        id: 'ld07-q2',
        question: 'Jika "tanggung jawab" diberi imbuhan ber-, penulisan bakunya adalah...',
        options: ['Bertanggung jawab', 'Bertanggungjawab', 'Ber tanggung jawab', 'Bertanggung-jawab'],
        correctAnswer: 'Bertanggung jawab',
        explanation: 'Jika hanya mendapat awalan atau akhiran saja, gabungan kata tetap ditulis terpisah.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-d-08',
    materialCode: 'D-08',
    moduleCode: 'D',
    moduleName: 'Kata Baku dan Tidak Baku',
    title: 'Kaidah Penulisan Kata Baku untuk Karya Ilmiah dan Skripsi',
    difficulty: 'Lanjutan',
    targetAudience: 'SMA, Mahasiswa, dan Penulis',
    displayOrder: 8,
    learningObjectives: [
      'Menghindari bentuk tidak baku klasik di naskah akademik: analisa, diagnosa, hipotesa, sintesa.',
      'Menggantinya secara konsisten dengan akhiran "-is" yang baku.',
    ],
    explanation:
      'Kesalahan paling banyak ditemukan pada karya ilmiah adalah memakai akhiran Belanda "-sa" (analisa, hipotesa, diagnosa) alih-alih akhiran "-sis" yang berasal dari serapan ilmiah baku: "analisis", "hipotesis", "diagnosis", dan "sintesis". Kata benda seperti "kuesioner" (bukan kuisioner) dan "hierarki" (bukan hirarki) juga wajib dicermati.',
    learningActivity:
      'Periksa draf paragraf laporan ilmiah Anda dan perbaiki kata berakhiran -sa atau ejaan "kuisioner", "metoda", "standarisasi".',
    examples: [
      {
        prompt: 'Analisis, Diagnosis, Hipotesis, Kuesioner (Baku)',
        incorrectForm: 'analisa, diagnosa, hipotesa, kuisioner',
        explanation: 'Akhiran ilmiah "-sis" menggantikan bentuk tak baku "-sa".',
      },
      {
        prompt: 'Standardisasi & Hierarki (Baku) — bukan "standarisasi" dan "hirarki"',
        incorrectForm: 'standarisasi, hirarki',
        explanation: 'Diserap dari "standardization" (tetap ada d sebelum -isasi) dan "hierarchy" (ie).',
      },
    ],
    relatedWords: ['analisis', 'diagnosis', 'kuesioner', 'standardisasi'],
    practiceQuestions: [
      {
        id: 'ld08-q1',
        question: 'Deretan kata baku untuk penulisan abstrak penelitian adalah...',
        options: [
          'Analisis, hipotesis, kuesioner, metode',
          'Analisa, hipotesa, kuisioner, metoda',
          'Analisis, hipotesa, kuesioner, metode',
          'Analisa, hipotesis, kuisioner, metoda',
        ],
        correctAnswer: 'Analisis, hipotesis, kuesioner, metode',
        explanation: 'Semua istilah ilmiah tersebut mengikuti kaidah penyerapan resmi Bahasa Indonesia.',
      },
      {
        id: 'ld08-q2',
        question: 'Manakah bentuk kata baku yang tepat dari "standarisasi" dan "hirarki"?',
        options: [
          'Standardisasi dan hierarki',
          'Standarisasi dan hierarki',
          'Standardisasi dan hirarki',
          'Standarisasi dan hirarki',
        ],
        correctAnswer: 'Standardisasi dan hierarki',
        explanation: 'Kata dasarnya berasal dari "standard" dan "hierarchy", sehingga bentuk bakunya standardisasi dan hierarki.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-d-09',
    materialCode: 'D-09',
    moduleCode: 'D',
    moduleName: 'Kata Baku dan Tidak Baku',
    title: 'Penulisan Partikel Pun, Per, dan Kata Bilangan Resmi',
    difficulty: 'Lanjutan',
    targetAudience: 'SMA, Mahasiswa, dan Editor',
    displayOrder: 9,
    learningObjectives: [
      'Membedakan partikel "pun" yang dipisah vs yang ditulis serangkai sebagai kata penghubung.',
      'Menulis partikel "per" dan lambang bilangan secara tepat dalam naskah formal.',
    ],
    explanation:
      'Partikel "pun" umumnya ditulis TERPISAH dari kata yang mendahuluinya ("apa pun", "siapa pun", "satu kali pun"), KECUALI pada kelompok kata penghubung tertentu yang sudah dianggap padu: "adapun", "andaipun", "ataupun", "bagaimanapun", "biarpun", "kalaupun", "kendatipun", "maupun", "meskipun", "sekalipun", "sungguhpun", dan "walaupun". Sementara itu, partikel "per" bermakna "demi", "tiap", atau "mulai" ditulis terpisah ("per orang", "satu per satu", "per 1 Januari").',
    learningActivity:
      'Uji pemahamanmu pada kalimat: "Siapa pun boleh ikut, walaupun hari hujan, dengan biaya lima puluh ribu per peserta."',
    examples: [
      {
        prompt: 'Apa pun yang terjadi, walaupun berat, tetap kita hadapi.',
        incorrectForm: 'Apapun yang terjadi, walau pun berat, tetap kita hadapi.',
        explanation: '"apa pun" dipisah, sedangkan kata penghubung "walaupun" ditulis serangkai.',
      },
      {
        prompt: 'Masuk satu per satu sesuai urutan per 10 orang.',
        incorrectForm: 'Masuk satu persatu sesuai urutan per10 orang.',
        explanation: 'Partikel "per" bermakna demi/tiap ditulis terpisah.',
      },
    ],
    relatedWords: ['walaupun', 'meskipun', 'partikel'],
    practiceQuestions: [
      {
        id: 'ld09-q1',
        question: 'Penulisan partikel "pun" yang sesuai dengan kaidah EYD V adalah...',
        options: [
          'Siapa pun berhak bertanya meskipun waktunya terbatas.',
          'Siapapun berhak bertanya meski pun waktunya terbatas.',
          'Siapapun berhak bertanya meskipun waktunya terbatas.',
          'Siapa pun berhak bertanya meski pun waktunya terbatas.',
        ],
        correctAnswer: 'Siapa pun berhak bertanya meskipun waktunya terbatas.',
        explanation: '"siapa pun" ditulis terpisah, sementara konjungsi "meskipun" ditulis serangkai.',
      },
      {
        id: 'ld09-q2',
        question: 'Manakah penulisan partikel "per" yang benar?',
        options: [
          'Harga tiket adalah Rp25.000,00 per orang.',
          'Harga tiket adalah Rp. 25.000 per-orang.',
          'Harga tiket adalah Rp25.000,00 perorang.',
          'Harga tiket adalah 25.000 Rp per/orang.',
        ],
        correctAnswer: 'Harga tiket adalah Rp25.000,00 per orang.',
        explanation: 'Lambang "Rp" tanpa titik diikuti angka tanpa spasi, dan partikel "per" ditulis terpisah.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-d-10',
    materialCode: 'D-10',
    moduleCode: 'D',
    moduleName: 'Kata Baku dan Tidak Baku',
    title: 'Penyuntingan Naskah Profesional: Memeriksa Kata Rancu',
    difficulty: 'Lanjutan',
    targetAudience: 'Mahasiswa dan Profesional',
    displayOrder: 10,
    learningObjectives: [
      'Mendeteksi kontaminasi kata (kerancuan gabungan dua bentuk) seperti "dipelajari" vs "mempelajari", "mengesampingkan" vs "mengenyampingkan".',
      'Menjaga konsistensi ragam baku di seluruh dokumen.',
    ],
    explanation:
      'Kerancuan (kontaminasi) terjadi akibat mencampurkan dua bentuk kata atau struktur yang benar secara terpisah—contohnya "mengenyampingkan" (campuran "ke samping" dan "menyampingkan"; bentuk baku: "mengesampingkan"), "memerhatikan" vs "memperhatikan" (baku: memperhatikan, karena kata dasarnya "hati" berimbuhan per-), serta "sekaligus" (bukan sekali gus).',
    learningActivity:
      'Sunting sebuah paragraf berita agar bebas dari kata "mengenyampingkan", "diubah/dirubah" (yang benar: diubah), dan "beritahukan/diberitahukan".',
    examples: [
      {
        prompt: 'Diubah (Baku) — bukan "dirubah"; Mengubah — bukan "merubah"',
        incorrectForm: 'dirubah, merubah',
        explanation: 'Kata dasarnya "ubah", bukan "rubah" (nama hewan). Awalan meN- + ubah = mengubah; di- + ubah = diubah.',
      },
      {
        prompt: 'Mengesampingkan (Baku) — bukan "mengenyampingkan"',
        incorrectForm: 'mengenyampingkan',
        explanation: 'Bentuk dasarnya gabungan "ke samping" -> mengesampingkan.',
      },
    ],
    relatedWords: ['mengubah', 'mengesampingkan', 'memperhatikan'],
    practiceQuestions: [
      {
        id: 'ld10-q1',
        question: 'Bentuk baku dari kata yang berarti menjadikan berbeda dari semula adalah...',
        options: ['Mengubah dan diubah', 'Merubah dan dirubah', 'Mengubah dan dirubah', 'Merubah dan diubah'],
        correctAnswer: 'Mengubah dan diubah',
        explanation: 'Kata dasarnya "ubah", sehingga berimbuhan menjadi "mengubah" dan "diubah".',
      },
      {
        id: 'ld10-q2',
        question: 'Manakah penulisan kata baku yang tepat untuk "menaruh ke samping / tidak mengutamakan"?',
        options: ['Mengesampingkan', 'Mengenyampingkan', 'Menyampingkan', 'Menge-sampingkan'],
        correctAnswer: 'Mengesampingkan',
        explanation: 'Dibentuk dari meN- + ke samping + -kan menjadi "mengesampingkan".',
      },
    ],
    isPublished: true,
  },

  // ==========================================================================
  // MODUL E: IDIOM (10 Materi: 4 Pemula, 3 Menengah, 3 Lanjutan)
  // ==========================================================================
  {
    id: 'learn-e-01',
    materialCode: 'E-01',
    moduleCode: 'E',
    moduleName: 'Idiom',
    title: 'Mengenal Idiom Sederhana dengan Kata "Buah" dan "Tangan"',
    difficulty: 'Pemula',
    targetAudience: 'SD dan SMP',
    displayOrder: 1,
    learningObjectives: [
      'Membedakan makna harfiah dan makna kiasan pada idiom dasar.',
      'Memahami arti buah tangan, buah bibir, dan ringan tangan.',
    ],
    explanation:
      'Idiom adalah gabungan kata yang melahirkan makna baru yang tidak bisa diartikan kata demi kata. Kata "buah" dan "tangan" sangat sering muncul dalam idiom keseharian Indonesia dengan makna khas.',
    learningActivity:
      'Susunlah dua kalimat percakapan ramah memakai idiom "buah tangan" dan "buah pikiran".',
    examples: [
      {
        prompt: 'Buah tangan = oleh-oleh atau barang bawaan',
        explanation: 'Bukan buah yang tumbuh di tangan, melainkan tanda mata sepulang bepergian.',
      },
      {
        prompt: 'Ringan tangan = suka menolong atau mudah membantu',
        explanation: 'Dalam konteks positif menggambarkan orang yang sigap membantu pekerjaan orang lain.',
      },
    ],
    relatedWords: ['buah tangan', 'buah bibir', 'oleh-oleh'],
    practiceQuestions: [
      {
        id: 'le01-q1',
        question: 'Ketika Paman pulang dari Bandung sambil membawa kue untuk keponakannya, kue itu disebut...',
        options: ['Buah tangan', 'Buah dada', 'Buah pena', 'Buah baju'],
        correctAnswer: 'Buah tangan',
        explanation: 'Buah tangan adalah idiom baku untuk oleh-oleh.',
      },
      {
        id: 'le01-q2',
        question: 'Apa arti idiom "buah bibir" dalam kalimat "Prestasi tim robotik menjadi buah bibir di sekolah"?',
        options: [
          'Bahan pembicaraan orang banyak',
          'Makanan penutup setelah makan siang',
          'Luka pada ujung mulut',
          'Rahasia yang disimpan rapat',
        ],
        correctAnswer: 'Bahan pembicaraan orang banyak',
        explanation: 'Buah bibir bermakna topik yang ramai diperbincangkan banyak orang.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-e-02',
    materialCode: 'E-02',
    moduleCode: 'E',
    moduleName: 'Idiom',
    title: 'Idiom Tentang Sikap Hati: Lapang Dada & Besar Kepala',
    difficulty: 'Pemula',
    targetAudience: 'SD dan SMP',
    displayOrder: 2,
    learningObjectives: [
      'Mengenal idiom yang menggambarkan watak dan emosi manusia.',
      'Membedakan antara "besar hati" (bangga/gembira) dan "besar kepala" (sombong).',
    ],
    explanation:
      'Banyak idiom memakai nama bagian tubuh untuk melukiskan perasaan atau sifat seseorang. Hati-hati karena kata yang mirip dapat bermakna jauh berbeda: "besar kepala" berarti sombong, sedangkan "lapang dada" berarti sabar dan ikhlas.',
    learningActivity:
      'Bandingkan arti "rendah hati", "tinggi hati", dan "besar kepala", lalu beri masing-masing satu contoh situasi.',
    examples: [
      {
        prompt: 'Lapang dada = sabar dan ikhlas menerima kenyataan',
        explanation: 'Menggambarkan ketenangan hati saat menghadapi hasil yang tidak selalu sesuai harapan.',
      },
      {
        prompt: 'Besar kepala = sombong atau angkuh',
        explanation: 'Jangan tertukar dengan arti fisik ukuran kepala.',
      },
    ],
    relatedWords: ['lapang dada', 'besar kepala', 'rendah hati'],
    practiceQuestions: [
      {
        id: 'le02-q1',
        question: 'Setelah juara lomba puisi, Andi tetap santun dan tidak menjadi "besar kepala". Arti besar kepala adalah...',
        options: ['Sombong', 'Pusing', 'Cerdas', 'Pemberani'],
        correctAnswer: 'Sombong',
        explanation: 'Besar kepala adalah ungkapan untuk sikap sombong atau merasa paling hebat.',
      },
      {
        id: 'le02-q2',
        question: 'Idiom yang bermakna menerima kekalahan dengan sabar dan ikhlas adalah...',
        options: ['Lapang dada', 'Panas hati', 'Keras kepala', 'Kecil hati'],
        correctAnswer: 'Lapang dada',
        explanation: 'Lapang dada bermakna berjiwa sabar serta ikhlas menerima keadaan.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-e-03',
    materialCode: 'E-03',
    moduleCode: 'E',
    moduleName: 'Idiom',
    title: 'Idiom Warna dalam Bahasa Indonesia',
    difficulty: 'Pemula',
    targetAudience: 'SD dan SMP',
    displayOrder: 3,
    learningObjectives: [
      'Memahami makna kiasan di balik idiom yang mengandung nama warna.',
      'Mengenal ungkapan meja hijau, kambing hitam, dan naik pitam.',
    ],
    explanation:
      'Nama warna dalam idiom sering melambangkan suasana atau pranata sosial tertentu, misalnya "meja hijau" untuk ruang pengadilan dan "kambing hitam" untuk pihak yang dipersalahkan tanpa bukti.',
    learningActivity:
      'Cari makna idiom "meja hijau" dan "kabar burung" atau "kambing hitam" lalu tulis dua kalimat berita singkat.',
    examples: [
      {
        prompt: 'Meja hijau = pengadilan / persidangan hukum',
        explanation: 'Berasal dari taplak meja hijau yang lazim digunakan dalam ruang sidang.',
      },
      {
        prompt: 'Kambing hitam = orang yang dijadikan sasaran kesalahan pihak lain',
        explanation: 'Dipakai saat seseorang disalahkan padahal tidak bersalah.',
      },
    ],
    relatedWords: ['meja hijau', 'kambing hitam', 'jago merah'],
    practiceQuestions: [
      {
        id: 'le03-q1',
        question: 'Dalam berita "Kasus sengketa lahan itu akhirnya dibawa ke meja hijau", arti meja hijau adalah...',
        options: ['Pengadilan', 'Lapangan sepak bola', 'Taman kota', 'Ruang makan'],
        correctAnswer: 'Pengadilan',
        explanation: 'Meja hijau adalah idiom umum untuk lembaga pengadilan.',
      },
      {
        id: 'le03-q2',
        question: 'Sebutan untuk kobaran api dalam peristiwa kebakaran yang sering muncul di surat kabar adalah...',
        options: ['Si jago merah', 'Bintang terang', 'Kuda besi', 'Anak emas'],
        correctAnswer: 'Si jago merah',
        explanation: 'Si jago merah merupakan ungkapan populer untuk api kebakaran.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-e-04',
    materialCode: 'E-04',
    moduleCode: 'E',
    moduleName: 'Idiom',
    title: 'Idiom Kerja Keras dan Semangat Pantang Menyerah',
    difficulty: 'Pemula',
    targetAudience: 'SD, SMP, dan Umum',
    displayOrder: 4,
    learningObjectives: [
      'Menafsirkan ungkapan klasik tentang kegigihan berusaha.',
      'Menggunakan idiom banting tulang, memeras keringat, dan gulung lengan baju secara wajar.',
    ],
    explanation:
      'Masyarakat Indonesia kaya akan ungkapan yang memuliakan kerja keras, seperti "banting tulang", "memeras keringat", dan "membanting tulang tanpa mengenal lelah" untuk menggambarkan ikhtiar sungguh-sungguh demi keluarga atau cita-cita.',
    learningActivity:
      'Tulis satu paragraf pendek tentang tokoh pekerja keras di sekitar Anda menggunakan satu idiom kerja keras.',
    examples: [
      {
        prompt: 'Banting tulang = bekerja keras sekuat tenaga',
        explanation: 'Menggambarkan ketekunan bekerja demi mencukupi kebutuhan hidup.',
      },
      {
        prompt: 'Tangan kanan = orang kepercayaan utama',
        explanation: 'Asisten atau rekan yang paling diandalkan dalam menjalankan tugas.',
      },
    ],
    relatedWords: ['banting tulang', 'tangan kanan', 'keringat'],
    practiceQuestions: [
      {
        id: 'le04-q1',
        question: 'Apa arti idiom "banting tulang" dalam kalimat "Ayah banting tulang demi pendidikan anak-anaknya"?',
        options: [
          'Bekerja keras sekuat tenaga',
          'Berolahraga di pagi hari',
          'Mengalami cedera fisik',
          'Menghindari pekerjaan berat',
        ],
        correctAnswer: 'Bekerja keras sekuat tenaga',
        explanation: '"Banting tulang" merupakan ungkapan klasik untuk kerja keras tanpa mengenal lelah.',
      },
      {
        id: 'le04-q2',
        question: 'Jika Dina dipercaya ketua panitia mengurus seluruh inti acara, Dina kerap disebut sebagai...',
        options: ['Tangan kanan', 'Kaki tangan', 'Anak buah', 'Kepala dingin'],
        correctAnswer: 'Tangan kanan',
        explanation: 'Tangan kanan bermakna pembantu atau orang kepercayaan utama yang diandalkan.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-e-05',
    materialCode: 'E-05',
    moduleCode: 'E',
    moduleName: 'Idiom',
    title: 'Memahami Ungkapan Idiomatik Bahasa Indonesia',
    difficulty: 'Menengah',
    targetAudience: 'SMP, SMA, dan Umum',
    displayOrder: 5,
    learningObjectives: [
      'Membedakan makna harfiah dan makna idiomatik berdasarkan konteks kalimat.',
      'Mengenali ungkapan yang berkonotasi positif maupun peringatan.',
    ],
    explanation:
      'Sebuah gabungan kata baru disebut bermakna idiomatik apabila artinya tidak dapat ditelusuri langsung dari makna kata penyusunnya. Sebagai contoh, "gulung tikar" dalam kalimat ekonomi berarti bangkrut, bukan benar-benar melipat tikar setelah piknik.',
    learningActivity:
      'Buat dua kalimat untuk ungkapan "gigit jari" dan "gulung tikar", lalu jelaskan konteks masing-masing.',
    examples: [
      {
        prompt: 'Gulung tikar = bangkrut atau menutup usaha karena merugi',
        explanation: 'Konteks ekonomi menentukan bahwa maknanya adalah kiasan.',
      },
      {
        prompt: 'Angkat kaki = pergi meninggalkan tempat',
        explanation: 'Kerap dipakai untuk menggambarkan seseorang yang mengundurkan diri atau pergi.',
      },
    ],
    relatedWords: ['gulung tikar', 'gigit jari', 'angkat kaki'],
    practiceQuestions: [
      {
        id: 'le05-q1',
        question: 'Kalimat "Tim tamu harus gigit jari setelah gol penentu dicetak pada menit akhir" berarti tim tamu...',
        options: [
          'Merasa kecewa karena gagal meraih kemenangan',
          'Sedang menikmati hidangan penutup',
          'Melakukan pelanggaran keras di kotak penalti',
          'Merayakan keberhasilan bersama pendukungnya',
        ],
        correctAnswer: 'Merasa kecewa karena gagal meraih kemenangan',
        explanation: 'Gigit jari adalah idiom untuk rasa kecewa karena tidak memperoleh apa yang diharapkan.',
      },
      {
        id: 'le05-q2',
        question: 'Pada kalimat "Ibu menggulung tikar setelah acara arisan keluarga selesai", ungkapan tersebut bermakna...',
        options: [
          'Makna harfiah (melipat alas duduk)',
          'Makna idiomatik (bangkrut)',
          'Makna peribahasa tentang kesabaran',
          'Singkatan resmi',
        ],
        correctAnswer: 'Makna harfiah (melipat alas duduk)',
        explanation: 'Konteks kalimat menentukan apakah gabungan kata bermakna lugas atau idiomatik.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-e-06',
    materialCode: 'E-06',
    moduleCode: 'E',
    moduleName: 'Idiom',
    title: 'Idiom Tentang Keputusan, Konflik, dan Rekonsiliasi',
    difficulty: 'Menengah',
    targetAudience: 'SMP dan SMA',
    displayOrder: 6,
    learningObjectives: [
      'Memahami ungkapan kepala dingin, naik darah, dan angkat bicara.',
      'Menerapkan idiom musyawarah secara bijak dalam artikel opini pelajar.',
    ],
    explanation:
      'Dalam menggambarkan dinamika diskusi atau perbedaan pendapat, idiom seperti "kepala dingin" (tenang dan sabar), "naik darah" (marah), serta "turun tangan" (ikut membantu menyelesaikan masalah) menyampaikan gambaran emosi secara ringkas.',
    learningActivity:
      'Susun 3 kalimat skenario penyelesaian masalah OSIS memakai idiom "kepala dingin" dan "turun tangan".',
    examples: [
      {
        prompt: 'Kepala dingin = tenang dan tidak terbawa emosi',
        explanation: 'Sangat dianjurkan ketika mengambil keputusan penting.',
      },
      {
        prompt: 'Turun tangan = ikut campur membantu atau menyelesaikan persoalan',
        explanation: 'Biasanya dilakukan pemimpin atau pihak berwenang saat masalah belum tuntas.',
      },
    ],
    relatedWords: ['kepala dingin', 'turun tangan', 'naik darah'],
    practiceQuestions: [
      {
        id: 'le06-q1',
        question: 'Arti idiom "kepala dingin" dalam "Perselisihan diselesaikan dengan kepala dingin" adalah...',
        options: [
          'Berpikir jernih, tenang, dan sabar',
          'Berada di ruangan berpendingin udara',
          'Mengabaikan pendapat orang lain',
          'Menunda rapat tanpa kejelasan',
        ],
        correctAnswer: 'Berpikir jernih, tenang, dan sabar',
        explanation: 'Kepala dingin melambangkan ketenangan dan pengendalian diri dalam mengambil keputusan.',
      },
      {
        id: 'le06-q2',
        question: 'Idiom yang berarti bersedia membantu atau mengatasi masalah secara langsung adalah...',
        options: ['Turun tangan', 'Cuci tangan', 'Lepas tangan', 'Panjang tangan'],
        correctAnswer: 'Turun tangan',
        explanation: 'Turun tangan berlawanan dengan lepas tangan atau cuci tangan (menghindar dari tanggung jawab).',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-e-07',
    materialCode: 'E-07',
    moduleCode: 'E',
    moduleName: 'Idiom',
    title: 'Idiom Dunia Jurnalistik dan Literasi: Kuli Tinta & Buah Pena',
    difficulty: 'Menengah',
    targetAudience: 'SMP, SMA, dan Umum',
    displayOrder: 7,
    learningObjectives: [
      'Mengenali ungkapan khas dunia tulis-menulis dan pers.',
      'Membedakan arti buah pena, kutu buku, dan kabar burung.',
    ],
    explanation:
      'Dunia literasi memiliki idiom populer seperti "kutu buku" (orang yang sangat gemar membaca), "buah pena" (karya tulis/karangan), "kuli tinta" (wartawan/penulis berita), serta "kabar burung" (desas-desus yang belum pasti kebenarannya).',
    learningActivity:
      'Buat resensi singkat satu buku favoritmu dengan menyisipkan idiom "buah pena" atau "kutu buku".',
    examples: [
      {
        prompt: 'Buah pena = karya tulis atau karangan',
        explanation: 'Merujuk pada novel, esai, maupun puisi karya seorang pengarang.',
      },
      {
        prompt: 'Kabar burung = berita atau desas-desus yang belum tentu benar',
        explanation: 'Mengingatkan pembaca agar selalu melakukan verifikasi.',
      },
    ],
    relatedWords: ['buah pena', 'kutu buku', 'kabar burung'],
    practiceQuestions: [
      {
        id: 'le07-q1',
        question: 'Novel "Laskar Pelangi" merupakan ... Andrea Hirata yang sangat dikenal pembaca.',
        options: ['Buah pena', 'Buah bibir', 'Kabar burung', 'Bintang kelas'],
        correctAnswer: 'Buah pena',
        explanation: 'Buah pena adalah ungkapan untuk karya tulis atau hasil karangan.',
      },
      {
        id: 'le07-q2',
        question: 'Mengapa "kabar burung" tidak boleh langsung dipercaya sebagai berita fakta?',
        options: [
          'Karena kabar burung berarti desas-desus yang belum teruji kebenarannya',
          'Karena kabar burung hanya membahas dunia hewan',
          'Karena kabar burung selalu ditulis dalam bahasa asing',
          'Karena kabar burung merupakan pengumuman resmi pemerintah',
        ],
        correctAnswer: 'Karena kabar burung berarti desas-desus yang belum teruji kebenarannya',
        explanation: 'Idiom ini merujuk pada isu simpang siur tanpa bukti tepercaya.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-e-08',
    materialCode: 'E-08',
    moduleCode: 'E',
    moduleName: 'Idiom',
    title: 'Perbedaan Idiom Penuh dan Idiom Sebagian',
    difficulty: 'Lanjutan',
    targetAudience: 'SMA dan Mahasiswa',
    displayOrder: 8,
    learningObjectives: [
      'Menganalisis perbedaan struktur idiom penuh dan idiom sebagian secara linguistik.',
      'Mengelompokkan contoh idiom Indonesia berdasarkan tingkat ketertutupan maknanya.',
    ],
    explanation:
      'Secara semantis, idiom terbagi menjadi idiom penuh (seluruh unsurnya melebur membentuk makna baru, seperti "banting tulang" atau "meja hijau") dan idiom sebagian (masih ada satu unsur yang mempertahankan arti aslinya, seperti "daftar hitam", "buku putih", atau "kabar burung").',
    learningActivity:
      'Analisis 4 ungkapan berikut ke dalam idiom penuh atau idiom sebagian: daftar hitam, membanting tulang, kabar angin, naik daun.',
    examples: [
      {
        prompt: 'Daftar hitam (Idiom sebagian)',
        explanation: 'Kata "daftar" masih bermakna catatan/list, sementara "hitam" bermakna terlarang/tercela.',
      },
      {
        prompt: 'Naik daun (Idiom penuh)',
        explanation: 'Baik "naik" maupun "daun" melebur menjadi arti baru: sedang populer atau menanjak kariernya.',
      },
    ],
    relatedWords: ['daftar hitam', 'naik daun', 'semantik'],
    practiceQuestions: [
      {
        id: 'le08-q1',
        question: 'Manakah ungkapan yang termasuk "idiom sebagian" karena salah satu katanya masih bermakna leksikal?',
        options: ['Daftar hitam', 'Meja hijau', 'Kambing hitam', 'Naik daun'],
        correctAnswer: 'Daftar hitam',
        explanation: 'Pada "daftar hitam", kata "daftar" tetap bermakna catatan nama, sedangkan "hitam" bermakna kiasan.',
      },
      {
        id: 'le08-q2',
        question: 'Apa arti idiom "naik daun" dalam kalimat "Penulis muda itu sedang naik daun tahun ini"?',
        options: [
          'Sedang populer dan meraih kesuksesan',
          'Memanjat pohon di halaman rumah',
          'Menurunkan harga buku di pameran',
          'Berhenti berkarya sementara waktu',
        ],
        correctAnswer: 'Sedang populer dan meraih kesuksesan',
        explanation: 'Naik daun merupakan idiom penuh untuk keadaan mulai tenar atau beruntung.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-e-09',
    materialCode: 'E-09',
    moduleCode: 'E',
    moduleName: 'Idiom',
    title: 'Idiom Ekonomi, Politik, dan Birokrasi: Uang Pelicin & Cuci Tangan',
    difficulty: 'Lanjutan',
    targetAudience: 'SMA, Mahasiswa, dan Umum',
    displayOrder: 9,
    learningObjectives: [
      'Mengenali idiom yang sering dipakai dalam kritik sosial dan artikel hukum.',
      'Menafsirkan idiom seperti cuci tangan, bermuka dua, dan tutup mata secara tepat.',
    ],
    explanation:
      'Dalam wacana publik dan berita hukum, idiom berfungsi menyampaikan kritik tajam secara padat, misalnya "cuci tangan" (lepas tanggung jawab), "tutup mata" (pura-pura tidak tahu atas pelanggaran), dan "bermuka dua" (tidak tulus atau memihak dua sisi demi keuntungan pribadi).',
    learningActivity:
      'Baca sebuah kolom opini tentang tata kelola publik, lalu catat idiom kritik yang digunakan penulis beserta makna lugasnya.',
    examples: [
      {
        prompt: 'Cuci tangan = melepaskan diri dari tanggung jawab atas kesalahan bersama',
        explanation: 'Berlawanan dengan sikap integritas dan keberanian mengakui kekeliruan.',
      },
      {
        prompt: 'Bermuka dua = bersikap tidak tulus atau munafik di depan pihak yang berbeda',
        explanation: 'Menggambarkan ketidakkonsistenan sikap demi kepentingan tertentu.',
      },
    ],
    relatedWords: ['cuci tangan', 'integritas', 'munafik'],
    practiceQuestions: [
      {
        id: 'le09-q1',
        question: 'Sikap pejabat yang menolak bertanggung jawab padahal ikut menandatangani keputusan disebut...',
        options: ['Cuci tangan', 'Turun tangan', 'Ringan tangan', 'Angkat tangan'],
        correctAnswer: 'Cuci tangan',
        explanation: 'Cuci tangan berarti tidak mau terlibat atau ikut bertanggung jawab atas kesalahan.',
      },
      {
        id: 'le09-q2',
        question: 'Apa perbedaan arti antara "angkat tangan" dan "panjang tangan"?',
        options: [
          'Angkat tangan berarti menyerah/tidak sanggup; panjang tangan berarti suka mencuri',
          'Keduanya sama-sama bermakna suka menolong',
          'Angkat tangan berarti rajin belajar; panjang tangan berarti dermawan',
          'Keduanya hanya digunakan dalam bidang olahraga',
        ],
        correctAnswer: 'Angkat tangan berarti menyerah/tidak sanggup; panjang tangan berarti suka mencuri',
        explanation: 'Kedua idiom ini bermakna berlainan meski sama-sama memakai unsur kata "tangan".',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-e-10',
    materialCode: 'E-10',
    moduleCode: 'E',
    moduleName: 'Idiom',
    title: 'Menyusun Ungkapan Idiomatik dalam Esai Sastra dan Editorial',
    difficulty: 'Lanjutan',
    targetAudience: 'Mahasiswa dan Penulis',
    displayOrder: 10,
    learningObjectives: [
      'Menjaga keserasian laras saat menyisipkan idiom ke dalam tulisan formal atau sastra.',
      'Menghindari klise berlebihan dengan penempatan idiom yang tepat momen.',
    ],
    explanation:
      'Idiom memperkaya daya ungkap esai maupun tajuk rencana apabila digunakan seperlunya dan serasi dengan konteks. Idiom seperti "batu sandungan" (penghalang), "titik terang" (petunjuk penyelesaian), dan "benang merah" (keterkaitan pokok) sangat efektif mengikat gagasan.',
    learningActivity:
      'Tulis satu paragraf penutup esai bertema pendidikan menggunakan dua idiom: "batu sandungan" dan "titik terang".',
    examples: [
      {
        prompt: 'Benang merah = pokok pikiran yang menghubungkan keseluruhan bahasan',
        explanation: 'Sering dipakai pada pengantar makalah atau ulasan buku.',
      },
      {
        prompt: 'Titik terang = jalan keluar atau harapan penyelesaian masalah',
        explanation: 'Menggambarkan kondisi mulai ditemukannya solusi setelah kebuntuan.',
      },
    ],
    relatedWords: ['benang merah', 'titik terang', 'solusi'],
    practiceQuestions: [
      {
        id: 'le10-q1',
        question: 'Dalam kalimat "Moderator merangkai benang merah dari ketiga paparan narasumber", arti benang merah adalah...',
        options: [
          'Hubungan gagasan utama yang menyatukan seluruh pembahasan',
          'Tali pembatas panggung seminar',
          'Kesalahan fakta yang perlu dihapus',
          'Daftar hadir peserta diskusi',
        ],
        correctAnswer: 'Hubungan gagasan utama yang menyatukan seluruh pembahasan',
        explanation: 'Benang merah adalah idiom untuk unsur pengikat atau inti keterkaitan gagasan.',
      },
      {
        id: 'le10-q2',
        question: 'Idiom yang paling tepat menggambarkan kendala tak terduga yang menghambat kesuksesan rencana adalah...',
        options: ['Batu sandungan', 'Bintang terang', 'Buah hati', 'Tali kasih'],
        correctAnswer: 'Batu sandungan',
        explanation: 'Batu sandungan bermakna rintangan atau halangan dalam mencapai tujuan.',
      },
    ],
    isPublished: true,
  },

  // ==========================================================================
  // MODUL F: PERIBAHASA (10 Materi: 4 Pemula, 3 Menengah, 3 Lanjutan)
  // ==========================================================================
  {
    id: 'learn-f-01',
    materialCode: 'F-01',
    moduleCode: 'F',
    moduleName: 'Peribahasa',
    title: 'Peribahasa Kerja Keras dan Ketekunan Belajar',
    difficulty: 'Pemula',
    targetAudience: 'SD dan SMP',
    displayOrder: 1,
    learningObjectives: [
      'Memahami pesan moral di balik peribahasa tentang ketekunan.',
      'Menghubungkan peribahasa klasik dengan kebiasaan belajar sehari-hari.',
    ],
    explanation:
      'Peribahasa Nusantara mewariskan nilai ketekunan melalui gambaran alam yang akrab. Contoh paling terkenal ialah "Berakit-rakit ke hulu, berenang-renang ke tepian" serta "Sedikit demi sedikit, lama-lama menjadi bukit".',
    learningActivity:
      'Tuliskan rencana belajar harian berdurasi 15 menit dan kaitkan dengan pesan peribahasa "Sedikit demi sedikit, lama-lama menjadi bukit".',
    examples: [
      {
        prompt: 'Berakit-rakit ke hulu, berenang-renang ke tepian; bersakit-sakit dahulu, bersenang-senang kemudian.',
        explanation: 'Keberhasilan dan kebahagiaan umumnya dicapai melalui perjuangan dan kerja keras lebih dulu.',
      },
      {
        prompt: 'Sedikit demi sedikit, lama-lama menjadi bukit.',
        explanation: 'Usaha kecil yang konsisten akan menghasilkan capaian besar.',
      },
    ],
    relatedWords: ['tekun', 'hulu', 'konsisten'],
    practiceQuestions: [
      {
        id: 'lf01-q1',
        question: 'Peribahasa yang paling tepat untuk siswa yang menabung sebagian kecil uang saku setiap hari adalah...',
        options: [
          'Sedikit demi sedikit, lama-lama menjadi bukit',
          'Tong kosong nyaring bunyinya',
          'Bagai pinang dibelah dua',
          'Air tenang menghanyutkan',
        ],
        correctAnswer: 'Sedikit demi sedikit, lama-lama menjadi bukit',
        explanation: 'Kebiasaan menabung atau belajar rutin dalam jumlah kecil akan terkumpul menjadi besar.',
      },
      {
        id: 'lf01-q2',
        question: 'Apa nasihat utama dari peribahasa "Berakit-rakit ke hulu, berenang-renang ke tepian"?',
        options: [
          'Mau berusaha dan bersabar menghadapi kesulitan di awal demi hasil baik di masa depan',
          'Selalu memilih jalan pintas agar tidak perlu bekerja',
          'Bermain di sungai setiap akhir pekan',
          'Menghindari segala bentuk tugas sekolah',
        ],
        correctAnswer: 'Mau berusaha dan bersabar menghadapi kesulitan di awal demi hasil baik di masa depan',
        explanation: 'Bersakit-sakit dahulu bermakna menempa diri dengan kerja keras sebelum menikmati hasil.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-f-02',
    materialCode: 'F-02',
    moduleCode: 'F',
    moduleName: 'Peribahasa',
    title: 'Peribahasa Persahabatan, Persatuan, dan Gotong Royong',
    difficulty: 'Pemula',
    targetAudience: 'SD dan SMP',
    displayOrder: 2,
    learningObjectives: [
      'Menafsirkan peribahasa mengenai persatuan dan kerja sama.',
      'Menerapkan nilai peribahasa dalam kerja kelompok kelas.',
    ],
    explanation:
      'Kekuatan kebersamaan kerap diungkapkan lewat peribahasa seperti "Bersatu kita teguh, bercerai kita runtuh" dan "Berat sama dipikul, ringan sama dijinjing", yang mengajak anggota kelompok saling menopang dalam suka maupun duka.',
    learningActivity:
      'Ceritakan satu pengalaman kerja kelompok yang sukses lalu pilih satu peribahasa persatuan yang paling menggambarkan kisahmu.',
    examples: [
      {
        prompt: 'Berat sama dipikul, ringan sama dijinjing.',
        explanation: 'Beban atau kebahagiaan yang ditanggung bersama terasa jauh lebih mudah dilalui.',
      },
      {
        prompt: 'Bersatu kita teguh, bercerai kita runtuh.',
        explanation: 'Persatuan melahirkan kekuatan, sedangkan perpecahan melemahkan.',
      },
    ],
    relatedWords: ['persatuan', 'gotong royong', 'rukun'],
    practiceQuestions: [
      {
        id: 'lf02-q1',
        question: 'Jika seluruh anggota kelas kompak membagi tugas kebersihan sehingga pekerjaan cepat tuntas, peribahasa yang tepat adalah...',
        options: [
          'Berat sama dipikul, ringan sama dijinjing',
          'Bagai air di daun talas',
          'Nasi sudah menjadi bubur',
          'Besar pasak daripada tiang',
        ],
        correctAnswer: 'Berat sama dipikul, ringan sama dijinjing',
        explanation: 'Menggambarkan gotong royong dan kebersamaan menanggung pekerjaan.',
      },
      {
        id: 'lf02-q2',
        question: 'Makna "bersatu kita teguh, bercerai kita runtuh" adalah...',
        options: [
          'Kebersamaan membuat kita kuat, sedangkan perpecahan membawa kekalahan',
          'Lebih baik bekerja sendirian daripada berdiskusi',
          'Semua teman harus tinggal di satu rumah yang sama',
          'Tidak perlu mendengar masukan dari kelompok lain',
        ],
        correctAnswer: 'Kebersamaan membuat kita kuat, sedangkan perpecahan membawa kekalahan',
        explanation: 'Peribahasa ini menegaskan pentingnya menjaga persatuan dan kekompakan.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-f-03',
    materialCode: 'F-03',
    moduleCode: 'F',
    moduleName: 'Peribahasa',
    title: 'Peribahasa Kerendahan Hati dan Keteladanan Ilmu',
    difficulty: 'Pemula',
    targetAudience: 'SD, SMP, dan SMA',
    displayOrder: 3,
    learningObjectives: [
      'Memahami perumpamaan "ilmu padi" dan "tong kosong".',
      'Membandingkan watak orang berilmu dengan orang yang hanya banyak bicara.',
    ],
    explanation:
      'Tradisi lisan Nusantara memuji ketenangan orang berilmu melalui "Bagai ilmu padi, makin berisi makin merunduk" sekaligus menyindir sikap banyak bicara tanpa isi melalui "Tong kosong nyaring bunyinya" dan "Air beriak tanda tak dalam".',
    learningActivity:
      'Tuliskan perbandingan singkat antara karakter "ilmu padi" dan "tong kosong" dalam konteks berdiskusi di kelas.',
    examples: [
      {
        prompt: 'Bagai ilmu padi, makin berisi makin merunduk.',
        explanation: 'Semakin tinggi pengetahuan seseorang, semakin santun dan rendah hati sikapnya.',
      },
      {
        prompt: 'Tong kosong nyaring bunyinya.',
        explanation: 'Orang yang kurang berilmu sering kali justru paling keras membual.',
      },
    ],
    relatedWords: ['rendah hati', 'ilmu', 'santun'],
    practiceQuestions: [
      {
        id: 'lf03-q1',
        question: 'Peribahasa yang paling sesuai untuk menggambarkan sikap rendah hati orang berilmu adalah...',
        options: [
          'Bagai ilmu padi, makin berisi makin merunduk',
          'Tong kosong nyaring bunyinya',
          'Air beriak tanda tak dalam',
          'Lain ladang lain belalang',
        ],
        correctAnswer: 'Bagai ilmu padi, makin berisi makin merunduk',
        explanation: 'Bulir padi yang penuh akan menunduk, melambangkan ketenangan dan kerendahan hati.',
      },
      {
        id: 'lf03-q2',
        question: 'Pesan utama dari peribahasa "Tong kosong nyaring bunyinya" adalah...',
        options: [
          'Jangan hanya pandai membual tanpa didukung pengetahuan dan bukti kerja nyata',
          'Selalu memukul benda berongga saat berolahraga',
          'Berbicara keras diperlukan dalam ruang perpustakaan',
          'Menilai teman dari penampilan luarnya saja',
        ],
        correctAnswer: 'Jangan hanya pandai membual tanpa didukung pengetahuan dan bukti kerja nyata',
        explanation: 'Peribahasa ini menyindir orang yang minim ilmu namun suka sesumbar.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-f-04',
    materialCode: 'F-04',
    moduleCode: 'F',
    moduleName: 'Peribahasa',
    title: 'Peribahasa Kehati-hatian dan Mengatur Keuangan',
    difficulty: 'Pemula',
    targetAudience: 'SD dan SMP',
    displayOrder: 4,
    learningObjectives: [
      'Menafsirkan peribahasa "Besar pasak daripada tiang" dan "Sedia payung sebelum hujan".',
      'Menerapkan prinsip kehati-hatian dalam keseharian.',
    ],
    explanation:
      'Nasihat bijak tentang kesiapan dan keseimbangan hidup terangkum dalam "Sedia payung sebelum hujan" (bersiap sebelum bahaya atau kesulitan tiba) serta "Besar pasak daripada tiang" (pengeluaran lebih besar daripada pendapatan).',
    learningActivity:
      'Catat anggaran jajan mingguanmu dan tuliskan bagaimana prinsip "besar pasak daripada tiang" mengingatkan kita agar hemat.',
    examples: [
      {
        prompt: 'Besar pasak daripada tiang.',
        explanation: 'Menggambarkan kondisi belanja yang melampaui penghasilan sehingga merugikan diri sendiri.',
      },
      {
        prompt: 'Sedia payung sebelum hujan.',
        explanation: 'Bersiap-siap sebelum datangnya kesulitan atau keadaan darurat.',
      },
    ],
    relatedWords: ['hemat', 'waspada', 'persiapan'],
    practiceQuestions: [
      {
        id: 'lf04-q1',
        question: 'Seseorang yang gajinya habis bahkan berutang demi gaya hidup mewah digambarkan dengan peribahasa...',
        options: [
          'Besar pasak daripada tiang',
          'Bagai pinang dibelah dua',
          'Air cucuran atap jatuh ke pelimbahan juga',
          'Tak ada gading yang tak retak',
        ],
        correctAnswer: 'Besar pasak daripada tiang',
        explanation: 'Pasak yang lebih besar dari tiangnya melambangkan pengeluaran melebihi pemasukan.',
      },
      {
        id: 'lf04-q2',
        question: 'Belajar jauh hari sebelum jadwal ujian tiba merupakan penerapan peribahasa...',
        options: [
          'Sedia payung sebelum hujan',
          'Nasi sudah menjadi bubur',
          'Sudah jatuh tertimpa tangga',
          'Bagai katak dalam tempurung',
        ],
        correctAnswer: 'Sedia payung sebelum hujan',
        explanation: 'Mempersiapkan diri sejak dini sebelum tantangan datang.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-f-05',
    materialCode: 'F-05',
    moduleCode: 'F',
    moduleName: 'Peribahasa',
    title: 'Kearifan Nusantara dalam Menghargai Keberagaman',
    difficulty: 'Menengah',
    targetAudience: 'SMP dan SMA',
    displayOrder: 5,
    learningObjectives: [
      'Memahami peribahasa keberagaman adat dan budaya Nusantara.',
      'Menghubungkan peribahasa "Lain ladang lain belalang" dan "Di mana bumi dipijak, di situ langit dijunjung".',
    ],
    explanation:
      'Nenek moyang Nusantara merumuskan etika hidup bermasyarakat di negeri majemuk lewat peribahasa "Lain lubuk lain ikannya, lain ladang lain belalangnya" (tiap daerah punya adat istiadat sendiri) dan "Di mana bumi dipijak, di situ langit dijunjung" (menghormati aturan tempat kita berada).',
    learningActivity:
      'Wawancarai teman atau anggota keluarga mengenai satu adat sopan santun dari daerah lain dan kaitkan dengan kedua peribahasa ini.',
    examples: [
      {
        prompt: 'Di mana bumi dipijak, di situ langit dijunjung.',
        explanation: 'Mengajarkan kita untuk menghormati adat, norma, dan tata tertib setempat.',
      },
      {
        prompt: 'Lain ladang lain belalang, lain lubuk lain ikannya.',
        explanation: 'Setiap daerah atau komunitas memiliki kebiasaan dan aturan tersendiri.',
      },
    ],
    relatedWords: ['adat', 'budaya', 'norma'],
    practiceQuestions: [
      {
        id: 'lf05-q1',
        question: 'Saat mengunjungi daerah wisata baru, kita menaati larangan adat setempat. Sikap ini selaras dengan peribahasa...',
        options: [
          'Di mana bumi dipijak, di situ langit dijunjung',
          'Bagai pungguk merindukan bulan',
          'Pagar makan tanaman',
          'Gajah mati meninggalkan gading',
        ],
        correctAnswer: 'Di mana bumi dipijak, di situ langit dijunjung',
        explanation: 'Menekankan penghargaan terhadap norma dan adat wilayah yang disinggahi.',
      },
      {
        id: 'lf05-q2',
        question: 'Peribahasa "Lain ladang lain belalang, lain lubuk lain ikannya" mengajarkan kita untuk...',
        options: [
          'Memahami bahwa setiap wilayah memiliki tradisi dan aturan khasnya masing-masing',
          'Mengubah seluruh adat daerah agar seragam',
          'Hanya berteman dengan orang dari kampung yang sama',
          'Menangkap ikan menggunakan alat seadanya',
        ],
        correctAnswer: 'Memahami bahwa setiap wilayah memiliki tradisi dan aturan khasnya masing-masing',
        explanation: 'Mengakui sekaligus menghormati keberagaman kebiasaan lokal.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-f-06',
    materialCode: 'F-06',
    moduleCode: 'F',
    moduleName: 'Peribahasa',
    title: 'Peribahasa Peringatan dari Kesalahan dan Penyesalan',
    difficulty: 'Menengah',
    targetAudience: 'SMP dan SMA',
    displayOrder: 6,
    learningObjectives: [
      'Membedakan pesan "Nasi sudah menjadi bubur", "Sekali merengkuh dayung", dan "Keledai pun tidak jatuh ke lubang yang sama".',
      'Mengubah refleksi penyesalan menjadi langkah perbaikan ke depan.',
    ],
    explanation:
      'Sejumlah peribahasa mengingatkan agar kita berpikir sebelum bertindak dan tidak mengulangi kekeliruan, seperti "Sesal dahulu pendapatan, sesal kemudian tidak berguna" serta "Nasi sudah menjadi bubur".',
    learningActivity:
      'Jelaskan dalam 3 kalimat mengapa seseorang perlu segera mencari solusi ("menjadikan bubur itu lezat") ketika menghadapi hal yang tak bisa diulang.',
    examples: [
      {
        prompt: 'Sesal dahulu pendapatan, sesal kemudian tidak berguna.',
        explanation: 'Pertimbangkan dampak tindakan sebelum bertindak agar tidak menyesal belakangan.',
      },
      {
        prompt: 'Tak ada gading yang tak retak.',
        explanation: 'Tidak ada manusia maupun karya yang luput sama sekali dari kekurangan.',
      },
    ],
    relatedWords: ['refleksi', 'waspada', 'koreksi'],
    practiceQuestions: [
      {
        id: 'lf06-q1',
        question: 'Saat karya teman memiliki sedikit kekurangan meski sudah berusaha keras, peribahasa pengingat kebijaksanaan adalah...',
        options: [
          'Tak ada gading yang tak retak',
          'Bagai telur di ujung tanduk',
          'Lempar batu sembunyi tangan',
          'Air susu dibalas air tuba',
        ],
        correctAnswer: 'Tak ada gading yang tak retak',
        explanation: 'Mengingatkan bahwa setiap karya dan manusia memiliki celah ketidaksempurnaan.',
      },
      {
        id: 'lf06-q2',
        question: 'Arti peribahasa "Lempar batu sembunyi tangan" adalah...',
        options: [
          'Melakukan perbuatan buruk lalu berpura-pura tidak tahu atau lepas tanggung jawab',
          'Berlatih melempar bola dalam pelajaran olahraga',
          'Membantu sesama secara diam-diam tanpa pamrih',
          'Menjaga rahasia penting milik sahabat',
        ],
        correctAnswer: 'Melakukan perbuatan buruk lalu berpura-pura tidak tahu atau lepas tanggung jawab',
        explanation: 'Menyindir sikap pengecut setelah berbuat kesalahan.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-f-07',
    materialCode: 'F-07',
    moduleCode: 'F',
    moduleName: 'Peribahasa',
    title: 'Membedakan Jenis Peribahasa: Bidal, Pemeo, dan Perumpamaan',
    difficulty: 'Menengah',
    targetAudience: 'SMP dan SMA',
    displayOrder: 7,
    learningObjectives: [
      'Mengenal ciri perumpamaan yang memakai kata banding bagai, bak, seperti, atau laksana.',
      'Membedakan pepatah (nasihat), bidal (sindiran ringkas), dan pemeo (semboyan).',
    ],
    explanation:
      'Peribahasa merupakan payung besar yang mencakup pepatah (berisi nasihat), perumpamaan (perbandingan eksplisit dengan kata "bagai", "laksana", "seperti"), bidal/ungkapan berirama, dan pemeo (semboyan penyemangat seperti "Sekali berarti, sudah itu mati").',
    learningActivity:
      'Klasifikasikan peribahasa berikut ke dalam perumpamaan atau pepatah: "Bagai air di daun talas", "Rajin pangkal pandai", "Seperti katak dalam tempurung".',
    examples: [
      {
        prompt: 'Bagai air di daun talas (Perumpamaan)',
        explanation: 'Memakai kata pembanding "bagai" untuk menggambarkan orang yang mudah berubah pendirian.',
      },
      {
        prompt: 'Malu bertanya sesat di jalan (Pepatah)',
        explanation: 'Mengandung nasihat langsung tanpa kata pembanding.',
      },
    ],
    relatedWords: ['perumpamaan', 'pepatah', 'semboyan'],
    practiceQuestions: [
      {
        id: 'lf07-q1',
        question: 'Ciri khas peribahasa jenis "perumpamaan" adalah penggunaan kata penghubung seperti...',
        options: ['Bagai, bak, laksana, seperti', 'Karena, sebab, akibat', 'Meskipun, walaupun', 'Tetapi, melainkan'],
        correctAnswer: 'Bagai, bak, laksana, seperti',
        explanation: 'Perumpamaan membandingkan keadaan manusia dengan benda atau peristiwa alam.',
      },
      {
        id: 'lf07-q2',
        question: 'Apa arti perumpamaan "Bagai katak dalam tempurung"?',
        options: [
          'Orang yang sempit wawasannya karena enggan belajar hal baru',
          'Orang yang lincah beradaptasi di berbagai negara',
          'Hewan amfibi yang hidup di dua alam',
          'Pemimpin yang tegas mengambil keputusan',
        ],
        correctAnswer: 'Orang yang sempit wawasannya karena enggan belajar hal baru',
        explanation: 'Tempurung melambangkan batas pengetahuan yang sempit.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-f-08',
    materialCode: 'F-08',
    moduleCode: 'F',
    moduleName: 'Peribahasa',
    title: 'Peribahasa Kepemimpinan dan Etika Amanah',
    difficulty: 'Lanjutan',
    targetAudience: 'SMA dan Mahasiswa',
    displayOrder: 8,
    learningObjectives: [
      'Menafsirkan peribahasa klasik seputar tanggung jawab pemimpin dan pengkhianatan amanah.',
      'Mengaitkan pesan peribahasa dengan etika berorganisasi modern.',
    ],
    explanation:
      'Dalam tradisi Melayu dan Nusantara, keteladanan pemimpin dijaga ketat. Ungkapan "Pagar makan tanaman" menyindir pihak yang diberi kepercayaan menjaga sesuatu tetapi malah merusaknya, sedangkan "Guru kencing berdiri, murid kencing berlari" memperingatkan betapa kuatnya pengaruh teladan buruk.',
    learningActivity:
      'Tulis satu refleksi singkat tentang bahaya "pagar makan tanaman" bagi kepercayaan sebuah organisasi.',
    examples: [
      {
        prompt: 'Pagar makan tanaman.',
        explanation: 'Orang yang seharusnya menjaga dan melindungi justru merusak pihak yang dijaganya.',
      },
      {
        prompt: 'Harimau mati meninggalkan belang, gajah mati meninggalkan gading, manusia mati meninggalkan nama.',
        explanation: 'Selama hidup, hendaknya kita berbuat baik agar dikenang karena jasa dan akhlak.',
      },
    ],
    relatedWords: ['amanah', 'teladan', 'etika'],
    practiceQuestions: [
      {
        id: 'lf08-q1',
        question: 'Pengurus kas yang justru menggelapkan dana yang harus ia jaga paling tepat digambarkan dengan peribahasa...',
        options: [
          'Pagar makan tanaman',
          'Bagai pinang dibelah dua',
          'Air beriak tanda tak dalam',
          'Bumi tak selebar daun kelor',
        ],
        correctAnswer: 'Pagar makan tanaman',
        explanation: 'Penjaga yang mengkhianati amanah diibaratkan pagar yang merusak tanaman.',
      },
      {
        id: 'lf08-q2',
        question: 'Nasihat dari "Gajah mati meninggalkan gading, manusia mati meninggalkan nama" menekankan pentingnya...',
        options: [
          'Menorehkan kebaikan dan jasa bermanfaat selama hidup',
          'Mengumpulkan benda berharga secara tertutup',
          'Menjauhi kegiatan sosial di masyarakat',
          'Memburu hewan langka di hutan',
        ],
        correctAnswer: 'Menorehkan kebaikan dan jasa bermanfaat selama hidup',
        explanation: 'Nama baik dan karya nyata menjadi warisan terindah seseorang.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-f-09',
    materialCode: 'F-09',
    moduleCode: 'F',
    moduleName: 'Peribahasa',
    title: 'Peribahasa Strategi dan Pengambilan Keputusan Kritis',
    difficulty: 'Lanjutan',
    targetAudience: 'SMA, Mahasiswa, dan Umum',
    displayOrder: 9,
    learningObjectives: [
      'Memahami peribahasa tentang krisis dan efisiensi tindakan ("Bagai telur di ujung tanduk", "Sekali merengkuh dayung").',
      'Memilih peribahasa yang akurat dalam konteks pidato dan tajuk.',
    ],
    explanation:
      'Situasi genting dan strategi efisien banyak terekam dalam peribahasa. "Bagai telur di ujung tanduk" menggambarkan keadaan sangat rawan dan berbahaya, sementara "Sekali merengkuh dayung, dua tiga pulau terlampaui" berarti satu langkah kerja berhasil menyelesaikan beberapa sasaran sekaligus.',
    learningActivity:
      'Gambarkan satu contoh kegiatan sekolah yang menerapkan prinsip "Sekali merengkuh dayung, dua tiga pulau terlampaui".',
    examples: [
      {
        prompt: 'Sekali merengkuh dayung, dua tiga pulau terlampaui.',
        explanation: 'Efisiensi kerja: satu tindakan terencana menghasilkan banyak manfaat sekaligus.',
      },
      {
        prompt: 'Bagai telur di ujung tanduk.',
        explanation: 'Posisi sangat kritis sehingga kesalahan kecil saja bisa berakibat fatal.',
      },
    ],
    relatedWords: ['efisiensi', 'kritis', 'strategi'],
    practiceQuestions: [
      {
        id: 'lf09-q1',
        question: 'Saat sebuah perusahaan berada di ambang kebangkrutan sehingga keputusan salah sedikit saja fatal, keadaannya disebut...',
        options: [
          'Bagai telur di ujung tanduk',
          'Bagai bulan jatuh ke ribaan',
          'Seperti pungguk merindukan bulan',
          'Bagai air di daun talas',
        ],
        correctAnswer: 'Bagai telur di ujung tanduk',
        explanation: 'Melukiskan situasi yang sangat rawan, genting, dan kritis.',
      },
      {
        id: 'lf09-q2',
        question: 'Makna dari "Sekali merengkuh dayung, dua tiga pulau terlampaui" adalah...',
        options: [
          'Dalam satu usaha terpadu dapat dicapai beberapa hasil baik sekaligus',
          'Menunda semua pekerjaan agar dikerjakan di akhir waktu',
          'Berlayar tanpa membawa peta dan kompas',
          'Melakukan pekerjaan tergesa-gesa tanpa rencana',
        ],
        correctAnswer: 'Dalam satu usaha terpadu dapat dicapai beberapa hasil baik sekaligus',
        explanation: 'Menunjukkan efektivitas dan perencanaan yang cermat.',
      },
    ],
    isPublished: true,
  },
  {
    id: 'learn-f-10',
    materialCode: 'F-10',
    moduleCode: 'F',
    moduleName: 'Peribahasa',
    title: 'Menyisipkan Peribahasa Secara Tepat dalam Pidato dan Karya Sastra',
    difficulty: 'Lanjutan',
    targetAudience: 'Mahasiswa dan Profesional',
    displayOrder: 10,
    learningObjectives: [
      'Menjaga keutuhan bentuk baku peribahasa tanpa mengubah susunan katanya secara keliru.',
      'Menyusun penutup pidato yang berwibawa menggunakan peribahasa yang kontekstual.',
    ],
    explanation:
      'Peribahasa merupakan kelompok kata tetap (beku), sehingga susunan katanya tidak boleh diubah sembarangan (misalnya tetap "Air susu dibalas air tuba", bukan "Air susu dibalas kopi pahit"). Pemakaian peribahasa di awal atau akhir pidato memperkuat daya ingat pendengar bila relevan dengan tema.',
    learningActivity:
      'Tulis naskah penutup pidato berdurasi 1 menit bertema kelestarian lingkungan yang diakhiri satu peribahasa Nusantara secara tepat.',
    examples: [
      {
        prompt: 'Jangan sampai niat tulus dibalas pengkhianatan, bagai air susu dibalas air tuba.',
        explanation: 'Susunan asli peribahasa dipertahankan utuh agar wibawa maknanya terjaga.',
      },
      {
        prompt: 'Di mana ada kemauan, di situ ada jalan.',
        explanation: 'Menguatkan semangat audiens pada penutup sambutan.',
      },
    ],
    relatedWords: ['pidato', 'retorika', 'amanat'],
    practiceQuestions: [
      {
        id: 'lf10-q1',
        question: 'Mengapa susunan kata dalam peribahasa tidak boleh diganti sesuka hati?',
        options: [
          'Karena peribahasa merupakan bentuk ungkapan tetap dengan kesatuan makna dan rima budaya',
          'Karena peribahasa tidak memiliki arti sama sekali',
          'Karena peribahasa hanya boleh dibaca dalam hati',
          'Karena peribahasa adalah singkatan dari kata serapan',
        ],
        correctAnswer: 'Karena peribahasa merupakan bentuk ungkapan tetap dengan kesatuan makna dan rima budaya',
        explanation: 'Keutuhan susunan kata menjaga ciri khas musikalitas dan ketepatan kiasan peribahasa.',
      },
      {
        id: 'lf10-q2',
        question: 'Peribahasa yang tepat untuk menutup pidato ajakan meraih prestasi meski banyak rintangan adalah...',
        options: [
          'Di mana ada kemauan, di situ ada jalan',
          'Nasi sudah menjadi bubur',
          'Ada udang di balik batu',
          'Seperti api dalam sekam',
        ],
        correctAnswer: 'Di mana ada kemauan, di situ ada jalan',
        explanation: 'Membangkitkan optimisme dan kegigihan mencari solusi.',
      },
    ],
    isPublished: true,
  },
];
