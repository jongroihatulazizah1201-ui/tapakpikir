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

    // 1 & 2. Cek Sesi Belajar + Ambil Data Aktivitas beserta Fase & Misi secara paralel
    const sesiPromise =
      konteks.profil.peran === 'siswa' && konteks.profil.kelas_id
        ? supabase
            .from('sesi_belajar')
            .select('terbuka')
            .eq('kelas_id', konteks.profil.kelas_id)
            .maybeSingle()
        : Promise.resolve({ data: null });

    const aktivitasPromise = supabase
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

    const [{ data: sesi }, { data: aktivitas, error: errAkt }] = await Promise.all([
      sesiPromise,
      aktivitasPromise,
    ]);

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

    if (errAkt || !aktivitas || !aktivitas.terbit) {
      return NextResponse.json(
        { ok: false, error: { kode: 'TIDAK_ADA', pesan: 'Aktivitas tidak ditemukan.' } },
        { status: 404 }
      );
    }

    const fase = (aktivitas as any).fase;
    const misi = fase?.misi;

    // 3. Pengecekan Penguncian (FR-03, BR-02) secara paralel
    if (!konteks.bypassKunci) {
      const [{ data: misiSebelum }, { data: faseSebelum }, { data: aktSebelum }] =
        await Promise.all([
          misi.nomor > 1
            ? supabase
                .from('misi')
                .select('id, nomor, judul')
                .eq('nomor', misi.nomor - 1)
                .single()
            : Promise.resolve({ data: null }),
          fase.nomor > 1
            ? supabase
                .from('fase')
                .select('id, nomor, jenis')
                .eq('misi_id', misi.id)
                .eq('nomor', fase.nomor - 1)
                .single()
            : Promise.resolve({ data: null }),
          aktivitas.urutan > 1
            ? supabase
                .from('aktivitas')
                .select('id, urutan')
                .eq('fase_id', fase.id)
                .eq('urutan', aktivitas.urutan - 1)
                .maybeSingle()
            : Promise.resolve({ data: null }),
        ]);

      const [{ data: refleksiSebelum }, { data: aktSebelumList }, { data: progSebelum }] =
        await Promise.all([
          misiSebelum
            ? supabase
                .from('refleksi')
                .select('id')
                .eq('siswa_id', konteks.user.id)
                .eq('misi_id', misiSebelum.id)
                .maybeSingle()
            : Promise.resolve({ data: null }),
          faseSebelum
            ? supabase
                .from('aktivitas')
                .select('id')
                .eq('fase_id', faseSebelum.id)
                .eq('terbit', true)
            : Promise.resolve({ data: null }),
          aktSebelum
            ? supabase
                .from('aktivitas_progres')
                .select('status')
                .eq('siswa_id', konteks.user.id)
                .eq('aktivitas_id', aktSebelum.id)
                .maybeSingle()
            : Promise.resolve({ data: null }),
        ]);

      if (misiSebelum && !refleksiSebelum) {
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

      if (faseSebelum && aktSebelumList && aktSebelumList.length > 0) {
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

      if (
        aktSebelum &&
        (!progSebelum || (progSebelum.status !== 'selesai' && progSebelum.status !== 'dibantu'))
      ) {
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

    // 4, 6, 8. Ambil Progres, Daftar Petunjuk, dan Perbarui posisi_terakhir secara paralel
    const [{ data: progresDb }, { data: semuaPetunjuk }] = await Promise.all([
      supabase
        .from('aktivitas_progres')
        .select('status, jumlah_salah, tingkat_tertinggi')
        .eq('siswa_id', konteks.user.id)
        .eq('aktivitas_id', aktivitas.id)
        .maybeSingle(),
      supabase
        .from('petunjuk')
        .select('tingkat, isi')
        .eq('aktivitas_id', aktivitas.id)
        .order('tingkat'),
      konteks.simpan
        ? supabase.from('posisi_terakhir').upsert({
            siswa_id: konteks.user.id,
            jenis: 'misi',
            rujukan_id: aktivitas.id,
            diubah_pada: new Date().toISOString(),
          })
        : Promise.resolve(null),
    ]);

    const status: StatusAktivitas = progresDb?.status || 'berlangsung';
    const jumlahSalah = progresDb?.jumlah_salah || 0;
    const tingkatTertinggi = progresDb?.tingkat_tertinggi || 0;

    // 5. Hitung `dapat_diminta`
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

    // 6. Filter Petunjuk yang Sudah Sah Terbuka
    const petunjukTerbuka = (semuaPetunjuk || []).filter(
      (p) => konteks.bypassKunci || p.tingkat <= tingkatTertinggi
    );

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
