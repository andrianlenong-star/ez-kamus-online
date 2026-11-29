import type { GameQuestionFull } from '../../types/kamus';

interface ParagraphItem {
  code: string;
  difficulty: 'Pemula' | 'Menengah' | 'Lanjutan';
  targetWord: string;
  paragraph: string;
  correct: string;
  distractors: [string, string, string];
  explanation: string;
}

function rotateOptions(correct: string, distractors: [string, string, string], seed: number): string[] {
  const arr = [correct, distractors[0], distractors[1], distractors[2]];
  const shift = seed % 4;
  return [...arr.slice(shift), ...arr.slice(0, shift)];
}

const ITEMS: ParagraphItem[] = [
  // PEMULA (20)
  {
    code: 'TP-001',
    difficulty: 'Pemula',
    targetWord: 'cakrawala',
    paragraph:
      'Sejak rajin meminjam buku sejarah dan sains di perpustakaan, cakrawala berpikir Dinda menjadi jauh lebih luas. Ia tidak lagi mudah percaya pada kabar simpang siur.',
    correct: 'Keluasan wawasan dan jangkauan pengetahuan',
    distractors: [
      'Garis pantai di selatan pulau Jawa',
      'Kecepatan angin di puncak gunung',
      'Jadwal pelajaran sekolah dasar',
    ],
    explanation: 'Dalam konteks frasa "cakrawala berpikir", kata tersebut bermakna keluasan wawasan.',
  },
  {
    code: 'TP-002',
    difficulty: 'Pemula',
    targetWord: 'pelita',
    paragraph:
      'Bagi anak-anak di kampung pesisir itu, kehadiran sukarelawan pengajar bagaikan pelita di malam gelap. Mereka kembali bersemangat belajar membaca.',
    correct: 'Penerang atau pembawa harapan pengetahuan',
    distractors: [
      'Perahu kayu bermesin ganda',
      'Jala penangkap ikan laut dalam',
      'Atap rumah dari daun nipah',
    ],
    explanation: 'Pelita dalam paragraf tersebut bermakna kias sebagai sumber pencerahan dan harapan.',
  },
  {
    code: 'TP-003',
    difficulty: 'Pemula',
    targetWord: 'amanah',
    paragraph:
      'Rafi terpilih menjadi bendahara kelas dan berjanji menjaga amanah teman-temannya. Ia selalu mencatat setiap pemasukan dan pengeluaran kas dengan terbuka.',
    correct: 'Kepercayaan yang dipercayakan untuk dijaga dengan jujur',
    distractors: [
      'Catatan hutang pribadi di kantin',
      'Hadiah juara lomba lari estafet',
      'Aturan baru seragam olahraga',
    ],
    explanation: 'Amanah merujuk pada titipan tanggung jawab dan kepercayaan yang wajib dijaga.',
  },
  {
    code: 'TP-004',
    difficulty: 'Pemula',
    targetWord: 'lestari',
    paragraph:
      'Setiap bulan siswa menanam bibit bakau di tepi pantai agar ekosistem pesisir tetap lestari dan mampu menahan abrasi gelombang laut.',
    correct: 'Tetap terjaga keadaan aslinya dan tidak rusak',
    distractors: [
      'Berubah cepat menjadi kawasan pabrik',
      'Tenggelam oleh air pasang',
      'Kosong tanpa tumbuhan sama sekali',
    ],
    explanation: 'Lestari menggambarkan kondisi alam yang terpelihara dan terus bertahan baik.',
  },
  {
    code: 'TP-005',
    difficulty: 'Pemula',
    targetWord: 'antusias',
    paragraph:
      'Begitu bel tanda pameran buku berbunyi, para siswa melangkah masuk dengan antusias menuju stan novel remaja dan ensiklopedia bergambar.',
    correct: 'Penuh semangat, bergairah, dan berkeinginan kuat',
    distractors: [
      'Merasa terpaksa dan mengantuk',
      'Berjalan lambat tanpa minat',
      'Saling bertengkar memperebutkan kursi',
    ],
    explanation: 'Antusias menandakan kegembiraan serta ketertarikan besar saat menyambut kegiatan.',
  },
  {
    code: 'TP-006',
    difficulty: 'Pemula',
    targetWord: 'disiplin',
    paragraph:
      'Pelatih pramuka selalu menekankan pentingnya sikap disiplin sejak dini. Seluruh regu belajar datang tepat waktu dan merapikan perlengkapan sendiri.',
    correct: 'Kepatuhan serta ketertiban mengikuti aturan dan waktu',
    distractors: [
      'Kebiasaan datang sesuka hati',
      'Keengganan bekerja dalam regu',
      'Ketakutan mencoba keterampilan baru',
    ],
    explanation: 'Disiplin terlihat dari ketepatan waktu dan keteraturan menjalankan tanggung jawab.',
  },
  {
    code: 'TP-007',
    difficulty: 'Pemula',
    targetWord: 'harmoni',
    paragraph:
      'Meski berasal dari latar belakang suku dan bahasa daerah yang berbeda, warga komplek hidup dalam harmoni yang hangat setiap hari.',
    correct: 'Keselarasan, kerukunan, dan kedamaian hidup bersama',
    distractors: [
      'Perselisihan batas pekarangan rumah',
      'Kebisingan lalu lintas pagi hari',
      'Perubahan jadwal kerja bakti',
    ],
    explanation: 'Harmoni menunjuk pada suasana serasi dan rukun di tengah keberagaman.',
  },
  {
    code: 'TP-008',
    difficulty: 'Pemula',
    targetWord: 'mandiri',
    paragraph:
      'Setelah berlatih selama satu semester, siswa kelas enam kini mampu menyiapkan perlengkapan praktik IPA secara mandiri tanpa terus-menerus dibantu orang tua.',
    correct: 'Mampu mengurus dan mengerjakan sendiri tanpa bergantung orang lain',
    distractors: [
      'Menolak bekerja sama dalam kelompok belajar',
      'Selalu menunda pekerjaan rumah',
      'Meminta teman menggantikan ujian',
    ],
    explanation: 'Mandiri menggambarkan kemampuan berdiri sendiri dan bertanggung jawab atas tugasnya.',
  },
  {
    code: 'TP-009',
    difficulty: 'Pemula',
    targetWord: 'literasi',
    paragraph:
      'Program pojok baca di ruang tunggu puskesmas bertujuan menumbuhkan budaya literasi keluarga sambil menunggu antrean pemeriksaan kesehatan.',
    correct: 'Kebiasaan serta kecakapan membaca dan memahami informasi',
    distractors: [
      'Teknik meracik obat tradisional',
      'Pendaftaran antrean pasien baru',
      'Pemasangan rambu lalu lintas kota',
    ],
    explanation: 'Literasi berhubungan erat dengan minat baca dan pemahaman teks.',
  },
  {
    code: 'TP-010',
    difficulty: 'Pemula',
    targetWord: 'inspirasi',
    paragraph:
      'Kisah perjuangan nelayan desa menanam ratusan pohon mangrove menjadi inspirasi bagi pelajar kota untuk menggelar kampanye peduli laut.',
    correct: 'Ilham atau gagasan yang mendorong orang lain ikut berkarya baik',
    distractors: [
      'Larangan berkunjung ke daerah pesisir',
      'Laporan kerusakan perahu motor',
      'Daftar harga hasil tangkapan ikan',
    ],
    explanation: 'Inspirasi adalah dorongan batin dan gagasan positif yang menular kepada orang lain.',
  },
  {
    code: 'TP-011',
    difficulty: 'Pemula',
    targetWord: 'teliti',
    paragraph:
      'Sebelum menyerahkan lembar jawaban ujian Bahasa Indonesia, Siska memeriksa kembali setiap tanda baca dan ejaan kata dengan teliti.',
    correct: 'Cermat, saksama, dan hati-hati memeriksa setiap rincian',
    distractors: [
      'Tergesa-gesa tanpa membaca ulang',
      'Acuh tak acuh terhadap kesalahan ejaan',
      'Menebak jawaban secara acak',
    ],
    explanation: 'Teliti berarti memperhatikan detail secara cermat untuk menghindari kekeliruan.',
  },
  {
    code: 'TP-012',
    difficulty: 'Pemula',
    targetWord: 'toleransi',
    paragraph:
      'Ketika tetangganya merayakan hari besar keagamaan, keluarga Pak Budi membantu menjaga ketenangan lingkungan sebagai wujud nyata toleransi.',
    correct: 'Sikap menghormati dan menenggang perbedaan keyakinan atau kebiasaan',
    distractors: [
      'Pemaksaan kebiasaan sendiri kepada tetangga',
      'Penutupan jalan tanpa izin warga',
      'Sikap mengabaikan tamu yang berkunjung',
    ],
    explanation: 'Toleransi memperkuat kerukunan sosial melalui penghormatan terhadap sesama.',
  },
  {
    code: 'TP-013',
    difficulty: 'Pemula',
    targetWord: 'solusi',
    paragraph:
      'Untuk mengatasi genangan air saat hujan deras, karang taruna dan warga sepakat mencari solusi bersama dengan membuat lubang resapan biopori.',
    correct: 'Jalan keluar atau penyelesaian konkret atas suatu persoalan',
    distractors: [
      'Alasan untuk saling menyalahkan',
      'Pemicu banjir susulan di kampung',
      'Catatan iuran bulanan keamanan',
    ],
    explanation: 'Solusi adalah tindakan pemecahan masalah yang dapat dilaksanakan.',
  },
  {
    code: 'TP-014',
    difficulty: 'Pemula',
    targetWord: 'pustaka',
    paragraph:
      'Di sudut ruang kerja kakek, tersimpan rapi ratusan pustaka sastra lama yang mengisahkan kearifan lokal berbagai daerah Nusantara.',
    correct: 'Buku atau kitab berisi karya tulis dan pengetahuan',
    distractors: [
      'Perabot kayu jati ruang makan',
      'Benda antik berbahan perak murni',
      'Alat berkebun di halaman belakang',
    ],
    explanation: 'Pustaka merujuk pada buku atau koleksi bacaan tertulis.',
  },
  {
    code: 'TP-015',
    difficulty: 'Pemula',
    targetWord: 'faedah',
    paragraph:
      'Membiasakan diri mencatat kosakata sulit setiap hari memberi faedah besar bagi siswa ketika harus menyusun karangan ilmiah.',
    correct: 'Manfaat atau kegunaan nyata yang diperoleh',
    distractors: [
      'Kerugian waktu bermain bersama teman',
      'Beban tambahan di luar kemampuan',
      'Hukuman atas keterlambatan masuk kelas',
    ],
    explanation: 'Faedah bersinonim dengan guna, maslahat, dan manfaat.',
  },
  {
    code: 'TP-016',
    difficulty: 'Pemula',
    targetWord: 'empati',
    paragraph:
      'Saat melihat temannya kesulitan membawa tumpukan buku perpustakaan, Lani segera menawarkan bantuan karena didorong rasa empati.',
    correct: 'Kepekaan memahami kesulitan dan perasaan orang lain',
    distractors: [
      'Keinginan mendapatkan nilai tambahan',
      'Rasa iri terhadap teman sekelas',
      'Ketakutan ditegur penjaga sekolah',
    ],
    explanation: 'Empati membuat seseorang peduli dan terdorong membantu sesama.',
  },
  {
    code: 'TP-017',
    difficulty: 'Pemula',
    targetWord: 'dialog',
    paragraph:
      'Pembina OSIS membuka ruang dialog terbuka dengan perwakilan kelas agar seluruh usulan kegiatan sekolah dapat dibahas bersama.',
    correct: 'Percakapan atau tukar pendapat dua arah untuk saling memahami',
    distractors: [
      'Pengumuman sepihak melalui pengeras suara',
      'Larangan menyampaikan usulan acara',
      'Surat teguran pelanggaran tata tertib',
    ],
    explanation: 'Dialog menekankan komunikasi timbal balik yang setara.',
  },
  {
    code: 'TP-018',
    difficulty: 'Pemula',
    targetWord: 'aspirasi',
    paragraph:
      'Melalui kotak saran sekolah, para murid menyampaikan aspirasi mereka agar lapangan olahraga dilengkapi pencahayaan dan tempat teduh.',
    correct: 'Harapan, keinginan, atau usulan perbaikan untuk masa depan',
    distractors: [
      'Keluhan tanpa dasar kenyataan',
      'Daftar nama pemain tim basket',
      'Jadwal ujian akhir semester',
    ],
    explanation: 'Aspirasi adalah cita-cita atau usulan harapan yang disampaikan kepada pengambil keputusan.',
  },
  {
    code: 'TP-019',
    difficulty: 'Pemula',
    targetWord: 'kualitas',
    paragraph:
      'Pabrik kertas daur ulang itu terus menguji kualitas lembaran buku tulis produksinya agar tetap halus, kuat, dan nyaman ditulis.',
    correct: 'Tingkat mutu atau keunggulan suatu produk',
    distractors: [
      'Jumlah truk pengangkut harian',
      'Warna cat dinding gudang kertas',
      'Jarak tempuh pengiriman antarkota',
    ],
    explanation: 'Kualitas merujuk pada mutu atau derajat kebaikan barang maupun jasa.',
  },
  {
    code: 'TP-020',
    difficulty: 'Pemula',
    targetWord: 'inovasi',
    paragraph:
      'Siswa SMK berhasil menciptakan inovasi kompor hemat energi berbahan briket sekam padi yang ramah lingkungan.',
    correct: 'Pembaruan atau temuan baru yang memecahkan masalah secara lebih baik',
    distractors: [
      'Pengulangan cara lama tanpa perbaikan',
      'Pembelian alat bekas dari luar negeri',
      'Penutupan bengkel praktik siswa',
    ],
    explanation: 'Inovasi menciptakan gagasan atau alat baru yang lebih bermanfaat.',
  },

  // MENENGAH (20)
  {
    code: 'TP-021',
    difficulty: 'Menengah',
    targetWord: 'kronologi',
    paragraph:
      'Untuk memahami latar belakang berdirinya taman bacaan kota, tim dokumentasi menyusun kronologi sejak gagasan awal tahun 2018 hingga peresmiannya pada 2022.',
    correct: 'Urutan waktu terjadinya peristiwa dari awal hingga akhir',
    distractors: [
      'Daftar nama donatur buku',
      'Anggaran biaya pembangunan gedung',
      'Gaya bahasa kiasan dalam pidato',
    ],
    explanation: 'Kronologi menunjukkan susunan kejadian secara berurutan berdasarkan garis waktu.',
  },
  {
    code: 'TP-022',
    difficulty: 'Menengah',
    targetWord: 'kredibel',
    paragraph:
      'Dalam menyusun makalah ekonomi, mahasiswa disarankan merujuk data badan statistik resmi karena sumber tersebut kredibel dan teruji metodenya.',
    correct: 'Dapat dipercaya keabsahan dan keandalannya berdasarkan bukti sahih',
    distractors: [
      'Mudah diubah mengikuti opini pembaca',
      'Disusun tanpa metode ilmiah yang jelas',
      'Bersifat hiburan ringan semata',
    ],
    explanation: 'Sumber kredibel memiliki reputasi akurasi dan metodologi yang dapat dipertanggungjawabkan.',
  },
  {
    code: 'TP-023',
    difficulty: 'Menengah',
    targetWord: 'ekosistem',
    paragraph:
      'Kerusakan hutan bakau di muara sungai langsung mengguncang ekosistem pesisir karena kepiting, ikan kecil, dan burung air kehilangan tempat berlindung.',
    correct: 'Kesatuan hubungan timbal balik makhluk hidup dengan lingkungan alaminya',
    distractors: [
      'Alat penunjuk ketinggian gelombang pasang',
      'Kebijakan tarif pelabuhan niaga',
      'Struktur bangunan dermaga beton',
    ],
    explanation: 'Ekosistem mencakup keterkaitan erat antarspesies dan habitat tempat tinggalnya.',
  },
  {
    code: 'TP-024',
    difficulty: 'Menengah',
    targetWord: 'efisiensi',
    paragraph:
      'Penerapan katalog digital di perpustakaan daerah meningkatkan efisiensi waktu pelayanan sehingga pengunjung dapat menemukan letak buku dalam hitungan detik.',
    correct: 'Ketepatan cara kerja yang menghemat waktu, tenaga, dan biaya',
    distractors: [
      'Penambahan prosedur antrean agar lebih panjang',
      'Pemborosan kertas formulir peminjaman',
      'Pengurangan jumlah koleksi buku fiksi',
    ],
    explanation: 'Efisiensi mengukur pencapaian hasil optimal dengan pengorbanan sumber daya minimal.',
  },
  {
    code: 'TP-025',
    difficulty: 'Menengah',
    targetWord: 'perspektif',
    paragraph:
      'Membaca catatan harian warga biasa memberi sejarawan perspektif baru dalam memahami dampak sosial pembangunan jalur kereta api pada awal abad ke-20.',
    correct: 'Sudut pandang tertentu dalam menafsirkan suatu peristiwa atau masalah',
    distractors: [
      'Daftar tarif karcis penumpang kereta',
      'Gambar teknik mesin lokomotif uap',
      'Panjang keseluruhan rel antarprovinsi',
    ],
    explanation: 'Perspektif menentukan dari sudut mana suatu realitas diamati dan dimaknai.',
  },
  {
    code: 'TP-026',
    difficulty: 'Menengah',
    targetWord: 'konservasi',
    paragraph:
      'Kawasan hutan lindung di lereng gunung itu ditetapkan sebagai zona konservasi guna menyelamatkan anggrek langka dan menjaga cadangan mata air desa.',
    correct: 'Pemeliharaan dan perlindungan alam agar tetap lestari dan tidak punah',
    distractors: [
      'Penebangan kayu secara besar-besaran',
      'Pembangunan pusat perbelanjaan modern',
      'Pembukaan lahan tambang batu bara',
    ],
    explanation: 'Konservasi melindungi keanekaragaman hayati dan daya dukung lingkungan.',
  },
  {
    code: 'TP-027',
    difficulty: 'Menengah',
    targetWord: 'objektif',
    paragraph:
      'Juri lomba karya tulis ilmiah harus bersikap objektif, yakni menilai naskah semata-mata berdasarkan ketajaman analisis dan validitas data.',
    correct: 'Adil berdasarkan kenyataan dan bukti terukur tanpa prasangka pribadi',
    distractors: [
      'Memenangkan peserta dari sekolah sendiri',
      'Mengubah nilai karena faktor kedekatan',
      'Mengabaikan bukti penelitian lapangan',
    ],
    explanation: 'Penilaian objektif berpatokan pada kriteria sahih dan fakta terukur.',
  },
  {
    code: 'TP-028',
    difficulty: 'Menengah',
    targetWord: 'elaborasi',
    paragraph:
      'Tulisan opini itu masih terasa terlalu singkat sehingga editor meminta penulis menambahkan elaborasi berupa contoh konkret dan data statistik pendukung.',
    correct: 'Pengembangan atau penjelasan gagasan secara lebih rinci dan cermat',
    distractors: [
      'Penghapusan seluruh paragraf isi',
      'Penggantian judul menjadi satu kata saja',
      'Pemotongan kalimat pembuka artikel',
    ],
    explanation: 'Elaborasi memperdalam dan memperjelas pokok pikiran dengan rincian bukti.',
  },
  {
    code: 'TP-029',
    difficulty: 'Menengah',
    targetWord: 'relevan',
    paragraph:
      'Dalam diskusi membahas penanggulangan sampah plastik, usulan penggunaan wadah guna ulang dinilai sangat relevan dan mudah diterapkan sekolah.',
    correct: 'Berkaitan langsung dan selaras dengan topik yang sedang dibahas',
    distractors: [
      'Menyimpang jauh dari tema pembahasan',
      'Sudah usang dan mustahil dilaksanakan',
      'Bertentangan dengan tujuan pengurangan sampah',
    ],
    explanation: 'Relevan bermakna berhubungan erat serta sesuai dengan konteks persoalan.',
  },
  {
    code: 'TP-030',
    difficulty: 'Menengah',
    targetWord: 'implikasi',
    paragraph:
      'Perubahan jam operasional angkutan umum pada akhir pekan membawa implikasi positif bagi meningkatnya kunjungan warga ke museum kota.',
    correct: 'Dampak, akibat langsung, atau keterkaitan konsekuensi dari suatu kebijakan',
    distractors: [
      'Pembatalan rencana pembangunan halte baru',
      'Kerusakan mesin kendaraan operasional',
      'Penghentian rute perjalanan malam',
    ],
    explanation: 'Implikasi menunjukkan konsekuensi atau pengaruh nyata yang mengikuti suatu tindakan.',
  },
  {
    code: 'TP-031',
    difficulty: 'Menengah',
    targetWord: 'kolaborasi',
    paragraph:
      'Pementasan teater sejarah itu merupakan hasil kolaborasi antara sanggar sastra, orkestra sekolah, dan kelompok perancang tata cahaya.',
    correct: 'Kerja sama terpadu antarberbagai pihak untuk melahirkan karya bersama',
    distractors: [
      'Persaingan memperebutkan panggung utama',
      'Penampilan tunggal tanpa dukungan teknis',
      'Pembubaran panitia pertunjukan seni',
    ],
    explanation: 'Kolaborasi memadukan peran lintas keahlian menuju pencapaian bersama.',
  },
  {
    code: 'TP-032',
    difficulty: 'Menengah',
    targetWord: 'validitas',
    paragraph:
      'Tim penguji mengaudit kuesioner penelitian guna memastikan validitas setiap butir pertanyaan sebelum disebarkan kepada responden.',
    correct: 'Kesahihan atau ketepatan instrumen mengukur hal yang seharusnya diukur',
    distractors: [
      'Keindahan jenis huruf pada kertas formulir',
      'Ketebalan amplop pengiriman kuesioner',
      'Kecepatan mengetik ulang jawaban responden',
    ],
    explanation: 'Validitas menjamin kebenaran ilmiah alat ukur dan kesesuaian bukti.',
  },
  {
    code: 'TP-033',
    difficulty: 'Menengah',
    targetWord: 'hipotesis',
    paragraph:
      'Peneliti merumuskan hipotesis bahwa pencahayaan biru pada malam hari dapat memengaruhi ritme pembungaan tanaman hias tertentu.',
    correct: 'Dugaan ilmiah sementara yang harus diuji melalui eksperimen',
    distractors: [
      'Fakta mutlak yang tidak memerlukan pengujian',
      'Daftar nama penjual bunga di pasar',
      'Riwayat pendidikan kepala laboratorium',
    ],
    explanation: 'Hipotesis berfungsi sebagai jawaban sementara yang memandu penelitian.',
  },
  {
    code: 'TP-034',
    difficulty: 'Menengah',
    targetWord: 'transparansi',
    paragraph:
      'Komite sekolah menerbitkan laporan dana pembangunan aula secara berkala di papan informasi demi menjaga transparansi kepada orang tua murid.',
    correct: 'Keterbukaan pengelolaan informasi yang dapat diperiksa publik',
    distractors: [
      'Penyembunyian kwitansi pembelian bahan',
      'Pembatasan hak bertanya wali murid',
      'Penundaan laporan keuangan tanpa alasan',
    ],
    explanation: 'Transparansi mencegah kesalahpahaman dan menumbuhkan kepercayaan.',
  },
  {
    code: 'TP-035',
    difficulty: 'Menengah',
    targetWord: 'bibliografi',
    paragraph:
      'Saat mencari buku langka tentang sejarah pers Indonesia, mahasiswa menelusuri bibliografi terbitan awal abad ke-20 di ruang arsip nasional.',
    correct: 'Daftar terstruktur buku atau tulisan rujukan mengenai bidang tertentu',
    distractors: [
      'Mesin cetak koran bertenaga uap',
      'Rekaman pidato radio masa lampau',
      'Biaya langganan majalah mingguan',
    ],
    explanation: 'Bibliografi membantu peneliti melacak identitas dan keberadaan sumber pustaka.',
  },
  {
    code: 'TP-036',
    difficulty: 'Menengah',
    targetWord: 'integrasi',
    paragraph:
      'Pemerintah kota melakukan integrasi jadwal antara kereta komuter dan bus pengumpan agar penumpang dapat berpindah moda tanpa menunggu lama.',
    correct: 'Pemaduan sistem berbeda menjadi satu kesatuan yang saling tersambung',
    distractors: [
      'Pemutusan jalur bus dari stasiun kereta',
      'Penghapusan seluruh rute transportasi malam',
      'Penambahan tarif ganda untuk setiap pindah moda',
    ],
    explanation: 'Integrasi menyatukan komponen terpisah agar bekerja selaras.',
  },
  {
    code: 'TP-037',
    difficulty: 'Menengah',
    targetWord: 'akurat',
    paragraph:
      'Prakiraan curah hujan yang akurat membantu petani menentukan jadwal tanam padi paling aman di awal musim penghujan.',
    correct: 'Tepat benar, cermat, dan sangat mendekati kenyataan sebenarnya',
    distractors: [
      'Tebakan kasar tanpa alat pengukur cuaca',
      'Informasi yang berubah setiap lima menit tanpa data',
      'Cerita rakyat turun-temurun tanpa pengamatan',
    ],
    explanation: 'Akurat menunjukkan tingkat ketepatan pengukuran atau perkiraan.',
  },
  {
    code: 'TP-038',
    difficulty: 'Menengah',
    targetWord: 'katalis',
    paragraph:
      'Pembangunan jaringan internet cepat di sekolah kejuruan terbukti menjadi katalis munculnya berbagai usaha kreatif pelajar daerah.',
    correct: 'Unsur pemicu dan pemacu yang mempercepat terjadinya perubahan positif',
    distractors: [
      'Penghambat utama kreativitas pelajar',
      'Biaya tambahan yang memberatkan warga',
      'Perangkat penyimpan daya listrik cadangan',
    ],
    explanation: 'Secara kiasan, katalis berarti pemacu yang mempercepat kemajuan.',
  },
  {
    code: 'TP-039',
    difficulty: 'Menengah',
    targetWord: 'estetika',
    paragraph:
      'Arsitek taman kota memadukan batu alam, kolam teratai, dan pohon tabebuya demi menghadirkan estetika ruang publik yang menenangkan warga.',
    correct: 'Nilai keindahan dan keserasian tata rupa yang menyenangkan rasa',
    distractors: [
      'Ketinggian pagar pembatas taman',
      'Anggaran pemeliharaan pompa air',
      'Kepadatan arus kendaraan di bundaran',
    ],
    explanation: 'Estetika berkaitan erat dengan keindahan visual serta rasa seni.',
  },
  {
    code: 'TP-040',
    difficulty: 'Menengah',
    targetWord: 'eksplisit',
    paragraph:
      'Agar tidak memicu salah paham saat pendaftaran lomba, panitia menuliskan batas usia peserta secara eksplisit di halaman pertama panduan.',
    correct: 'Dinyatakan secara terang, tegas, dan gamblang tanpa perlu diterka',
    distractors: [
      'Disembunyikan di catatan kaki kecil',
      'Diungkapkan memakai sindiran tersirat',
      'Dihapus dari seluruh dokumen resmi',
    ],
    explanation: 'Eksplisit menegaskan bahwa informasi disampaikan lugas dan jelas.',
  },

  // LANJUTAN (20)
  {
    code: 'TP-041',
    difficulty: 'Lanjutan',
    targetWord: 'dedikasi',
    paragraph:
      'Selama dua puluh tahun mengajar di wilayah kepulauan, Ibu Sari menunjukkan dedikasi luar biasa demi memastikan anak-anak tetap menguasai kemampuan literasi dasar.',
    correct: 'Pengorbanan tenaga, pikiran, dan waktu sebagai bentuk pengabdian tulus',
    distractors: [
      'Keinginan pindah cepat ke kota besar',
      'Kewajiban membayar pajak daerah',
      'Teknik mencetak buku pelajaran sekolah',
    ],
    explanation: 'Dedikasi menggambarkan pengabdian tulus yang konsisten dalam jangka panjang.',
  },
  {
    code: 'TP-042',
    difficulty: 'Lanjutan',
    targetWord: 'paradigma',
    paragraph:
      'Pergeseran dari hafalan menuju pembelajaran berbasis pemecahan masalah menandai lahirnya paradigma baru dalam pendidikan abad ke-21.',
    correct: 'Kerangka berpikir dan pola pandang mendasar suatu bidang keilmuan',
    distractors: [
      'Daftar harga buku cetak pelajaran',
      'Jadwal ujian tulis akhir semester',
      'Ukuran ruang kelas standar nasional',
    ],
    explanation: 'Paradigma adalah model cara pandang mendasar yang membimbing praktik.',
  },
  {
    code: 'TP-043',
    difficulty: 'Lanjutan',
    targetWord: 'resiliensi',
    paragraph:
      'Meski usaha kerajinan bambu sempat lumpuh akibat gempa, para perajin desa menampilkan resiliensi tinggi dengan cepat berinovasi memasarkan produk secara daring.',
    correct: 'Ketangguhan atau daya lenting untuk pulih dan bangkit kembali dari krisis',
    distractors: [
      'Keputusan menghentikan seluruh usaha selamanya',
      'Kebiasaan menunggu bantuan tanpa berusaha',
      'Persaingan tidak sehat antarperajin',
    ],
    explanation: 'Resiliensi mencerminkan kemampuan bertahan, beradaptasi, dan bangkit pascakerusakan.',
  },
  {
    code: 'TP-044',
    difficulty: 'Lanjutan',
    targetWord: 'anakronisme',
    paragraph:
      'Kritikus film langsung mencatat adanya anakronisme ketika prajurit kerajaan abad ke-14 dalam adegan perang itu tampak mengenakan jam tangan digital.',
    correct: 'Penempatan benda atau peristiwa pada kurun zaman yang tidak sesuai masanya',
    distractors: [
      'Kesesuaian sempurna tata busana kerajaan kuno',
      'Teknik pencahayaan dramatis dalam studio',
      'Kualitas suara musik pengiring tradisional',
    ],
    explanation: 'Anakronisme muncul bila unsur dari era lain terselip pada latar sejarah yang keliru.',
  },
  {
    code: 'TP-045',
    difficulty: 'Lanjutan',
    targetWord: 'akuntabilitas',
    paragraph:
      'Publikasi rincian penggunaan dana riset berikut hasil pengujiannya memperkuat akuntabilitas universitas di hadapan masyarakat penyandang dana.',
    correct: 'Keadaan dapat dipertanggungjawabkan secara transparan, hukum, dan kinerja',
    distractors: [
      'Hak menolak seluruh pemeriksaan anggaran',
      'Kebebasan menggunakan dana tanpa laporan',
      'Penghapusan arsip catatan transaksi',
    ],
    explanation: 'Akuntabilitas menuntut kejelasan pertanggungjawaban atas amanah yang diemban.',
  },
  {
    code: 'TP-046',
    difficulty: 'Lanjutan',
    targetWord: 'eklektik',
    paragraph:
      'Gaya penulisan sastrawan tersebut bersifat eklektik karena ia memadukan kelembutan pantun Melayu, struktur esai modern, dan kekayaan ungkapan daerah.',
    correct: 'Memilih dan meramu unsur terbaik dari berbagai tradisi atau aliran berbeda',
    distractors: [
      'Hanya meniru satu gaya penulisan baku secara kaku',
      'Menolak seluruh kosakata serapan maupun daerah',
      'Menulis kalimat amat pendek tanpa majas',
    ],
    explanation: 'Pendekatan eklektik menggabungkan kelebihan dari beraneka sumber menjadi karya utuh.',
  },
  {
    code: 'TP-047',
    difficulty: 'Lanjutan',
    targetWord: 'mitigasi',
    paragraph:
      'Pembangunan sabuk hijau bakau dan jalur evakuasi bertanda jelas menjadi bagian tak terpisahkan dari strategi mitigasi bencana tsunami daerah pesisir.',
    correct: 'Upaya terencana untuk mengurangi risiko dan dampak buruk sebelum bencana terjadi',
    distractors: [
      'Penghitungan nilai kerugian setelah musibah usai',
      'Pembiaran kawasan rawan tanpa rambu peringatan',
      'Pembangunan perumahan tepat di bibir tebing rapuh',
    ],
    explanation: 'Mitigasi bertujuan menekan risiko korban maupun kerusakan melalui kesiapsiagaan.',
  },
  {
    code: 'TP-048',
    difficulty: 'Lanjutan',
    targetWord: 'anomali',
    paragraph:
      'Ahli oseanografi meneliti anomali suhu permukaan laut Samudra Hindia yang tetap hangat jauh melampaui pola rata-rata tiga dekade terakhir.',
    correct: 'Penyimpangan mencolok dari pola normal atau keadaan yang lazim terjadi',
    distractors: [
      'Kestabilan suhu air laut sepanjang tahun',
      'Keseragaman hasil pengukuran harian',
      'Pergantian musim kemarau tepat pada jadwal',
    ],
    explanation: 'Anomali menandai fenomena yang menyimpang dari kebiasaan statistik normal.',
  },
  {
    code: 'TP-049',
    difficulty: 'Lanjutan',
    targetWord: 'ambivalensi',
    paragraph:
      'Novel itu menggambarkan ambivalensi tokoh utama yang di satu sisi ingin merantau mengejar gelar doktor, tetapi di sisi lain berat meninggalkan kebun teh warisan ayahnya.',
    correct: 'Kondisi batin yang mengalami dua sikap atau perasaan bertentangan sekaligus',
    distractors: [
      'Keyakinan tunggal tanpa keraguan sedikit pun',
      'Kegembiraan penuh tanpa beban pikiran',
      'Ketidaktahuan total atas pilihan hidupnya',
    ],
    explanation: 'Ambivalensi muncul ketika dorongan ingin menerima dan menolak hadir bersamaan.',
  },
  {
    code: 'TP-050',
    difficulty: 'Lanjutan',
    targetWord: 'sintesis',
    paragraph:
      'Setelah membandingkan temuan lapangan di lima kota, peneliti menyusun sintesis kebijakan transportasi ramah pejalan kaki yang dapat diterapkan di seluruh kabupaten.',
    correct: 'Paduan berbagai unsur atau temuan berbeda menjadi gagasan kesatuan utuh',
    distractors: [
      'Pemecahan data menjadi potongan terpisah',
      'Penghapusan catatan wawancara lapangan',
      'Penundaan penerbitan laporan penelitian',
    ],
    explanation: 'Sintesis menyatukan gagasan parsial menjadi rumusan konsep terpadu.',
  },
  {
    code: 'TP-051',
    difficulty: 'Lanjutan',
    targetWord: 'diskursus',
    paragraph:
      'Penerbitan antologi esai kebudayaan tersebut memicu diskursus mendalam di berbagai kampus mengenai pelestarian bahasa ibu di era kecerdasan buatan.',
    correct: 'Wacana atau pembahasan intelektual yang terstruktur dan berkelanjutan',
    distractors: [
      'Obrolan ringan tanpa topik tertentu',
      'Pelarangan penerbitan buku daerah',
      'Kerusakan mesin cetak percetakan kampus',
    ],
    explanation: 'Diskursus merupakan pertukaran gagasan ilmiah maupun kritis di ruang publik.',
  },
  {
    code: 'TP-052',
    difficulty: 'Lanjutan',
    targetWord: 'egaliter',
    paragraph:
      'Komunitas baca itu menerapkan tata kelola egaliter; pelajar SMP maupun profesor emeritus mendapat kesempatan berbicara dan mengusulkan buku pilihan yang setara.',
    correct: 'Bersifat menjunjung kesetaraan derajat serta hak tanpa membeda-bedakan status',
    distractors: [
      'Membatasi hak suara hanya untuk pengurus senior',
      'Mengutamakan gelar akademik di atas pendapat logis',
      'Menutup keanggotaan bagi pelajar pemula',
    ],
    explanation: 'Prinsip egaliter menempatkan seluruh anggota pada kedudukan yang setara.',
  },
  {
    code: 'TP-053',
    difficulty: 'Lanjutan',
    targetWord: 'hegemoni',
    paragraph:
      'Selama berabad-abad, jalur pelayaran rempah membentuk hegemoni dagang yang membuat bahasa pengantar niaga di pelabuhan utama memengaruhi kosakata setempat.',
    correct: 'Dominasi pengaruh kepemimpinan ekonomi, politik, atau budaya atas pihak lain',
    distractors: [
      'Isolasi total antarbandar pelabuhan',
      'Penurunan volume perdagangan rempah',
      'Kesetaraan mutlak tanpa pengaruh budaya',
    ],
    explanation: 'Hegemoni menggambarkan kekuatan pengaruh dominan yang diterima luas.',
  },
  {
    code: 'TP-054',
    difficulty: 'Lanjutan',
    targetWord: 'pragmatis',
    paragraph:
      'Dalam kondisi keterbatasan waktu perbaikan jembatan darurat, tim insinyur memilih solusi pragmatis menggunakan rangka baja modular yang cepat terpasang dan aman.',
    correct: 'Berorientasi pada kepraktisan dan hasil nyata yang langsung dapat dimanfaatkan',
    distractors: [
      'Berdebat teoretis berbulan-bulan tanpa tindakan',
      'Menolak alat bantu modern demi alasan estetika',
      'Memilih rancangan rumit yang mustahil selesai tepat waktu',
    ],
    explanation: 'Sikap pragmatis mengutamakan langkah praktis yang terbukti efektif di lapangan.',
  },
  {
    code: 'TP-055',
    difficulty: 'Lanjutan',
    targetWord: 'afirmasi',
    paragraph:
      'Kebijakan kuota beasiswa afirmasi bagi siswa daerah terpencil memberi pengakuan dan dukungan nyata agar mereka memperoleh akses pendidikan setara.',
    correct: 'Peneguhan, pengakuan positif, atau dukungan penguat bagi pihak yang membutuhkan',
    distractors: [
      'Penolakan terhadap pendaftar dari luar kota',
      'Penghapusan seluruh program bantuan pendidikan',
      'Pembatasan jurusan kuliah bagi pelajar daerah',
    ],
    explanation: 'Afirmasi berarti penegasan dukungan positif untuk membuka kesempatan setara.',
  },
  {
    code: 'TP-056',
    difficulty: 'Lanjutan',
    targetWord: 'semantik',
    paragraph:
      'Ahli semantik menelaah bagaimana kata "canggih" dahulu bermakna banyak bicara atau bawel, lalu bergeser dalam bahasa modern menjadi serba mutakhir berteknologi tinggi.',
    correct: 'Ilmu bahasa yang mengkaji makna kata serta pergeseran artinya',
    distractors: [
      'Ilmu yang mengukur kecepatan suara di udara',
      'Teknik menyusun rak buku perpustakaan kota',
      'Aturan penulisan angka romawi pada undang-undang',
    ],
    explanation: 'Semantik membahas struktur dan dinamika makna kata sepanjang waktu.',
  },
  {
    code: 'TP-057',
    difficulty: 'Lanjutan',
    targetWord: 'retorika',
    paragraph:
      'Orasi ilmiah rektor baru tidak hanya berisi angka statistik kering, tetapi memancarkan retorika elegan yang mampu membangkitkan tekad riset para dosen muda.',
    correct: 'Seni berbahasa efektif dan meyakinkan untuk menggugah pendengar',
    distractors: [
      'Kumpulan tabel angka keuangan tahunan',
      'Ketakutan tampil berbicara di depan umum',
      'Daftar istilah teknis permesinan berat',
    ],
    explanation: 'Retorika memadukan ketepatan argumen dengan gaya bahasa persuasif.',
  },
  {
    code: 'TP-058',
    difficulty: 'Lanjutan',
    targetWord: 'koheren',
    paragraph:
      'Meskipun artikel ilmiah itu ditulis oleh tiga peneliti berbeda, penyuntingan ketat memastikan alur paparannya tetap koheren dari pendahuluan hingga simpulan.',
    correct: 'Tersusun padu, logis, dan saling berhubungan erat antarbagiannya',
    distractors: [
      'Saling bertentangan antarbagian babnya',
      'Berisi kalimat meloncat-loncat tanpa kaitan',
      'Diterbitkan tanpa penyuntingan bahasa',
    ],
    explanation: 'Koheren berarti runtut dan menyatu secara logis dalam satu kesatuan makna.',
  },
  {
    code: 'TP-059',
    difficulty: 'Lanjutan',
    targetWord: 'mumpuni',
    paragraph:
      'Sebagai ahli konservasi naskah kuno yang mumpuni, ia mampu membaca aksara lontar abad ke-16 sekaligus memulihkan serat kertas rapuh tanpa merusak tinta aslinya.',
    correct: 'Sangat cakap, terlatih, dan berkapasitas tinggi menguasai bidangnya',
    distractors: [
      'Baru belajar mengenal huruf dasar',
      'Sering merusak koleksi naskah bersejarah',
      'Ragu mengambil tindakan konservasi',
    ],
    explanation: 'Mumpuni menandai keahlian tinggi yang teruji dalam praktik.',
  },
  {
    code: 'TP-060',
    difficulty: 'Lanjutan',
    targetWord: 'tentatif',
    paragraph:
      'Susunan pembicara kongres bahasa masih bersifat tentatif hingga akhir bulan ini sembari menunggu konfirmasi jadwal penerbangan para narasumber daerah.',
    correct: 'Bersifat sementara dan masih dapat berubah sebelum keputusan final',
    distractors: [
      'Sudah disahkan secara mutlak dan tak bisa diubah',
      'Dibatalkan secara permanen oleh panitia',
      'Dirahasiakan selamanya dari peserta kongres',
    ],
    explanation: 'Tentatif bermakna rancangan sementara yang belum ditetapkan secara final.',
  },
];

export const GAME_08_TEBAK_PARAGRAF_QUESTIONS: GameQuestionFull[] = ITEMS.map((item, idx) => ({
  id: `gq-tp-${idx + 1}`,
  questionCode: item.code,
  gameType: 'tebak_paragraf',
  difficulty: item.difficulty,
  prompt: `Apa makna kata "${item.targetWord}" pada paragraf tersebut?`,
  contextText: item.paragraph,
  highlightedWord: item.targetWord,
  options: rotateOptions(item.correct, item.distractors, idx),
  correctAnswer: item.correct,
  explanation: item.explanation,
  xpReward: item.difficulty === 'Lanjutan' ? 30 : item.difficulty === 'Menengah' ? 25 : 25,
  complexityOrder: idx + 1,
  sourceProvenance: 'editorial_curated',
  isActive: true,
  isPublished: true,
}));
