import { NextRequest, NextResponse } from 'next/server';
import { ambilKonteks } from '@/lib/konteks';
import { createServiceClient } from '@/lib/supabase/service';
import { setelahMintaPetunjuk, StatusAktivitas } from '@/lib/engine/petunjuk';

export async function POST(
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

    const body = await request.json().catch(() => ({}));
    const { tingkat } = body;

    if (!tingkat || typeof tingkat !== 'number' || tingkat < 1 || tingkat > 3) {
      return NextResponse.json(
        { ok: false, error: { kode: 'VALIDASI', pesan: 'Tingkat petunjuk harus berupa angka 1, 2, atau 3.' } },
        { status: 400 }
      );
    }

    const tingkatReq = tingkat as 1 | 2 | 3;
    const supabase = createServiceClient();

    // 1. Cek Sesi Belajar (423 SESI_DITUTUP)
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

    // 2. Ambil progres aktivitas saat ini
    const { data: progresDb } = await supabase
      .from('aktivitas_progres')
      .select('status, jumlah_salah, tingkat_tertinggi')
      .eq('siswa_id', konteks.user.id)
      .eq('aktivitas_id', id)
      .maybeSingle();

    const currentStatus: StatusAktivitas = progresDb?.status || 'berlangsung';
    const currentJumlahSalah = progresDb?.jumlah_salah || 0;
    const currentTingkat = (progresDb?.tingkat_tertinggi || 0) as 0 | 1 | 2 | 3;

    // 3. Evaluasi Permintaan Petunjuk (lib/engine/petunjuk)
    let transisi;
    if (konteks.bypassKunci) {
      transisi = {
        jumlahSalah: currentJumlahSalah,
        tingkatTertinggi: Math.max(currentTingkat, tingkatReq) as 0 | 1 | 2 | 3,
        status: currentStatus,
        baru: false,
        pembahasan: tingkatReq === 3,
      };
    } else {
      try {
        transisi = setelahMintaPetunjuk(
          {
            jumlahSalah: currentJumlahSalah,
            tingkatTertinggi: currentTingkat,
            status: currentStatus,
          },
          tingkatReq
        );
      } catch (err: any) {
        if (err.kode === 'PETUNJUK_TERKUNCI') {
          return NextResponse.json(
            {
              ok: false,
              error: {
                kode: 'PETUNJUK_TERKUNCI',
                pesan: 'Petunjuk tingkat ini terkunci karena kamu belum pernah menjawab salah.',
              },
            },
            { status: 403 }
          );
        }
        if (err.kode === 'PETUNJUK_BERURUTAN') {
          return NextResponse.json(
            {
              ok: false,
              error: {
                kode: 'PETUNJUK_BERURUTAN',
                pesan: `Petunjuk harus dibuka secara berurutan. Buka petunjuk T${tingkatReq - 1} terlebih dahulu.`,
              },
            },
            { status: 409 }
          );
        }
        throw err;
      }
    }

    // 4. Ambil teks petunjuk dari tabel rahasia `petunjuk`
    const { data: petunjukData, error: errPet } = await supabase
      .from('petunjuk')
      .select('isi')
      .eq('aktivitas_id', id)
      .eq('tingkat', tingkatReq)
      .single();

    if (errPet || !petunjukData) {
      return NextResponse.json(
        { ok: false, error: { kode: 'TIDAK_ADA', pesan: 'Isi petunjuk belum tersedia di sistem.' } },
        { status: 404 }
      );
    }

    // 5. Jika status menjadi 'dibantu' (T3 dibuka dan salah >= 3), ambil pembahasan
    let pembahasan: string | null = null;
    if (transisi.pembahasan || transisi.status === 'dibantu') {
      const { data: kunciData } = await supabase
        .from('aktivitas_kunci')
        .select('pembahasan')
        .eq('aktivitas_id', id)
        .maybeSingle();

      if (kunciData?.pembahasan) {
        pembahasan =
          typeof kunciData.pembahasan === 'string'
            ? kunciData.pembahasan
            : kunciData.pembahasan?.penjelasan || JSON.stringify(kunciData.pembahasan);
      }
    }

    // 6. Simpan Pemakaian Petunjuk & Perbarui Progres di Database
    if (konteks.simpan && transisi.baru) {
      await supabase.from('pemakaian_petunjuk').insert({
        siswa_id: konteks.user.id,
        aktivitas_id: id,
        tingkat: tingkatReq,
        pemicu: 'diminta',
        setelah_salah_ke: currentJumlahSalah,
      });

      await supabase.from('aktivitas_progres').upsert({
        siswa_id: konteks.user.id,
        aktivitas_id: id,
        status: transisi.status,
        jumlah_salah: transisi.jumlahSalah,
        tingkat_tertinggi: transisi.tingkatTertinggi,
        selesai_pada:
          transisi.status === 'dibantu' ? new Date().toISOString() : null,
      });
    }

    // 7. Ambil seluruh petunjuk terbuka (<= tingkatTertinggi) & hitung `dapat_diminta` baru
    const { data: petunjukTerbukaRows } = await supabase
      .from('petunjuk')
      .select('tingkat, isi')
      .eq('aktivitas_id', id)
      .lte('tingkat', transisi.tingkatTertinggi)
      .order('tingkat', { ascending: true });

    const dapatDiminta: number[] = [];
    if (transisi.status === 'berlangsung') {
      if (transisi.tingkatTertinggi === 0) {
        dapatDiminta.push(1);
      } else if (transisi.tingkatTertinggi === 1 && transisi.jumlahSalah >= 1) {
        dapatDiminta.push(2);
      } else if (transisi.tingkatTertinggi === 2 && transisi.jumlahSalah >= 1) {
        dapatDiminta.push(3);
      }
    }

    return NextResponse.json({
      ok: true,
      data: {
        tingkat: tingkatReq,
        isi: petunjukData.isi,
        status: transisi.status,
        tingkat_tertinggi: transisi.tingkatTertinggi,
        petunjuk_terbuka: petunjukTerbukaRows || [{ tingkat: tingkatReq, isi: petunjukData.isi }],
        dapat_diminta: dapatDiminta,
        pembahasan,
      },
    });
  } catch (err: any) {
    console.error('Galat POST /api/aktivitas/[id]/petunjuk:', err);
    return NextResponse.json(
      { ok: false, error: { kode: 'SERVER', pesan: err.message || 'Terjadi kesalahan server.' } },
      { status: 500 }
    );
  }
}
