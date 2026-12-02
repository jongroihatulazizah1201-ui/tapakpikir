import type { KunciIsianAngka, JawabanIsianAngka } from '../skema';
import { bandingkanNilai, bandingkanSatuan } from './normalisasi';

export interface HasilEvaluasiIsianAngka {
  benar: boolean;
  detail_item: {
    nilai_benar: boolean;
    satuan_benar: boolean;
  };
}

export function evaluasiIsianAngka(
  kunci: KunciIsianAngka,
  jawaban: JawabanIsianAngka,
  satuanDikunci?: string | null
): HasilEvaluasiIsianAngka {
  const nilai_benar = bandingkanNilai(
    jawaban.nilai,
    kunci.nilai,
    kunci.toleransi ?? 0
  );

  let satuan_benar = true;
  // Jika satuan tidak dikunci pada soal dan kunci memiliki daftar sinonim satuan
  if (!satuanDikunci && kunci.satuan && kunci.satuan.length > 0) {
    satuan_benar = bandingkanSatuan(jawaban.satuan, kunci.satuan);
  }

  const benar = nilai_benar && satuan_benar;

  return {
    benar,
    detail_item: {
      nilai_benar,
      satuan_benar,
    },
  };
}
