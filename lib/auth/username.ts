/**
 * lib/auth/username.ts
 *
 * Fungsi murni untuk pemetaan nama pengguna, pembuatan kata sandi aman,
 * dan pembentukan username otomatis sesuai Spesifikasi Teknis Bagian 4 & 11.5.
 */

// Karakter acak tanpa karakter yang membingungkan siswa (0/O/1/l/I dan o kecil)
export const KARAKTER_KATA_SANDI_AMAN = '23456789abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ';

/**
 * Memetakan username menjadi email semu internal Supabase Auth (NFR-07 privasi data)
 */
export function usernameKeEmail(username: string, domain?: string): string {
  const cleanUsername = username.trim().toLowerCase();
  const emailDomain = domain || process.env.USERNAME_EMAIL_DOMAIN || 'tapakpikir.local';
  return `${cleanUsername}@${emailDomain}`;
}

/**
 * Validasi format username sesuai constraint skema database: ^[a-z0-9._-]{3,32}$
 */
export function validasiUsername(username: string): boolean {
  if (!username) return false;
  const regex = /^[a-z0-9._-]{3,32}$/;
  return regex.test(username.trim().toLowerCase());
}

/**
 * Membuat username otomatis dari nama siswa bila kolom username kosong (Spesifikasi 11.5)
 * Format: nama huruf kecil tanpa spasi + 2 digit angka
 */
export function buatUsernameOtomatis(nama: string, existingUsernames?: Set<string>): string {
  const base = nama
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .slice(0, 20);

  const prefix = base.length >= 3 ? base : (base + 'siswa').slice(0, 20);

  // Jika ada set username yang sudah ada, cari 2 digit yang belum dipakai
  let percobaan = 0;
  while (percobaan < 100) {
    const duaDigit = Math.floor(Math.random() * 90 + 10).toString(); // 10 - 99
    const hasil = `${prefix}${duaDigit}`;
    if (!existingUsernames || !existingUsernames.has(hasil)) {
      if (existingUsernames) {
        existingUsernames.add(hasil);
      }
      return hasil;
    }
    percobaan++;
  }

  // Fallback unik dengan timestamp mikro
  const fallback = `${prefix}${Math.floor(Date.now() % 100).toString().padStart(2, '0')}`;
  if (existingUsernames) existingUsernames.add(fallback);
  return fallback;
}

/**
 * Menghasilkan kata sandi acak 8 karakter tanpa karakter 0, O, 1, l, I (FR-25 / Spesifikasi 11.5)
 */
export function buatKataSandiAcak(panjang = 8): string {
  const karakter = KARAKTER_KATA_SANDI_AMAN;
  let hasil = '';
  for (let i = 0; i < panjang; i++) {
    const randomIndex = Math.floor(Math.random() * karakter.length);
    hasil += karakter[randomIndex];
  }
  return hasil;
}
