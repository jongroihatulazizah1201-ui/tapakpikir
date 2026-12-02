import type { KunciTandaiLangkah, JawabanTandaiLangkah } from '../skema';
import { bandingkanNilai, bandingkanSatuan } from './normalisasi';

export interface HasilEvaluasiTandaiLangkah {
  benar: boolean;
  detail_item: Record<string, boolean>;
}

export function evaluasiTandaiLangkah(
  kunci: KunciTandaiLangkah,
  jawaban: JawabanTandaiLangkah
): HasilEvaluasiTandaiLangkah {
  const detail_item: Record<string, boolean> = {};

  const setKunciKeliru = new Set(kunci.keliru);
  const setJawabanKeliru = new Set(jawaban.keliru || []);

  let semuaLangkahBenar = true;

  // Evaluasi langkah-langkah yang memang keliru pada kunci
  for (const langkahId of kunci.keliru) {
    const ditandai = setJawabanKeliru.has(langkahId);
    let perbaikanBenar = true;

    if (kunci.perbaikan && langkahId in kunci.perbaikan) {
      const perbaikanKunci = kunci.perbaikan[langkahId];
      const perbaikanSiswa = jawaban.perbaikan ? jawaban.perbaikan[langkahId] : undefined;
      perbaikanBenar = perbaikanSiswa === perbaikanKunci;
    }

    const langkahValid = ditandai && perbaikanBenar;
    detail_item[langkahId] = langkahValid;

    if (!langkahValid) {
      semuaLangkahBenar = false;
    }
  }

  // Evaluasi jika siswa menandai langkah yang sebenarnya benar (salah identifikasi)
  for (const langkahId of jawaban.keliru || []) {
    if (!setKunciKeliru.has(langkahId)) {
      detail_item[langkahId] = false;
      semuaLangkahBenar = false;
    }
  }

  // Evaluasi hitung_ulang jika ada pada kunci
  let hitungUlangBenar = true;
  if (kunci.hitung_ulang) {
    if (!jawaban.hitung_ulang) {
      hitungUlangBenar = false;
    } else {
      const nilaiBenar = bandingkanNilai(
        jawaban.hitung_ulang.nilai,
        kunci.hitung_ulang.nilai,
        kunci.hitung_ulang.toleransi ?? 0
      );

      let satuanBenar = true;
      if (kunci.hitung_ulang.satuan && kunci.hitung_ulang.satuan.length > 0) {
        satuanBenar = bandingkanSatuan(
          jawaban.hitung_ulang.satuan,
          kunci.hitung_ulang.satuan
        );
      }

      hitungUlangBenar = nilaiBenar && satuanBenar;
    }
    detail_item['hitung_ulang'] = hitungUlangBenar;
  }

  const benar = semuaLangkahBenar && hitungUlangBenar;

  return {
    benar,
    detail_item,
  };
}
