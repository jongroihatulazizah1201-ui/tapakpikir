import { readFile } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { SeedBundleSchema, type SeedBundle } from './skema-seed';
import {
  hitungKata,
  periksaKontenSebelumTerbit,
  type DataPeriksaKonten,
} from '@/lib/engine/periksa-konten';

function muatEnvLokalJikaPerlu() {
  const envPath = join(process.cwd(), '.env.local');
  if (!existsSync(envPath)) return;
  const isi = readFileSync(envPath, 'utf-8');
  for (const baris of isi.split(/\r?\n/)) {
    const trimmed = baris.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx <= 0) continue;
    const kunci = trimmed.slice(0, eqIdx).trim();
    const nilai = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '');
    if (!process.env[kunci]) {
      process.env[kunci] = nilai;
    }
  }
}

function validasiBundleDenganPeriksa(bundle: SeedBundle) {
  const dataPeriksa: DataPeriksaKonten = {
    misi: bundle.misi.map((m) => ({
      id: `misi-${m.nomor}`,
      nomor: m.nomor,
      judul: m.judul,
      terbit: m.terbit,
    })),
    fase: bundle.misi.flatMap((m) =>
      m.fase.map((f) => ({
        id: `misi-${m.nomor}-fase-${f.nomor}`,
        misi_id: `misi-${m.nomor}`,
        nomor: f.nomor,
        jenis: f.jenis,
      }))
    ),
    aktivitas: bundle.misi.flatMap((m) =>
      m.fase.flatMap((f) =>
        f.aktivitas.map((a) => ({
          id: `misi-${m.nomor}-fase-${f.nomor}-akt-${a.urutan}`,
          fase_id: `misi-${m.nomor}-fase-${f.nomor}`,
          urutan: a.urutan,
          jenis: a.jenis,
          konten: a.konten as Record<string, any>,
          kunci: a.kunci,
          petunjuk: a.petunjuk,
          catatan_opsi_ids: a.catatan_belajar.map((c) => c.opsi_id),
        }))
      )
    ),
    materi: bundle.materi.map((mat) => ({
      id: mat.kode,
      kode: mat.kode,
      judul: mat.judul,
      isi_md: mat.isi_md,
      jumlah_kata: hitungKata(mat.isi_md),
      visual_utama: mat.visual_utama,
      cek: {
        id: `cek-${mat.kode}`,
        opsi: mat.cek.opsi,
        opsi_benar: mat.cek.opsi_benar,
        catatan_opsi_ids: mat.cek.catatan_belajar.map((c) => c.opsi_id),
      },
    })),
    kuis_soal: [],
  };

  const hasil = periksaKontenSebelumTerbit(dataPeriksa);
  if (!hasil.lolos) {
    console.error('Pemeriksaan konten gagal sebelum seed:', hasil.galat);
    process.exit(1);
  }
  if (hasil.peringatan.length > 0) {
    console.warn('Peringatan pemeriksaan konten:', hasil.peringatan);
  }
}

