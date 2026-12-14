import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Kredensial Supabase belum lengkap di environment!');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

type SoalSeed = {
  id: string;
  urutan: number;
  komponen_ct: Array<'dekomposisi' | 'pengenalan_pola' | 'abstraksi' | 'desain_algoritma' | 'debugging'>;
  jenis: 'pilih_tunggal' | 'pilih_ganda' | 'isian_angka' | 'susun_urutan' | 'tandai_langkah';
  konten: Record<string, any>;
  kunci: Record<string, any>;
};

const SATUAN_PASCAL = ['pa', 'pascal', 'n/m2', 'n/m^2', 'n/m²'];

const BANK_SOAL_KUIS: SoalSeed[] = [
  // =========================================================================
  // DEKOMPOSISI (Butir 1 - 3)
  // =========================================================================
  {
    id: '20000000-0000-4000-8000-000000000001',
    urutan: 1,
    komponen_ct: ['dekomposisi'],
    jenis: 'pilih_tunggal',
    konten: {
      ilustrasi: 'soal_1',
      instruksi: 'Pilih satu jawaban yang paling tepat.',
      pertanyaan:
        'Seorang tukang kayu hendak memasang pigura foto di dinding menggunakan paku besi dan palu. Ketika ia memukul kepala paku dengan gaya dorong lurus, ujung paku yang runcing dapat menembus tembok dengan mudah, sedangkan bagian kepala paku yang tumpul tidak melukai palu. Jika kasus ini diuraikan ke dalam besaran fisika tekanan zat padat, pasangan variabel penyebab dan akibat yang paling tepat adalah ....',
      opsi: [
        { id: 'a', teks: 'Gaya dorong palu dan luas ujung paku menentukan besar tekanan yang dihasilkan pada tembok' },
        { id: 'b', teks: 'Jenis cat tembok dan panjang paku menentukan besar gaya berat palu' },
        { id: 'c', teks: 'Suhu udara ruangan dan warna besi paku menentukan kelenturan dinding' },
        { id: 'd', teks: 'Waktu pemukulan paku dan tinggi dinding menentukan luas permukaan palu' },
      ],
    },
    kunci: {
      benar: 'a',
      pembahasan:
        'Paku bisa menembus tembok karena dipengaruhi dua hal utama dalam rumus tekanan (P = F ÷ A), yaitu gaya dorong dari pukulan palu (F) dan luas permukaan ujung paku yang runcing (A). Sedangkan jenis cat, warna besi, atau suhu ruangan tidak memengaruhi besar tekanan. (Rujukan: Materi M-01 & M-02)',
    },
  },
  {
    id: '20000000-0000-4000-8000-000000000002',
    urutan: 2,
    komponen_ct: ['dekomposisi'],
    jenis: 'pilih_ganda',
    konten: {
      ilustrasi: 'soal_2',
      instruksi: 'Pilih DUA pernyataan penguraian masalah yang tepat untuk menjelaskan peristiwa tersebut!',
      pertanyaan:
        'Dina dan adiknya berjalan bersama melewati halaman berpasir basah. Dina memiliki berat badan lebih besar daripada adiknya dan memakai sepatu hak runcing, sedangkan adiknya memakai sepatu sandal bersol lebar. Bekas pijakan Dina tampak jauh lebih dalam dibandingkan adiknya.',
      opsi: [
        { id: 'a', teks: 'Gaya tekan ke pasir berasal dari berat badan masing-masing anak yang bekerja tegak lurus ke bawah' },
        { id: 'b', teks: 'Luas bidang sentuh alas sepatu Dina lebih kecil sehingga memperbesar tekanan pada pasir' },
        { id: 'c', teks: 'Warna pasir yang basah memperbesar gaya gravitasi yang menarik tubuh Dina' },
        { id: 'd', teks: 'Sepatu bersol lebar milik adik Dina membuat gaya beratnya hilang sepenuhnya' },
      ],
    },
    kunci: {
      benar: ['a', 'b'],
      pembahasan:
        'Kedalaman jejak kaki di pasir dipengaruhi oleh dua hal, yaitu gaya tekan dari berat badan masing-masing anak (F) dan luas alas sepatu yang menyentuh pasir (A). Karena berat badan Dina lebih besar dan luas hak sepatunya sempit, tekanan pada pasir menjadi jauh lebih besar. (Rujukan: Materi M-01 & M-03)',
    },
  },
  {
    id: '20000000-0000-4000-8000-000000000003',
    urutan: 3,
    komponen_ct: ['dekomposisi'],
    jenis: 'isian_angka',
    konten: {
      ilustrasi: 'soal_3',
      label: 'Besar Tekanan',
      instruksi:
        'Sebuah kotak peralatan laboratorium bermassa 24 kg diletakkan diam di atas meja praktikum yang datar (percepatan gravitasi bumi g = 10 m/s²). Bagian alas kotak yang menyentuh permukaan meja berbentuk persegi panjang berukuran panjang 40 cm dan lebar 30 cm. Uraikan besaran gaya berat dan luas bidang sentuhnya dalam satuan SI, lalu hitunglah besar tekanan yang diberikan kotak tersebut pada meja!',
      satuan_dikunci: null,
    },
    kunci: {
      nilai: 2000,
      toleransi: 0,
      satuan: SATUAN_PASCAL,
      pembahasan:
        'Dekomposisi perhitungan besaran:\n1. Hitung gaya berat kotak: F = m × g = 24 kg × 10 m/s² = 240 N\n2. Hitung luas alas kotak dan ubah ke m²: A = 40 cm × 30 cm = 1.200 cm² = 1.200 ÷ 10.000 = 0,12 m²\n3. Hitung tekanan pada meja: P = F ÷ A = 240 N ÷ 0,12 m² = 2.000 Pa\n(Rujukan: Materi M-02 & M-04)',
    },
  },

  // =========================================================================
  // PENGENALAN POLA (Butir 4 - 6)
  // =========================================================================
  {
    id: '20000000-0000-4000-8000-000000000004',
    urutan: 4,
    komponen_ct: ['pengenalan_pola'],
    jenis: 'pilih_tunggal',
    konten: {
      ilustrasi: 'soal_4',
      instruksi: 'Pilih satu jawaban yang paling tepat.',
      pertanyaan:
        'Perhatikan tiga benda berikut:\n(1) Mata kapak diasah hingga sangat tipis.\n(2) Jarum suntik dibuat berujung sangat runcing.\n(3) Paku payung memiliki ujung lancip.\nKesamaan pola fisika yang diterapkan pada ketiga benda tersebut adalah ....',
      opsi: [
        { id: 'a', teks: 'Memperkecil luas bidang sentuh agar menghasilkan tekanan lebih besar pada gaya tekan yang sama' },
        { id: 'b', teks: 'Memperbesar luas bidang sentuh agar gaya tekan berkurang saat digunakan' },
        { id: 'c', teks: 'Memperbesar massa benda agar tekanan ke permukaan menjadi semakin kecil' },
        { id: 'd', teks: 'Menghilangkan pengaruh luas permukaan terhadap besar gaya dorong' },
      ],
    },
    kunci: {
      benar: 'a',
      pembahasan:
        'Ketiga alat tersebut sengaja dibuat runcing atau tipis agar luas bidang sentuhnya (A) sangat kecil. Dengan gaya dorong yang sama, luas sentuh yang kecil menghasilkan tekanan (P = F ÷ A) yang jauh lebih besar sehingga mudah memotong atau menusuk benda. (Rujukan: Materi M-03 & M-05)',
    },
  },
  {
    id: '20000000-0000-4000-8000-000000000005',
    urutan: 5,
    komponen_ct: ['pengenalan_pola'],
    jenis: 'pilih_tunggal',
    konten: {
      ilustrasi: 'soal_5',
      instruksi: 'Pilih satu jawaban yang paling tepat.',
      pertanyaan:
        'Perhatikan data empat buah balok logam yang diletakkan di atas lantai datar berikut:\n• Balok P: Gaya berat = 120 N, Luas alas = 0,04 m²\n• Balok Q: Gaya berat = 120 N, Luas alas = 0,02 m²\n• Balok R: Gaya berat = 240 N, Luas alas = 0,04 m²\n• Balok S: Gaya berat = 300 N, Luas alas = 0,10 m²\nBerdasarkan pola perbandingan gaya dan luas alasnya, pasangan balok yang menghasilkan besar tekanan SAMA PERSIS adalah ....',
      opsi: [
        { id: 'a', teks: 'Balok P dan Balok S' },
        { id: 'b', teks: 'Balok P dan Balok R' },
        { id: 'c', teks: 'Balok Q dan Balok S' },
        { id: 'd', teks: 'Balok R dan Balok S' },
      ],
    },
    kunci: {
      benar: 'a',
      pembahasan:
        'Kita hitung besar tekanan tiap balok dengan rumus P = F ÷ A:\n• Balok P = 120 ÷ 0,04 = 3.000 Pa\n• Balok Q = 120 ÷ 0,02 = 6.000 Pa\n• Balok R = 240 ÷ 0,04 = 6.000 Pa\n• Balok S = 300 ÷ 0,10 = 3.000 Pa\nJadi, pasangan balok yang tekanannya sama persis adalah Balok P dan Balok S (sama-sama 3.000 Pa). (Rujukan: Materi M-03 & M-04)',
    },
  },
  {
    id: '20000000-0000-4000-8000-000000000006',
    urutan: 6,
    komponen_ct: ['pengenalan_pola'],
    jenis: 'pilih_ganda',
    konten: {
      ilustrasi: 'soal_6',
      instruksi: 'Pilih DUA pernyataan pola hubungan yang selalu benar sesuai prinsip tekanan zat padat!',
      pertanyaan:
        'Dalam sebuah percobaan menekan plastisin menggunakan balok kayu, siswa mengubah besar gaya tekan (F) dan luas bidang tekan (A).',
      opsi: [
        { id: 'a', teks: 'Jika luas bidang sentuh dijaga tetap dan gaya tekan diperbesar 3 kali lipat, tekanan meningkat menjadi 3 kali lipat' },
        { id: 'b', teks: 'Jika gaya tekan dijaga tetap dan luas bidang sentuh diperlebar 2 kali lipat, tekanan turun menjadi setengahnya' },
        { id: 'c', teks: 'Jika gaya tekan dan luas bidang sentuh sama-sama diperbesar 2 kali lipat, tekanan meningkat menjadi 4 kali lipat' },
        { id: 'd', teks: 'Perubahan luas bidang sentuh tidak akan mengubah tekanan selama balok terbuat dari kayu' },
      ],
    },
    kunci: {
      benar: ['a', 'b'],
      pembahasan:
        'Dari rumus P = F ÷ A, tekanan berbanding lurus dengan gaya tekan (F) dan berbanding terbalik dengan luas bidang sentuh (A). Artinya, jika gaya diperbesar 3 kali lipat (luas tetap), tekanan ikut naik 3 kali lipat. Sebaliknya, jika luas alas diperlebar 2 kali lipat (gaya tetap), tekanan turun menjadi setengahnya. (Rujukan: Materi M-03)',
    },
  },

  // =========================================================================
  // ABSTRAKSI (Butir 7 - 9)
  // =========================================================================
  {
    id: '20000000-0000-4000-8000-000000000007',
    urutan: 7,
    komponen_ct: ['abstraksi'],
    jenis: 'pilih_tunggal',
    konten: {
      ilustrasi: 'soal_7',
      instruksi: 'Pilih satu jawaban yang paling tepat.',
      pertanyaan:
        'Bacalah cerita berikut dengan cermat:\n"Pada pukul 07.30 WIB, Budi meletakkan sebuah akuarium kaca berbentuk balok berwarna bening di atas meja kayu ruang kelas. Akuarium tersebut memiliki gaya berat total 250 N, tinggi kaca 40 cm, dan luas alas 0,25 m²."\nInformasi manakah yang RELEVAN dan cukup digunakan untuk menghitung tekanan akuarium pada permukaan meja?',
      opsi: [
        { id: 'a', teks: 'Gaya berat total 250 N dan luas alas 0,25 m²' },
        { id: 'b', teks: 'Tinggi kaca 40 cm dan luas alas 0,25 m²' },
        { id: 'c', teks: 'Gaya berat total 250 N, tinggi kaca 40 cm, dan waktu 07.30 WIB' },
        { id: 'd', teks: 'Bahan meja kayu dan warna kaca akuarium yang bening' },
      ],
    },
    kunci: {
      benar: 'a',
      pembahasan:
        'Untuk menghitung tekanan akuarium pada meja (P = F ÷ A), kita hanya membutuhkan dua data utama, yaitu gaya berat total (250 N) dan luas alas yang menyentuh meja (0,25 m²). Tinggi kaca, warna bening, bahan meja, maupun jam kejadian adalah informasi tambahan yang tidak memengaruhi perhitungan tekanan. (Rujukan: Materi M-02 & M-04)',
    },
  },
  {
    id: '20000000-0000-4000-8000-000000000008',
    urutan: 8,
    komponen_ct: ['abstraksi'],
    jenis: 'pilih_ganda',
    konten: {
      ilustrasi: 'soal_8',
      instruksi: 'Pilih DUA keputusan desain yang tepat berdasarkan prinsip tekanan zat padat!',
      pertanyaan:
        'Seorang insinyur sipil merancang fondasi jembatan di atas tanah rawa yang lunak agar jembatan tidak ambles saat dilalui kendaraan berat.',
      opsi: [
        { id: 'a', teks: 'Memperlebar luas tapak fondasi beton yang menyentuh tanah agar gaya beban tersebar merata dan tekanan mengecil' },
        { id: 'b', teks: 'Menggunakan material struktur atas yang kuat namun lebih ringan untuk mengurangi gaya tekan total ke tanah' },
        { id: 'c', teks: 'Mengecat tiang jembatan dengan warna cerah agar gaya berat kendaraan berkurang' },
        { id: 'd', teks: 'Memperkecil ujung bawah tiang pancang menjadi runcing tanpa tapak agar beban terpusat di satu titik' },
      ],
    },
    kunci: {
      benar: ['a', 'b'],
      pembahasan:
        'Agar jembatan tidak ambles di tanah rawa yang lunak, tekanan pada tanah (P = F ÷ A) harus diperkecil. Caranya ada dua: memperlebar tapak fondasi beton agar beban tersebar luas (A diperbesar) dan memilih bahan struktur atas yang lebih ringan agar beban total berkurang (F diperkecil). (Rujukan: Materi M-05)',
    },
  },
  {
    id: '20000000-0000-4000-8000-000000000009',
    urutan: 9,
    komponen_ct: ['abstraksi'],
    jenis: 'pilih_tunggal',
    konten: {
      ilustrasi: 'soal_9',
      instruksi: 'Pilih satu jawaban yang paling tepat.',
      pertanyaan:
        'Seorang pendaki dengan gaya berat total 500 N harus melintasi jalur salju lunak yang hanya mampu menahan tekanan maksimal sebesar 4.000 Pa agar tidak terperosok. Tersedia empat pilihan ukuran total luas sepasang alas sepatu salju berikut. Pilihan manakah yang PALING EFEKTIF dan aman digunakan pendaki tersebut?',
      opsi: [
        { id: 'a', teks: '800 cm², karena menghasilkan tekanan 6.250 Pa yang lebih besar dari batas salju' },
        { id: 'b', teks: '1.000 cm², karena menghasilkan tekanan 5.000 Pa yang mendekati batas salju' },
        { id: 'c', teks: '1.250 cm², karena menghasilkan tekanan tepat 4.000 Pa sehingga memenuhi batas aman maksimal salju' },
        { id: 'd', teks: '500 cm², karena luas yang kecil mempermudah langkah pendaki di salju' },
      ],
    },
    kunci: {
      benar: 'c',
      pembahasan:
        'Kita hitung luas minimal alas sepatu yang dibutuhkan agar tekanan tidak melebihi batas salju 4.000 Pa:\nA minimal = F ÷ P maksimal = 500 N ÷ 4.000 Pa = 0,125 m² = 1.250 cm².\nJika luas alas kurang dari 1.250 cm² (seperti 500 cm², 800 cm², atau 1.000 cm²), tekanannya melebihi 4.000 Pa sehingga pendaki akan terperosok. Jadi ukuran yang paling tepat dan aman adalah 1.250 cm². (Rujukan: Materi M-04 & M-05)',
    },
  },

  // =========================================================================
  // DESAIN ALGORITMA (Butir 10 - 12)
  // =========================================================================
  {
    id: '20000000-0000-4000-8000-000000000010',
    urutan: 10,
    komponen_ct: ['desain_algoritma'],
    jenis: 'pilih_tunggal',
    konten: {
      ilustrasi: 'soal_10',
      instruksi: 'Pilih satu jawaban yang paling tepat.',
      pertanyaan:
        'Sebuah peti kemas kecil memiliki gaya berat 750 N dan diletakkan di atas lantai gudang dengan luas bidang sentuh alas sebesar 2.500 cm². Dengan menerapkan langkah konversi satuan dan rumus tekanan yang benar, besar tekanan peti pada lantai gudang adalah ....',
      opsi: [
        { id: 'a', teks: '0,3 Pa' },
        { id: 'b', teks: '30 Pa' },
        { id: 'c', teks: '300 Pa' },
        { id: 'd', teks: '3.000 Pa' },
      ],
    },
    kunci: {
      benar: 'd',
      pembahasan:
        'Ikuti dua langkah hitungnya secara berurutan:\n1. Ubah luas alas dari cm² ke m²: A = 2.500 cm² ÷ 10.000 = 0,25 m²\n2. Hitung tekanan: P = F ÷ A = 750 N ÷ 0,25 m² = 3.000 Pa\n(Rujukan: Materi M-04)',
    },
  },
  {
    id: '20000000-0000-4000-8000-000000000011',
    urutan: 11,
    komponen_ct: ['desain_algoritma'],
    jenis: 'susun_urutan',
    konten: {
      ilustrasi: 'soal_11',
      instruksi:
        'Susunlah urutan langkah algoritma yang paling logis dan sistematis untuk menentukan luas alas minimal (A) sebuah balok agar tekanan yang dihasilkannya tidak melebihi batas tertentu!',
      butir: [
        { id: 'step_1', teks: 'Mengidentifikasi besar gaya tekan (F) dalam Newton dan batas tekanan maksimal (P) dalam Pascal.' },
        { id: 'step_2', teks: 'Mengubah persamaan dasar P = F ÷ A menjadi rumus untuk mencari luas bidang sentuh A = F ÷ P.' },
        { id: 'step_3', teks: 'Memasukkan nilai F dan P ke dalam persamaan A = F ÷ P lalu menghitung hasil pembagiannya dalam satuan m².' },
        { id: 'step_4', teks: 'Memeriksa kembali hasil perhitungan dengan mengalikan nilai P dan A untuk memastikan hasilnya sama dengan F.' },
      ],
    },
    kunci: {
      urutan: ['step_1', 'step_2', 'step_3', 'step_4'],
      pembahasan:
        'Langkah penyelesaian yang runtut dimulai dari: (1) mencatat gaya tekan F dan batas tekanan P yang diketahui, (2) membalik rumus menjadi A = F ÷ P, (3) memasukkan angka dan menghitung hasilnya dalam m², lalu (4) memeriksa kembali hasil hitung dengan memastikan P × A = F. (Rujukan: Materi M-04)',
    },
  },
  {
    id: '20000000-0000-4000-8000-000000000012',
    urutan: 12,
    komponen_ct: ['desain_algoritma'],
    jenis: 'isian_angka',
    konten: {
      ilustrasi: 'soal_12',
      label: 'Tekanan Total',
      instruksi:
        'Sebuah lemari arsip besi memiliki gaya berat total 900 N dan ditopang oleh 4 buah kaki penyangga yang identik. Jika luas alas masing-masing kaki penyangga adalah 25 cm², hitunglah besar tekanan total yang diberikan keempat kaki lemari tersebut pada lantai dalam satuan Pascal!',
      satuan_dikunci: null,
    },
    kunci: {
      nilai: 90000,
      toleransi: 0,
      satuan: SATUAN_PASCAL,
      pembahasan:
        'Ikuti langkah algoritma penyelesaian berikut:\n1. Hitung luas total keempat kaki lemari: A total = 4 × 25 cm² = 100 cm²\n2. Ubah ke satuan SI (m²): A total = 100 ÷ 10.000 = 0,01 m²\n3. Hitung tekanan total pada lantai: P = F ÷ A total = 900 N ÷ 0,01 m² = 90.000 Pa\n(Rujukan: Materi M-04)',
    },
  },

  // =========================================================================
  // DEBUGGING (Butir 13 - 15)
  // =========================================================================
  {
    id: '20000000-0000-4000-8000-000000000013',
    urutan: 13,
    komponen_ct: ['debugging'],
    jenis: 'pilih_tunggal',
    konten: {
      ilustrasi: 'soal_13',
      instruksi: 'Pilih satu jawaban yang paling tepat.',
      pertanyaan:
        'Perhatikan langkah pengerjaan seorang siswa berikut saat menghitung tekanan sebuah balok (F = 500 N, luas alas A = 250 cm²):\n• Langkah 1: Diketahui F = 500 N dan A = 250 cm².\n• Langkah 2: Konversi satuan luas A = 250 cm² ÷ 100 = 2,5 m².\n• Langkah 3: P = F ÷ A = 500 N ÷ 2,5 m² = 200 Pa.\n• Langkah 4: Jadi tekanan balok adalah 200 Pa.\nLetak kesalahan pertama yang menyebabkan hasil akhir keliru terdapat pada ....',
      opsi: [
        { id: 'a', teks: 'Langkah 1, karena satuan gaya seharusnya kilogram' },
        { id: 'b', teks: 'Langkah 2, karena konversi cm² ke m² seharusnya dibagi 10.000 menjadi 0,025 m² (bukan dibagi 100)' },
        { id: 'c', teks: 'Langkah 3, karena rumus tekanan seharusnya F × A' },
        { id: 'd', teks: 'Langkah 4, karena satuan tekanan seharusnya Joule' },
      ],
    },
    kunci: {
      benar: 'b',
      pembahasan:
        'Kesalahan pertama ada pada Langkah 2. Karena 1 m² = 10.000 cm², mengubah 250 cm² ke m² harus dibagi 10.000 (hasilnya 0,025 m²), bukan dibagi 100. Dengan luas 0,025 m², tekanan yang benar adalah 500 ÷ 0,025 = 20.000 Pa. (Rujukan: Materi M-04)',
    },
  },
  {
    id: '20000000-0000-4000-8000-000000000014',
    urutan: 14,
    komponen_ct: ['debugging'],
    jenis: 'tandai_langkah',
    konten: {
      ilustrasi: 'soal_14',
      soal: 'Sebuah meja belajar memiliki gaya berat total 640 N dengan luas bidang sentuh seluruh kakinya 0,032 m². Periksa empat langkah perhitungan berikut, tandai langkah yang keliru, pilih perbaikannya, dan hitung nilai tekanan yang benar:',
      langkah: [
        { id: 'l1', teks: 'Diketahui gaya tekan F = 640 N dan luas bidang sentuh A = 0,032 m².', perbaikan: [] },
        { id: 'l2', teks: 'Karena satuan sudah dalam N dan m², tidak perlu konversi satuan lagi.', perbaikan: [] },
        {
          id: 'l3',
          teks: 'Menghitung tekanan menggunakan rumus P = A ÷ F = 0,032 ÷ 640 = 0,00005.',
          perbaikan: [
            { id: 'p3a', teks: 'P = F ÷ A = 640 N ÷ 0,032 m² = 20.000 Pa' },
            { id: 'p3b', teks: 'P = F × A = 640 N × 0,032 m² = 20,48 Pa' },
          ],
        },
        { id: 'l4', teks: 'Menuliskan satuan tekanan akhir dalam Pascal (Pa).', perbaikan: [] },
      ],
      hitung_ulang: {
        label: 'Tekanan yang benar',
        satuan_dikunci: null,
      },
    },
    kunci: {
      keliru: ['l3'],
      perbaikan: { l3: 'p3a' },
      jenis_kesalahan: { l3: 'rumus_keliru' },
      hitung_ulang: {
        nilai: 20000,
        toleransi: 0,
        satuan: SATUAN_PASCAL,
      },
      pembahasan:
        'Kesalahan terjadi pada Langkah 3 karena rumusnya terbalik menjadi P = A ÷ F. Seharusnya tekanan dihitung dengan gaya dibagi luas bidang sentuh: P = F ÷ A = 640 N ÷ 0,032 m² = 20.000 Pa. (Rujukan: Materi M-04)',
    },
  },
  {
    id: '20000000-0000-4000-8000-000000000015',
    urutan: 15,
    komponen_ct: ['debugging'],
    jenis: 'pilih_tunggal',
    konten: {
      ilustrasi: 'soal_15',
      instruksi: 'Pilih satu jawaban yang paling tepat.',
      pertanyaan:
        'Perhatikan data dua balok di atas lantai berikut (g = 10 m/s²):\n• Balok X bermassa 6 kg dengan luas alas 30 cm².\n• Balok Y bermassa 12 kg dengan luas alas 120 cm².\nRudi menyimpulkan: "Balok Y pasti menghasilkan tekanan dua kali lebih besar daripada Balok X karena massa Balok Y dua kali lebih berat." Evaluasi dan koreksi yang paling tepat terhadap pernyataan Rudi adalah ....',
      opsi: [
        { id: 'a', teks: 'Pernyataan Rudi benar karena massa adalah satu-satunya faktor penentu tekanan' },
        { id: 'b', teks: 'Pernyataan Rudi keliru; tekanan Balok X (20.000 Pa) justru dua kali lebih besar daripada Balok Y (10.000 Pa) karena luas alas Balok Y empat kali lebih lebar' },
        { id: 'c', teks: 'Pernyataan Rudi keliru karena kedua balok menghasilkan tekanan yang sama besar yaitu 10.000 Pa' },
        { id: 'd', teks: 'Pernyataan Rudi benar karena luas alas Balok Y lebih besar sehingga memperbesar tekanannya' },
      ],
    },
    kunci: {
      benar: 'b',
      pembahasan:
        'Kita hitung tekanan kedua balok satu per satu:\n1. Balok X: F = 6 × 10 = 60 N, luas A = 30 cm² = 0,003 m² → P = 60 ÷ 0,003 = 20.000 Pa\n2. Balok Y: F = 12 × 10 = 120 N, luas A = 120 cm² = 0,012 m² → P = 120 ÷ 0,012 = 10.000 Pa\nJadi pernyataan Rudi keliru. Meskipun massa Balok Y dua kali lebih berat, luas alasnya empat kali lebih lebar sehingga tekanan Balok X justru dua kali lebih besar daripada Balok Y. (Rujukan: Materi M-03, M-04, & M-05)',
    },
  },
];

