/**
 * lib/engine/skema.ts
 *
 * Skema Zod untuk 7 jenis interaksi (konten, kunci, jawaban)
 * sesuai Spesifikasi Teknis Bagian 9.
 */

import { z } from 'zod';

export const IdSchema = z.string().regex(/^[a-z0-9_-]{1,16}$/);

export const ButirSchema = z.object({
  id: IdSchema,
  teks: z.string().min(1).max(300),
});

export const KolomSchema = z.object({
  id: IdSchema,
  label: z.string().min(1).max(100),
});

export const LangkahTandaiSchema = z.object({
  id: IdSchema,
  teks: z.string().min(1).max(300),
  perbaikan: z.array(ButirSchema).default([]),
});

// ==============================================================
// 1. KONTEN AKTIVITAS (Dikirim ke browser, tanpa kunci jawaban)
// ==============================================================

export const KontenPilihTunggalSchema = z.object({
  jenis: z.literal('pilih_tunggal'),
  pertanyaan: z.string().min(1).max(400),
  opsi: z.array(ButirSchema).min(2).max(6),
});

export const KontenPilihGandaSchema = z.object({
  jenis: z.literal('pilih_ganda'),
  pertanyaan: z.string().min(1).max(400),
  opsi: z.array(ButirSchema).min(2).max(6),
});

export const KontenSusunUrutanSchema = z.object({
  jenis: z.literal('susun_urutan'),
  instruksi: z.string().min(1).max(300),
  butir: z.array(ButirSchema).min(3).max(8),
});

export const KontenSortirKolomSchema = z.object({
  jenis: z.literal('sortir_kolom'),
  instruksi: z.string().min(1).max(300),
  butir: z.array(ButirSchema).min(3).max(10),
  kolom: z.array(KolomSchema).min(2).max(4),
});

export const KontenIsianAngkaSchema = z.object({
  jenis: z.literal('isian_angka'),
  instruksi: z.string().min(1).max(300),
  label: z.string().min(1).max(80),
  satuan_dikunci: z.string().nullable().optional(),
});

export const KontenTandaiLangkahSchema = z.object({
  jenis: z.literal('tandai_langkah'),
  soal: z.string().min(1).max(500),
  langkah: z.array(LangkahTandaiSchema).min(2).max(8),
  hitung_ulang: z
    .object({
      label: z.string().min(1).max(100),
      satuan_dikunci: z.string().nullable().optional(),
    })
    .nullable()
    .optional(),
});

export const KontenSimulasiPilihSchema = z.object({
  jenis: z.literal('simulasi_pilih'),
  sim: z.object({
    gaya: z.number().positive(),
    luas: z.number().positive(),
    skenario: z.array(z.any()).optional(),
  }),
  pertanyaan: z.string().min(1).max(400),
  pernyataan: z.array(ButirSchema).min(2).max(6),
});

export const KontenAktivitasSchema = z.discriminatedUnion('jenis', [
  KontenPilihTunggalSchema,
  KontenPilihGandaSchema,
  KontenSusunUrutanSchema,
  KontenSortirKolomSchema,
  KontenIsianAngkaSchema,
  KontenTandaiLangkahSchema,
  KontenSimulasiPilihSchema,
]);

export type KontenAktivitas = z.infer<typeof KontenAktivitasSchema>;

// ==============================================================
// 2. KUNCI AKTIVITAS (Hanya disimpan di server)
// ==============================================================

export const KunciPilihTunggalSchema = z.object({
  jenis: z.literal('pilih_tunggal').optional(),
  benar: IdSchema,
});

export const KunciPilihGandaSchema = z.object({
  jenis: z.literal('pilih_ganda').optional(),
  benar: z.array(IdSchema).min(1),
});

export const KunciSusunUrutanSchema = z.object({
  jenis: z.literal('susun_urutan').optional(),
  urutan: z.array(IdSchema).min(2),
});

export const KunciSortirKolomSchema = z.object({
  jenis: z.literal('sortir_kolom').optional(),
  peta: z.record(IdSchema, IdSchema),
});

export const KunciIsianAngkaSchema = z.object({
  jenis: z.literal('isian_angka').optional(),
  nilai: z.number(),
  toleransi: z.number().min(0).default(0),
  satuan: z.array(z.string().min(1)).min(1),
});

export const KunciTandaiLangkahSchema = z.object({
  jenis: z.literal('tandai_langkah').optional(),
  keliru: z.array(IdSchema),
  perbaikan: z.record(IdSchema, IdSchema).default({}),
  jenis_kesalahan: z.record(IdSchema, z.string()).default({}),
  hitung_ulang: z
    .object({
      nilai: z.number(),
      toleransi: z.number().min(0).default(0),
      satuan: z.array(z.string().min(1)).min(1),
    })
    .nullable()
    .optional(),
});

export const KunciSimulasiPilihSchema = z.object({
  jenis: z.literal('simulasi_pilih').optional(),
  benar: z.array(IdSchema).min(1),
});

export type KunciPilihTunggal = z.infer<typeof KunciPilihTunggalSchema>;
export type KunciPilihGanda = z.infer<typeof KunciPilihGandaSchema>;
export type KunciSusunUrutan = z.infer<typeof KunciSusunUrutanSchema>;
export type KunciSortirKolom = z.infer<typeof KunciSortirKolomSchema>;
export type KunciIsianAngka = z.infer<typeof KunciIsianAngkaSchema>;
export type KunciTandaiLangkah = z.infer<typeof KunciTandaiLangkahSchema>;
export type KunciSimulasiPilih = z.infer<typeof KunciSimulasiPilihSchema>;

// ==============================================================
// 3. JAWABAN SISWA (Dikirim dari klien ke server)
// ==============================================================

export const JawabanPilihTunggalSchema = z.object({
  pilihan: IdSchema,
});

export const JawabanPilihGandaSchema = z.object({
  pilihan: z.array(IdSchema),
});

export const JawabanSusunUrutanSchema = z.object({
  urutan: z.array(IdSchema),
});

export const JawabanSortirKolomSchema = z.object({
  peta: z.record(IdSchema, IdSchema),
});

export const JawabanIsianAngkaSchema = z.object({
  nilai: z.string().min(1).max(50),
  satuan: z.string().max(50).optional(),
});

export const JawabanTandaiLangkahSchema = z.object({
  keliru: z.array(IdSchema),
  perbaikan: z.record(IdSchema, IdSchema).optional(),
  hitung_ulang: z
    .object({
      nilai: z.string().min(1).max(50),
      satuan: z.string().max(50).optional(),
    })
    .optional(),
});

export const JawabanSimulasiPilihSchema = z.object({
  pilihan: z.array(IdSchema),
});

export type JawabanPilihTunggal = z.infer<typeof JawabanPilihTunggalSchema>;
export type JawabanPilihGanda = z.infer<typeof JawabanPilihGandaSchema>;
export type JawabanSusunUrutan = z.infer<typeof JawabanSusunUrutanSchema>;
export type JawabanSortirKolom = z.infer<typeof JawabanSortirKolomSchema>;
export type JawabanIsianAngka = z.infer<typeof JawabanIsianAngkaSchema>;
export type JawabanTandaiLangkah = z.infer<typeof JawabanTandaiLangkahSchema>;
export type JawabanSimulasiPilih = z.infer<typeof JawabanSimulasiPilihSchema>;
