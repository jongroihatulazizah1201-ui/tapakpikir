import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createServiceClient } from '@/lib/supabase/service';

export async function POST() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      // Kembalikan validation_mode ke false saat keluar (BR-14 / Spesifikasi Bagian 4 & 11.4)
      // Wajib menggunakan service client karena klien tidak memiliki hak UPDATE ke tabel profiles (RLS)
      const supabaseAdmin = createServiceClient();
      await supabaseAdmin
        .from('profiles')
        .update({ validation_mode: false })
        .eq('id', user.id);

      await supabase.auth.signOut();
    }

    const res = NextResponse.json({ ok: true, data: { pesan: 'Berhasil keluar sesi.' } });
    res.cookies.delete('tp_e2e_session');
    return res;
  } catch (err) {
    console.error('Galat saat keluar:', err);
    return NextResponse.json(
      { ok: false, error: { kode: 'SERVER_ERROR', pesan: 'Gagal keluar sesi.' } },
      { status: 500 }
    );
  }
}