async function main() {
  console.log('--- SEEDING 15 BUTIR BANK SOAL KUIS AKHIR (UNICODE BERSIH + ILUSTRASI) ---');

  // 1. Bersihkan percobaan uji coba milik validator.ahli (jika ada), pertahankan siswa.tuntas
  const { data: valProfile } = await supabase
    .from('profiles')
    .select('id')
    .eq('username', 'validator.ahli')
    .maybeSingle();

  if (valProfile) {
    const { data: valPerc } = await supabase
      .from('kuis_percobaan')
      .select('id')
      .eq('siswa_id', valProfile.id);
    if (valPerc && valPerc.length > 0) {
      const pIds = valPerc.map((p) => p.id);
      await supabase.from('kuis_jawaban').delete().in('percobaan_id', pIds);
      await supabase.from('kuis_percobaan').delete().in('id', pIds);
      console.log(`   -> ${pIds.length} percobaan uji validator.ahli dibersihkan.`);
    }
  }

  // 2. Upsert 15 soal kuis + kuis_kunci secara idempoten (aman jika siswa.tuntas sudah punya referensi)
  for (const s of BANK_SOAL_KUIS) {
    const { error: eSoal } = await supabase.from('kuis_soal').upsert({
      id: s.id,
      urutan: s.urutan,
      komponen_ct: s.komponen_ct,
      jenis: s.jenis,
      konten: s.konten,
      terbit: true,
    });
    if (eSoal) throw eSoal;

    const { error: eKunci } = await supabase.from('kuis_kunci').upsert({
      kuis_soal_id: s.id,
      kunci: s.kunci,
    });
    if (eKunci) throw eKunci;
  }

  // Hapus soal kuis lain yang bukan bagian dari 15 ID resmi
  const validIds = new Set(BANK_SOAL_KUIS.map((s) => s.id));
  const { data: allSoal } = await supabase.from('kuis_soal').select('id');
  const staleIds = (allSoal || []).map((s) => s.id).filter((id) => !validIds.has(id));
  if (staleIds.length > 0) {
    await supabase.from('catatan_belajar').delete().in('kuis_soal_id', staleIds);
    await supabase.from('kuis_jawaban').delete().in('soal_id', staleIds);
    await supabase.from('kuis_kunci').delete().in('kuis_soal_id', staleIds);
    await supabase.from('kuis_soal').delete().in('id', staleIds);
  }

  console.log(`Selesai! ${BANK_SOAL_KUIS.length} butir soal kuis akhir (Unicode bersih + ilustrasi) berhasil diperbarui.`);
}

main().catch((err) => {
  console.error('Gagal seeding kuis:', err);
  process.exit(1);
});
