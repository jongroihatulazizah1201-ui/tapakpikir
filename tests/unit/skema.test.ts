import { describe, it, expect } from 'vitest';
import {
  KontenAktivitasSchema,
  KunciIsianAngkaSchema,
  KunciTandaiLangkahSchema,
  JawabanIsianAngkaSchema,
  JawabanSusunUrutanSchema,
  JawabanSortirKolomSchema,
} from '@/lib/engine/skema';

describe('Spesifikasi Bagian 9: Skema Zod Konten, Kunci, dan Jawaban Aktivitas', () => {
  it('memvalidasi konten pilih_tunggal', () => {
    const valid = {
      jenis: 'pilih_tunggal',
      pertanyaan: 'Berapakah tekanan zat padat?',
      opsi: [
        { id: 'op1', teks: 'P = F / A' },
        { id: 'op2', teks: 'P = F x A' },
      ],
    };
    expect(KontenAktivitasSchema.safeParse(valid).success).toBe(true);
  });

  it('menolak id butir yang tidak sesuai regex slug pendek ^[a-z0-9_-]{1,16}$', () => {
    const invalid = {
      jenis: 'pilih_tunggal',
      pertanyaan: 'Contoh soal',
      opsi: [
        { id: 'opsi dengan spasi', teks: 'Salah' },
        { id: 'op2', teks: 'Benar' },
      ],
    };
    expect(KontenAktivitasSchema.safeParse(invalid).success).toBe(false);
  });

  it('memvalidasi konten tandai_langkah sesuai contoh Spesifikasi 9 (FR-10, BR-10)', () => {
    const konten = {
      jenis: 'tandai_langkah',
      soal: 'Sebuah balok bergaya tekan 600 N berada di alas seluas 0,02 m2.',
      langkah: [
        { id: 'l1', teks: 'Diketahui F = 600 N dan A = 0,02 m2.', perbaikan: [] },
        { id: 'l2', teks: 'Rumus yang dipakai P = F / A.', perbaikan: [] },
        {
          id: 'l3',
          teks: 'P = 600 / 0,02 = 3.000',
          perbaikan: [
            { id: 'p3a', teks: 'P = 600 / 0,02 = 12' },
            { id: 'p3b', teks: 'P = 600 / 0,02 = 30.000' },
          ],
        },
      ],
      hitung_ulang: { label: 'Tekanan yang benar', satuan_dikunci: null },
    };
    expect(KontenAktivitasSchema.safeParse(konten).success).toBe(true);
  });

  it('memvalidasi kunci isian_angka', () => {
    const kunci = {
      nilai: 30000,
      toleransi: 0,
      satuan: ['pa', 'pascal', 'n/m2'],
    };
    expect(KunciIsianAngkaSchema.safeParse(kunci).success).toBe(true);
  });

  it('memvalidasi kunci tandai_langkah', () => {
    const kunci = {
      keliru: ['l3', 'l4'],
      perbaikan: { l3: 'p3b', l4: 'p4a' },
      jenis_kesalahan: { l3: 'hasil_hitung_salah', l4: 'satuan_keliru' },
      hitung_ulang: {
        nilai: 30000,
        toleransi: 0,
        satuan: ['pa', 'pascal', 'n/m2'],
      },
    };
    expect(KunciTandaiLangkahSchema.safeParse(kunci).success).toBe(true);
  });

  it('memvalidasi skema jawaban siswa untuk berbagai jenis interaksi', () => {
    expect(
      JawabanIsianAngkaSchema.safeParse({ nilai: '0,02', satuan: 'm2' }).success
    ).toBe(true);

    expect(
      JawabanSusunUrutanSchema.safeParse({ urutan: ['l1', 'l2', 'l3'] }).success
    ).toBe(true);

    expect(
      JawabanSortirKolomSchema.safeParse({
        peta: { paku: 'runcing', balok: 'lebar' },
      }).success
    ).toBe(true);
  });
});
