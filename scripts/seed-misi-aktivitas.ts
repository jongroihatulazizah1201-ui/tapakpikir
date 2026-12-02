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
  console.log('Seeding aktivitas, kunci, petunjuk, dan catatan belajar untuk Misi 1...');

  // ID Fase Misi 1
  const FASE_1 = '2f2b831a-bae6-4ee9-915c-965ca9b6a2e1'; // Orientasi (Dekomposisi)
  const FASE_2 = 'a0c61d77-cdf8-4f7d-ba5f-1d59dedcc6d8'; // Pengorganisasian (Abstraksi)
  const FASE_3 = '8106bf1f-4333-4ca2-a0e3-5458b847da1d'; // Penyelidikan (Pengenalan Pola)
  const FASE_4 = 'cf0eec30-6cd4-4659-8a29-fdeacbe47754'; // Solusi (Desain Algoritma)
  const FASE_5 = '0411b318-8f9a-4929-93cc-bea5f634d57a'; // Evaluasi (Debugging)

  // ID Bagian Materi Pokok untuk Catatan Belajar
  const M_02 = '1a2b99a6-63c8-4c78-af1a-e24279707132'; // Pengertian Tekanan & Gaya
  const M_03 = 'c6a9dc8b-a254-4ba3-a434-d0047d04aff1'; // Faktor yang Memengaruhi (Gaya & Luas)
  const M_04 = '927172f4-0ecc-4cc4-bbc9-68943f431dfd'; // Persamaan dan Satuan (P = F/A)

  // 1. FASE 1: Catatan Belajar untuk opsi salah di aktivitas yang sudah ada
  const aktFase1Id = 'b497f18d-e804-46ce-b346-ab0a05b3ea8f';
  await supabase.from('catatan_belajar').delete().eq('aktivitas_id', aktFase1Id);
  await supabase.from('catatan_belajar').insert([
    {
      aktivitas_id: aktFase1Id,
      opsi_id: 'opt1',
      miskonsepsi: 'Menganggap estetika atau bahan pelengkap menentukan besaran fisika tekanan.',
      penjelasan: 'Warna dan tali sepatu tidak memengaruhi interaksi gaya berat dan luas bidang kontak ke lumpur.',
      materi_bagian_id: M_02,
    },
    {
      aktivitas_id: aktFase1Id,
      opsi_id: 'opt3',
      miskonsepsi: 'Menghubungkan amblasnya benda dengan faktor lingkungan luar yang tidak relevan.',
      penjelasan: 'Kecepatan angin tidak memberikan gaya tekan yang signifikan pada alas sepatu ke tanah lunak.',
      materi_bagian_id: M_02,
    },
    {
      aktivitas_id: aktFase1Id,
      opsi_id: 'opt4',
      miskonsepsi: 'Mengira suhu lingkungan menentukan tekanan mekanis zat padat.',
      penjelasan: 'Suhu tidak memengaruhi besarnya gaya tekan per satuan luas pada peristiwa sepatu amblas.',
      materi_bagian_id: M_02,
    },
  ]);
  console.log('✓ Fase 1 Catatan Belajar seeded.');

  // 2. FASE 2: Sortir Informasi (sortir_kolom)
  // Bersihkan aktivitas lama di fase 2
  const { data: aktF2Old } = await supabase.from('aktivitas').select('id').eq('fase_id', FASE_2);
  if (aktF2Old) {
    for (const a of aktF2Old) {
      await supabase.from('catatan_belajar').delete().eq('aktivitas_id', a.id);
      await supabase.from('petunjuk').delete().eq('aktivitas_id', a.id);
      await supabase.from('aktivitas_kunci').delete().eq('aktivitas_id', a.id);
      await supabase.from('aktivitas').delete().eq('id', a.id);
    }
  }

  const { data: aktF2, error: errF2 } = await supabase
    .from('aktivitas')
    .insert({
      fase_id: FASE_2,
      urutan: 1,
      jenis: 'sortir_kolom',
      komponen_ct: ['abstraksi', 'dekomposisi'],
      terbit: true,
      konten: {
        instruksi:
          'Pilahlah setiap informasi dari kasus sepatu Rani ke dalam kolom yang sesuai: Diketahui, Ditanya, atau Informasi Tidak Relevan.',
        kolom: [
          { id: 'k_diketahui', label: 'Diketahui' },
          { id: 'k_ditanya', label: 'Ditanya' },
          { id: 'k_tidak_relevan', label: 'Tidak Relevan' },
        ],
        butir: [
          { id: 'b_gaya', teks: 'Gaya tekan berat anak: F = 400 N' },
          { id: 'b_luas', teks: 'Luas alas sepatu biasa: A = 200 cm² (0,02 m²)' },
          { id: 'b_tekanan', teks: 'Besar tekanan pada lumpur (P)' },
          { id: 'b_warna', teks: 'Sepatu Rani berwarna hitam' },
          { id: 'b_waktu', teks: 'Kejadian saat pulang sekolah pukul 14.00' },
        ],
      },
    })
    .select('id')
    .single();

  if (errF2 || !aktF2) throw errF2;

  await supabase.from('aktivitas_kunci').insert({
    aktivitas_id: aktF2.id,
    kunci: {
      peta: {
        b_gaya: 'k_diketahui',
        b_luas: 'k_diketahui',
        b_tekanan: 'k_ditanya',
        b_warna: 'k_tidak_relevan',
        b_waktu: 'k_tidak_relevan',
      },
    },
    pembahasan: {
      penjelasan:
        'Informasi penting yang diketahui untuk menyelesaikan masalah tekanan adalah gaya tekan F (400 N) dan luas bidang sentuh A (200 cm²). Yang ditanya adalah besar tekanan P. Warna sepatu dan waktu kejadian adalah detail pengecoh yang tidak relevan dengan rumus fisika P = F/A.',
    },
  });

  await supabase.from('petunjuk').insert([
    {
      aktivitas_id: aktF2.id,
      tingkat: 1,
      isi: 'Fokuskan perhatian pada variabel fisika yang diperlukan untuk menghitung tekanan pada rumus P = F/A.',
    },
    {
      aktivitas_id: aktF2.id,
      tingkat: 2,
      isi: 'Besaran seperti gaya (N) dan luas (cm² atau m²) sudah ada nilainya, sedangkan tekanan adalah besaran yang ingin dicari.',
    },
    {
      aktivitas_id: aktF2.id,
      tingkat: 3,
      isi: 'Detail seperti warna sepatu dan jam kejadian tidak memengaruhi nilai tekanan fisika, sehingga masuk ke kelompok Tidak Relevan.',
    },
  ]);

  // Catatan belajar untuk tiap butir salah (item:<id>)
  await supabase.from('catatan_belajar').insert([
    {
      aktivitas_id: aktF2.id,
      opsi_id: 'item:b_gaya',
      miskonsepsi: 'Gaya berat dianggap sebagai hal yang ditanyakan atau tidak relevan.',
      penjelasan: 'Nilai gaya tekan F = 400 N sudah diberikan secara eksplisit dalam cerita masalah, sehingga tergolong Diketahui.',
      materi_bagian_id: M_02,
    },
    {
      aktivitas_id: aktF2.id,
      opsi_id: 'item:b_luas',
      miskonsepsi: 'Luas alas tidak dikenali sebagai variabel penting dalam rumus tekanan.',
      penjelasan: 'Luas bidang sentuh A adalah pembagi utama dalam menentukan tekanan P = F/A.',
      materi_bagian_id: M_03,
    },
    {
      aktivitas_id: aktF2.id,
      opsi_id: 'item:b_tekanan',
      miskonsepsi: 'Menganggap tekanan sudah diketahui dalam soal.',
      penjelasan: 'Nilai tekanan belum diketahui dan merupakan inti persoalan yang harus kita cari solusinya.',
      materi_bagian_id: M_04,
    },
    {
      aktivitas_id: aktF2.id,
      opsi_id: 'item:b_warna',
      miskonsepsi: 'Memasukkan informasi visual sekunder ke dalam data perhitungan fisika.',
      penjelasan: 'Warna benda tidak memengaruhi massa maupun luas bidang kontak mekanis.',
      materi_bagian_id: M_03,
    },
    {
      aktivitas_id: aktF2.id,
      opsi_id: 'item:b_waktu',
      miskonsepsi: 'Mengira waktu kejadian relevan dengan tekanan zat padat.',
      penjelasan: 'Tekanan statis zat padat tidak bergantung pada jam kejadian berlangsung.',
      materi_bagian_id: M_02,
    },
  ]);
  console.log('✓ Fase 2 Sortir Kolom seeded.');

  // 3. FASE 3: Penyelidikan (simulasi_pilih)
  const { data: aktF3Old } = await supabase.from('aktivitas').select('id').eq('fase_id', FASE_3);
  if (aktF3Old) {
    for (const a of aktF3Old) {
      await supabase.from('catatan_belajar').delete().eq('aktivitas_id', a.id);
      await supabase.from('petunjuk').delete().eq('aktivitas_id', a.id);
      await supabase.from('aktivitas_kunci').delete().eq('aktivitas_id', a.id);
      await supabase.from('aktivitas').delete().eq('id', a.id);
    }
  }

  const { data: aktF3, error: errF3 } = await supabase
    .from('aktivitas')
    .insert({
      fase_id: FASE_3,
      urutan: 1,
      jenis: 'simulasi_pilih',
      komponen_ct: ['pengenalan_pola', 'abstraksi'],
      terbit: true,
      konten: {
        instruksi:
          'Eksplorasi hubungan gaya tekan dan luas bidang sentuh pada simulator spons di bawah, lalu tentukan kesimpulan pola fisika yang benar.',
        pertanyaan:
          'Berdasarkan pengujian simulasi, pernyataan manakah yang merumuskan hubungan matematis antara gaya, luas alas, dan tekanan secara tepat?',
        sim: {
          gayaDefault: 400,
          luasDefault: 200,
          skenario: ['Gaya sama, luas beda', 'Luas sama, gaya beda'],
        },
        opsi: [
          {
            id: 'stmt1',
            teks: 'Tekanan berbanding terbalik dengan gaya tekan dan berbanding lurus dengan luas bidang sentuh.',
          },
          {
            id: 'stmt2',
            teks: 'Tekanan berbanding lurus dengan gaya tekan dan berbanding terbalik dengan luas bidang sentuh.',
          },
          {
            id: 'stmt3',
            teks: 'Tekanan hanya dipengaruhi oleh luas bidang sentuh saja tanpa memedulikan besarnya gaya tekan.',
          },
          {
            id: 'stmt4',
            teks: 'Semakin besar luas bidang sentuh, semakin dalam amblasnya permukaan lumpur.',
          },
        ],
      },
    })
    .select('id')
    .single();

  if (errF3 || !aktF3) throw errF3;

  await supabase.from('aktivitas_kunci').insert({
    aktivitas_id: aktF3.id,
    kunci: {
      benar: ['stmt2'],
    },
    pembahasan: {
      penjelasan:
        'Sesuai persamaan P = F / A, tekanan (P) berbanding lurus dengan gaya tekan (F) sehingga gaya makin besar menghasilkan tekanan makin besar. Sebaliknya, tekanan berbanding terbalik dengan luas bidang sentuh (A) sehingga memperbesar luas alas akan memperkecil tekanan.',
    },
  });

  await supabase.from('petunjuk').insert([
    {
      aktivitas_id: aktF3.id,
      tingkat: 1,
      isi: 'Coba geser slider luas bidang sentuh A ke nilai yang lebih besar di simulasi, lalu perhatikan apa yang terjadi pada nilai tekanan P dan kedalaman amblas spons.',
    },
    {
      aktivitas_id: aktF3.id,
      tingkat: 2,
      isi: 'Ketika luas diperbesar, balok makin sedikit amblas (tekanan menurun). Ketika gaya tekan F diperbesar, balok makin dalam amblas (tekanan meningkat).',
    },
    {
      aktivitas_id: aktF3.id,
      tingkat: 3,
      isi: 'Pola tersebut dirumuskan dalam persamaan P = F / A: berbanding lurus dengan F dan berbanding terbalik dengan A.',
    },
  ]);

  await supabase.from('catatan_belajar').insert([
    {
      aktivitas_id: aktF3.id,
      opsi_id: 'stmt1',
      miskonsepsi: 'Membalikkan hubungan ketergantungan antara gaya dan luas terhadap tekanan.',
      penjelasan: 'Jika gaya diperbesar tekanan justru membesar, bukan mengecil. Begitu pula bila luas diperbesar, tekanan akan mengecil.',
      materi_bagian_id: M_03,
    },
    {
      aktivitas_id: aktF3.id,
      opsi_id: 'stmt3',
      miskonsepsi: 'Mengabaikan peranan gaya tekan dalam pembentukan tekanan zat padat.',
      penjelasan: 'Tekanan terbentuk dari distribusi gaya pada suatu bidang, sehingga gaya tekan tetap memegang peranan krusial.',
      materi_bagian_id: M_02,
    },
    {
      aktivitas_id: aktF3.id,
      opsi_id: 'stmt4',
      miskonsepsi: 'Mengira luas alas yang lebih lebar menyebabkan amblas makin dalam.',
      penjelasan: 'Luas alas yang lebih lebar menyebarkan gaya tekan ke area yang lebih luas sehingga kedalaman amblas justru berkurang.',
      materi_bagian_id: M_03,
    },
  ]);
  console.log('✓ Fase 3 Simulasi Pilih seeded.');

  // 4. FASE 4: Pengembangan Solusi (Desain Algoritma)
  // Aktivitas 1: Susun Urutan Algoritma
  const { data: aktF4Old } = await supabase.from('aktivitas').select('id').eq('fase_id', FASE_4);
  if (aktF4Old) {
    for (const a of aktF4Old) {
      await supabase.from('catatan_belajar').delete().eq('aktivitas_id', a.id);
      await supabase.from('petunjuk').delete().eq('aktivitas_id', a.id);
      await supabase.from('aktivitas_kunci').delete().eq('aktivitas_id', a.id);
      await supabase.from('aktivitas').delete().eq('id', a.id);
    }
  }

  const { data: aktF4A, error: errF4A } = await supabase
    .from('aktivitas')
    .insert({
      fase_id: FASE_4,
      urutan: 1,
      jenis: 'susun_urutan',
      komponen_ct: ['desain_algoritma'],
      terbit: true,
      konten: {
        instruksi:
          'Urutkan langkah algoritma penyelesaian sistematis untuk menghitung besar tekanan sepatu Rani dari langkah pertama sampai hasil akhir.',
        butir: [
          { id: 'step_identifikasi', teks: 'Identifikasi nilai gaya F = 400 N dan luas bidang sentuh A = 200 cm²' },
          { id: 'step_konversi', teks: 'Konversikan satuan luas ke SI: A = 200 / 10.000 = 0,02 m²' },
          { id: 'step_rumus', teks: 'Tuliskan persamaan tekanan zat padat: P = F / A' },
          { id: 'step_hitung', teks: 'Substitusi angka dan hitung hasil akhir: P = 400 / 0,02 = 20.000 Pa' },
        ],
      },
    })
    .select('id')
    .single();

  if (errF4A || !aktF4A) throw errF4A;

  await supabase.from('aktivitas_kunci').insert({
    aktivitas_id: aktF4A.id,
    kunci: {
      urutan: ['step_identifikasi', 'step_konversi', 'step_rumus', 'step_hitung'],
    },
    pembahasan: {
      penjelasan:
        'Langkah logis dimulai dari mengidentifikasi besaran yang diketahui, menyamakan satuan ke Sistem Internasional (m²), merumuskan persamaan P = F / A, kemudian melakukan perhitungan pembagian hingga diperoleh 20.000 Pa.',
    },
  });

  await supabase.from('petunjuk').insert([
    {
      aktivitas_id: aktF4A.id,
      tingkat: 1,
      isi: 'Langkah awal selalu dimulai dari pengumpulan data yang diketahui sebelum melakukan perhitungan rumus.',
    },
    {
      aktivitas_id: aktF4A.id,
      tingkat: 2,
      isi: 'Ingat bahwa sebelum menghitung rumus dalam satuan Pascal (N/m²), satuan cm² harus dikonversi terlebih dahulu ke m².',
    },
    {
      aktivitas_id: aktF4A.id,
      tingkat: 3,
      isi: 'Urutannya: 1. Identifikasi -> 2. Konversi satuan -> 3. Tulis rumus P=F/A -> 4. Hitung hasil akhir.',
    },
  ]);

  await supabase.from('catatan_belajar').insert([
    {
      aktivitas_id: aktF4A.id,
      opsi_id: 'item:step_konversi',
      miskonsepsi: 'Melakukan perhitungan sebelum mengonversi satuan ke Sistem Internasional.',
      penjelasan: 'Satuan luas harus berada dalam m² agar satuan tekanan yang dihasilkan sah sebagai Pascal (N/m²).',
      materi_bagian_id: M_04,
    },
    {
      aktivitas_id: aktF4A.id,
      opsi_id: 'item:step_hitung',
      miskonsepsi: 'Menempatkan hasil hitung sebelum rumus didefinisikan.',
      penjelasan: 'Algoritma yang baik selalu menuliskan persamaan dasar sebelum memasukkan angka-angka variabel.',
      materi_bagian_id: M_04,
    },
  ]);

  // Aktivitas 2 di Fase 4: Isian Angka
  const { data: aktF4B, error: errF4B } = await supabase
    .from('aktivitas')
    .insert({
      fase_id: FASE_4,
      urutan: 2,
      jenis: 'isian_angka',
      komponen_ct: ['desain_algoritma'],
      terbit: true,
      konten: {
        instruksi:
          'Hitunglah nilai tekanan alas sepatu Rani pada lumpur berdasarkan gaya 400 N dan luas 0,02 m². Masukkan nilai angka dan satuannya.',
        label: 'Besar Tekanan',
        satuan_dikunci: null,
      },
    })
    .select('id')
    .single();

  if (errF4B || !aktF4B) throw errF4B;

  await supabase.from('aktivitas_kunci').insert({
    aktivitas_id: aktF4B.id,
    kunci: {
      nilai: 20000,
      toleransi: 0,
      satuan: ['pa', 'pascal', 'n/m2', 'n/m^2', 'n/m²'],
    },
    pembahasan: {
      penjelasan:
        'P = F / A = 400 N / 0,02 m² = 20.000 Pa (atau 20.000 N/m²). Tekanan inilah yang menyebabkan sepatu Rani amblas ke lumpur.',
    },
  });

  await supabase.from('petunjuk').insert([
    {
      aktivitas_id: aktF4B.id,
      tingkat: 1,
      isi: 'Gunakan persamaan P = F / A dengan memasukkan F = 400 dan A = 0,02.',
    },
    {
      aktivitas_id: aktF4B.id,
      tingkat: 2,
      isi: 'Membagi 400 dengan 0,02 sama dengan membagi 400 dengan 2/100, atau mengalikan 400 dengan 100 lalu dibagi 2.',
    },
    {
      aktivitas_id: aktF4B.id,
      tingkat: 3,
      isi: 'Hasil hitungnya adalah 20000 dengan satuan Pa atau N/m2.',
    },
  ]);

  await supabase.from('catatan_belajar').insert([
    {
      aktivitas_id: aktF4B.id,
      opsi_id: 'item:nilai',
      miskonsepsi: 'Kesalahan operasi pembagian desimal (misal 400 / 200 atau 400 * 0,02).',
      penjelasan: 'Perhatikan bahwa 400 dibagi 0,02 menghasilkan 20.000, bukan 8 atau 2.',
      materi_bagian_id: M_04,
    },
    {
      aktivitas_id: aktF4B.id,
      opsi_id: 'item:satuan',
      miskonsepsi: 'Menggunakan satuan gaya (N) atau satuan energi (Joule) untuk tekanan.',
      penjelasan: 'Satuan tekanan standar adalah Pascal (Pa) yang setara dengan Newton per meter persegi (N/m²).',
      materi_bagian_id: M_04,
    },
  ]);
  console.log('✓ Fase 4 Susun Urutan & Isian Angka seeded.');

  // 5. FASE 5: Analisis & Evaluasi (Debugging / tandai_langkah)
  const { data: aktF5Old } = await supabase.from('aktivitas').select('id').eq('fase_id', FASE_5);
  if (aktF5Old) {
    for (const a of aktF5Old) {
      await supabase.from('catatan_belajar').delete().eq('aktivitas_id', a.id);
      await supabase.from('petunjuk').delete().eq('aktivitas_id', a.id);
      await supabase.from('aktivitas_kunci').delete().eq('aktivitas_id', a.id);
      await supabase.from('aktivitas').delete().eq('id', a.id);
    }
  }

  const { data: aktF5, error: errF5 } = await supabase
    .from('aktivitas')
    .insert({
      fase_id: FASE_5,
      urutan: 1,
      jenis: 'tandai_langkah',
      komponen_ct: ['debugging'],
      terbit: true,
      konten: {
        soal:
          'Seorang teman Rani mencoba menghitung tekanan sepatu modifikasi dengan sol diperlebar menjadi luas A = 400 cm² (0,04 m²) untuk gaya berat F = 400 N. Periksa langkah-langkahnya berikut, tandai langkah yang keliru, pilih opsi perbaikannya, dan hitung nilai tekanan yang benar.',
        langkah: [
          {
            id: 'l1',
            teks: 'Diketahui gaya tekan F = 400 N dan luas alas A = 0,04 m².',
            perbaikan: [],
          },
          {
            id: 'l2',
            teks: 'Rumus yang digunakan adalah P = F / A.',
            perbaikan: [],
          },
          {
            id: 'l3',
            teks: 'P = 400 / 0,04 = 1.000',
            perbaikan: [
              { id: 'p3a', teks: 'P = 400 / 0,04 = 100' },
              { id: 'p3b', teks: 'P = 400 / 0,04 = 10.000' },
            ],
          },
          {
            id: 'l4',
            teks: 'Jadi besar tekanan yang dialami lumpur adalah 1.000 N.',
            perbaikan: [
              { id: 'p4a', teks: 'Satuan tekanan harus dinyatakan dalam Pa (Pascal)' },
              { id: 'p4b', teks: 'Satuan tekanan harus dinyatakan dalam Joule' },
            ],
          },
        ],
        hitung_ulang: {
          label: 'Tekanan yang benar',
          satuan_dikunci: null,
        },
      },
    })
    .select('id')
    .single();

  if (errF5 || !aktF5) throw errF5;

  await supabase.from('aktivitas_kunci').insert({
    aktivitas_id: aktF5.id,
    kunci: {
      keliru: ['l3', 'l4'],
      perbaikan: {
        l3: 'p3b',
        l4: 'p4a',
      },
      jenis_kesalahan: {
        l3: 'hasil_hitung_salah',
        l4: 'satuan_keliru',
      },
      hitung_ulang: {
        nilai: 10000,
        toleransi: 0,
        satuan: ['pa', 'pascal', 'n/m2', 'n/m^2', 'n/m²'],
      },
    },
    pembahasan: {
      penjelasan:
        'Langkah 3 memuat kesalahan hasil hitung pembagian desimal: 400 / 0,04 adalah 10.000, bukan 1.000. Langkah 4 memuat kesalahan satuan karena Newton (N) adalah satuan gaya, sedangkan tekanan bersatuan Pascal (Pa). Nilai tekanan yang benar adalah 10.000 Pa.',
    },
  });

  await supabase.from('petunjuk').insert([
    {
      aktivitas_id: aktF5.id,
      tingkat: 1,
      isi: 'Cek ketepatan hasil pembagian pada langkah 3 dan periksa satuan yang dicantumkan pada kesimpulan langkah 4.',
    },
    {
      aktivitas_id: aktF5.id,
      tingkat: 2,
      isi: '400 dibagi 0,04 sama dengan 40.000 dibagi 4 = 10.000. Satuan tekanan dalam SI adalah Pascal (Pa), bukan Newton.',
    },
    {
      aktivitas_id: aktF5.id,
      tingkat: 3,
      isi: 'Tandai langkah l3 dan l4 sebagai keliru, pilih perbaikan p3b dan p4a, serta masukkan 10000 Pa pada hitung ulang.',
    },
  ]);

  await supabase.from('catatan_belajar').insert([
    {
      aktivitas_id: aktF5.id,
      opsi_id: 'l3',
      miskonsepsi: 'Gagal mengidentifikasi kesalahan aritmetika pembagian bilangan desimal.',
      penjelasan: 'Membagi dengan bilangan 0,04 memerlukan ketelitian menggeser koma dua tempat ke kanan.',
      materi_bagian_id: M_04,
    },
    {
      aktivitas_id: aktF5.id,
      opsi_id: 'l4',
      miskonsepsi: 'Gagal membedakan antara besaran gaya tekan (N) dan besaran tekanan (Pa).',
      penjelasan: 'Newton (N) adalah satuan gaya tekan, sedangkan tekanan mengukur sebaran gaya per satuan luas (Pa).',
      materi_bagian_id: M_04,
    },
  ]);
  console.log('✓ Fase 5 Tandai Langkah (Debugging) seeded.');

  console.log('\nSEMUA FASE MISI 1 BERHASIL DI-SEED DENGAN LENGKAP!');
}

main().catch((err) => {
  console.error('Galat saat menjalankan seed:', err);
  process.exit(1);
});
