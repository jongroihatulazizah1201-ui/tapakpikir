/**
 * lib/engine/evaluasi/normalisasi.ts
 *
 * Normalisasi isian angka dan satuan sesuai Spesifikasi Teknis Bagian 7.2 & BR-04.
 */

/**
 * Normalisasi isian angka dari teks string menjadi number.
 * Aturan:
 * 1. Potong spasi.
 * 2. Tolak notasi ilmiah (mis. 2e3).
 * 3. Bila ada koma, koma adalah desimal dan titik dibuang sebagai pemisah ribuan.
 * 4. Bila hanya ada titik, titik adalah desimal, KECUALI pola ^[1-9]\d{0,2}(\.\d{3})+$
 *    (mis. 1.500) yang dibaca sebagai ribuan.
 * 5. Mengembalikan null bila format tidak valid.
 */
export function normalisasiAngka(input: string): number | null {
  if (typeof input !== 'string') return null;

  const s = input.trim();
  if (!s) return null;

  // Notasi ilmiah ditolak (contoh kasus uji: 2e3)
  if (/[eE]/.test(s)) {
    return null;
  }

  // Hanya boleh tanda minus di depan, angka, titik, dan koma
  if (!/^-?[0-9.,]+$/.test(s)) {
    return null;
  }

  const adaKoma = s.includes(',');
  const adaTitik = s.includes('.');

  if (adaKoma) {
    // Koma tidak boleh lebih dari satu
    const jumlahKoma = (s.match(/,/g) || []).length;
    if (jumlahKoma > 1) return null;

    // Koma adalah desimal, titik dibuang sebagai pemisah ribuan
    const tanpaTitik = s.replace(/\./g, '');
    const desimal = tanpaTitik.replace(',', '.');
    const num = Number(desimal);
    return Number.isFinite(num) ? num : null;
  }

  if (adaTitik) {
    // Pola ribuan tanpa koma: ^-?[1-9]\d{0,2}(\.\d{3})+$
    // Contoh: 1.500, 12.500, 1.500.000 dibaca sebagai ribuan
    const regexRibuan = /^-?[1-9]\d{0,2}(\.\d{3})+$/;
    if (regexRibuan.test(s)) {
      const tanpaTitik = s.replace(/\./g, '');
      const num = Number(tanpaTitik);
      return Number.isFinite(num) ? num : null;
    }

    // Jika bukan pola ribuan, titik dianggap tanda desimal
    // Titik desimal tidak boleh lebih dari satu
    const jumlahTitik = (s.match(/\./g) || []).length;
    if (jumlahTitik > 1) return null;

    const num = Number(s);
    return Number.isFinite(num) ? num : null;
  }

  // Angka bulat biasa tanpa titik atau koma (mis. 1500)
  const num = Number(s);
  return Number.isFinite(num) ? num : null;
}

/**
 * Membandingkan nilai isian angka siswa dengan nilai kunci.
 * Toleransi default 0 (pecahan dibandingkan dengan galat relatif 1e-9).
 */
export function bandingkanNilai(
  jawabanStr: string,
  kunciNilai: number,
  toleransi = 0
): boolean {
  const jawabanNum = normalisasiAngka(jawabanStr);
  if (jawabanNum === null) return false;

  if (toleransi > 0) {
    return Math.abs(jawabanNum - kunciNilai) <= toleransi;
  }

  // Toleransi 0: gunakan perbandingan galat relatif 1e-9 untuk bilangan pecahan
  const selisih = Math.abs(jawabanNum - kunciNilai);
  const toleransiRelatif = Math.max(Math.abs(kunciNilai) * 1e-9, 1e-9);
  return selisih <= toleransiRelatif;
}

/**
 * Normalisasi satuan:
 * - Huruf kecil
 * - Spasi dibuang
 * - ² dan ^2 dibaca 2
 */
export function normalisasiSatuan(satuan: string): string {
  if (!satuan || typeof satuan !== 'string') return '';
  return satuan
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/²/g, '2')
    .replace(/\^2/g, '2')
    .replace(/³/g, '3')
    .replace(/\^3/g, '3');
}

/**
 * Memeriksa apakah satuan siswa cocok dengan salah satu sinonim satuan di kunci jawaban.
 */
export function bandingkanSatuan(
  jawabanSatuan: string | undefined,
  daftarSinonim: string[]
): boolean {
  if (!jawabanSatuan) return false;
  const normJawab = normalisasiSatuan(jawabanSatuan);
  if (!normJawab) return false;

  return daftarSinonim.some((sinonim) => normalisasiSatuan(sinonim) === normJawab);
}
