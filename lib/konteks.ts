import { createClient } from '@/lib/supabase/server';
import { createServiceClient } from '@/lib/supabase/service';
import { cookies } from 'next/headers';
import type { User } from '@supabase/supabase-js';

export interface ProfilPengguna {
  id: string;
  username: string;
  nama: string;
  peran: 'siswa' | 'guru' | 'peneliti_validator';
  kelas_id: string | null;
  is_active: boolean;
  validation_mode: boolean;
  orientasi_selesai?: boolean;
}

export interface KonteksPengguna {
  user: User;
  profil: ProfilPengguna;
  bypassKunci: boolean;
  simpan: boolean;
}

/**
 * Mengambil konteks otentikasi dan otorisasi pengguna aktif dari sesi cookie
 * dan basis data secara real-time pada setiap pemanggilan request (Spesifikasi 4 & 11.4).
 *
 * Pada Mode Uji Validasi aktif:
 * - bypassKunci = true (semua penguncian BR-02, BR-06, FR-30 dilewati)
 * - simpan = false (semua fungsi repo penulis menjadi no-op untuk menjaga kemurnian data penelitian)
 */
export async function ambilKonteks(): Promise<KonteksPengguna | null> {
  try {
    // Sesi pengujian / pengembangan offline jika Supabase Cloud tidak terjangkau
    if (process.env.NODE_ENV !== 'production') {
      try {
        const cookieStore = await cookies();
        const e2eSession = cookieStore.get('tp_e2e_session')?.value;
        if (e2eSession) {
          const parsed = JSON.parse(e2eSession);
          return {
            user: parsed.user || ({ id: 'mock-siswa-id', email: 'siswa01@tapakpikir.local' } as any),
            profil: parsed.profil || {
              id: 'mock-siswa-id',
              username: 'siswa01',
              nama: 'Ahmad Siswa',
              peran: 'siswa',
              kelas_id: 'mock-kelas-id',
              is_active: true,
              validation_mode: false,
            },
            bypassKunci: parsed.bypassKunci ?? false,
            simpan: false,
          };
        }
      } catch {}
    }

    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return null;
    }

    // Ambil profil terkini dari database langsung menggunakan service client
    // agar selalu membaca nilai validasi dan status aktif terbaru tiap request
    const supabaseAdmin = createServiceClient();
    const { data: profil, error: profilError } = await supabaseAdmin
      .from('profiles')
      .select('id, username, nama, peran, kelas_id, is_active, validation_mode')
      .eq('id', user.id)
      .single();

    if (profilError || !profil) {
      return null;
    }

    // Hitung sakelar Mode Uji Validasi (hanya berlaku jika peran peneliti_validator)
    const isValidator = profil.peran === 'peneliti_validator';
    const isModeValidasi = isValidator && profil.validation_mode === true;

    return {
      user,
      profil: {
        id: profil.id,
        username: profil.username,
        nama: profil.nama,
        peran: profil.peran,
        kelas_id: profil.kelas_id,
        is_active: profil.is_active,
        validation_mode: profil.validation_mode,
      },
      bypassKunci: isModeValidasi,
      simpan: !isModeValidasi,
    };
  } catch (err) {
    console.error('Galat saat mengambil konteks pengguna:', err);
    return null;
  }
}
