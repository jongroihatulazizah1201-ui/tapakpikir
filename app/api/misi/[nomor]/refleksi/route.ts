import { NextRequest, NextResponse } from 'next/server';
import { ambilKonteks } from '@/lib/konteks';
import { createServiceClient } from '@/lib/supabase/service';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ nomor: string }> }
) {
  try {
    const { nomor } = await params;
    const nomorMisi = parseInt(nomor, 10);

    if (isNaN(nomorMisi) || nomorMisi < 1 || nomorMisi > 3) {
      return NextResponse.json(
        { ok: false, error: { kode: 'VALIDASI', pesan: 'Nomor misi tidak valid.' } },
        { status: 400 }
      );
    }

    const konteks = await ambilKonteks();
    if (!konteks) {
      return NextResponse.json(
        { ok: false, error: { kode: 'TIDAK_MASUK', pesan: 'Sesi tidak valid atau telah berakhir.' } },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const { skala_keyakinan, langkah_sulit } = body;

    if (
      typeof skala_keyakinan !== 'number' ||
      skala_keyakinan < 1 ||
      skala_keyakinan > 5 ||
      !langkah_sulit ||
      typeof langkah_sulit !== 'string' ||
      langkah_sulit.trim().length === 0
    ) {
      return NextResponse.json(
        {
          ok: false,
          error: {
            kode: 'VALIDASI',
            pesan: 'Skala keyakinan (1-5) dan deskripsi langkah yang menantang wajib diisi.',
          },
        },
        { status: 400 }
      );
    }

    const supabase = createServiceClient();

    // 1. Ambil data misi
    const { data: misi, error: errMisi } = await supabase
      .from('misi')
      .select('id, nomor, judul')
      .eq('nomor', nomorMisi)
      .single();

    if (errMisi || !misi) {
      return NextResponse.json(
        { ok: false, error: { kode: 'TIDAK_ADA', pesan: 'Misi tidak ditemukan.' } },
        { status: 404 }
      );
    }

    // 2. Verifikasi seluruh 5 fase misi sudah tuntas (BR-03, FR-22)
    // Lewati jika Mode Uji Validasi (BR-14)
    if (!konteks.bypassKunci) {
      const { data: faseList } = await supabase
        .from('fase')
        .select('id, nomor')
        .eq('misi_id', misi.id);

      if (!faseList || faseList.length !== 5) {
        return NextResponse.json(
          { ok: false, error: { kode: 'SERVER', pesan: 'Struktur fase misi tidak lengkap.' } },
          { status: 500 }
        );
      }

      for (const f of faseList) {
        const { data: aktList } = await supabase
          .from('aktivitas')
          .select('id')
          .eq('fase_id', f.id)
          .eq('terbit', true);

        if (aktList && aktList.length > 0) {
          const aktIds = aktList.map((a) => a.id);
          const { data: progList } = await supabase
            .from('aktivitas_progres')
            .select('status')
            .eq('siswa_id', konteks.user.id)
            .in('aktivitas_id', aktIds);

          const tuntasCount = (progList || []).filter(
            (p) => p.status === 'selesai' || p.status === 'dibantu'
          ).length;

          if (tuntasCount < aktList.length) {
            return NextResponse.json(
              {
                ok: false,
                error: {
                  kode: 'TERKUNCI',
                  pesan: `Fase ${f.nomor} belum tuntas. Selesaikan seluruh fase sebelum mengisi refleksi.`,
                },
              },
              { status: 403 }
            );
          }
        }
      }
    }

    // 3. Simpan Refleksi Misi
    if (konteks.simpan) {
      // Hapus refleksi lama jika sudah ada (idempoten / pembaruan refleksi)
      await supabase
        .from('refleksi')
        .delete()
        .eq('siswa_id', konteks.user.id)
        .eq('misi_id', misi.id);

      const { error: errRef } = await supabase.from('refleksi').insert({
        siswa_id: konteks.user.id,
        misi_id: misi.id,
        skala_keyakinan,
        langkah_sulit: langkah_sulit.trim(),
        dibuat_pada: new Date().toISOString(),
      });

      if (errRef) {
        throw errRef;
      }

      // Perbarui posisi_terakhir ke peta
      await supabase.from('posisi_terakhir').upsert({
        siswa_id: konteks.user.id,
        jenis: 'peta',
        rujukan_id: misi.id,
        diubah_pada: new Date().toISOString(),
      });
    }

    return NextResponse.json({
      ok: true,
      data: {
        selesai: true,
        misi_nomor: nomorMisi,
        pesan: `Selamat! Refleksi Misi ${nomorMisi} berhasil disimpan dan misi dinyatakan tuntas.`,
      },
    });
  } catch (err: any) {
    console.error('Galat POST /api/misi/[nomor]/refleksi:', err);
    return NextResponse.json(
      { ok: false, error: { kode: 'SERVER', pesan: err.message || 'Terjadi kesalahan server.' } },
      { status: 500 }
    );
  }
}
