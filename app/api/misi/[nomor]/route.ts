import { NextRequest, NextResponse } from 'next/server';
import { ambilKonteks } from '@/lib/konteks';
import { createServiceClient } from '@/lib/supabase/service';
import { StatusNode } from '@/lib/engine/penguncian';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ nomor: string }> }
) {
  try {
    const { nomor } = await params;
    const nomorMisi = parseInt(nomor, 10);

    if (isNaN(nomorMisi) || nomorMisi < 1 || nomorMisi > 3) {
      return NextResponse.json(
        { ok: false, error: { kode: 'VALIDASI', pesan: 'Nomor misi tidak valid (1-3).' } },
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

    const supabase = createServiceClient();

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

    // 2. Ambil Data Misi
    const { data: misi, error: errMisi } = await supabase
      .from('misi')
      .select('id, nomor, judul, konteks_masalah, auto_t1_setelah_salah, terbit')
      .eq('nomor', nomorMisi)
      .maybeSingle();

    if (errMisi || !misi) {
      return NextResponse.json(
        { ok: false, error: { kode: 'TIDAK_ADA', pesan: 'Misi tidak ditemukan.' } },
        { status: 404 }
      );
    }

    // 3. Aturan Penguncian Misi (BR-02, FR-09)
    // Misi 1 selalu terbuka. Misi 2 butuh Misi 1 selesai + refleksi. Misi 3 butuh Misi 2 selesai + refleksi.
    if (!konteks.bypassKunci && nomorMisi > 1) {
      const misiSebelumNomor = nomorMisi - 1;
      const { data: misiSebelum } = await supabase
        .from('misi')
        .select('id, nomor, judul')
        .eq('nomor', misiSebelumNomor)
        .single();

      if (misiSebelum) {
        // Cek apakah refleksi misi sebelumnya sudah ada
        const { data: refleksiSebelum } = await supabase
          .from('refleksi')
          .select('id')
          .eq('siswa_id', konteks.user.id)
          .eq('misi_id', misiSebelum.id)
          .maybeSingle();

        // Cek status 5 fase misi sebelumnya
        const { data: faseSebelumList } = await supabase
          .from('fase')
          .select('id, nomor')
          .eq('misi_id', misiSebelum.id)
          .order('nomor');

        let semuaFaseSebelumSelesai = true;
        if (faseSebelumList && faseSebelumList.length > 0) {
          for (const f of faseSebelumList) {
            const { data: aktList } = await supabase
              .from('aktivitas')
              .select('id')
              .eq('fase_id', f.id)
              .eq('terbit', true);

            if (aktList && aktList.length > 0) {
              const aktIds = aktList.map((a) => a.id);
              const { data: progList } = await supabase
                .from('aktivitas_progres')
                .select('aktivitas_id, status')
                .eq('siswa_id', konteks.user.id)
                .in('aktivitas_id', aktIds);

              const selesaiCount = (progList || []).filter(
                (p) => p.status === 'selesai' || p.status === 'dibantu'
              ).length;

              if (selesaiCount < aktList.length) {
                semuaFaseSebelumSelesai = false;
                break;
              }
            }
          }
        }

        if (!refleksiSebelum || !semuaFaseSebelumSelesai) {
          return NextResponse.json(
            {
              ok: false,
              error: {
                kode: 'TERKUNCI',
                pesan: `Misi ${nomorMisi} belum terbuka. Tuntaskan seluruh fase Misi ${misiSebelumNomor} (${misiSebelum.judul}) dan isi refleksinya terlebih dahulu.`,
                rincian: {
                  misi_sebelum: misiSebelumNomor,
                  judul_sebelum: misiSebelum.judul,
                  fase_selesai: semuaFaseSebelumSelesai,
                  refleksi_tersimpan: Boolean(refleksiSebelum),
                },
              },
            },
            { status: 403 }
          );
        }
      }
    }

    // 4. Ambil Daftar 5 Fase Misi Ini Beserta Status Progresnya
    const { data: faseList } = await supabase
      .from('fase')
      .select('id, nomor, jenis, ct_utama')
      .eq('misi_id', misi.id)
      .order('nomor');

    // Cek apakah refleksi misi ini sudah disimpan
    const { data: refleksiMisiIni } = await supabase
      .from('refleksi')
      .select('id, skala_keyakinan, langkah_sulit, dibuat_pada')
      .eq('siswa_id', konteks.user.id)
      .eq('misi_id', misi.id)
      .maybeSingle();

    const resultFase: Array<{
      id: string;
      nomor: number;
      jenis: string;
      ct_utama: string[];
      status: StatusNode;
      totalAktivitas: number;
      aktivitasSelesai: number;
      aktivitas: Array<{
        id: string;
        urutan: number;
        jenis: string;
        status: StatusNode;
      }>;
    }> = [];

    let faseSebelumnyaSelesai = true;

    for (const f of faseList || []) {
      const { data: aktList } = await supabase
        .from('aktivitas')
        .select('id, urutan, jenis')
        .eq('fase_id', f.id)
        .eq('terbit', true)
        .order('urutan');

      const totalAkt = aktList?.length || 0;
      let aktSelesaiCount = 0;
      let aktDibantuCount = 0;

      const aktItems: Array<{
        id: string;
        urutan: number;
        jenis: string;
        status: StatusNode;
      }> = [];

      let aktSebelumnyaSelesai = true;

      for (const a of aktList || []) {
        const { data: prog } = await supabase
          .from('aktivitas_progres')
          .select('status, jumlah_salah, tingkat_tertinggi')
          .eq('siswa_id', konteks.user.id)
          .eq('aktivitas_id', a.id)
          .maybeSingle();

        let aStatus: StatusNode = 'terkunci';
        if (prog?.status === 'selesai') {
          aStatus = 'selesai';
          aktSelesaiCount++;
        } else if (prog?.status === 'dibantu') {
          aStatus = 'dibantu';
          aktDibantuCount++;
        } else if (konteks.bypassKunci || (faseSebelumnyaSelesai && aktSebelumnyaSelesai)) {
          aStatus = 'terbuka';
        }

        aktItems.push({
          id: a.id,
          urutan: a.urutan,
          jenis: a.jenis,
          status: aStatus,
        });

        aktSebelumnyaSelesai = aStatus === 'selesai' || aStatus === 'dibantu';
      }

      const totalBerhasil = aktSelesaiCount + aktDibantuCount;
      const faseSelesai = totalAkt > 0 && totalBerhasil === totalAkt;

      let faseStatus: StatusNode = 'terkunci';
      if (faseSelesai) {
        faseStatus = aktDibantuCount > 0 ? 'dibantu' : 'selesai';
      } else if (konteks.bypassKunci || faseSebelumnyaSelesai) {
        faseStatus = 'terbuka';
      }

      resultFase.push({
        id: f.id,
        nomor: f.nomor,
        jenis: f.jenis,
        ct_utama: f.ct_utama,
        status: faseStatus,
        totalAktivitas: totalAkt,
        aktivitasSelesai: totalBerhasil,
        aktivitas: aktItems,
      });

      faseSebelumnyaSelesai = faseSelesai;
    }

    // Status misi keseluruhan
    const semuaFaseSelesai = resultFase.length === 5 && resultFase.every((f) => f.status === 'selesai' || f.status === 'dibantu');
    let misiStatus: StatusNode = 'terbuka';
    if (semuaFaseSelesai && refleksiMisiIni) {
      misiStatus = 'selesai';
    }

    return NextResponse.json({
      ok: true,
      data: {
        misi: {
          id: misi.id,
          nomor: misi.nomor,
          judul: misi.judul,
          konteks_masalah: misi.konteks_masalah,
          auto_t1_setelah_salah: misi.auto_t1_setelah_salah,
          status: misiStatus,
          semua_fase_selesai: semuaFaseSelesai,
          refleksi_tersimpan: Boolean(refleksiMisiIni),
        },
        fase: resultFase,
      },
    });
  } catch (err: any) {
    console.error('Galat GET /api/misi/[nomor]:', err);
    return NextResponse.json(
      { ok: false, error: { kode: 'SERVER', pesan: err.message || 'Terjadi kesalahan server.' } },
      { status: 500 }
    );
  }
}
