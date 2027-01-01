import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: Array<{ name: string; value: string; options?: any }>) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Ambil data user dari sesi aktif
  let user: any = null;
  let mockProfil: any = null;

  if (process.env.NODE_ENV !== 'production') {
    const e2eSession = request.cookies.get('tp_e2e_session')?.value;
    if (e2eSession) {
      try {
        const parsed = JSON.parse(e2eSession);
        user = parsed.user || { id: 'mock-siswa-id', email: 'siswa01@tapakpikir.local' };
        mockProfil = parsed.profil || { peran: 'siswa', is_active: true };
      } catch {}
    }
  }

  if (!user) {
    try {
      const authPromise = supabase.auth.getUser();
      const timeoutPromise = new Promise<{ data: any; error: any }>((resolve) =>
        setTimeout(() => resolve({ data: { user: null }, error: new Error('TIMEOUT') }), 2000)
      );
      const authRes = await Promise.race([authPromise, timeoutPromise]);
      user = authRes.data?.user || null;
    } catch {
      user = null;
    }
  }

  const path = request.nextUrl.pathname;

  // Rute publik dan API otentikasi yang boleh diakses tanpa login
  const isPublicRoute =
    path === '/masuk' ||
    path === '/lupa-sandi' ||
    path === '/atur-ulang-sandi' ||
    path === '/frutiger' ||
    path === '/splash' ||
    path === '/manifest.webmanifest' ||
    path === '/sw.js' ||
    path.startsWith('/api/auth');

  // 1. Belum login mencoba membuka halaman selain /masuk -> Redirect ke /masuk (Spesifikasi Bagian 4)
  if (!user && !isPublicRoute) {
    if (path.startsWith('/api')) {
      return NextResponse.json(
        {
          ok: false,
          error: {
            kode: 'TIDAK_MASUK',
            pesan: 'Sesi tidak ditemukan atau telah kedaluwarsa.',
          },
        },
        { status: 401 }
      );
    }
    const redirectUrl = new URL('/masuk', request.url);
    return NextResponse.redirect(redirectUrl);
  }

  // 2. Sudah login tetapi membuka halaman /masuk atau akar (/) -> Redirect ke halaman awal sesuai peran
  if (user && (path === '/masuk' || path === '/')) {
    let peranUser = mockProfil?.peran;
    let profilLengkap = mockProfil?.profil_lengkap ?? true;
    if (!peranUser) {
      const { data: profil } = await supabase
        .from('profiles')
        .select('peran, profil_lengkap')
        .eq('id', user.id)
        .single();
      peranUser = profil?.peran;
      profilLengkap = profil?.profil_lengkap ?? true;
    }

    let target = '/beranda';
    if (peranUser === 'guru') target = '/guru';
    else if (peranUser === 'peneliti_validator') target = '/admin';
    else if (peranUser === 'siswa' && profilLengkap === false) target = '/lengkapi-profil';

    return NextResponse.redirect(new URL(target, request.url));
  }

  // 3. Proteksi Akses Berdasarkan Peran (Route Guard Tiga Lapis - Spesifikasi Bagian 4)
  // Untuk rute /api/*, setiap route handler sudah memvalidasi sesi & peran via ambilKonteks()/wajibPeran(),
  // sehingga middleware tidak perlu mengulang query profiles ke Supabase.
  if (user && !path.startsWith('/api')) {
    let profil = mockProfil;
    let profilTimeout = false;
    if (!profil) {
      try {
        const profilPromise = supabase
          .from('profiles')
          .select('peran, is_active, profil_lengkap')
          .eq('id', user.id)
          .single();
        const timeoutPromise = new Promise<any>((resolve) =>
          setTimeout(() => resolve({ data: null, error: new Error('TIMEOUT') }), 5000)
        );
        const resProfil = await Promise.race([profilPromise, timeoutPromise]);
        if (resProfil?.error?.message === 'TIMEOUT') {
          profilTimeout = true;
        }
        profil = resProfil.data;
      } catch {
        profil = null;
      }
    }

    // Jika timeout jaringan ke Supabase, jangan langsung signOut / anggap dinonaktifkan
    if (profilTimeout) {
      if (path.startsWith('/api')) {
        return NextResponse.json(
          {
            ok: false,
            error: {
              kode: 'JARINGAN_LAMBAT',
              pesan: 'Koneksi ke server sedang lambat. Silakan coba lagi.',
            },
          },
          { status: 503 }
        );
      }
      return response;
    }

    // Jika akun benar-benar dinonaktifkan di tengah sesi aktif
    if (!profil || !profil.is_active) {
      await supabase.auth.signOut();
      if (path.startsWith('/api')) {
        return NextResponse.json(
          {
            ok: false,
            error: {
              kode: 'TIDAK_MASUK',
              pesan: 'Akun dinonaktifkan.',
            },
          },
          { status: 401 }
        );
      }
      return NextResponse.redirect(new URL('/masuk', request.url));
    }

    const peran = profil.peran;

    // A. Proteksi Rute Halaman UI
    if (!path.startsWith('/api')) {
      // Siswa dilarang mengakses grup rute /guru/* dan /admin/*
      if (peran === 'siswa') {
        if (path.startsWith('/guru') || path.startsWith('/admin')) {
          return NextResponse.redirect(new URL('/beranda', request.url));
        }
        // Gerbang lengkapi profil hanya jika profil_lengkap === false (akun demo tetap aman)
        if (profil.profil_lengkap === false && path !== '/lengkapi-profil') {
          return NextResponse.redirect(new URL('/lengkapi-profil', request.url));
        }
        if (profil.profil_lengkap !== false && path === '/lengkapi-profil') {
          return NextResponse.redirect(new URL('/beranda', request.url));
        }
      }

      // Guru dilarang mengakses grup rute /admin/*
      if (peran === 'guru') {
        if (path.startsWith('/admin')) {
          return NextResponse.redirect(new URL('/guru', request.url));
        }
      }
    } else {
      // B. Proteksi Rute API
      // Siswa dilarang memanggil /api/guru/* atau /api/admin/*
      if (peran === 'siswa') {
        if (path.startsWith('/api/guru') || path.startsWith('/api/admin')) {
          return NextResponse.json(
            {
              ok: false,
              error: {
                kode: 'DILARANG',
                pesan: 'Peran tidak berhak atas endpoint ini.',
              },
            },
            { status: 403 }
          );
        }
      }

      // Guru dilarang memanggil /api/admin/*
      if (peran === 'guru') {
        if (path.startsWith('/api/admin')) {
          return NextResponse.json(
            {
              ok: false,
              error: {
                kode: 'DILARANG',
                pesan: 'Peran tidak berhak atas endpoint ini.',
              },
            },
            { status: 403 }
          );
        }
      }
    }
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|manifest\\.webmanifest|sw\\.js|.*\\.(?:svg|png|jpg|jpeg|gif|webp|webmanifest|lottie|json)$).*)',
  ],
};
