import type { KunciSimulasiPilih, JawabanSimulasiPilih } from '../skema';

export interface HasilEvaluasiSimulasiPilih {
  benar: boolean;
  detail_item?: Record<string, boolean>;
}

export function evaluasiSimulasiPilih(
  kunci: KunciSimulasiPilih,
  jawaban: JawabanSimulasiPilih
): HasilEvaluasiSimulasiPilih {
  const setKunci = new Set(kunci.benar);
  const setJawaban = new Set(jawaban.pilihan || []);

  const benar =
    setKunci.size === setJawaban.size &&
    kunci.benar.every((id) => setJawaban.has(id));

  return {
    benar,
    detail_item: undefined, // Tidak ada penanda per item untuk simulasi_pilih (Spesifikasi 7.2)
  };
}
