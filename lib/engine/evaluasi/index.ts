/**
 * lib/engine/evaluasi/index.ts
 *
 * Dispatcher evaluator penilaian jawaban siswa di server Next.js (BR-04, FR-10 sampai FR-13).
 */

import { evaluasiPilihTunggal } from './pilih-tunggal';
import { evaluasiPilihGanda } from './pilih-ganda';
import { evaluasiSusunUrutan } from './susun-urutan';
import { evaluasiSortirKolom } from './sortir-kolom';
import { evaluasiIsianAngka } from './isian-angka';
import { evaluasiTandaiLangkah } from './tandai-langkah';
import { evaluasiSimulasiPilih } from './simulasi-pilih';
import { GalatEngine } from '../galat';

export * from './normalisasi';
export * from './pilih-tunggal';
export * from './pilih-ganda';
export * from './susun-urutan';
export * from './sortir-kolom';
export * from './isian-angka';
export * from './tandai-langkah';
export * from './simulasi-pilih';

export interface HasilEvaluasiUmum {
  benar: boolean;
  detail_item?: Record<string, boolean>;
}

export function evaluasiJawaban(
  jenis: string,
  kunci: any,
  jawaban: any,
  opsi?: { satuanDikunci?: string | null }
): HasilEvaluasiUmum {
  switch (jenis) {
    case 'pilih_tunggal':
      return evaluasiPilihTunggal(kunci, jawaban);

    case 'pilih_ganda':
      return evaluasiPilihGanda(kunci, jawaban);

    case 'susun_urutan':
      return evaluasiSusunUrutan(kunci, jawaban);

    case 'sortir_kolom':
      return evaluasiSortirKolom(kunci, jawaban);

    case 'isian_angka':
      return evaluasiIsianAngka(kunci, jawaban, opsi?.satuanDikunci);

    case 'tandai_langkah':
      return evaluasiTandaiLangkah(kunci, jawaban);

    case 'simulasi_pilih':
      return evaluasiSimulasiPilih(kunci, jawaban);

    default:
      throw new GalatEngine(
        'JENIS_TIDAK_DIKENAL',
        `Jenis interaksi '${jenis}' tidak dikenali oleh mesin evaluasi.`
      );
  }
}
