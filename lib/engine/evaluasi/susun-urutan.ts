import type { KunciSusunUrutan, JawabanSusunUrutan } from '../skema';

export interface HasilEvaluasiSusunUrutan {
  benar: boolean;
  detail_item: Record<string, boolean>;
}

export function evaluasiSusunUrutan(
  kunci: KunciSusunUrutan,
  jawaban: JawabanSusunUrutan
): HasilEvaluasiSusunUrutan {
  const detail_item: Record<string, boolean> = {};

  const panjang = Math.max(kunci.urutan.length, jawaban.urutan.length);
  let semuaBenar = kunci.urutan.length === jawaban.urutan.length;

  for (let i = 0; i < panjang; i++) {
    const butirJawab = jawaban.urutan[i];
    const butirKunci = kunci.urutan[i];

    if (butirJawab) {
      const isPosisiBenar = butirJawab === butirKunci;
      detail_item[butirJawab] = isPosisiBenar;
      if (!isPosisiBenar) semuaBenar = false;
    } else {
      semuaBenar = false;
    }
  }

  return {
    benar: semuaBenar,
    detail_item,
  };
}
