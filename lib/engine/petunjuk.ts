/**
 * lib/engine/petunjuk.ts
 *
 * Mesin petunjuk bertahap (scaffolding & fading) sebagai fungsi murni
 * tanpa akses basis data, sesuai Spesifikasi Teknis Bagian 7.3 (BR-05 sampai BR-08, FR-14 sampai FR-17).
 */

import { GalatEngine } from './galat';

export type StatusAktivitas = 'berlangsung' | 'selesai' | 'dibantu';

export interface KeadaanPetunjuk {
  jumlahSalah: number;
  tingkatTertinggi: 0 | 1 | 2 | 3;
  status: StatusAktivitas;
}

export interface KonfigurasiMisiFading {
  autoT1Setelah: 1 | 2 | null;
}

export interface HasilSetelahJawaban extends KeadaanPetunjuk {
  bukaOtomatis: 1 | null;
  pembahasan: boolean;
}

export interface HasilSetelahMintaPetunjuk extends KeadaanPetunjuk {
  baru: boolean;
  pembahasan: boolean;
}

/**
 * Menghitung transisi keadaan setelah siswa mengirimkan jawaban.
 *
 * Aturan Fading:
 * - Misi 1: autoT1Setelah = 1 (T1 terbuka otomatis setelah salah ke-1)
 * - Misi 2: autoT1Setelah = 2 (T1 terbuka otomatis setelah salah ke-2)
 * - Misi 3: autoT1Setelah = null (T1 tidak pernah terbuka otomatis, hanya bila diminta)
 *
 * Aturan Dibantu (BR-08):
 * - Siswa ditandai 'dibantu' HANYA BILA jumlah_salah >= 3 DAN T3 sudah terbuka.
 */
export function setelahJawaban(
  k: KeadaanPetunjuk,
  benar: boolean,
  misi: KonfigurasiMisiFading
): HasilSetelahJawaban {
  if (k.status !== 'berlangsung') {
    throw new GalatEngine(
      'SUDAH_SELESAI',
      'Aktivitas ini sudah selesai atau telah dibantu.'
    );
  }

  // Jika jawaban benar, aktivitas selesai (tetap 'dibantu' jika sebelumnya sudah membuka T3 dengan >= 3 salah)
  if (benar) {
    const tetapDibantu = k.tingkatTertinggi === 3 && k.jumlahSalah >= 3;
    return {
      jumlahSalah: k.jumlahSalah,
      tingkatTertinggi: k.tingkatTertinggi,
      status: tetapDibantu ? 'dibantu' : 'selesai',
      bukaOtomatis: null,
      pembahasan: tetapDibantu,
    };
  }

  // Jawaban salah
  const salah = k.jumlahSalah + 1;

  // Buka otomatis T1 bila memenuhi aturan fading misi dan T1 belum pernah dibuka
  const bukaOtomatis: 1 | null =
    misi.autoT1Setelah !== null &&
    salah >= misi.autoT1Setelah &&
    k.tingkatTertinggi < 1
      ? 1
      : null;

  const tingkat = (bukaOtomatis ?? k.tingkatTertinggi) as 0 | 1 | 2 | 3;

  // Status dibantu hanya bila salah >= 3 dan T3 sudah terbuka (BR-08)
  const dibantu = salah >= 3 && tingkat === 3;

  return {
    jumlahSalah: salah,
    tingkatTertinggi: tingkat,
    status: dibantu ? 'dibantu' : 'berlangsung',
    bukaOtomatis,
    pembahasan: dibantu,
  };
}

/**
 * Menghitung transisi keadaan saat siswa meminta petunjuk tingkat t (1, 2, atau 3).
 *
 * Aturan:
 * - Bersifat idempoten jika meminta tingkat yang sudah terbuka (t <= tingkatTertinggi).
 * - T2 dan T3 harus berurutan (t === tingkatTertinggi + 1).
 * - T2 dan T3 hanya boleh dibuka bila jumlah_salah >= 1 (BR-06).
 * - Membuka T3 saat jumlah_salah >= 3 langsung memicu status 'dibantu' dan membuka pembahasan (BR-08).
 */
export function setelahMintaPetunjuk(
  k: KeadaanPetunjuk,
  t: 1 | 2 | 3
): HasilSetelahMintaPetunjuk {
  if (k.status !== 'berlangsung') {
    throw new GalatEngine(
      'SUDAH_SELESAI',
      'Aktivitas ini sudah selesai atau telah dibantu.'
    );
  }

  // Idempoten: bila tingkat sudah dibuka sebelumnya, kembalikan keadaan tanpa galat
  if (t <= k.tingkatTertinggi) {
    const isDibantu = k.tingkatTertinggi === 3 && k.jumlahSalah >= 3;
    return {
      ...k,
      status: isDibantu ? 'dibantu' : k.status,
      baru: false,
      pembahasan: isDibantu,
    };
  }

  // Petunjuk harus dibuka berurutan (T2 setelah T1, T3 setelah T2)
  if (t !== k.tingkatTertinggi + 1) {
    throw new GalatEngine(
      'PETUNJUK_BERURUTAN',
      `Tingkat petunjuk harus dibuka berurutan. Buka T${k.tingkatTertinggi + 1} lebih dulu.`
    );
  }

  // Petunjuk N hanya boleh dibuka jika jumlahSalah >= N dan berurutan (T1->T2->T3)
  if (k.jumlahSalah < t) {
    throw new GalatEngine(
      'PETUNJUK_TERKUNCI',
      `Petunjuk T${t} baru dapat dibuka setelah minimal ${t} kali jawaban salah.`
    );
  }

  const dibantu = t === 3 && k.jumlahSalah >= 3;

  return {
    jumlahSalah: k.jumlahSalah,
    tingkatTertinggi: t,
    status: dibantu ? 'dibantu' : k.status,
    baru: true,
    pembahasan: dibantu,
  };
}

/**
 * Menentukan daftar tingkat petunjuk yang dapat diminta saat ini oleh UI (Spesifikasi Bagian 8).
 */
export function hitungDapatDiminta(k: KeadaanPetunjuk): Array<1 | 2 | 3> {
  if (k.status !== 'berlangsung') {
    return [];
  }

  const berikutnya = (k.tingkatTertinggi + 1) as 1 | 2 | 3;
  if (berikutnya > 3) return [];

  // Petunjuk N hanya terbuka bila jumlahSalah >= N (dan N-1 sudah dibuka)
  return k.jumlahSalah >= berikutnya ? [berikutnya] : [];
}
