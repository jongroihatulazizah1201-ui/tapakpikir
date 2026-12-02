import type { KunciPilihGanda, JawabanPilihGanda } from '../skema';

export interface HasilEvaluasiPilihGanda {
  benar: boolean;
  detail_item: Record<string, boolean>;
}

export function evaluasiPilihGanda(
  kunci: KunciPilihGanda,
  jawaban: JawabanPilihGanda
): HasilEvaluasiPilihGanda {
  const setKunci = new Set(kunci.benar);
  const setJawaban = new Set(jawaban.pilihan);

  const detail_item: Record<string, boolean> = {};

  // Periksa setiap pilihan yang dipilih siswa
  for (const p of jawaban.pilihan) {
    detail_item[p] = setKunci.has(p);
  }

  // Tandai juga pilihan yang seharusnya dipilih namun terlewat
  for (const k of kunci.benar) {
    if (!setJawaban.has(k)) {
      detail_item[k] = false;
    }
  }

  const benar =
    setKunci.size === setJawaban.size &&
    kunci.benar.every((id) => setJawaban.has(id));

  return {
    benar,
    detail_item,
  };
}
