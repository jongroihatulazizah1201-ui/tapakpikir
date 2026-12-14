import { NextResponse } from 'next/server';
import { ambilKonteks } from '@/lib/konteks';
import { createServiceClient } from '@/lib/supabase/service';

function buatPrng(seedStr: string) {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function acakDeterministik<T>(items: T[], seedStr: string): T[] {
  const arr = [...items];
  const rand = buatPrng(seedStr);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export async function POST() {
  try {
    const konteks = await ambilKonteks();

    if (!konteks) {
      return NextResponse.json(
        { ok: false, error: { kode: 'TIDAK_MASUK', pesan: 'Sesi tidak valid.' } },
        { status: 401 }
      );
    }

    const supabase = createServiceClient();
    const siswaId = konteks.user.id;

    // 1. Cek Sesi Belajar (Guru menutup sesi -> 423 SESI_DITUTUP)
    if (konteks.profil.peran === 'siswa' && konteks.profil.kelas_id) {
      const { data: sesi } = await supabase
        .from('sesi_belajar')
        .select('terbuka')
        .eq('kelas_id', konteks.profil.kelas_id)
        .maybeSingle();

      if (sesi && !sesi.terbuka) {
        return NextResponse.json(
          {
            ok: false,
            error: {
              kode: 'SESI_DITUTUP',
              pesan: 'Sesi belajar untuk kelas Anda sedang ditutup oleh guru.',
            },
          },
          { status: 423 }
        );
      }
    }

    // 2. Cek Prasyarat Kuis Terbuka (BR-02, BR-11, FR-18)
    // Kuis terbuka hanya bila Misi 1, 2, 3 selesai beserta seluruh refleksinya
    if (!konteks.bypassKunci) {
      const { data: semuaMisi } = await supabase
        .from('misi')
        .select('id, nomor, judul')
        .order('nomor');

      const { data: refleksiSiswa } = await supabase
        .from('refleksi')
        .select('misi_id')
        .eq('siswa_id', siswaId);

      const refleksiMisiIds = new Set((refleksiSiswa || []).map((r) => r.misi_id));

      let semuaMisiSelesai = true;
      let misiTertinggal: number | null = null;

      for (const m of semuaMisi || []) {
        if (!refleksiMisiIds.has(m.id)) {
          semuaMisiSelesai = false;
          misiTertinggal = m.nomor;
          break;
        }
      }

      if (!semuaMisiSelesai || (semuaMisi?.length || 0) < 3) {
        return NextResponse.json(
          {
            ok: false,
            error: {
              kode: 'TERKUNCI',
              pesan: `Kuis Akhir belum terbuka. Tuntaskan seluruh aktivitas Misi 1, 2, dan 3 beserta refleksinya terlebih dahulu. Saat ini Misi ${misiTertinggal || 1} belum selesai.`,
              rincian: {
                misi_tertinggal: misiTertinggal,
              },
            },
          },
          { status: 403 }
        );
      }
    }

    // 3. Ambil Percobaan Aktif yang Belum Dikirim (kirim_pada IS NULL)
    let { data: percobaan } = await supabase
      .from('kuis_percobaan')
      .select('id, percobaan_ke, resmi, draf, mulai_pada')
      .eq('siswa_id', siswaId)
      .is('kirim_pada', null)
      .maybeSingle();

    // 4. Jika Tidak Ada Percobaan Aktif, Buat Percobaan Baru
    if (!percobaan) {
      const { data: riwayatTerakhir } = await supabase
        .from('kuis_percobaan')
        .select('percobaan_ke')
        .eq('siswa_id', siswaId)
        .order('percobaan_ke', { ascending: false })
        .limit(1)
        .maybeSingle();

      const percobaanKe = (riwayatTerakhir?.percobaan_ke || 0) + 1;

      // Catat hanya jika bukan Mode Uji Validasi
      if (konteks.simpan) {
        const { data: baru, error: errInsert } = await supabase
          .from('kuis_percobaan')
          .insert({
            siswa_id: siswaId,
            percobaan_ke: percobaanKe,
            mulai_pada: new Date().toISOString(),
            draf: {},
          })
          .select('id, percobaan_ke, resmi, draf, mulai_pada')
          .single();

        if (errInsert || !baru) {
          throw errInsert || new Error('Gagal membuat percobaan kuis baru.');
        }

        percobaan = baru;
      } else {
        // Mode Uji Validasi (Simulasi memori tanpa database)
        percobaan = {
          id: 'validation-percobaan-' + Date.now(),
          percobaan_ke: percobaanKe,
          resmi: percobaanKe === 1,
          draf: {},
          mulai_pada: new Date().toISOString(),
        };
      }
    }

    // 5. Ambil Daftar Soal Terbit (TANPA KUNCI - Zero Key Leakage FR-21)
    const { data: daftarSoal, error: errSoal } = await supabase
      .from('kuis_soal')
      .select('id, urutan, jenis, komponen_ct, konten')
      .eq('terbit', true)
      .order('urutan', { ascending: true });

    if (errSoal || !daftarSoal || daftarSoal.length === 0) {
      return NextResponse.json(
        { ok: false, error: { kode: 'TIDAK_ADA', pesan: 'Soal kuis akhir belum tersedia.' } },
        { status: 404 }
      );
    }

    // Pengacakan urutan soal & opsi konsisten selama 1 percobaan (berbasis percobaan.id)
    const soalTeracak = acakDeterministik(daftarSoal, String(percobaan.id)).map((s) => {
      const k = { ...(s.konten || {}) };
      if (Array.isArray(k.opsi)) {
        k.opsi = acakDeterministik(k.opsi, `${percobaan.id}:${s.id}:opsi`);
      }
      return { ...s, konten: k };
    });

    return NextResponse.json({
      ok: true,
      data: {
        percobaan: {
          id: percobaan.id,
          percobaan_ke: percobaan.percobaan_ke,
          resmi: percobaan.resmi ?? percobaan.percobaan_ke === 1,
          draf: percobaan.draf || {},
          mulai_pada: percobaan.mulai_pada,
        },
        soal: soalTeracak,
      },
    });
  } catch (err: any) {
    console.error('Galat POST /api/kuis/mulai:', err);
    return NextResponse.json(
      { ok: false, error: { kode: 'SERVER', pesan: err.message || 'Terjadi kesalahan server.' } },
      { status: 500 }
    );
  }
}
