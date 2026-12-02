import { describe, it, expect } from 'vitest';
import {
  usernameKeEmail,
  validasiUsername,
  buatUsernameOtomatis,
  buatKataSandiAcak,
  KARAKTER_KATA_SANDI_AMAN,
} from '@/lib/auth/username';

describe('Spesifikasi Bagian 4 & 11.5: Pemetaan Username dan Kata Sandi', () => {
  describe('usernameKeEmail()', () => {
    it('memetakan username ke email semu internal dengan domain default', () => {
      const email = usernameKeEmail('siswa01');
      expect(email).toBe('siswa01@tapakpikir.local');
    });

    it('membersihkan spasi dan mengubah huruf besar menjadi huruf kecil', () => {
      const email = usernameKeEmail('  Ahmad_Siswa02  ');
      expect(email).toBe('ahmad_siswa02@tapakpikir.local');
    });

    it('mendukung domain semu kustom jika diberikan', () => {
      const email = usernameKeEmail('guru01', 'smpn24.sch.id');
      expect(email).toBe('guru01@smpn24.sch.id');
    });
  });

  describe('validasiUsername()', () => {
    it('menerima username yang valid (huruf kecil, angka, titik, strip, garis bawah, 3-32 kar)', () => {
      expect(validasiUsername('siswa01')).toBe(true);
      expect(validasiUsername('budi_santoso')).toBe(true);
      expect(validasiUsername('citra-lestari')).toBe(true);
      expect(validasiUsername('adi.pratama')).toBe(true);
      expect(validasiUsername('abc')).toBe(true);
      expect(validasiUsername('a'.repeat(32))).toBe(true);
    });

    it('menolak username yang kurang dari 3 karakter atau lebih dari 32 karakter', () => {
      expect(validasiUsername('')).toBe(false);
      expect(validasiUsername('ab')).toBe(false);
      expect(validasiUsername('a'.repeat(33))).toBe(false);
    });

    it('menolak username yang mengandung karakter terlarang atau spasi', () => {
      expect(validasiUsername('siswa 01')).toBe(false);
      expect(validasiUsername('siswa@mail.com')).toBe(false);
      expect(validasiUsername('siswa#1')).toBe(false);
      expect(validasiUsername('siswa$')).toBe(false);
    });
  });

  describe('buatUsernameOtomatis() (FR-25 / Spesifikasi 11.5)', () => {
    it('membuat nama pengguna dari nama huruf kecil tanpa spasi ditambah dua digit', () => {
      const username = buatUsernameOtomatis('Budi Santoso');
      expect(username).toMatch(/^[a-z0-9]+\d{2}$/);
      expect(username.startsWith('budisantoso')).toBe(true);
    });

    it('menghindari duplikasi bila terdapat set username yang sudah ada', () => {
      const setAda = new Set<string>();
      const user1 = buatUsernameOtomatis('Ahmad', setAda);
      const user2 = buatUsernameOtomatis('Ahmad', setAda);
      const user3 = buatUsernameOtomatis('Ahmad', setAda);

      expect(user1).not.toBe(user2);
      expect(user2).not.toBe(user3);
      expect(setAda.size).toBe(3);
    });
  });

  describe('buatKataSandiAcak() (Spesifikasi 11.5: 8 karakter tanpa 0/O/1/l/I)', () => {
    it('menghasilkan kata sandi tepat 8 karakter', () => {
      const sandi = buatKataSandiAcak(8);
      expect(sandi).toHaveLength(8);
    });

    it('tidak pernah memuat karakter 0, O, 1, l, atau I', () => {
      const karakterTerlarang = ['0', 'O', '1', 'l', 'I', 'o'];

      // Uji 1000 kata sandi acak untuk memastikan keandalan pool
      for (let i = 0; i < 1000; i++) {
        const sandi = buatKataSandiAcak(8);
        for (const terlarang of karakterTerlarang) {
          expect(sandi).not.toContain(terlarang);
        }
      }
    });

    it('seluruh karakter berasal dari KARAKTER_KATA_SANDI_AMAN', () => {
      const sandi = buatKataSandiAcak(8);
      for (const char of sandi) {
        expect(KARAKTER_KATA_SANDI_AMAN).toContain(char);
      }
    });
  });

  describe('Logika Mode Uji Validasi (Spesifikasi 4 & 11.4)', () => {
    function hitungStatusValidasi(peran: string, validation_mode: boolean) {
      const isValidator = peran === 'peneliti_validator';
      const isModeValidasi = isValidator && validation_mode === true;
      return {
        bypassKunci: isModeValidasi,
        simpan: !isModeValidasi,
      };
    }

    it('mengembalikan bypassKunci=true dan simpan=false saat validator mengaktifkan mode', () => {
      const hasil = hitungStatusValidasi('peneliti_validator', true);
      expect(hasil.bypassKunci).toBe(true);
      expect(hasil.simpan).toBe(false);
    });

    it('mengembalikan bypassKunci=false dan simpan=true saat validator mematikan mode', () => {
      const hasil = hitungStatusValidasi('peneliti_validator', false);
      expect(hasil.bypassKunci).toBe(false);
      expect(hasil.simpan).toBe(true);
    });

    it('selalu mengembalikan bypassKunci=false dan simpan=true untuk peran siswa', () => {
      const hasil = hitungStatusValidasi('siswa', false);
      expect(hasil.bypassKunci).toBe(false);
      expect(hasil.simpan).toBe(true);

      // Bahkan jika entah bagaimana kolom bernilai true untuk siswa (yang dicegah CHECK database)
      const hasilCoba = hitungStatusValidasi('siswa', true);
      expect(hasilCoba.bypassKunci).toBe(false);
      expect(hasilCoba.simpan).toBe(true);
    });
  });
});
