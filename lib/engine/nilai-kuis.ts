/**
 * lib/engine/nilai-kuis.ts
 *
 * Rumus penilaian kuis akhir dan ringkasan profil CT siswa (BR-11, FR-18 sampai FR-21).
 */

export type KomponenCT =
  | 'dekomposisi'
  | 'pengenalan_pola'
  | 'abstraksi'
  | 'desain_algoritma'
  | 'debugging';

export const DAFTAR_KOMPONEN_CT: KomponenCT[] = [
  'dekomposisi',
  'pengenalan_pola',
  'abstraksi',
  'desain_algoritma',
  'debugging',
];

export interface ItemSoalCT {
  komponen_ct: KomponenCT[];
  benar: boolean;
}

export interface HasilKomponenCT {
  komponen: KomponenCT;
  benar: number;
  total: number;
  persentase: number;
  lemah: boolean;
}

/**
 * Menghitung nilai kuis akhir dengan pembulatan ke bawah (floor) bilangan bulat.
 * Rumus BR-11: floor(jumlah_benar * 100 / jumlah_soal).
 * Contoh wajib: 7 benar dari 9 soal menghasilkan 77, bukan 78.
 */
export function hitungNilaiKuis(jumlahBenar: number, totalSoal: number): number {
  if (totalSoal <= 0) return 0;
  if (jumlahBenar <= 0) return 0;
  return Math.floor((jumlahBenar * 100) / totalSoal);
}

/**
 * Menghitung ringkasan capaian per komponen Computational Thinking (FR-20).
 * - Soal dengan komponen ganda dihitung di setiap komponen terkait.
 * - Komponen dengan persentase terendah (bila total > 0) ditandai sebagai 'lemah'.
 */
export function hitungRingkasanCT(daftarSoal: ItemSoalCT[]): HasilKomponenCT[] {
  const stat: Record<KomponenCT, { benar: number; total: number }> = {
    dekomposisi: { benar: 0, total: 0 },
    pengenalan_pola: { benar: 0, total: 0 },
    abstraksi: { benar: 0, total: 0 },
    desain_algoritma: { benar: 0, total: 0 },
    debugging: { benar: 0, total: 0 },
  };

  for (const item of daftarSoal) {
    for (const k of item.komponen_ct) {
      if (k in stat) {
        stat[k].total += 1;
        if (item.benar) {
          stat[k].benar += 1;
        }
      }
    }
  }

  // Cari persentase terendah di antara komponen yang memiliki soal
  let minPersen = Infinity;

  const ringkasan = DAFTAR_KOMPONEN_CT.map((k) => {
    const s = stat[k];
    const persentase = s.total > 0 ? Math.floor((s.benar * 100) / s.total) : 0;
    if (s.total > 0 && persentase < minPersen) {
      minPersen = persentase;
    }
    return {
      komponen: k,
      benar: s.benar,
      total: s.total,
      persentase,
      lemah: false,
    };
  });

  // Tandai komponen dengan persentase terendah sebagai lemah (FR-20)
  if (minPersen !== Infinity) {
    for (const r of ringkasan) {
      if (r.total > 0 && r.persentase === minPersen) {
        r.lemah = true;
      }
    }
  }

  return ringkasan;
}