async function main() {
  muatEnvLokalJikaPerlu();

  const fileArg = process.argv[2] || 'supabase/seed/konten-misi1.json';
  const filePath = resolve(process.cwd(), fileArg);

  console.log(`Membaca berkas konten: ${filePath}`);
  const raw = JSON.parse(await readFile(filePath, 'utf-8'));

  // 1. Validasi struktur dengan Zod
  const bundle = SeedBundleSchema.parse(raw);
  console.log('✓ Validasi Zod berhasil.');

  // 2. Validasi aturan isi konten (7.6)
  validasiBundleDenganPeriksa(bundle);
  console.log('✓ Validasi aturan konten (7.6) lolos.');

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) {
    console.error('NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY belum tersedia.');
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // 3. Seed 5 Bagian Materi & Soal Cek
  const materiIdByKode = new Map<string, string>();
  for (const mat of bundle.materi) {
    const jumlahKata = hitungKata(mat.isi_md);

    const { data: existingMat } = await supabase
      .from('materi_bagian')
      .select('id')
      .eq('kode', mat.kode)
      .maybeSingle();

    let materiId: string;
    if (existingMat) {
      const { error: errUpd } = await supabase
        .from('materi_bagian')
        .update({
          urutan: mat.urutan,
          judul: mat.judul,
          isi_md: mat.isi_md,
          jumlah_kata: jumlahKata,
          visual_utama: mat.visual_utama,
          terbit: mat.terbit,
        })
        .eq('id', existingMat.id);
      if (errUpd) throw errUpd;
      materiId = existingMat.id;
    } else {
      const { data: insMat, error: errIns } = await supabase
        .from('materi_bagian')
        .insert({
          kode: mat.kode,
          urutan: mat.urutan,
          judul: mat.judul,
          isi_md: mat.isi_md,
          jumlah_kata: jumlahKata,
          visual_utama: mat.visual_utama,
          terbit: mat.terbit,
        })
        .select('id')
        .single();
      if (errIns || !insMat) throw errIns;
      materiId = insMat.id;
    }

    materiIdByKode.set(mat.kode, materiId);

    // Soal cek pemahaman
    const { data: existingCek } = await supabase
      .from('materi_cek')
      .select('id')
      .eq('bagian_id', materiId)
      .maybeSingle();

    let cekId: string;
    if (existingCek) {
      const { error: errUpdCek } = await supabase
        .from('materi_cek')
        .update({
          pertanyaan: mat.cek.pertanyaan,
          opsi: mat.cek.opsi,
        })
        .eq('id', existingCek.id);
      if (errUpdCek) throw errUpdCek;
      cekId = existingCek.id;
    } else {
      const { data: insCek, error: errInsCek } = await supabase
        .from('materi_cek')
        .insert({
          bagian_id: materiId,
          pertanyaan: mat.cek.pertanyaan,
          opsi: mat.cek.opsi,
        })
        .select('id')
        .single();
      if (errInsCek || !insCek) throw errInsCek;
      cekId = insCek.id;
    }

    await supabase
      .from('materi_cek_kunci')
      .upsert(
        { materi_cek_id: cekId, opsi_benar: mat.cek.opsi_benar },
        { onConflict: 'materi_cek_id' }
      );

    await supabase.from('catatan_belajar').delete().eq('materi_cek_id', cekId);
    if (mat.cek.catatan_belajar.length > 0) {
      const { error: errCbCek } = await supabase.from('catatan_belajar').insert(
        mat.cek.catatan_belajar.map((cb) => ({
          materi_cek_id: cekId,
          opsi_id: cb.opsi_id,
          miskonsepsi: cb.miskonsepsi,
          penjelasan: cb.penjelasan,
          materi_bagian_id: materiId,
        }))
      );
      if (errCbCek) throw errCbCek;
    }
  }
  console.log(`✓ ${bundle.materi.length} bagian materi + soal cek berhasil di-seed.`);

  // 4. Seed Misi, Fase, Aktivitas, Kunci, Petunjuk, dan Catatan Belajar
  for (const m of bundle.misi) {
    const { data: existingMisi } = await supabase
      .from('misi')
      .select('id')
      .eq('nomor', m.nomor)
      .maybeSingle();

    let misiId: string;
    if (existingMisi) {
      const { error: errUpdMisi } = await supabase
        .from('misi')
        .update({
          judul: m.judul,
          konteks_masalah: m.konteks_masalah,
          auto_t1_setelah_salah: m.auto_t1_setelah_salah,
          terbit: m.terbit,
        })
        .eq('id', existingMisi.id);
      if (errUpdMisi) throw errUpdMisi;
      misiId = existingMisi.id;
    } else {
      const { data: insMisi, error: errInsMisi } = await supabase
        .from('misi')
        .insert({
          nomor: m.nomor,
          judul: m.judul,
          konteks_masalah: m.konteks_masalah,
          auto_t1_setelah_salah: m.auto_t1_setelah_salah,
          terbit: m.terbit,
        })
        .select('id')
        .single();
      if (errInsMisi || !insMisi) throw errInsMisi;
      misiId = insMisi.id;
    }

    for (const f of m.fase) {
      const { data: existingFase } = await supabase
        .from('fase')
        .select('id')
        .eq('misi_id', misiId)
        .eq('nomor', f.nomor)
        .maybeSingle();

      let faseId: string;
      if (existingFase) {
        const { error: errUpdFase } = await supabase
          .from('fase')
          .update({
            jenis: f.jenis,
            ct_utama: f.ct_utama,
          })
          .eq('id', existingFase.id);
        if (errUpdFase) throw errUpdFase;
        faseId = existingFase.id;
      } else {
        const { data: insFase, error: errInsFase } = await supabase
          .from('fase')
          .insert({
            misi_id: misiId,
            nomor: f.nomor,
            jenis: f.jenis,
            ct_utama: f.ct_utama,
          })
          .select('id')
          .single();
        if (errInsFase || !insFase) throw errInsFase;
        faseId = insFase.id;
      }

      for (const a of f.aktivitas) {
        const { data: existingAkt } = await supabase
          .from('aktivitas')
          .select('id')
          .eq('fase_id', faseId)
          .eq('urutan', a.urutan)
          .maybeSingle();

        let aktivitasId: string;
        if (existingAkt) {
          const { error: errUpdAkt } = await supabase
            .from('aktivitas')
            .update({
              jenis: a.jenis,
              komponen_ct: a.komponen_ct,
              konten: a.konten,
              terbit: a.terbit,
            })
            .eq('id', existingAkt.id);
          if (errUpdAkt) throw errUpdAkt;
          aktivitasId = existingAkt.id;
        } else {
          const { data: insAkt, error: errInsAkt } = await supabase
            .from('aktivitas')
            .insert({
              fase_id: faseId,
              urutan: a.urutan,
              jenis: a.jenis,
              komponen_ct: a.komponen_ct,
              konten: a.konten,
              terbit: a.terbit,
            })
            .select('id')
            .single();
          if (errInsAkt || !insAkt) throw errInsAkt;
          aktivitasId = insAkt.id;
        }

        // Kunci & pembahasan
        const { error: errKunci } = await supabase
          .from('aktivitas_kunci')
          .upsert(
            {
              aktivitas_id: aktivitasId,
              kunci: a.kunci,
              pembahasan: a.pembahasan,
            },
            { onConflict: 'aktivitas_id' }
          );
        if (errKunci) throw errKunci;

        // Petunjuk T1-T3
        for (const pt of a.petunjuk) {
          const { error: errPt } = await supabase.from('petunjuk').upsert(
            {
              aktivitas_id: aktivitasId,
              tingkat: pt.tingkat,
              isi: pt.isi,
            },
            { onConflict: 'aktivitas_id,tingkat' }
          );
          if (errPt) throw errPt;
        }

        // Catatan belajar
        await supabase.from('catatan_belajar').delete().eq('aktivitas_id', aktivitasId);
        if (a.catatan_belajar.length > 0) {
          const { error: errCb } = await supabase.from('catatan_belajar').insert(
            a.catatan_belajar.map((cb) => ({
              aktivitas_id: aktivitasId,
              opsi_id: cb.opsi_id,
              miskonsepsi: cb.miskonsepsi,
              penjelasan: cb.penjelasan,
              materi_bagian_id: cb.materi_kode
                ? materiIdByKode.get(cb.materi_kode) ?? null
                : null,
            }))
          );
          if (errCb) throw errCb;
        }
      }
    }
    console.log(`✓ Misi ${m.nomor} (5 fase, aktivitas, kunci, petunjuk, catatan belajar) berhasil di-seed.`);
  }
}

main().catch((err) => {
  console.error('Seed gagal:', err);
  process.exit(1);
});
