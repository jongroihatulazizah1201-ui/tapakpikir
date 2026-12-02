import { NextRequest, NextResponse } from 'next/server';
import { ambilKonteks } from '@/lib/konteks';
import { createServiceClient } from '@/lib/supabase/service';
import { StatusAktivitas } from '@/lib/engine/petunjuk';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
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

    // 2. Ambil Data Aktivitas beserta Fase & Misi
    const { data: aktivitas, error: errAkt } = await supabase
      .from('aktivitas')
      .select(`
        id, urutan, jenis, komponen_ct, konten, terbit,
        fase:fase_id (
          id, nomor, jenis, ct_utama,
          misi:misi_id (
            id, nomor, judul, konteks_masalah, auto_t1_setelah_salah
          )
        )
      `)
      .eq('id', id)
      .maybeSingle();

    if (errAkt || !aktivitas || !aktivitas.terbit) {
      return NextResponse.json(
        { ok: false, error: { kode: 'TIDAK_ADA', pesan: 'Aktivitas tidak ditemukan.' } },
        { status: 404 }
      );
    }

    const fase = (aktivitas as any).fase;
    const misi = fase?.misi;

    // 3. Pengecekan Penguncian (FR-03, BR-02)
    // Lewati jika Mode Uji Validasi (BR-14)
    if (!konteks.bypassKunci) {
      // A. Cek Misi Sebelumnya Selesai
      if (misi.nomor > 1) {
        const { data: misiSebelum } = await supabase
          .from('misi')
          .select('id, nomor, judul')
          .eq('nomor', misi.nomor - 1)
          .single();

        if (misiSebelum) {
          const { data: refleksiSebelum } = await supabase
            .from('refleksi')
            .select('id')
            .eq('siswa_id', konteks.user.id)
            .eq('misi_id', misiSebelum.id)
            .maybeSingle();

          if (!refleksiSebelum) {
            return NextResponse.json(
              {
                ok: false,
                error: {
                  kode: 'TERKUNCI',
                  pesan: `Misi ${misi.nomor} belum terbuka. Tuntaskan Misi ${misiSebelum.nomor} (${misiSebelum.judul}) terlebih dahulu.`,
                  rincian: { misi_sebelum: misiSebelum.nomor },
                },
              },
              { status: 403 }
            );
          }
        }
      }

      // B. Cek Fase Sebelumnya Selesai
      if (fase.nomor > 1) {
        const { data: faseSebelum } = await supabase
          .from('fase')
          .select('id, nomor, jenis')
          .eq('misi_id', misi.id)
          .eq('nomor', fase.nomor - 1)
          .single();

        if (faseSebelum) {
          const { data: aktSebelumList } = await supabase
            .from('aktivitas')
            .select('id')
            .eq('fase_id', faseSebelum.id)
            .eq('terbit', true);

          if (aktSebelumList && aktSebelumList.length > 0) {
            const aktIds = aktSebelumList.map((a) => a.id);
            const { data: progList } = await supabase
              .from('aktivitas_progres')
              .select('status')
              .eq('siswa_id', konteks.user.id)
              .in('aktivitas_id', aktIds);

            const selesaiCount = (progList || []).filter(
              (p) => p.status === 'selesai' || p.status === 'dibantu'
            ).length;

            if (selesaiCount < aktSebelumList.length) {
              return NextResponse.json(
                {
                  ok: false,
                  error: {
                    kode: 'TERKUNCI',
                    pesan: `Fase ${fase.nomor} belum terbuka. Selesaikan seluruh aktivitas pada Fase ${faseSebelum.nomor} terlebih dahulu.`,
                    rincian: { fase_sebelum: faseSebelum.nomor },
                  },
                },
                { status: 403 }
              );
            }
          }
        }
      }

      // C. Cek Aktivitas Sebelumnya di Fase yang Sama Selesai
      if (aktivitas.urutan > 1) {
        const { data: aktSebelum } = await supabase
          .from('aktivitas')
          .select('id, urutan')
          .eq('fase_id', fase.id)
          .eq('urutan', aktivitas.urutan - 1)
          .maybeSingle();

        if (aktSebelum) {
          const { data: progSebelum } = await supabase
            .from('aktivitas_progres')
            .select('status')
            .eq('siswa_id', konteks.user.id)
            .eq('aktivitas_id', aktSebelum.id)
            .maybeSingle();

          if (!progSebelum || (progSebelum.status !== 'selesai' && progSebelum.status !== 'dibantu')) {
            return NextResponse.json(
              {
                ok: false,
                error: {
                  kode: 'TERKUNCI',
                  pesan: `Aktivitas ${aktivitas.urutan} belum terbuka. Selesaikan aktivitas ${aktSebelum.urutan} terlebih dahulu.`,
                  rincian: { aktivitas_sebelum: aktSebelum.urutan },
                },
              },
              { status: 403 }
            );
          }
        }
      }
    }

    // 4. Ambil Progres Siswa untuk Aktivitas Ini
    const { data: progresDb } = await supabase
      .from('aktivitas_progres')
      .select('status, jumlah_salah, tingkat_tertinggi')
      .eq('siswa_id', konteks.user.id)
      .eq('aktivitas_id', aktivitas.id)
      .maybeSingle();

    const status: StatusAktivitas = progresDb?.status || 'berlangsung';
    const jumlahSalah = progresDb?.jumlah_salah || 0;
    const tingkatTertinggi = progresDb?.tingkat_tertinggi || 0;

    // 5. Hitung `dapat_diminta` (Tingkat petunjuk yang sah untuk diminta saat ini)
    // T1: selalu dapat diminta jika belum dibuka
    // T2: dapat diminta jika T1 sudah terbuka dan jumlahSalah >= 1
    // T3: dapat diminta jika T2 sudah terbuka dan jumlahSalah >= 1
    const dapatDiminta: number[] = [];
    if (status === 'berlangsung') {
      if (tingkatTertinggi === 0) {
        dapatDiminta.push(1);
      } else if (tingkatTertinggi === 1 && jumlahSalah >= 1) {
        dapatDiminta.push(2);
      } else if (tingkatTertinggi === 2 && jumlahSalah >= 1) {
        dapatDiminta.push(3);
      }
    }

    // 6. Ambil Petunjuk yang Sudah Sah Terbuka (Isi T1, T2, T3)
    let petunjukTerbuka: Array<{ tingkat: number; isi: string }> = [];
    if (tingkatTertinggi > 0 || konteks.bypassKunci) {
      let q = supabase
        .from('petunjuk')
        .select('tingkat, isi')
        .eq('aktivitas_id', aktivitas.id)
        .order('tingkat');

      if (!konteks.bypassKunci) {
        q = q.lte('tingkat', tingkatTertinggi);
      }

      const { data: petunjukList } = await q;
      if (petunjukList) {
        petunjukTerbuka = petunjukList;
      }
    }

    // 7. Ambil Pembahasan (HANYA jika status === 'dibantu' atau bypassKunci)
    let pembahasan: string | null = null;
    if (status === 'dibantu' || konteks.bypassKunci) {
      const { data: kunciData } = await supabase
        .from('aktivitas_kunci')
        .select('pembahasan')
        .eq('aktivitas_id', aktivitas.id)
        .maybeSingle();

      if (kunciData?.pembahasan) {
        pembahasan =
          typeof kunciData.pembahasan === 'string'
            ? kunciData.pembahasan
            : kunciData.pembahasan.penjelasan || JSON.stringify(kunciData.pembahasan);
      }
    }

    // 8. Perbarui posisi_terakhir (NFR-03, FR-02)
    if (konteks.simpan) {
      await supabase.from('posisi_terakhir').upsert({
        siswa_id: konteks.user.id,
        jenis: 'misi',
        rujukan_id: aktivitas.id,
        diubah_pada: new Date().toISOString(),
      });
    }

    return NextResponse.json({
      ok: true,
      data: {
        aktivitas: {
          id: aktivitas.id,
          urutan: aktivitas.urutan,
          jenis: aktivitas.jenis,
          komponen_ct: aktivitas.komponen_ct,
          konten: aktivitas.konten,
        },
        fase: {
          id: fase.id,
          nomor: fase.nomor,
          jenis: fase.jenis,
          ct_utama: fase.ct_utama,
        },
        misi: {
          id: misi.id,
          nomor: misi.nomor,
          judul: misi.judul,
          konteks_masalah: misi.konteks_masalah,
          auto_t1_setelah_salah: misi.auto_t1_setelah_salah,
        },
        progres: {
          status,
          jumlah_salah: jumlahSalah,
          tingkat_tertinggi: tingkatTertinggi,
        },
        dapat_diminta: dapatDiminta,
        petunjuk_terbuka: petunjukTerbuka,
        pembahasan,
      },
    });
  } catch (err: any) {
    console.error('Galat GET /api/aktivitas/[id]:', err);
    return NextResponse.json(
      { ok: false, error: { kode: 'SERVER', pesan: err.message || 'Terjadi kesalahan server.' } },
      { status: 500 }
    );
  }
}
