import type { KunciSortirKolom, JawabanSortirKolom } from '../skema';

export interface HasilEvaluasiSortirKolom {
  benar: boolean;
  detail_item: Record<string, boolean>;
}

export function evaluasiSortirKolom(
  kunci: KunciSortirKolom,
  jawaban: JawabanSortirKolom
): HasilEvaluasiSortirKolom {
  const detail_item: Record<string, boolean> = {};
  let semuaBenar = true;

  const semuaButirKunci = Object.keys(kunci.peta);

  for (const butirId of semuaButirKunci) {
    const kolomTujuanKunci = kunci.peta[butirId];
    const kolomTujuanSiswa = jawaban.peta ? jawaban.peta[butirId] : undefined;

    const isTepat = kolomTujuanSiswa === kolomTujuanKunci;
    detail_item[butirId] = isTepat;

    if (!isTepat) {
      semuaBenar = false;
    }
  }

  // Cek jika siswa memasukkan butir yang tidak ada di kunci
  if (jawaban.peta) {
    for (const butirId of Object.keys(jawaban.peta)) {
      if (!(butirId in kunci.peta)) {
        detail_item[butirId] = false;
        semuaBenar = false;
      }
    }
  }

  return {
    benar: semuaBenar,
    detail_item,
  };
}
