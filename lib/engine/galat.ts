/**
 * lib/engine/galat.ts
 *
 * Kelas GalatEngine untuk galat logika murni engine
 * tanpa ketergantungan framework atau basis data.
 */

export type KodeGalatEngine =
  | 'VALIDASI'
  | 'SUDAH_SELESAI'
  | 'PETUNJUK_BERURUTAN'
  | 'PETUNJUK_TERKUNCI'
  | 'TERKUNCI'
  | 'JENIS_TIDAK_DIKENAL';

export class GalatEngine extends Error {
  public readonly kode: KodeGalatEngine;

  constructor(kode: KodeGalatEngine, pesan?: string) {
    super(pesan || kode);
    this.name = 'GalatEngine';
    this.kode = kode;
    Object.setPrototypeOf(this, GalatEngine.prototype);
  }
}
