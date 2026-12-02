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

async function main() {
  console.log('--- SEEDING KUIS AKHIR & MATERI TAMBAHAN ---');

  // Ambil ID Materi Bagian untuk Tautan Catatan Belajar
  const { data: listMateri } = await supabase
    .from('materi_bagian')
    .select('id, kode, judul');

  const mapMateri = new Map((listMateri || []).map((m) => [m.kode, m.id]));
  const m01Id = mapMateri.get('M-01') || null;
  const m02Id = mapMateri.get('M-02') || null;
  const m03Id = mapMateri.get('M-03') || null;
  const m04Id = mapMateri.get('M-04') || null;
  const m05Id = mapMateri.get('M-05') || null;

  // 1. Bersihkan kuis_soal lama bila ada
  const { data: soalLama } = await supabase.from('kuis_soal').select('id');
  if (soalLama && soalLama.length > 0) {
    const ids = soalLama.map((s) => s.id);
    await supabase.from('catatan_belajar').delete().in('kuis_soal_id', ids);
    await supabase.from('kuis_kunci').delete().in('kuis_soal_id', ids);
    await supabase.from('kuis_jawaban').delete().in('kuis_soal_id', ids);
    await supabase.from('kuis_soal').delete().in('id', ids);
  }

  // 2. Soal 1: Dekomposisi (Pilih Tunggal)
  const idSoal1 = '11111111-1111-4111-8111-111111111111';
  await supabase.from('kuis_soal').insert({
    id: idSoal1,
    urutan: 1,
    jenis: 'pilih_tunggal',
    komponen_ct: 'dekomposisi',
    terbit: true,
    konten: {
      instruksi: 'Pilihlah satu jawaban yang paling tepat mengenai pemecahan masalah berikut.',
      pertanyaan:
        'Seorang pendaki mengalami kesulitan berjalan di atas salju lunak karena kakinya selalu amblas. Untuk memecahkan masalah ini dengan dekomposisi konsep tekanan zat padat, variabel apa yang paling tepat dipilah untuk dimodifikasi?',
      opsi: [
        { id: 'opt_a', teks: 'Memperbesar luas bidang alas kontak sepatu (misal menggunakan snowshoes)' },
        { id: 'opt_b', teks: 'Mengganti warna pakaian pendaki agar lebih menyerap panas salju' },
        { id: 'opt_c', teks: 'Mempercepat frekuensi langkah kaki saat berjalan di atas salju' },
        { id: 'opt_d', teks: 'Memilih tas punggung dengan bahan yang kedap air' },
      ],
    },
  });

  await supabase.from('kuis_kunci').insert({
    kuis_soal_id: idSoal1,
    kunci: {
      opsi_benar: 'opt_a',
      pembahasan:
        'Sesuai persamaan P = F / A, besar tekanan berbanding terbalik dengan luas permukaan bidang kontak (A). Memperbesar luas alas sepatu dengan snowshoes akan memperkecil tekanan pada salju, mencegah kaki amblas.',
    },
  });

  if (m03Id) {
    await supabase.from('catatan_belajar').insert([
      {
        kuis_soal_id: idSoal1,
        opsi_id: 'opt_b',
        miskonsepsi: 'Mengira sifat kalor atau warna pakaian mengubah besaran tekanan mekanik.',
        penjelasan: 'Warna pakaian memengaruhi penyerapan kalor radiasi, tetapi tidak mengubah gaya tekan atau luas bidang tekan pada salju.',
        materi_bagian_id: m03Id,
      },
      {
        kuis_soal_id: idSoal1,
        opsi_id: 'opt_c',
        miskonsepsi: 'Menganggap kecepatan gerak meniadakan gaya gravitasi atau tekanan.',
        penjelasan: 'Frekuensi langkah tidak mengurangi gaya berat tubuh yang bertumpu pada luas bidang alas sepatu.',
        materi_bagian_id: m03Id,
      },
      {
        kuis_soal_id: idSoal1,
        opsi_id: 'opt_d',
        miskonsepsi: 'Menyertakan variabel ketahanan air yang tidak berpengaruh pada distribusi gaya.',
        penjelasan: 'Kekedapan air tas tidak berkaitan dengan faktor gaya tekan dan luas penampang alas.',
        materi_bagian_id: m03Id,
      },
    ]);
  }

  // 3. Soal 2: Abstraksi (Sortir Kolom)
  const idSoal2 = '22222222-2222-4222-8222-222222222222';
  await supabase.from('kuis_soal').insert({
    id: idSoal2,
    urutan: 2,
    jenis: 'sortir_kolom',
    komponen_ct: 'abstraksi',
    terbit: true,
    konten: {
      instruksi: 'Kelompokkan informasi berikut ke dalam kolom "Data Relevan" (diperlukan menghitung tekanan) atau "Data Pengalih" (tidak relevan).',
      kolom: [
        { id: 'relevan', label: 'Data Relevan' },
        { id: 'pengalih', label: 'Data Pengalih' },
      ],
      butir: [
        { id: 'b1', teks: 'Massa balok besi: 12 kg' },
        { id: 'b2', teks: 'Ukuran penampang alas balok: 10 cm × 20 cm' },
        { id: 'b3', teks: 'Balok dicat dengan warna perak mengkilap' },
        { id: 'b4', teks: 'Harga balok di toko bangunan: Rp150.000' },
      ],
    },
  });

  await supabase.from('kuis_kunci').insert({
    kuis_soal_id: idSoal2,
    kunci: {
      peta: {
        b1: 'relevan',
        b2: 'relevan',
        b3: 'pengalih',
        b4: 'pengalih',
      },
      pembahasan:
        'Untuk menghitung tekanan (P = F / A), kita membutuhkan gaya F (dari massa balok m × g) dan luas bidang alas A (dari ukuran penampang 10 cm × 20 cm). Warna cat dan harga merupakan data pengalih yang tidak relevan secara fisika.',
    },
  });

  if (m02Id) {
    await supabase.from('catatan_belajar').insert({
      kuis_soal_id: idSoal2,
      opsi_id: null,
      miskonsepsi: 'Memasukkan parameter atribut fisik non-mekanik ke dalam formula perhitungan.',
      penjelasan: 'Abstraksi menuntut siswa mengabaikan variabel sekunder seperti warna, harga, atau nama merk balok.',
      materi_bagian_id: m02Id,
    });
  }

  // 4. Soal 3: Pengenalan Pola (Pilih Tunggal)
  const idSoal3 = '33333333-3333-4333-8333-333333333333';
  await supabase.from('kuis_soal').insert({
    id: idSoal3,
    urutan: 3,
    jenis: 'pilih_tunggal',
    komponen_ct: 'pengenalan_pola',
    terbit: true,
    konten: {
      instruksi: 'Amatilah pola hubungan besaran pada tabel percobaan berikut.',
      pertanyaan:
        'Dari data percobaan: Balok 1 (F = 100 N, A = 0,05 m² → P = 2.000 Pa), Balok 2 (F = 100 N, A = 0,10 m² → P = 1.000 Pa), Balok 3 (F = 100 N, A = 0,20 m² → P = 500 Pa). Pola hubungan apa yang dapat disimpulkan?',
      opsi: [
        { id: 'opt_p1', teks: 'Jika gaya tetap, tekanan berbanding terbalik dengan luas penampang (makin luas A, makin kecil P)' },
        { id: 'opt_p2', teks: 'Jika gaya tetap, tekanan berbanding lurus dengan luas penampang (makin luas A, makin besar P)' },
        { id: 'opt_p3', teks: 'Luas penampang alas tidak memengaruhi besarnya tekanan zat padat' },
        { id: 'opt_p4', teks: 'Tekanan selalu bernilai konstan berapapun luas bidang alas balok' },
      ],
    },
  });

  await supabase.from('kuis_kunci').insert({
    kuis_soal_id: idSoal3,
    kunci: {
      opsi_benar: 'opt_p1',
      pembahasan:
        'Ketika gaya tekan (F) konstan pada 100 N, penggandaan luas alas A (0,05 → 0,10 → 0,20 m²) menyebabkan nilai tekanan P berkurang menjadi separuhnya (2.000 → 1.000 → 500 Pa). Ini membuktikan hubungan berbanding terbalik.',
    },
  });

  if (m03Id) {
    await supabase.from('catatan_belajar').insert({
      kuis_soal_id: idSoal3,
      opsi_id: 'opt_p2',
      miskonsepsi: 'Mengira luas bidang kontak berbanding lurus dengan tekanan.',
      penjelasan: 'Luas penampang berada di posisi penyebut pada rumus P = F / A, sehingga hubungannya adalah berbanding terbalik.',
      materi_bagian_id: m03Id,
    });
  }

  // 5. Soal 4: Desain Algoritma (Susun Urutan)
  const idSoal4 = '44444444-4444-4444-8444-444444444444';
  await supabase.from('kuis_soal').insert({
    id: idSoal4,
    urutan: 4,
    jenis: 'susun_urutan',
    komponen_ct: 'desain_algoritma',
    terbit: true,
    konten: {
      instruksi: 'Susunlah langkah-langkah prosedural penyelesaian perhitungan tekanan balok ke urutan yang benar dari awal hingga akhir.',
      butir: [
        { id: 'step_a', teks: '1. Hitung gaya berat balok dengan F = massa (m) × percepatan gravitasi (g)' },
        { id: 'step_b', teks: '2. Hitung luas bidang tekan (A = p × l) dan konversikan satuannya dari cm² ke m²' },
        { id: 'step_c', teks: '3. Bagilah gaya tekan (F) dengan luas bidang tekan (A) menggunakan rumus P = F / A' },
        { id: 'step_d', teks: '4. Tuliskan hasil akhir perhitungan lengkap dengan satuan Pascal (Pa) atau N/m²' },
      ],
    },
  });

  await supabase.from('kuis_kunci').insert({
    kuis_soal_id: idSoal4,
    kunci: {
      urutan: ['step_a', 'step_b', 'step_c', 'step_d'],
      pembahasan:
        'Langkah algoritma yang tepat diawali dengan menentukan gaya tekan F (Newton), mengonversi satuan luas bidang kontak A ke m² (SI), menghitung rasio P = F / A, lalu menuliskan hasil akhir dalam satuan Pascal (N/m²).',
    },
  });

  if (m04Id) {
    await supabase.from('catatan_belajar').insert({
      kuis_soal_id: idSoal4,
      opsi_id: null,
      miskonsepsi: 'Melakukan perhitungan rumus tanpa menyamakan satuan ke sistem SI terlebih dahulu.',
      penjelasan: 'Konversi satuan luas dari cm² ke m² wajib dilakukan sebelum membagi gaya tekan agar menghasilkan satuan standar Pascal.',
      materi_bagian_id: m04Id,
    });
  }

  // 6. Soal 5: Debugging (Pilih Tunggal)
  const idSoal5 = '55555555-5555-4555-8555-555555555555';
  await supabase.from('kuis_soal').insert({
    id: idSoal5,
    urutan: 5,
    jenis: 'pilih_tunggal',
    komponen_ct: 'debugging',
    terbit: true,
    konten: {
      instruksi: 'Analisis kekeliruan langkah perhitungan pada skenario berikut.',
      pertanyaan:
        'Seorang siswa menghitung tekanan balok dengan gaya F = 50 N dan luas alas A = 200 cm². Siswa tersebut menulis: A = 200 cm² = 2 m² sehingga P = 50 / 2 = 25 Pa. Di manakah letak kesalahan (bug) dari langkah siswa tersebut?',
      opsi: [
        { id: 'bug_1', teks: 'Kesalahan konversi satuan: 200 cm² seharusnya dibagi 10.000 menjadi 0,02 m², bukan 2 m²' },
        { id: 'bug_2', teks: 'Kesalahan rumus: seharusnya tekanan dihitung dengan P = F × A' },
        { id: 'bug_3', teks: 'Kesalahan satuan: satuan akhir tekanan seharusnya Newton (N), bukan Pascal (Pa)' },
        { id: 'bug_4', teks: 'Kesalahan gaya: gaya F seharusnya dikalikan dengan luas penampang balok' },
      ],
    },
  });

  await supabase.from('kuis_kunci').insert({
    kuis_soal_id: idSoal5,
    kunci: {
      opsi_benar: 'bug_1',
      pembahasan:
        '1 meter = 100 cm, maka 1 m² = (100 cm)² = 10.000 cm². Sehingga 200 cm² = 200 / 10.000 = 0,02 m². Nilai tekanan yang benar adalah P = 50 N / 0,02 m² = 2.500 Pa (atau 2,5 kPa).',
    },
  });

  if (m04Id) {
    await supabase.from('catatan_belajar').insert({
      kuis_soal_id: idSoal5,
      opsi_id: 'bug_2',
      miskonsepsi: 'Mengira rumus tekanan adalah perkalian gaya dan luas.',
      penjelasan: 'Tekanan adalah gaya per satuan luas (P = F / A), bukan perkalian.',
      materi_bagian_id: m04Id,
    });
  }

  // 7. Seed materi_tambahan jika belum ada
  const { data: mtList } = await supabase.from('materi_tambahan').select('id');
  if (!mtList || mtList.length === 0) {
    console.log('Menambahkan contoh materi tambahan...');
    await supabase.from('materi_tambahan').insert([
      {
        id: '99999999-9999-4999-8999-999999999991',
        guru_id: null,
        kelas_id: null,
        jenis: 'pdf',
        judul: 'Modul Pengayaan: Penerapan Tekanan Zat Padat dalam Rekayasa Konstruksi',
        keterangan: 'Membahas perancangan pondasi tiang pancang dan alas roda traktor di tanah lunak.',
        berkas_url: 'modul-pengayaan-tekanan.pdf',
        ukuran_byte: 2450000,
        bagian_syarat_id: m04Id,
        terbit: true,
      },
      {
        id: '99999999-9999-4999-8999-999999999992',
        guru_id: null,
        kelas_id: null,
        jenis: 'video',
        judul: 'Video Eksperimen: Perbandingan Amblasnya Paku Runcing vs Tumpul',
        keterangan: 'Video demonstrasi laboratorium IPA SMPN 24 Semarang.',
        video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        bagian_syarat_id: m03Id,
        terbit: true,
      },
    ]);
  }

  console.log('✓ SEED KUIS AKHIR & MATERI TAMBAHAN SELESAI!');
}

main().catch((err) => {
  console.error('Gagal menjalankan seed kuis:', err);
  process.exit(1);
});
