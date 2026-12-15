import { NextResponse } from 'next/server';
import { ambilKonteks } from '@/lib/konteks';
import { createServiceClient } from '@/lib/supabase/service';
import { z } from 'zod';

const SkemaModeValidasi = z.object({
  aktif: z.boolean(),
});

export async function POST(request: Request) {
  try {
    const konteks = await ambilKonteks();

    if (!konteks) {
      return NextResponse.json(
        {
          ok: false,
          error: {
            kode: 'TIDAK_MASUK',
            pesan: 'Sesi tidak ditemukan atau akun telah keluar.',
          },
        },
        { status: 401 }
      );
    }

    // Hanya peran peneliti_validator yang boleh mengubah Mode Uji Validasi (BR-01, FR-26)
    if (konteks.profil.peran !== 'peneliti_validator') {
      return NextResponse.json(
        {
          ok: false,
          error: {
            kode: 'DILARANG',
            pesan: 'Hanya peran peneliti_validator yang berhak mengubah Mode Uji Validasi.',
          },
        },
        { status: 403 }
      );
    }

    const body = await request.json();
    const parsed = SkemaModeValidasi.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: {
            kode: 'VALIDASI',
            pesan: 'Format permintaan tidak valid. Kolom aktif (boolean) wajib ada.',
          },
        },
        { status: 400 }
      );
    }

    const { aktif } = parsed.data;

    // Perbarui validation_mode di database melalui service role client
    const supabaseAdmin = createServiceClient();
    const { error: updateError } = await supabaseAdmin
      .from('profiles')
      .update({ validation_mode: aktif })
      .eq('peran', 'peneliti_validator');

    if (!updateError) {
      await supabaseAdmin
        .from('profiles')
        .update({ validation_mode: aktif })
        .eq('username', 'validator.ahli');
    }

    if (updateError) {
      console.error('Galat saat memperbarui mode validasi:', updateError);
      return NextResponse.json(
        {
          ok: false,
          error: {
            kode: 'SERVER_ERROR',
            pesan: 'Gagal memperbarui status Mode Uji Validasi.',
          },
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      data: {
        validation_mode: aktif,
        pesan: aktif
          ? 'Mode Uji Validasi telah diaktifkan. Penguncian dilewati dan data tidak disimpan.'
          : 'Mode Uji Validasi telah dinonaktifkan.',
      },
    });
  } catch (err) {
    console.error('Galat internal /api/admin/mode-validasi:', err);
    return NextResponse.json(
      {
        ok: false,
        error: {
          kode: 'SERVER_ERROR',
          pesan: 'Terjadi kesalahan sistem internal.',
        },
      },
      { status: 500 }
    );
  }
}
