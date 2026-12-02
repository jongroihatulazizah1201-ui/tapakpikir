import { describe, it, expect } from 'vitest';
import {
  buatKodeAktivitas,
  buatKodeSiswa,
  formatWaktuWIB,
  ratakanJawaban,
  validasiTautanVideo,
} from '@/lib/engine/ekspor';

describe('Helper murni ekspor & validasi video', () => {
  it('formatWaktuWIB mengonversi UTC ke WIB (UTC+7) yyyy-mm-dd hh:mm:ss', () => {
    // 2026-11-30T17:30:05Z -> 2026-12-01 00:30:05 WIB
    expect(formatWaktuWIB('2026-11-30T17:30:05.000Z')).toBe('2026-12-01 00:30:05');
    expect(formatWaktuWIB(null)).toBe('');
  });

  it('buatKodeSiswa & buatKodeAktivitas menghasilkan format standar', () => {
    expect(buatKodeSiswa(1)).toBe('S-001');
    expect(buatKodeSiswa(24)).toBe('S-024');
    expect(buatKodeAktivitas(2, 3, 1)).toBe('M2-F3-A1');
  });

  it('ratakanJawaban memformat seluruh jenis interaksi sesuai spesifikasi 11.2', () => {
    expect(ratakanJawaban('isian_angka', { nilai: '0,02', satuan: 'm2' })).toBe('0,02|m2');
    expect(ratakanJawaban('susun_urutan', { urutan: ['a', 'b', 'c'] })).toBe('a>b>c');
    expect(
      ratakanJawaban('sortir_kolom', { penempatan: { b: 'ditanya', a: 'diketahui' } })
    ).toBe('a:diketahui;b:ditanya');
    expect(ratakanJawaban('pilih_tunggal', { pilihan: 'opsi_1' })).toBe('opsi_1');
    expect(ratakanJawaban('pilih_ganda', { pilihan: ['x', 'y'] })).toBe('x,y');
    expect(ratakanJawaban('tandai_langkah', { langkah_keliru: ['l2', 'l4'] })).toBe('l2,l4');
  });

  it('validasiTautanVideo menerima YouTube/Vimeo/MP4 dan menolak tautan tidak valid', () => {
    expect(validasiTautanVideo('https://www.youtube.com/watch?v=dQw4w9WgXcQ').valid).toBe(true);
    expect(validasiTautanVideo('https://youtu.be/abc123').valid).toBe(true);
    expect(validasiTautanVideo('https://example.com/materi.mp4').valid).toBe(true);

    expect(validasiTautanVideo('').valid).toBe(false);
    expect(validasiTautanVideo('bukan-url').valid).toBe(false);
    expect(validasiTautanVideo('javascript:alert(1)').valid).toBe(false);
    expect(validasiTautanVideo('https://example.com/halaman-biasa').valid).toBe(false);
  });
});
