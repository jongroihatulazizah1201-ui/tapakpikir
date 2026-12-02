/**
 * lib/engine/tekanan.ts
 * Fungsi murni perhitungan gaya, luas, dan tekanan zat padat (FR-06, Spesifikasi Bagian 10).
 * Tanpa akses database, murni matematis dan dapat diuji unit.
 */

export interface InputTekanan {
  gaya_N: number;
  luas_cm2: number;
}

export interface HasilTekanan {
  gaya_N: number;
  luas_cm2: number;
  luas_m2: number;
  tekanan_Pa: number;
  tekanan_kPa: number | null;
  tekanan_Pa_formatted: string;
  tekanan_kPa_formatted: string | null;
  gaya_formatted: string;
  luas_cm2_formatted: string;
  luas_m2_formatted: string;
}

const formatterId = new Intl.NumberFormat('id-ID', {
  maximumFractionDigits: 4,
});

const formatterRibuan = new Intl.NumberFormat('id-ID', {
  maximumFractionDigits: 2,
});

/**
 * Menghitung tekanan zat padat P = F / A
 * @param F Gaya tekan dalam satuan Newton (N)
 * @param A_cm2 Luas bidang sentuh dalam satuan cm² (dikonversi ke m², 1 m² = 10.000 cm²)
 * @returns Objek HasilTekanan lengkap dengan format id-ID
 */
export function tekanan(F: number, A_cm2: number): HasilTekanan {
  if (A_cm2 <= 0) {
    throw new Error('Luas bidang sentuh A harus lebih besar dari nol.');
  }
  if (F < 0) {
    throw new Error('Gaya tekan F tidak boleh negatif.');
  }

  // Konversi A dari cm² ke m²: 1 m² = 10.000 cm² => A_m2 = A_cm2 / 10.000
  const luas_m2 = A_cm2 / 10000;

  // P = F / A
  const tekanan_Pa = F / luas_m2;

  // Jika di atas atau sama dengan 1.000 Pa, sediakan juga dalam kPa (1 kPa = 1.000 Pa)
  const tekanan_kPa = tekanan_Pa >= 1000 ? tekanan_Pa / 1000 : null;

  return {
    gaya_N: F,
    luas_cm2: A_cm2,
    luas_m2,
    tekanan_Pa,
    tekanan_kPa,
    tekanan_Pa_formatted: formatterRibuan.format(tekanan_Pa),
    tekanan_kPa_formatted: tekanan_kPa !== null ? formatterRibuan.format(tekanan_kPa) : null,
    gaya_formatted: formatterRibuan.format(F),
    luas_cm2_formatted: formatterRibuan.format(A_cm2),
    luas_m2_formatted: formatterId.format(luas_m2),
  };
}
