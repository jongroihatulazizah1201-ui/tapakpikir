import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createClient } from '@/lib/supabase/server';
import { createServiceClient } from '@/lib/supabase/service';

export async function POST() {
  try {
    const cookieStore = await cookies();
    const allCookies = cookieStore.getAll();
    const sbCookieNames = allCookies
      .filter((c) => c.name.startsWith('sb-'))
      .map((c) => c.name);

    if (sbCookieNames.length > 0) {
      const supabase = await createClient();
      const logoutTask = (async () => {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (user) {
          // Kembalikan validation_mode ke false saat keluar (BR-14 / Spesifikasi Bagian 4 & 11.4)
          const supabaseAdmin = createServiceClient();
          await supabaseAdmin
            .from('profiles')
            .update({ validation_mode: false })
            .eq('id', user.id);

          await supabase.auth.signOut();
        }
      })();

      // Batasi waktu tunggu jaringan Supabase agar logout tetap responsif
      await Promise.race([
        logoutTask,
        new Promise<void>((resolve) => setTimeout(resolve, 1500)),
      ]);
    }

    const res = NextResponse.json({ ok: true, data: { pesan: 'Berhasil keluar sesi.' } });
    res.cookies.delete('tp_e2e_session');
    for (const name of sbCookieNames) {
      res.cookies.delete(name);
    }
    return res;
  } catch (err) {
    console.error('Galat saat keluar:', err);
    return NextResponse.json(
      { ok: false, error: { kode: 'SERVER_ERROR', pesan: 'Gagal keluar sesi.' } },
      { status: 500 }
    );
  }
}
