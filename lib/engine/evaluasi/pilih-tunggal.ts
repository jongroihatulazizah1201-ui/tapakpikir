import type { KunciPilihTunggal, JawabanPilihTunggal } from '../skema';

export interface HasilEvaluasiPilihTunggal {
  benar: boolean;
  detail_item?: Record<string, boolean>;
}

export function evaluasiPilihTunggal(
  kunci: KunciPilihTunggal,
  jawaban: JawabanPilihTunggal
): HasilEvaluasiPilihTunggal {
  const benar = jawaban.pilihan === kunci.benar;
  return {
    benar,
    detail_item: undefined, // Tidak ada penanda per item untuk pilih_tunggal
  };
}
