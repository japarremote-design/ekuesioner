/* =========================================================
   e-Kuesioner — skema pertanyaan
   Sumber: Draft_Kuesioner_revisi.docx (Amirotul Husna, NIM 250811100030)
   Ubah teks/pilihan di file ini saja; tampilan & export Excel ikut otomatis.
   ========================================================= */
(function () {
  // ---------- skala & pilihan bersama ----------
  const FREQ = [['4', '4', '≥4×'], ['3', '3', '2–3×'], ['2', '2', '1×'], ['1', '1', '<1×']];
  const SKT = [['S', 'S', 'Selalu'], ['K', 'K', 'Kadang'], ['T', 'T', 'Tidak pernah']];
  const YT = [['1', 'Ya'], ['0', 'Tidak']];
  const S5 = (lo, hi) => ['1', '2', '3', '4', '5'].map((v) => [v, v]).concat([]).map((o, i) => { o.lo = lo; o.hi = hi; return o; });
  const PENTING = S5('sangat tidak penting', 'sangat penting');
  const PUAS = S5('sangat tidak puas', 'sangat puas');
  const MAMPU = S5('sangat sulit', 'sangat mudah');
  const PERLU = S5('sangat tidak perlu', 'sangat perlu');
  const SCALE_NOTE = {
    penting: '1 sangat tidak penting · 2 tidak penting · 3 cukup penting · 4 penting · 5 sangat penting',
    puas: '1 sangat tidak puas · 2 tidak puas · 3 cukup puas · 4 puas · 5 sangat puas',
    mampu: '1 sangat sulit · 2 sulit · 3 cukup · 4 mudah · 5 sangat mudah',
    perlu: '1 sangat tidak perlu · 2 tidak perlu · 3 cukup perlu · 4 perlu · 5 sangat perlu',
  };
  const LEG_FREQ = 'Frekuensi rata-rata per bulan: 4 = empat kali atau lebih · 3 = dua sampai tiga kali · 2 = sekali · 1 = kurang dari sekali';
  const LEG_BUKTI = 'Bukti: Ya = ada catatan, notulen, daftar hadir, foto, atau pesan tersimpan; Tidak = tidak ada';
  const LEG_SKT = 'S = selalu/rutin · K = kadang-kadang · T = tidak pernah';

  const JK = ['Laki-laki', 'Perempuan'];
  const STATUS = ['PNS', 'PPPK'];
  const JENJANG7 = ['PP Ahli Pertama', 'PP Ahli Muda', 'PP Ahli Madya', 'PP Pemula', 'PP Terampil', 'PP Mahir', 'PP Penyelia'];
  const SKS = ['sering', 'kadang-kadang', 'tidak pernah'];
  const SKT3 = ['selalu', 'kadang-kadang', 'tidak pernah'];
  const JADWAL_RAKOR = ['pekan', 'dua pekan', 'bulan', 'tidak tentu'];
  const RAKOR_IDEAL = ['pekan', 'dua pekan', 'bulan', 'tidak perlu rutin'];
  const BANDING = ['Lebih baik', 'Sama saja', 'Lebih buruk'];
  const ASPEK = [
    ['1', 'Kejelasan arahan'], ['2', 'Frekuensi pembinaan'],
    ['3', 'Kejelasan penilaian kinerja'], ['4', 'Dukungan sarana dan operasional'],
  ];
  const PERAN_ROWS = [
    ['1', 'Menurunkan program kabupaten ke BPP'], ['2', 'Menyusun rencana kerja PPL'],
    ['3', 'Supervisi lapangan PPL'], ['4', 'Memeriksa data dan laporan PPL'],
    ['5', 'Evaluasi capaian dan umpan balik kepada PPL'], ['6', 'Menangani kendala sarana dan beban kerja PPL'],
  ];
  const TOPIK_L = [
    ['L1', 'Pengelolaan lahan kering dan konservasi tanah'],
    ['L2', 'Pengelolaan air dan irigasi (irigasi perpompaan, embung)'],
    ['L3', 'Pemupukan berimbang dan pupuk organik'],
    ['L4', 'Pengendalian hama terpadu dan pengurangan pestisida kimia'],
    ['L5', 'Ketepatan data luas lahan (mis. e-RDKK)'],
    ['L6', 'Adaptasi perubahan iklim (pola tanam, varietas tahan kering)'],
  ];
  const KEMAMPUAN_KOORD = (p) => [
    [p + '-1', 'penguasaan teknis budidaya'], [p + '-2', 'komunikasi'], [p + '-3', 'perencanaan dan manajerial'],
    [p + '-4', 'pengolahan data'], [p + '-5', 'kepemimpinan dan memotivasi'], [p + '-6', 'pemahaman regulasi'],
    [p + '-7', 'pengelolaan lahan dan air'], { v: p + '-8', l: 'lainnya', other: true },
  ];
  const DATA_DIPERIKSA = (p) => [
    [p + '-1', 'LTT'], [p + '-2', 'e-RDKK/luas lahan'], [p + '-3', 'laporan bulanan'], [p + '-4', 'SKP/IKI'],
    [p + '-5', 'data program (CPCL, banpem)'], { v: p + '-6', l: 'lainnya', other: true },
  ];
  const UKURAN_EVAL = (p) => [
    [p + '-1', 'capaian target program'], [p + '-2', 'kelengkapan laporan'], [p + '-3', 'kehadiran/presensi'],
    [p + '-4', 'perubahan di petani/poktan'], [p + '-5', 'penerapan praktik ramah lingkungan'],
    { v: p + '-6', l: 'lainnya', other: true },
  ];
  const AGENDA_BPP = [
    ['B10b-1', 'program/target dari kabupaten'], ['B10b-2', 'pembagian tugas'], ['B10b-3', 'laporan capaian tiap PPL'],
    ['B10b-4', 'masalah lapangan dan pemecahannya'], ['B10b-5', 'pemeriksaan data/laporan'], ['B10b-6', 'materi teknis'],
    ['B10b-7', 'latihan kemampuan PPL (bergiliran menjadi MC, moderator, presentasi, dll.)'],
    ['B10b-8', 'motivasi atau penguatan semangat (misalnya quotes, kisah inspiratif, dll.)'],
    ['B10b-9', 'pengelolaan lahan, air, atau lingkungan'], { v: 'B10b-10', l: 'lainnya', other: true },
  ];
  const WAJIB_CATAT = (p) => [
    [p + '-1', 'daftar hadir'], [p + '-2', 'notulen'], [p + '-3', 'catatan supervisi'], [p + '-4', 'rencana tindak lanjut'],
    [p + '-5', 'foto kegiatan'], { v: p + '-6', l: 'tidak perlu', excl: true },
  ];

  const pelatihanQ = (id) => ({
    type: 'radio', id, label: 'Pernah mengikuti pelatihan kepemimpinan atau manajerial?',
    options: [{ v: '1', l: 'Ya', fields: [{ k: 'txt', ph: 'sebutkan pelatihannya' }] }, ['0', 'Tidak']],
  });
  const tugasTambahanQ = (id) => ({
    type: 'check', id, optional: true, label: 'Tugas tambahan lain (bila ada)',
    options: [['1', 'Koordinator penyuluh Brigade Pangan'], { v: '2', l: 'Lainnya', other: true }],
  });

  // ---------- butir pembinaan 5M (teks berbeda per kuesioner) ----------
  const G = (title, rows) => ({ title, rows });
  const PB_KATIMKER = [
    G('Mengarahkan', [
      ['M1', 'menyampaikan target dan prioritas kerja kepada Koordinator BPP dengan jelas'],
      ['M2', 'menjelaskan petunjuk teknis atau aturan program'],
      ['M3', 'membantu breakdown target kabupaten menjadi rencana kerja BPP'],
      ['M4', 'menyusun atau menyepakati rencana kerja bersama Koordinator BPP']]),
    G('Mendampingi', [
      ['D1', 'turun ke BPP atau ke lapangan bersama Koordinator BPP'],
      ['D2', 'memberi bimbingan teknis atau manajerial'],
      ['D3', 'membantu memecahkan masalah di BPP'],
      ['D4', 'menyediakan waktu bila Koordinator BPP perlu berkonsultasi', { na: ['frek', 'bukti'] }]]),
    G('Memastikan', [
      ['P1', 'memeriksa kebenaran laporan dan data BPP'],
      ['P2', 'melakukan supervisi pelaksanaan kegiatan di BPP'],
      ['P3', 'meluruskan bila ada kekeliruan, lalu membantu memperbaiki']]),
    G('Mengevaluasi', [
      ['E1', 'mengadakan evaluasi capaian BPP secara berkala'],
      ['E2', 'membahas capaian tiap BPP secara khusus dengan koordinatornya'],
      ['E3', 'memberi umpan balik yang jelas'],
      ['E4', 'menyusun tindak lanjut atau rencana perbaikan bersama Koordinator BPP']]),
    G('Memotivasi', [
      ['V1', 'menghargai capaian Koordinator BPP dan BPP'],
      ['V2', 'membantu mengatasi kendala sarana dan operasional BPP'],
      ['V3', 'memperhatikan beban kerja koordinator yang juga memegang wilayah binaan'],
      ['V4', 'mendorong pengembangan diri koordinator (pelatihan, kenaikan jenjang)']]),
  ];
  const PB_DARI_KATIMKER = [
    G('Mengarahkan', [
      ['M1', 'menyampaikan target dan prioritas kerja dengan jelas'],
      ['M2', 'menjelaskan petunjuk teknis atau aturan program'],
      ['M3', 'membantu breakdown target kabupaten menjadi rencana kerja BPP'],
      ['M4', 'menyusun atau menyepakati rencana kerja bersama saya']]),
    G('Mendampingi', [
      ['D1', 'turun ke lapangan atau ke BPP bersama saya'],
      ['D2', 'memberi bimbingan teknis atau manajerial'],
      ['D3', 'membantu memecahkan masalah di BPP'],
      ['D4', 'mudah dihubungi untuk berkonsultasi', { na: ['frek', 'bukti'] }]]),
    G('Memastikan', [
      ['P1', 'memeriksa kebenaran laporan dan data BPP'],
      ['P2', 'melakukan supervisi pelaksanaan kegiatan di BPP'],
      ['P3', 'meluruskan bila ada kekeliruan, lalu membantu memperbaiki']]),
    G('Mengevaluasi', [
      ['E1', 'mengadakan evaluasi capaian BPP secara berkala'],
      ['E2', 'membahas capaian saya dan BPP secara khusus'],
      ['E3', 'memberi umpan balik yang jelas'],
      ['E4', 'menyusun tindak lanjut atau rencana perbaikan bersama saya']]),
    G('Memotivasi', [
      ['V1', 'menghargai capaian saya dan BPP'],
      ['V2', 'membantu mengatasi kendala sarana dan operasional BPP'],
      ['V3', 'memperhatikan beban kerja saya sebagai koordinator sekaligus pemegang wilayah binaan'],
      ['V4', 'mendorong pengembangan diri saya (pelatihan, kenaikan jenjang)']]),
  ];
  const PB_KE_PPL = [
    G('Mengarahkan', [
      ['M1', 'menyampaikan target dan prioritas kerja kepada PPL dengan jelas'],
      ['M2', 'menjelaskan petunjuk teknis atau aturan program'],
      ['M3', 'membantu PPL breakdown target menjadi rencana kerja wilayah binaan'],
      ['M4', 'menyusun atau menyepakati rencana kerja bersama PPL']]),
    G('Mendampingi', [
      ['D1', 'ikut turun ke lapangan bersama PPL'],
      ['D2', 'memberi bimbingan teknis atau berbagi pengetahuan'],
      ['D3', 'membantu PPL memecahkan masalah di lapangan'],
      ['D4', 'menyediakan waktu bila PPL perlu berkonsultasi', { na: ['frek', 'bukti'] }]]),
    G('Memastikan', [
      ['P1', 'memeriksa kebenaran laporan dan data PPL (LTT, e-RDKK, SKP)'],
      ['P2', 'melakukan supervisi kegiatan PPL di lapangan'],
      ['P3', 'meluruskan bila ada kekeliruan, lalu membantu memperbaiki']]),
    G('Mengevaluasi', [
      ['E1', 'mengadakan evaluasi capaian kerja PPL secara berkala'],
      ['E2', 'membahas capaian tiap PPL secara perorangan'],
      ['E3', 'memberi umpan balik atas hasil kerja PPL'],
      ['E4', 'menyusun tindak lanjut atau rencana perbaikan bersama PPL']]),
    G('Memotivasi', [
      ['V1', 'menghargai capaian PPL'],
      ['V2', 'membantu PPL mengatasi kendala sarana dan operasional'],
      ['V3', 'memperhatikan beban kerja dan kesulitan pribadi PPL'],
      ['V4', 'mendorong pengembangan diri PPL']]),
  ];
  const PB_DARI_KOORD = [
    G('Mengarahkan', [
      ['M1', 'menyampaikan target dan prioritas kerja dengan jelas'],
      ['M2', 'menjelaskan petunjuk teknis atau aturan program'],
      ['M3', 'membantu breakdown target menjadi rencana kerja di wilayah binaan saya'],
      ['M4', 'menyusun atau menyepakati rencana kerja bersama saya']]),
    G('Mendampingi', [
      ['D1', 'ikut turun ke lapangan bersama saya'],
      ['D2', 'memberi bimbingan teknis atau berbagi pengetahuan'],
      ['D3', 'membantu memecahkan masalah yang saya hadapi di lapangan'],
      ['D4', 'mudah dihubungi bila saya perlu berkonsultasi', { na: ['frek', 'bukti'] }]]),
    G('Memastikan', [
      ['P1', 'memeriksa kebenaran laporan dan data saya (LTT, e-RDKK, SKP)'],
      ['P2', 'melakukan supervisi kegiatan saya di lapangan'],
      ['P3', 'meluruskan bila ada kekeliruan, lalu membantu memperbaiki']]),
    G('Mengevaluasi', [
      ['E1', 'mengadakan evaluasi capaian kerja secara berkala'],
      ['E2', 'membahas capaian saya secara perorangan'],
      ['E3', 'memberi umpan balik yang jelas atas hasil kerja saya'],
      ['E4', 'menyusun tindak lanjut atau rencana perbaikan bersama saya']]),
    G('Memotivasi', [
      ['V1', 'menghargai capaian kerja saya'],
      ['V2', 'membantu mengatasi kendala sarana dan operasional'],
      ['V3', 'memperhatikan beban kerja dan kesulitan pribadi yang memengaruhi pekerjaan'],
      ['V4', 'mendorong pengembangan diri saya (pelatihan, kenaikan jenjang, berbagi pengalaman)']]),
  ];
  // pilihan "paling perlu diatur dalam SOP" = daftar butir yang sama, berkelompok
  const sopOptions = (pb) => pb.map((g) => ({ group: g.title, options: g.rows.map((r) => [r[0], r[1]]) }));

  // ---------- wadah ----------
  const WADAH_KATIMKER = [
    ['W1', 'Rapat koordinasi (rakor) rutin dengan Koordinator BPP'], ['W2', 'Rapat evaluasi capaian BPP khusus (di luar rakor rutin)'],
    ['W3', 'Kunjungan ke BPP atau ke lapangan'], ['W4', 'Bimbingan atau diskusi perorangan (tatap muka)'],
    ['W5', 'Arahan melalui grup WhatsApp'], ['W6', 'Pesan atau telepon pribadi'],
    ['W7', 'Pelatihan atau berbagi pengetahuan (sesi tersendiri)'], ['W8', 'Arahan tertulis (surat, format, juknis)'],
    ['W9', 'Lainnya', { other: true }],
  ];
  const WADAH_DARI_KATIMKER = [
    ['B1', 'Rapat koordinasi (rakor) rutin dengan para Koordinator BPP'], ['B2', 'Rapat evaluasi capaian BPP khusus (di luar rakor rutin)'],
    ['B3', 'Kunjungan Katimker ke BPP atau ke lapangan'], ['B4', 'Bimbingan atau diskusi perorangan (tatap muka)'],
    ['B5', 'Arahan melalui grup WhatsApp'], ['B6', 'Pesan atau telepon pribadi'],
    ['B7', 'Pelatihan atau berbagi pengetahuan (sesi tersendiri)'], ['B8', 'Arahan tertulis (surat, format, juknis)'],
    ['B9', 'Lainnya', { other: true }],
  ];
  const WADAH_KE_PPL = [
    ['B1', 'Rapat koordinasi (rakor) rutin di BPP'], ['B2', 'Rapat evaluasi capaian kerja PPL khusus (di luar rakor rutin)'],
    ['B3', 'Kunjungan lapangan bersama PPL'], ['B4', 'Bimbingan atau diskusi perorangan (tatap muka)'],
    ['B5', 'Arahan melalui grup WhatsApp'], ['B6', 'Pesan atau telepon pribadi'],
    ['B7', 'Pelatihan internal atau berbagi pengetahuan di BPP (sesi tersendiri)'], ['B8', 'Arahan tertulis (surat, format, juknis)'],
    ['B9', 'Lainnya', { other: true }],
  ];
  const WADAH_PPL = [
    ['B1', 'Rapat koordinasi (rakor) rutin di BPP'], ['B2', 'Rapat evaluasi capaian kerja khusus (di luar rakor rutin)'],
    ['B3', 'Kunjungan lapangan bersama ke petani/poktan'], ['B4', 'Bimbingan atau diskusi perorangan (tatap muka)'],
    ['B5', 'Arahan melalui grup WhatsApp'], ['B6', 'Pesan atau telepon pribadi'],
    ['B7', 'Pelatihan internal atau berbagi pengetahuan di BPP (sesi tersendiri)'], ['B8', 'Arahan tertulis (surat, format, juknis yang dibagikan)'],
    ['B9', 'Lainnya', { other: true }],
  ];
  const wadahCodes = (rows, short) => rows.map((r, i) => [r[0], short[i]]);
  const SHORT_W = ['rakor rutin', 'rapat evaluasi khusus', 'kunjungan BPP/lapangan', 'bimbingan perorangan', 'grup WhatsApp', 'pesan/telepon pribadi', 'pelatihan (sesi tersendiri)', 'arahan tertulis', 'lainnya'];
  const SHORT_B_PPL = ['rakor rutin', 'rapat evaluasi khusus', 'kunjungan lapangan bersama', 'bimbingan perorangan', 'grup WhatsApp', 'pesan/telepon pribadi', 'pelatihan (sesi tersendiri)', 'arahan tertulis', 'lainnya'];

  // ---------- kode kendala ----------
  const KENDALA_K = [
    ['K1', 'Tidak ada pedoman atau SOP pembinaan', 'tak ada SOP'], ['K2', 'Kewenangan Katimker atau koordinator tidak jelas', 'kewenangan tak jelas'],
    ['K3', 'Instruksi datang langsung dari pusat ke PPL tanpa melalui jenjang', 'instruksi langsung ke PPL'], ['K4', 'Beban program dan target terlalu banyak', 'beban target'],
    ['K5', 'Sarana, kendaraan, atau biaya operasional terbatas', 'sarana/biaya terbatas'], ['K6', 'Jumlah BPP dan jarak yang harus dijangkau', 'jumlah BPP & jarak'],
    ['K7', 'Waktu saya terbatas karena tugas lain', 'waktu terbatas'], ['K8', 'Kemampuan manajerial koordinator belum merata', 'kemampuan koordinator'],
    ['K9', 'Kemauan atau keterbukaan koordinator kurang', 'keterbukaan koordinator'], { v: 'K10', l: 'Lainnya', other: true },
  ];
  const KENDALA_F_KOORD = [
    ['F1', 'Tidak ada pedoman atau SOP pembinaan', 'tak ada SOP'], ['F2', 'Kewenangan koordinator tidak jelas atau tidak diakui', 'kewenangan tak jelas'],
    ['F3', 'Instruksi datang langsung ke PPL tanpa melalui koordinator', 'instruksi langsung ke PPL'], ['F4', 'Beban program dan target terlalu banyak', 'beban target'],
    ['F5', 'Sarana, kendaraan, atau biaya operasional terbatas', 'sarana/biaya terbatas'], ['F6', 'Jarak dan sebaran wilayah binaan', 'jarak wilayah'],
    ['F7', 'Waktu saya terbatas karena juga memegang wilayah binaan', 'waktu terbatas'], ['F8', 'Kemampuan teknis atau manajerial saya belum memadai', 'kemampuan saya'],
    ['F9', 'Kemauan atau keterbukaan PPL kurang', 'keterbukaan PPL'], { v: 'F10', l: 'Lainnya', other: true },
  ];
  const KENDALA_F_PPL = [
    ['F1', 'Tidak ada pedoman atau SOP pembinaan'], ['F2', 'Kewenangan koordinator tidak jelas'],
    ['F3', 'Instruksi datang langsung dari atas tanpa melalui koordinator'], ['F4', 'Beban program dan target terlalu banyak'],
    ['F5', 'Sarana, kendaraan, atau biaya operasional terbatas'], ['F6', 'Jarak dan sebaran wilayah binaan'],
    ['F7', 'Waktu koordinator terbatas karena juga memegang wilayah binaan'], ['F8', 'Kemampuan teknis atau manajerial koordinator belum memadai'],
    ['F9', 'Saya sendiri kurang terbuka atau kurang aktif meminta pembinaan'], { v: 'F10', l: 'Lainnya', other: true },
  ];

  const wawancara = (code) => ({ code, title: 'Kesediaan Wawancara', items: [
    { type: 'info', html: 'Peneliti akan melakukan wawancara singkat (sekitar 30–45 menit) dengan sebagian responden untuk mendalami jawaban kuesioner ini.' },
    { type: 'radio', id: 'WW', label: 'Apakah Bapak/Ibu bersedia diwawancarai?', options: [['1', 'Ya, bersedia'], ['0', 'Tidak']], inline: true },
    { type: 'text', id: 'WW_nama', label: 'Nama', showIf: 'WW=1' },
    { type: 'tel', id: 'WW_hp', label: 'No. HP/WhatsApp', placeholder: 'mis. 0812xxxxxxxx', showIf: 'WW=1', hint: 'Kontak hanya digunakan untuk menghubungi Bapak/Ibu dan tidak dicantumkan dalam laporan penelitian.' },
  ] });

  const JUDUL = 'Pengembangan Model Pembinaan Kinerja Penyuluh Pertanian Berorientasi Pengelolaan Sumber Daya Alam Berkelanjutan pada Masa Transformasi Kelembagaan di Kabupaten Bangkalan';
  const intro = (target, menit, extra) =>
    `<p>Bapak/Ibu yang kami hormati,</p>
     <p>Kuesioner ini bagian dari penelitian tesis Magister Pengelolaan Sumberdaya Alam, Universitas Trunojoyo Madura, berjudul <em>“${JUDUL}”</em>. ${target}</p>
     <p>Tidak ada jawaban benar atau salah. Jawaban dirahasiakan dan hanya untuk penelitian${extra ? ', serta tidak memengaruhi penilaian kinerja' : ''}. <strong>Semua pertanyaan mengacu pada kegiatan sejak Januari 2026 sampai sekarang.</strong></p>
     <p class="muted">Perkiraan waktu pengisian ± ${menit} menit. Isian tersimpan otomatis di perangkat ini, jadi aman bila terputus.</p>`;

  // =========================================================
  // I. KATIMKER
  // =========================================================
  const katimker = {
    id: 'katimker', no: 'I', title: 'Kuesioner untuk Katimker', short: 'Katimker',
    who: 'Ketua Tim Kerja penyuluhan kabupaten', minutes: 25,
    intro: intro('Bapak/Ibu diminta menggambarkan <strong>pembinaan yang Bapak/Ibu lakukan kepada Koordinator BPP</strong>, serta cara tugas dari pusat dan provinsi diturunkan ke BPP.', 25, false),
    keyFields: { nama: 'A1', unit: null },
    sections: [
      { code: 'A', title: 'Identitas', items: [
        { type: 'text', id: 'A1', label: 'Nama', optional: true, hint: 'boleh tidak diisi' },
        { type: 'radio', id: 'A2', label: 'Jenis kelamin', options: JK, inline: true },
        { type: 'number', id: 'A3', label: 'Umur', unit: 'tahun', min: 18, max: 80 },
        { type: 'radio', id: 'A4', label: 'Jenjang jabatan fungsional', options: [['1', 'PP Ahli Muda'], ['2', 'PP Ahli Madya'], ['3', 'PP Ahli Utama'], { v: '4', l: 'Lainnya', other: true }] },
        { type: 'numbers', id: 'A5', label: 'Lama menjadi Katimker', fields: [{ k: 'th', unit: 'tahun', max: 40 }, { k: 'bl', unit: 'bulan', max: 11 }] },
        { type: 'radio', id: 'A6', label: 'Status kepegawaian', options: STATUS, inline: true },
        { type: 'number', id: 'A7', label: 'Masa kerja sebagai penyuluh', unit: 'tahun', min: 0, max: 45 },
        { type: 'number', id: 'A8', label: 'Jumlah Koordinator BPP yang dibina', unit: 'orang', min: 0, max: 100 },
        { type: 'text', id: 'A9', label: 'Tugas tambahan lain (bila ada)', optional: true },
        pelatihanQ('A10'),
      ] },
      { code: 'B', title: 'Penurunan Tugas dari Pusat dan Provinsi', items: [
        { type: 'check', id: 'B1', label: 'Tugas atau instruksi dari pusat/provinsi biasanya Bapak/Ibu terima melalui', hint: 'boleh lebih dari satu',
          options: [['B1-1', 'surat resmi'], ['B1-2', 'rapat/Zoom'], ['B1-3', 'grup WhatsApp'], ['B1-4', 'aplikasi'], { v: 'B1-5', l: 'lainnya', other: true }] },
        { type: 'check', id: 'B2', label: 'Setelah menerima tugas, yang biasanya Bapak/Ibu lakukan', hint: 'boleh lebih dari satu',
          options: [['B2-1', 'meneruskan apa adanya ke Koordinator BPP'], ['B2-2', 'meneruskan langsung ke seluruh PPL'], ['B2-3', 'menyusun langkah kerja atau strategi untuk kabupaten'], ['B2-4', 'membagi target per BPP'], ['B2-5', 'membahas dulu bersama Koordinator BPP'], { v: 'B2-6', l: 'lainnya', other: true }] },
        { type: 'radio', id: 'B3', label: 'Seberapa sering instruksi dari pusat atau provinsi langsung sampai ke PPL tanpa melalui Katimker atau Koordinator BPP?', options: SKS, inline: true },
      ] },
      { code: 'C', title: 'Wadah Pembinaan kepada Koordinator BPP', items: [
        { type: 'wadah', id: 'C', label: 'Wadah yang Bapak/Ibu gunakan untuk membina Koordinator BPP sejak Januari 2026',
          hint: 'Isi setiap baris. Bila wadah tidak pernah dipakai, pilih Tidak — kolom lain otomatis dikosongkan.', note: 'Hitung sebagai wadah tersendiri hanya bila dilaksanakan sebagai kegiatan terpisah. Evaluasi, pelatihan, atau diskusi yang berlangsung di dalam rakor tidak ditulis di baris W2 atau W7, tetapi dicentang pada agenda rakor (W10).', rows: WADAH_KATIMKER },
        { type: 'radio', id: 'W10a', label: 'W10. Rakor dengan Koordinator BPP diadakan setiap', options: JADWAL_RAKOR, inline: true, showIf: 'C|W1|ada=1' },
        { type: 'check', id: 'W10b', label: 'Agenda rakor yang biasanya dibahas', hint: 'boleh lebih dari satu', showIf: 'C|W1|ada=1',
          options: [['W10-1', 'program/target'], ['W10-2', 'pembagian target per BPP'], ['W10-3', 'laporan capaian BPP'], ['W10-4', 'masalah lapangan'], ['W10-5', 'pemeriksaan data'], ['W10-6', 'materi teknis'], ['W10-7', 'latihan kemampuan peserta (bergiliran menjadi MC, moderator, presentasi, dll.)'], ['W10-8', 'motivasi atau penguatan semangat (misalnya quotes, kisah inspiratif, dll.)'], ['W10-9', 'pengelolaan lahan, air, atau lingkungan'], { v: 'W10-10', l: 'lainnya', other: true }] },
      ] },
      { code: 'D', title: 'Pembinaan yang Bapak/Ibu Lakukan kepada Koordinator BPP', items: [
        { type: 'pembinaan', id: 'D', subject: 'Saya …', wadah: wadahCodes(WADAH_KATIMKER, SHORT_W),
          cols: ['keb', 'frek', 'wadah', 'bukti', 'mampu', 'kendala'], kendala: KENDALA_K, groups: PB_KATIMKER,
          hint: 'Isi setiap kegiatan sesuai pembinaan yang Bapak/Ibu lakukan sejak Januari 2026. Bila T (tidak pernah), Frekuensi, Wadah, dan Bukti dikosongkan. Kemampuan = seberapa mudah kegiatan itu Bapak/Ibu laksanakan. Kendala boleh dikosongkan bila tidak ada.' },
        { type: 'check', id: 'D5', label: 'Data atau laporan BPP yang paling sering Bapak/Ibu periksa', hint: 'boleh lebih dari satu', options: DATA_DIPERIKSA('D5') },
        { type: 'check', id: 'D6', label: 'Yang paling sering dijadikan ukuran saat mengevaluasi BPP', hint: 'boleh lebih dari satu', options: UKURAN_EVAL('D6') },
      ] },
      { code: 'E', title: 'Pengelolaan Sumber Daya Alam dalam Pembinaan', items: [
        { type: 'matrix', id: 'E', label: 'Topik pengelolaan SDA', hint: 'Kolom Penting tetap diisi walaupun topik belum pernah dibahas.', rows: TOPIK_L,
          cols: [{ k: 'bahas', l: 'Saya bahas dengan Koordinator BPP', opts: SKT, legend: LEG_SKT }, { k: 'penting', l: 'Penting', opts: PENTING, legend: SCALE_NOTE.penting }] },
        { type: 'radio', id: 'L7', label: 'L7. Apakah penerapan praktik ramah lingkungan ikut dinilai dalam evaluasi BPP?', options: ['ya', 'kadang-kadang', 'tidak'], inline: true },
      ] },
      { code: 'F', title: 'Pembinaan yang Diharapkan', items: [
        { type: 'radio', id: 'F-1', label: 'Pembinaan Katimker kepada Koordinator BPP idealnya setiap', options: ['dua pekan', 'bulan', 'tiga bulan', 'bila diperlukan saja'], inline: true },
        { type: 'radio', id: 'F-2', label: 'Rakor rutin di BPP idealnya setiap', options: RAKOR_IDEAL, inline: true },
        { type: 'check', id: 'F-3', label: 'Kegiatan pembinaan yang paling perlu diatur dalam SOP', hint: 'pilih paling banyak 3', max: 3, groups: sopOptions(PB_KATIMKER) },
        { type: 'matrix', id: 'F-4', label: 'Pembagian peran yang paling tepat menurut Bapak/Ibu', rows: PERAN_ROWS, cols: [{ k: 'v', l: '', opts: ['Katimker', 'Koordinator BPP', 'Keduanya'] }] },
        { type: 'check', id: 'F-5', label: 'Dukungan yang dibutuhkan agar pembinaan berjalan baik', hint: 'boleh lebih dari satu',
          options: [['F5-1', 'uraian tugas tertulis'], ['F5-2', 'pedoman/SOP'], ['F5-3', 'kewenangan yang jelas'], ['F5-4', 'pelatihan manajerial'], ['F5-5', 'sarana dan biaya operasional'], { v: 'F5-6', l: 'lainnya', other: true }] },
        { type: 'textarea', id: 'F-6', label: 'Saran lain', optional: true },
      ] },
      { code: 'G', title: 'Kendala dalam Membina Koordinator BPP', items: [
        { type: 'check', id: 'G', label: 'Kendala yang Bapak/Ibu alami', hint: 'centang semua yang dialami', optional: true, options: KENDALA_K },
        { type: 'codereason', id: 'K-11', label: 'K-11. Kendala paling berat (pilih satu dari yang dicentang, lalu tulis alasannya)', from: 'G', options: KENDALA_K, requireIfFrom: true },
      ] },
      { code: 'H', title: 'Pertanyaan Tambahan', items: [
        { type: 'check', id: 'H1', label: 'Dasar aturan atau penugasan yang Bapak/Ibu pakai saat membina Koordinator BPP', hint: 'boleh lebih dari satu',
          options: [['H1-1', 'Kepmentan tentang Kelompok Substansi dan Tim Kerja'], ['H1-2', 'Kepka BPPSDMP tentang wilayah binaan'], ['H1-3', 'SK Kepala Dinas'], ['H1-4', 'SKP/IKI'], ['H1-5', 'juknis program'], ['H1-6', 'arahan lisan atasan'], { v: 'H1-7', l: 'tidak ada dasar tertulis', excl: true }, { v: 'H1-8', l: 'lainnya', other: true }] },
        { type: 'radio', id: 'H2', label: 'Arahan atau kebijakan apa yang pernah Bapak/Ibu sampaikan kepada Koordinator BPP tentang cara membina PPL?',
          options: [['0', 'belum pernah'], { v: '1', l: 'pernah', fields: [{ k: 'txt', ph: 'yaitu …' }] }] },
        { type: 'radio', id: 'H3', label: 'Pernahkah Koordinator BPP mendapat pembekalan atau pelatihan khusus tentang fungsi pembinaan?',
          options: [{ v: '1', l: 'Ya', fields: [{ k: 'dari', ph: 'dari (penyelenggara)' }, { k: 'tahun', ph: 'tahun', num: true }] }, { v: '0', l: 'Tidak', fields: [{ k: 'kendala', ph: 'apa kendalanya?' }] }] },
        { type: 'check', id: 'H4', label: 'Kemampuan yang paling penting dimiliki Koordinator BPP agar dapat membina PPL', hint: 'pilih paling banyak 3', max: 3, options: KEMAMPUAN_KOORD('H4') },
        { type: 'matrix', id: 'H5', label: 'Dibandingkan sebelum penyuluh dialihkan ke Kementerian Pertanian (sebelum 2026), pembinaan penyuluh di kabupaten sekarang', rows: ASPEK, cols: [{ k: 'v', l: '', opts: BANDING }] },
      ] },
      wawancara('I'),
    ],
  };

  // =========================================================
  // II. KOORDINATOR BPP
  // =========================================================
  const koordinator = {
    id: 'koordinator', no: 'II', title: 'Kuesioner untuk Koordinator BPP', short: 'Koordinator BPP',
    who: 'Koordinator Balai Penyuluhan Pertanian', minutes: 35,
    intro: intro('Bapak/Ibu diminta mengisi dua sisi: <strong>pembinaan yang Bapak/Ibu terima dari Katimker</strong> dan <strong>pembinaan yang Bapak/Ibu lakukan kepada PPL</strong> di BPP.', 35, true),
    keyFields: { nama: 'A1', unit: 'A4' },
    sections: [
      { code: 'A', title: 'Identitas', items: [
        { type: 'text', id: 'A1', label: 'Nama', optional: true, hint: 'boleh tidak diisi' },
        { type: 'radio', id: 'A2', label: 'Jenis kelamin', options: JK, inline: true },
        { type: 'number', id: 'A3', label: 'Umur', unit: 'tahun', min: 18, max: 80 },
        { type: 'text', id: 'A4', label: 'BPP/kecamatan', placeholder: 'mis. BPP Sepulu' },
        { type: 'text', id: 'A4b', label: 'Wilayah kerja penyuluhan' },
        { type: 'text', id: 'A5', label: 'Desa/WIBI yang juga Bapak/Ibu bina langsung (bila ada)', optional: true },
        { type: 'radio', id: 'A6', label: 'Jenjang jabatan fungsional', options: JENJANG7 },
        tugasTambahanQ('A7'),
        { type: 'numbers', id: 'A8', label: 'Lama menjadi Koordinator BPP', fields: [{ k: 'th', unit: 'tahun', max: 40 }, { k: 'bl', unit: 'bulan', max: 11 }] },
        { type: 'radio', id: 'A9', label: 'Status kepegawaian', options: STATUS, inline: true },
        { type: 'number', id: 'A10', label: 'Masa kerja sebagai penyuluh', unit: 'tahun', min: 0, max: 45 },
        { type: 'number', id: 'A11', label: 'Jumlah PPL di BPP yang Bapak/Ibu koordinasikan', unit: 'orang', min: 0, max: 200 },
        pelatihanQ('A12'),
      ] },
      { code: 'B', title: 'Wadah Pembinaan', items: [
        { type: 'info', html: 'Bagian ini terdiri atas dua tabel. Isi <strong>keduanya</strong>: B-I tentang pembinaan yang Bapak/Ibu <strong>terima dari Katimker</strong>, B-II tentang pembinaan yang Bapak/Ibu <strong>lakukan kepada PPL</strong>. Kode B1–B9 dipakai lagi di Bagian C1 dan C2.' },
        { type: 'wadah', id: 'BI', label: 'B-I. Wadah pembinaan yang Bapak/Ibu terima dari Katimker', note: 'Hitung sebagai wadah tersendiri hanya bila dilaksanakan sebagai kegiatan terpisah. Evaluasi atau pelatihan yang berlangsung di dalam rakor tidak ditulis di baris B2 atau B7.', rows: WADAH_DARI_KATIMKER, buktiLabel: 'Ada notulen, daftar hadir, atau foto?' },
        { type: 'wadah', id: 'BII', label: 'B-II. Wadah pembinaan yang Bapak/Ibu lakukan kepada PPL', note: 'Hitung sebagai wadah tersendiri hanya bila dilaksanakan sebagai kegiatan terpisah. Evaluasi, pelatihan, atau diskusi yang berlangsung di dalam rakor tidak ditulis di baris B2 atau B7, tetapi dicentang pada agenda rakor (B10b).', rows: WADAH_KE_PPL, buktiLabel: 'Ada notulen, daftar hadir, atau foto?' },
        { type: 'radio', id: 'B10a', label: 'B10a. Rakor rutin yang Bapak/Ibu pimpin di BPP diadakan setiap', options: JADWAL_RAKOR, inline: true, showIf: 'BII|B1|ada=1' },
        { type: 'check', id: 'B10b', label: 'B10b. Agenda yang biasanya dibahas', hint: 'boleh lebih dari satu', options: AGENDA_BPP, showIf: 'BII|B1|ada=1' },
        { type: 'radio', id: 'B10c', label: 'B10c. Hasil rakor ditindaklanjuti dan dicek pada rakor berikutnya', options: SKT3, inline: true, showIf: 'BII|B1|ada=1' },
        { type: 'check', id: 'B10d', label: 'B10d. Yang biasanya hadir', hint: 'boleh lebih dari satu', showIf: 'BII|B1|ada=1',
          options: [['B10d-1', 'seluruh PPL'], ['B10d-2', 'sebagian PPL'], { v: 'B10d-3', l: 'ada pihak lain (POPT, PLD (Petugas Lapangan Dinas), kepala desa)', other: true, ph: 'sebutkan' }] },
        { type: 'codereason', id: 'B11', label: 'B11. Wadah yang paling efektif untuk membina PPL (pilih satu, lalu tulis alasannya)', options: WADAH_KE_PPL.map((r) => [r[0], r[1]]) },
        { type: 'radio', id: 'B12', label: 'B12. Seberapa sering instruksi dari kabupaten atau pusat sampai langsung ke PPL tanpa melalui Bapak/Ibu?', options: SKS, inline: true },
        { type: 'radio', id: 'B12b', label: 'Bila terjadi, apa yang biasanya Bapak/Ibu lakukan?', showIf: 'B12=1,2',
          options: [['1', 'membahas dan menindaklanjuti bersama PPL'], ['2', 'membiarkan PPL menjalankan sendiri'], { v: '3', l: 'lainnya', other: true }] },
      ] },
      { code: 'C1', title: 'Pembinaan yang Bapak/Ibu Terima dari Katimker', items: [
        { type: 'pembinaan', id: 'C1', subject: 'Katimker …', wadah: wadahCodes(WADAH_DARI_KATIMKER, SHORT_W),
          cols: ['keb', 'frek', 'wadah', 'bukti', 'penting', 'puas'], groups: PB_DARI_KATIMKER,
          hint: 'Isi sesuai pembinaan yang Bapak/Ibu terima dari Katimker sejak Januari 2026. Bila T, Frekuensi, Wadah, dan Bukti dikosongkan. Penting dan Puas tetap diisi; Puas menilai keadaan sekarang, termasuk bila kegiatan itu tidak pernah dilakukan.' },
      ] },
      { code: 'C2', title: 'Pembinaan yang Bapak/Ibu Lakukan kepada PPL', items: [
        { type: 'pembinaan', id: 'C2', subject: 'Saya …', wadah: wadahCodes(WADAH_KE_PPL, SHORT_W),
          cols: ['keb', 'frek', 'wadah', 'bukti', 'mampu', 'kendala'], kendala: KENDALA_F_KOORD, groups: PB_KE_PPL,
          hint: 'Isi sesuai pembinaan yang Bapak/Ibu lakukan kepada PPL sejak Januari 2026. Bila T, Frekuensi, Wadah, dan Bukti dikosongkan. Kemampuan = seberapa mudah kegiatan itu Bapak/Ibu laksanakan. Kendala boleh dikosongkan bila tidak ada.' },
        { type: 'check', id: 'C3', label: 'C3. Data atau laporan PPL yang paling sering Bapak/Ibu periksa', hint: 'boleh lebih dari satu', options: DATA_DIPERIKSA('C3') },
        { type: 'check', id: 'C4', label: 'C4. Yang paling sering Bapak/Ibu jadikan ukuran saat mengevaluasi PPL', hint: 'boleh lebih dari satu', options: UKURAN_EVAL('C4') },
      ] },
      { code: 'D', title: 'Pengelolaan Sumber Daya Alam dalam Pembinaan', items: [
        { type: 'matrix', id: 'D', label: 'Topik pengelolaan SDA', hint: 'Penting dan Puas tetap diisi walaupun topik belum pernah dibahas.', rows: TOPIK_L,
          cols: [{ k: 'katimker', l: 'Dibahas Katimker dengan saya', opts: SKT, legend: LEG_SKT }, { k: 'penting', l: 'Penting', opts: PENTING, legend: SCALE_NOTE.penting }, { k: 'puas', l: 'Puas', opts: PUAS, legend: SCALE_NOTE.puas }, { k: 'ppl', l: 'Saya bahas dengan PPL', opts: SKT }] },
        { type: 'radio', id: 'L7', label: 'L7. Apakah penerapan praktik ramah lingkungan ikut Bapak/Ibu nilai saat mengevaluasi PPL?', options: ['ya', 'kadang-kadang', 'tidak'], inline: true },
      ] },
      { code: 'E', title: 'Pembinaan yang Diharapkan', items: [
        { type: 'radio', id: 'E-1', label: 'E-1. Rakor rutin di BPP idealnya setiap', options: RAKOR_IDEAL, inline: true },
        { type: 'radio', id: 'E-2', label: 'E-2. Supervisi lapangan oleh Koordinator BPP kepada PPL idealnya setiap', options: ['pekan', 'dua pekan', 'bulan', 'bila diperlukan saja'], inline: true },
        { type: 'radio', id: 'E-3', label: 'E-3. Pembinaan dari Katimker kepada Koordinator BPP idealnya setiap', options: ['dua pekan', 'bulan', 'tiga bulan', 'bila diperlukan saja'], inline: true },
        { type: 'check', id: 'E-4', label: 'E-4. Kegiatan pembinaan kepada PPL yang paling perlu diatur dalam SOP', hint: 'pilih paling banyak 3', max: 3, groups: sopOptions(PB_KE_PPL) },
        { type: 'check', id: 'E-5', label: 'E-5. Yang sebaiknya wajib dicatat dalam pembinaan', hint: 'boleh lebih dari satu', options: WAJIB_CATAT('E5') },
        { type: 'matrix', id: 'E-6', label: 'E-6. Pembagian peran yang paling tepat menurut Bapak/Ibu', rows: PERAN_ROWS, cols: [{ k: 'v', l: '', opts: ['Katimker', 'Koordinator BPP', 'Keduanya'] }] },
        { type: 'check', id: 'E-7', label: 'E-7. Dukungan yang Bapak/Ibu butuhkan agar dapat membina PPL dengan baik', hint: 'boleh lebih dari satu',
          options: [['E7-1', 'uraian tugas tertulis'], ['E7-2', 'pedoman/SOP'], ['E7-3', 'kewenangan yang jelas'], ['E7-4', 'pelatihan manajerial'], ['E7-5', 'sarana dan biaya operasional'], ['E7-6', 'pengurangan beban wilayah binaan'], { v: 'E7-7', l: 'lainnya', other: true }] },
        { type: 'textarea', id: 'E-8', label: 'E-8. Saran lain', optional: true },
      ] },
      { code: 'F', title: 'Kendala dalam Membina PPL', items: [
        { type: 'check', id: 'F', label: 'Kendala yang Bapak/Ibu alami', hint: 'centang semua yang dialami', optional: true, options: KENDALA_F_KOORD },
        { type: 'codereason', id: 'F-11', label: 'F-11. Kendala paling berat (pilih satu dari yang dicentang, lalu tulis alasannya)', from: 'F', options: KENDALA_F_KOORD, requireIfFrom: true },
      ] },
      { code: 'G', title: 'Pertanyaan Tambahan', items: [
        { type: 'check', id: 'G1', label: 'G1. Dasar aturan atau penugasan yang Bapak/Ibu pakai saat membina PPL', hint: 'boleh lebih dari satu',
          options: [['G1-1', 'SK Kepala Dinas tentang tugas Koordinator BPP'], ['G1-2', 'Kepka BPPSDMP tentang wilayah binaan'], ['G1-3', 'SKP/IKI'], ['G1-4', 'juknis program'], ['G1-5', 'Permentan 67/2016 (sistem kerja LAKUSUSI)'], ['G1-6', 'arahan lisan atasan'], { v: 'G1-7', l: 'tidak ada dasar tertulis', excl: true }, { v: 'G1-8', l: 'lainnya', other: true }] },
        { type: 'matrix', id: 'G2', label: 'G2. Seberapa jelas cara kinerja Bapak/Ibu dinilai (SKP/IKI) oleh atasan penilai?', rows: [['SKP', 'Penilaian kinerja (SKP/IKI)']],
          cols: [{ k: 'penting', l: 'Penting', opts: PENTING, legend: SCALE_NOTE.penting }, { k: 'puas', l: 'Puas', opts: PUAS, legend: SCALE_NOTE.puas }] },
        { type: 'matrix', id: 'G3', label: 'G3. Dibandingkan sebelum penyuluh dialihkan ke Kementerian Pertanian (sebelum 2026), pembinaan yang Bapak/Ibu terima sekarang', rows: ASPEK, cols: [{ k: 'v', l: '', opts: BANDING }] },
        { type: 'radio', id: 'G4', label: 'G4. Pernahkah Bapak/Ibu mendapat pembekalan atau pelatihan khusus tentang cara membina PPL?',
          options: [{ v: '1', l: 'Ya', fields: [{ k: 'dari', ph: 'dari (penyelenggara)' }, { k: 'tahun', ph: 'tahun', num: true }] }, { v: '0', l: 'Tidak', fields: [{ k: 'kendala', ph: 'apa kendalanya?' }] }] },
        { type: 'check', id: 'G5', label: 'G5. Kemampuan yang paling penting dimiliki Koordinator BPP agar dapat membina PPL', hint: 'pilih paling banyak 3', max: 3, options: KEMAMPUAN_KOORD('G5') },
        { type: 'textarea', id: 'G6', label: 'G6. Selain kegiatan di Bagian C, apa lagi yang menurut Bapak/Ibu perlu diatur dalam SOP pembinaan?', optional: true },
      ] },
      wawancara('H'),
    ],
  };

  // =========================================================
  // III. PPL
  // =========================================================
  const pbGroup = (i) => [PB_DARI_KOORD[i]];
  const C_HINT = 'Bila T, Frekuensi, Wadah, dan Bukti dikosongkan. Penting dan Puas tetap diisi; Puas menilai keadaan sekarang, termasuk bila kegiatan itu tidak pernah dilakukan.';
  const pplPb = (id, i) => ({ type: 'pembinaan', id, subject: 'Koordinator BPP …', wadah: wadahCodes(WADAH_PPL, SHORT_B_PPL),
    cols: ['keb', 'frek', 'wadah', 'bukti', 'penting', 'puas'], groups: pbGroup(i), hint: i === 0 ? C_HINT : undefined });
  const ppl = {
    id: 'ppl', no: 'III', title: 'Kuesioner untuk PPL Wilayah Binaan Desa', short: 'PPL',
    who: 'Penyuluh Pertanian Lapangan wilayah binaan desa', minutes: 25,
    intro: intro('Tujuannya memotret pembinaan yang Bapak/Ibu terima dari <strong>Koordinator BPP</strong> dan pembinaan yang dibutuhkan, sebagai bahan rancangan SOP pembinaan.', 25, true),
    keyFields: { nama: 'A1', unit: 'A4' },
    sections: [
      { code: 'A', title: 'Identitas', items: [
        { type: 'text', id: 'A1', label: 'Nama', optional: true, hint: 'boleh tidak diisi' },
        { type: 'radio', id: 'A2', label: 'Jenis kelamin', options: JK, inline: true },
        { type: 'number', id: 'A3', label: 'Umur', unit: 'tahun', min: 18, max: 80 },
        { type: 'text', id: 'A4', label: 'Kecamatan/BPP', placeholder: 'mis. BPP Sepulu' },
        { type: 'text', id: 'A4b', label: 'Wilayah kerja penyuluhan' },
        { type: 'text', id: 'A5', label: 'Desa/WIBI binaan' },
        { type: 'radio', id: 'A6', label: 'Jenjang jabatan fungsional', options: JENJANG7 },
        tugasTambahanQ('A7'),
        { type: 'numbers', id: 'A8', label: 'Lama bertugas di WIBI ini', fields: [{ k: 'th', unit: 'tahun', max: 40 }, { k: 'bl', unit: 'bulan', max: 11 }] },
        { type: 'radio', id: 'A9', label: 'Status kepegawaian', options: STATUS, inline: true },
        { type: 'number', id: 'A10', label: 'Masa kerja sebagai penyuluh', unit: 'tahun', min: 0, max: 45 },
        { type: 'numbers', id: 'A11', label: 'Jumlah desa dan poktan binaan', fields: [{ k: 'desa', unit: 'desa', max: 50 }, { k: 'poktan', unit: 'poktan', max: 500 }] },
      ] },
      { code: 'B', title: 'Wadah Pembinaan dari Koordinator BPP', items: [
        { type: 'wadah', id: 'B', label: 'Wadah yang digunakan Koordinator BPP untuk membina Bapak/Ibu sejak Januari 2026', note: 'Hitung sebagai wadah tersendiri hanya bila dilaksanakan sebagai kegiatan terpisah. Evaluasi, pelatihan, atau diskusi yang berlangsung di dalam rakor tidak ditulis di baris B2 atau B7, tetapi dicentang pada agenda rakor (B10b).', rows: WADAH_PPL, buktiLabel: 'Ada notulen, daftar hadir, atau foto?' },
        { type: 'radio', id: 'B10a', label: 'B10a. Rakor rutin (B1) diadakan setiap', options: JADWAL_RAKOR, inline: true, showIf: 'B|B1|ada=1' },
        { type: 'check', id: 'B10b', label: 'B10b. Agenda yang biasanya dibahas', hint: 'boleh lebih dari satu', options: AGENDA_BPP, showIf: 'B|B1|ada=1' },
        { type: 'radio', id: 'B10c', label: 'B10c. Hasil rakor ditindaklanjuti dan dicek pada rakor berikutnya', options: SKT3, inline: true, showIf: 'B|B1|ada=1' },
        { type: 'codereason', id: 'B11', label: 'B11. Wadah yang paling membantu pekerjaan Bapak/Ibu (pilih satu, lalu tulis alasannya)', options: WADAH_PPL.map((r) => [r[0], r[1]]) },
        { type: 'radio', id: 'B12', label: 'B12. Apakah ada instruksi dari kabupaten atau pusat yang langsung sampai kepada Bapak/Ibu tanpa melalui Koordinator BPP?', options: SKS, inline: true },
        { type: 'radio', id: 'B12b', label: 'Bila ada, apakah Koordinator BPP kemudian membahas atau menindaklanjutinya?', options: SKT3, inline: true, showIf: 'B12=1,2' },
      ] },
      { code: 'C', title: 'Pembinaan yang Bapak/Ibu Terima dari Koordinator BPP', items: [
        { type: 'info', html: 'Tabel C.1 sampai C.5 diisi untuk setiap kegiatan pembinaan yang Bapak/Ibu terima dari Koordinator BPP sejak Januari 2026.' },
        Object.assign(pplPb('C1', 0), { label: 'C.1 Mengarahkan' }),
        { type: 'check', id: 'M5', label: 'M5. Arahan paling sering berkaitan dengan', hint: 'pilih paling banyak 3', max: 3,
          options: [['M5-1', 'LTT/tanam'], ['M5-2', 'pupuk dan e-RDKK'], ['M5-3', 'Brigade Pangan'], ['M5-4', 'data dan laporan'], ['M5-5', 'kelembagaan petani'], ['M5-6', 'teknik budidaya'], ['M5-7', 'pengelolaan lahan/air'], { v: 'M5-8', l: 'lainnya', other: true }] },
        Object.assign(pplPb('C2', 1), { label: 'C.2 Mendampingi' }),
        Object.assign(pplPb('C3', 2), { label: 'C.3 Memastikan' }),
        { type: 'check', id: 'P4', label: 'P4. Data atau laporan yang paling sering diperiksa', hint: 'boleh lebih dari satu', options: DATA_DIPERIKSA('P4') },
        Object.assign(pplPb('C4', 3), { label: 'C.4 Mengevaluasi' }),
        { type: 'check', id: 'E5', label: 'E5. Yang paling sering dijadikan ukuran dalam evaluasi', hint: 'boleh lebih dari satu', options: UKURAN_EVAL('E5') },
        Object.assign(pplPb('C5', 4), { label: 'C.5 Memotivasi' }),
        { type: 'textarea', id: 'V5', label: 'V5. Hal yang paling membuat Bapak/Ibu bersemangat bekerja', optional: true },
      ] },
      { code: 'D', title: 'Pengelolaan Sumber Daya Alam dalam Pembinaan', items: [
        { type: 'matrix', id: 'D', label: 'Topik yang dibahas Koordinator BPP dalam pembinaan', hint: 'Penting dan Puas tetap diisi walaupun topik belum pernah dibahas.', rows: TOPIK_L,
          cols: [{ k: 'bahas', l: 'Dibahas?', opts: SKT, legend: LEG_SKT }, { k: 'penting', l: 'Penting', opts: PENTING, legend: SCALE_NOTE.penting }, { k: 'puas', l: 'Puas', opts: PUAS, legend: SCALE_NOTE.puas }] },
        { type: 'radio', id: 'L7', label: 'L7. Apakah penerapan praktik ramah lingkungan ikut dinilai dalam evaluasi kinerja Bapak/Ibu?', options: ['ya', 'kadang-kadang', 'tidak'], inline: true },
      ] },
      { code: 'E', title: 'Pembinaan yang Diharapkan', items: [
        { type: 'radio', id: 'E-1', label: 'E-1. Rakor rutin di BPP idealnya setiap', options: RAKOR_IDEAL, inline: true },
        { type: 'radio', id: 'E-2', label: 'E-2. Supervisi lapangan oleh Koordinator BPP idealnya setiap', options: ['pekan', 'dua pekan', 'bulan', 'bila diperlukan saja'], inline: true },
        { type: 'check', id: 'E-3', label: 'E-3. Kegiatan pembinaan dari Koordinator BPP yang paling perlu diatur dalam SOP', hint: 'pilih paling banyak 3', max: 3, groups: sopOptions(PB_DARI_KOORD) },
        { type: 'check', id: 'E-4', label: 'E-4. Yang sebaiknya wajib dicatat dalam pembinaan', hint: 'boleh lebih dari satu', options: WAJIB_CATAT('E4') },
        { type: 'textarea', id: 'E-5', label: 'E-5. Saran untuk pembinaan PPL', optional: true },
      ] },
      { code: 'F', title: 'Kendala Pembinaan', items: [
        { type: 'check', id: 'F', label: 'Kendala yang Bapak/Ibu rasakan', hint: 'centang semua yang dirasakan', optional: true, options: KENDALA_F_PPL },
        { type: 'codereason', id: 'F-11', label: 'F-11. Kendala paling berat (pilih satu dari yang dicentang, lalu tulis alasannya)', from: 'F', options: KENDALA_F_PPL, requireIfFrom: true },
      ] },
      { code: 'G', title: 'Pertanyaan Tambahan', items: [
        { type: 'matrix', id: 'G1', label: 'G1. Seberapa jelas cara kinerja Bapak/Ibu dinilai (SKP/IKI) oleh atasan penilai?', rows: [['SKP', 'Penilaian kinerja (SKP/IKI)']],
          cols: [{ k: 'penting', l: 'Penting', opts: PENTING, legend: SCALE_NOTE.penting }, { k: 'puas', l: 'Puas', opts: PUAS, legend: SCALE_NOTE.puas }] },
        { type: 'matrix', id: 'G2', label: 'G2. Dibandingkan sebelum penyuluh dialihkan ke Kementerian Pertanian (sebelum 2026), pembinaan yang Bapak/Ibu terima sekarang', rows: ASPEK, cols: [{ k: 'v', l: '', opts: BANDING }] },
        { type: 'check', id: 'G3', label: 'G3. Kendala utama dalam tugas sehari-hari', hint: 'boleh lebih dari satu',
          options: [['G3-1', 'pendampingan petani'], ['G3-2', 'pelaporan dan input data'], ['G3-3', 'jumlah program/target'], ['G3-4', 'jarak dan transportasi'], ['G3-5', 'penguasaan teknologi/aplikasi'], { v: 'G3-6', l: 'lainnya', other: true }] },
        { type: 'matrix', id: 'G4', label: 'G4. Materi teknis berikut, apakah pernah dibina khusus oleh Koordinator BPP, dan seberapa perlu?',
          rows: [['1', 'Pendampingan intensif musim tanam'], ['2', 'Literasi dan pengukuran luas lahan'], ['3', 'Pelaksanaan ubinan'], ['4', 'Penyusunan RDKK/e-RDKK'], ['5', 'Lainnya', { other: true, optional: true }]],
          cols: [{ k: 'pernah', l: 'Pernah dibina khusus?', opts: YT }, { k: 'perlu', l: 'Seberapa perlu', opts: PERLU, legend: SCALE_NOTE.perlu }] },
        { type: 'check', id: 'G5', label: 'G5. Kemampuan yang paling penting dimiliki Koordinator BPP agar dapat membina PPL', hint: 'pilih paling banyak 3', max: 3, options: KEMAMPUAN_KOORD('G5') },
      ] },
      wawancara('H'),
    ],
  };

  // =========================================================
  // Daftar periksa dokumentasi (diisi peneliti, dari halaman admin)
  // =========================================================
  const dokumentasi = {
    id: 'dokumentasi', no: 'IV', title: 'Daftar Periksa Dokumentasi', short: 'Dokumentasi BPP', admin: true,
    who: 'diisi peneliti untuk setiap BPP sampel', minutes: 10,
    intro: '<p>Diisi peneliti untuk setiap BPP sampel. Satu bukti per kegiatan sudah cukup; ketiadaan bukti dicatat sebagai temuan.</p>',
    keyFields: { nama: 'A2', unit: 'A1' },
    sections: [
      { code: 'A', title: 'BPP Sampel', items: [
        { type: 'text', id: 'A1', label: 'BPP/kecamatan' },
        { type: 'text', id: 'A2', label: 'Nama pemeriksa', optional: true },
        { type: 'date', id: 'A3', label: 'Tanggal pemeriksaan' },
      ] },
      { code: 'B', title: 'Dokumen', items: [
        { type: 'matrix', id: 'B', label: 'Dokumen pembinaan sejak Januari 2026',
          hint: 'Kegiatan yang dibuktikan: tulis kode M/D/P/E/V (mis. M1, P2).',
          rows: [['1', 'Undangan dan daftar hadir rakor'], ['2', 'Notulen rakor atau rapat evaluasi'], ['3', 'Rencana kerja PPL (bulanan/tahunan)'], ['4', 'Catatan atau format supervisi lapangan'], ['5', 'Foto kegiatan pembinaan'], ['6', 'Tangkapan layar arahan di grup WA'], ['7', 'Laporan bulanan BPP'], ['8', 'Unggahan media sosial BPP'], ['9', 'Rekap pemeriksaan data (LTT, e-RDKK)']],
          cols: [{ k: 'ada', l: 'Ada?', opts: YT }, { k: 'jml', l: 'Jumlah sejak Jan 2026', input: 'number', optional: true, onlyIf: 'ada=1' }, { k: 'keg', l: 'Kegiatan yang dibuktikan (kode)', input: 'text', optional: true, onlyIf: 'ada=1' }, { k: 'ket', l: 'Keterangan', input: 'text', optional: true }] },
      ] },
    ],
  };

  window.EKQ = {
    FORMS: { katimker, koordinator, ppl, dokumentasi },
    ORDER: ['katimker', 'koordinator', 'ppl'],
    JUDUL, PENELITI: 'Amirotul Husna (NIM 250811100030)',
    KAMPUS: 'Magister Pengelolaan Sumberdaya Alam, Universitas Trunojoyo Madura',
    LEG: { FREQ: LEG_FREQ, BUKTI: LEG_BUKTI, SKT: LEG_SKT, SCALE: SCALE_NOTE },
    SCALES: { FREQ, SKT, YT, PENTING, PUAS, MAMPU, PERLU },
  };
})();
