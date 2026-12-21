import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createServiceClient } from '@/lib/supabase/service';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');

  if (!code) {
    return NextResponse.redirect(`${origin}/masuk?error=oauth`);
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (error || !data.user) {
      return NextResponse.redirect(`${origin}/masuk?error=oauth`);
    }

    const user = data.user;
    const supabaseAdmin = createServiceClient();

    let { data: profil } = await supabaseAdmin
      .from('profiles')
      .select('id, peran, is_active, profil_lengkap')
      .eq('id', user.id)
      .maybeSingle();

    if (!profil) {
      // Cari kelas default (IX-E atau kelas pertama yang tersedia)
      let { data: kelasDefault } = await supabaseAdmin
        .from('kelas')
        .select('id')
        .eq('nama', 'IX-E')
        .maybeSingle();

      if (!kelasDefault) {
        const { data: kelasPertama } = await supabaseAdmin
          .from('kelas')
          .select('id')
          .limit(1)
          .maybeSingle();
        kelasDefault = kelasPertama;
      }

      const emailPrefix = (user.email?.split('@')[0] || 'siswa')
        .toLowerCase()
        .replace(/[^a-z0-9._-]/g, '')
        .slice(0, 20) || 'siswa';

      const { data: existingUsername } = await supabaseAdmin
        .from('profiles')
        .select('id')
        .eq('username', emailPrefix)
        .maybeSingle();

      const username = existingUsername
        ? `${emailPrefix}_${user.id.slice(0, 6)}`
        : emailPrefix;

      const namaLengkap =
        (user.user_metadata?.full_name as string | undefined) ||
        (user.user_metadata?.name as string | undefined) ||
        emailPrefix;

      const { data: profilBaru, error: insertError } = await supabaseAdmin
        .from('profiles')
        .insert({
          id: user.id,
          username,
          nama: namaLengkap,
          peran: 'siswa',
          kelas_id: kelasDefault?.id ?? null,
          no_absen: null,
          email: user.email ?? null,
          profil_lengkap: false,
          is_active: true,
          validation_mode: false,
        })
        .select('id, peran, is_active, profil_lengkap')
        .single();

      if (insertError || !profilBaru) {
        console.error('Gagal membuat profil Google OAuth:', insertError);
        return NextResponse.redirect(`${origin}/masuk?error=oauth`);
      }

      profil = profilBaru;
    }

    if (!profil.is_active) {
      await supabase.auth.signOut();
      return NextResponse.redirect(`${origin}/masuk?error=nonaktif`);
    }

    let tujuan = '/beranda';
    if (profil.peran === 'guru') {
      tujuan = '/guru';
    } else if (profil.peran === 'peneliti_validator') {
      tujuan = '/admin';
    } else if (profil.peran === 'siswa' && profil.profil_lengkap === false) {
      tujuan = '/lengkapi-profil';
    }

    return NextResponse.redirect(`${origin}${tujuan}`);
  } catch (err) {
    console.error('Galat callback Google OAuth:', err);
    return NextResponse.redirect(`${origin}/masuk?error=oauth`);
  }
}
