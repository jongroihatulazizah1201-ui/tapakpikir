'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Eye, EyeOff, LogIn, UserPlus, AlertCircle, CheckCircle2 } from 'lucide-react';
import AppLogo from '@/components/AppLogo';
import TombolInstalPwa from '@/components/TombolInstalPwa';
import { Button } from '@/components/ui/button';
import { TpCard } from '@/components/ui/tp-components';
import { createClient } from '@/lib/supabase/client';
import { DAFTAR_KELAS_SMP, rapikanNamaLengkap } from '@/lib/auth/kelas-absen';

type TabMasuk = 'masuk' | 'daftar';

export default function HalamanMasuk() {
  const [tab, setTab] = useState<TabMasuk>('masuk');

  // State Tab Masuk
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // State Tab Daftar Siswa
  const [namaLengkap, setNamaLengkap] = useState('');
  const [kelas, setKelas] = useState<string>('IX-E');
  const [noAbsen, setNoAbsen] = useState('');
  const [emailDaftar, setEmailDaftar] = useState('');
  const [passwordDaftar, setPasswordDaftar] = useState('');
  const [konfirmasiPassword, setKonfirmasiPassword] = useState('');
  const [showPasswordDaftar, setShowPasswordDaftar] = useState(false);
  const [showKonfirmasi, setShowKonfirmasi] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const err = params.get('error');
    if (err === 'nonaktif') {
      setErrorMsg('Akun ini sedang dinonaktifkan. Hubungi guru atau peneliti.');
    } else if (err === 'oauth') {
      setErrorMsg('Gagal masuk dengan akun Google. Coba lagi ya.');
    }
  }, []);

  const handleGantiTab = (t: TabMasuk) => {
    setTab(t);
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const handleGoogleLogin = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsGoogleLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/api/auth/callback`,
        },
      });
      if (error) {
        setErrorMsg('Gagal membuka login Google. Pastikan koneksi internetmu aktif.');
        setIsGoogleLoading(false);
      }
    } catch {
      setErrorMsg('Gagal membuka login Google. Coba beberapa saat lagi.');
      setIsGoogleLoading(false);
    }
  };

  const handleSubmitMasuk = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!username.trim() || !password) {
      setErrorMsg('Isi email atau nama pengguna dan kata sandi dulu, ya.');
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/masuk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username.trim().toLowerCase(),
          password,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.ok) {
        setErrorMsg(data?.error?.pesan || 'Email/nama pengguna atau kata sandi belum cocok.');
        setIsLoading(false);
        return;
      }

      window.location.href = data.data.redirectUrl || '/beranda';
    } catch {
      setErrorMsg('Belum bisa terhubung ke server. Cek internetmu, ya.');
      setIsLoading(false);
    }
  };

  const handleSubmitDaftar = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const namaRapi = rapikanNamaLengkap(namaLengkap);
    if (namaRapi.length < 3) {
      setErrorMsg('Nama lengkap minimal 3 karakter, tulis sesuai daftar hadir sekolah ya.');
      return;
    }

    const absenAngka = Number(noAbsen);
    if (!Number.isInteger(absenAngka) || absenAngka < 1 || absenAngka > 45) {
      setErrorMsg('No. absen harus berupa angka antara 1 sampai 45.');
      return;
    }

    const emailTrim = emailDaftar.trim().toLowerCase();
    if (!emailTrim || !emailTrim.includes('@')) {
      setErrorMsg('Masukkan alamat email (Gmail) yang valid ya.');
      return;
    }

    if (passwordDaftar.length < 6) {
      setErrorMsg('Kata sandi minimal 6 karakter.');
      return;
    }

    if (passwordDaftar !== konfirmasiPassword) {
      setErrorMsg('Konfirmasi kata sandi tidak sama dengan kata sandi.');
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/daftar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          namaLengkap: namaRapi,
          kelas,
          noAbsen: absenAngka,
          email: emailTrim,
          password: passwordDaftar,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.ok) {
        setErrorMsg(data?.error?.pesan || 'Pendaftaran belum berhasil. Coba periksa datamu lagi.');
        setIsLoading(false);
        return;
      }

      if (data.data?.perluKonfirmasiEmail) {
        setSuccessMsg(
          data.data.pesan ||
            'Pendaftaran berhasil! Cek kotak masuk atau folder Spam Gmail kamu untuk konfirmasi email.'
        );
        setIsLoading(false);
        setTab('masuk');
        setUsername(emailTrim);
        return;
      }

      window.location.href = data.data?.redirectUrl || '/beranda';
    } catch {
      setErrorMsg('Belum bisa terhubung ke server. Cek internetmu, ya.');
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-dvh flex flex-col justify-center items-center px-6 py-6">
      <div className="w-full max-w-[440px]">
        <TpCard variant="misi" className="p-6 sm:p-8 space-y-5 rounded-2xl shadow-sm">
          <div className="flex flex-col items-center text-center space-y-1.5">
            <AppLogo size={80} className="mb-1" />
            <h1 className="text-2xl sm:text-[28px] leading-tight font-extrabold text-foreground">
              Tapak Pikir
            </h1>
            <p className="text-sm sm:text-base font-semibold text-muted-foreground">
              Belajar Tekanan Zat Padat dengan Misi Seru
            </p>
            <span className="inline-block px-3.5 py-1 text-xs sm:text-sm font-extrabold text-foreground bg-muted border border-border rounded-full">
              SMPN 24 Semarang
            </span>
          </div>

          {/* 2 Tab: Masuk & Daftar Siswa */}
          <div
            role="tablist"
            aria-label="Mode akses akun"
            className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-muted border border-border"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'masuk'}
              onClick={() => handleGantiTab('masuk')}
              className={`min-h-[42px] rounded-lg text-sm font-extrabold transition-colors cursor-pointer ${
                tab === 'masuk'
                  ? 'bg-card text-foreground shadow-xs border border-border'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Masuk
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'daftar'}
              onClick={() => handleGantiTab('daftar')}
              className={`min-h-[42px] rounded-lg text-sm font-extrabold transition-colors cursor-pointer ${
                tab === 'daftar'
                  ? 'bg-card text-foreground shadow-xs border border-border'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Daftar Siswa
            </button>
          </div>

          {errorMsg && (
            <div
              id="pesan-error-masuk"
              role="alert"
              aria-live="polite"
              className="p-3.5 rounded-lg bg-muted border border-destructive text-foreground text-sm font-bold flex items-start gap-2.5"
            >
              <AlertCircle className="w-5 h-5 shrink-0 text-destructive mt-0.5" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              aria-live="polite"
              className="p-3.5 rounded-lg bg-[#015551]/10 border border-[#015551]/30 text-foreground text-sm font-bold flex items-start gap-2.5"
            >
              <CheckCircle2 className="w-5 h-5 shrink-0 text-[#015551] mt-0.5" aria-hidden="true" />
              <span>{successMsg}</span>
            </div>
          )}

          {tab === 'masuk' ? (
            <form onSubmit={handleSubmitMasuk} className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="username" className="block text-sm font-bold text-foreground">
                  Email atau Nama Pengguna
                </label>
                <input
                  id="username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  required
                  disabled={isLoading}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Contoh: siswa01 atau budi@gmail.com"
                  className="w-full h-12 px-4 rounded-lg border border-input bg-background text-base font-semibold text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:bg-muted disabled:text-muted-foreground/70"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="password" className="block text-sm font-bold text-foreground">
                  Kata Sandi
                </label>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    disabled={isLoading}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Tulis kata sandimu"
                    className="w-full h-12 px-4 pr-12 rounded-lg border border-input bg-background text-base font-semibold text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:bg-muted disabled:text-muted-foreground/70"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-1 my-auto w-10 h-10 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted flex items-center justify-center"
                  >
                    {showPassword ? (
                      <EyeOff className="w-5 h-5" aria-hidden="true" />
                    ) : (
                      <Eye className="w-5 h-5" aria-hidden="true" />
                    )}
                  </button>
                </div>
                <div className="flex justify-end">
                  <Link
                    href="/lupa-sandi"
                    className="text-xs font-extrabold text-[#015551] hover:underline py-1"
                  >
                    Lupa kata sandi?
                  </Link>
                </div>
              </div>

              <div className="pt-1">
                <Button
                  type="submit"
                  variant="utama"
                  disabled={isLoading || isGoogleLoading}
                  className="w-full h-12 text-base font-bold rounded-lg gap-2"
                >
                  {isLoading ? (
                    <span>Memeriksa Akun...</span>
                  ) : (
                    <>
                      <LogIn className="w-5 h-5" aria-hidden="true" />
                      <span>Masuk</span>
                    </>
                  )}
                </Button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSubmitDaftar} className="space-y-3.5">
              <div className="flex flex-col gap-1">
                <label htmlFor="nama-lengkap" className="block text-sm font-bold text-foreground">
                  Nama Lengkap
                </label>
                <input
                  id="nama-lengkap"
                  type="text"
                  required
                  disabled={isLoading}
                  value={namaLengkap}
                  onChange={(e) => setNamaLengkap(e.target.value)}
                  placeholder="Contoh: Budi Santoso"
                  className="w-full h-11 px-3.5 rounded-lg border border-input bg-background text-sm font-semibold text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:bg-muted"
                />
                <span className="text-xs text-muted-foreground font-medium">
                  Tulis sesuai daftar hadir sekolah
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label htmlFor="kelas-daftar" className="block text-sm font-bold text-foreground">
                    Kelas
                  </label>
                  <select
                    id="kelas-daftar"
                    disabled={isLoading}
                    value={kelas}
                    onChange={(e) => setKelas(e.target.value)}
                    className="w-full h-11 px-3 rounded-lg border border-input bg-background text-sm font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:bg-muted"
                  >
                    {DAFTAR_KELAS_SMP.map((k) => (
                      <option key={k} value={k}>
                        {k}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="no-absen" className="block text-sm font-bold text-foreground">
                    No. Absen
                  </label>
                  <input
                    id="no-absen"
                    type="number"
                    min={1}
                    max={45}
                    required
                    disabled={isLoading}
                    value={noAbsen}
                    onChange={(e) => setNoAbsen(e.target.value)}
                    placeholder="1–45"
                    className="w-full h-11 px-3.5 rounded-lg border border-input bg-background text-sm font-semibold text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:bg-muted"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="email-daftar" className="block text-sm font-bold text-foreground">
                  Email (Gmail)
                </label>
                <input
                  id="email-daftar"
                  type="email"
                  autoComplete="email"
                  required
                  disabled={isLoading}
                  value={emailDaftar}
                  onChange={(e) => setEmailDaftar(e.target.value)}
                  placeholder="Contoh: budi@gmail.com"
                  className="w-full h-11 px-3.5 rounded-lg border border-input bg-background text-sm font-semibold text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:bg-muted"
                />
                <span className="text-xs text-muted-foreground font-medium">
                  Dipakai jika suatu saat lupa kata sandi
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="password-daftar" className="block text-sm font-bold text-foreground">
                  Kata Sandi
                </label>
                <div className="relative">
                  <input
                    id="password-daftar"
                    type={showPasswordDaftar ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    minLength={6}
                    disabled={isLoading}
                    value={passwordDaftar}
                    onChange={(e) => setPasswordDaftar(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    className="w-full h-11 px-3.5 pr-11 rounded-lg border border-input bg-background text-sm font-semibold text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:bg-muted"
                  />
                  <button
                    type="button"
                    aria-label={showPasswordDaftar ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                    onClick={() => setShowPasswordDaftar(!showPasswordDaftar)}
                    className="absolute inset-y-0 right-1 my-auto w-9 h-9 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted flex items-center justify-center"
                  >
                    {showPasswordDaftar ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="konfirmasi-password"
                  className="block text-sm font-bold text-foreground"
                >
                  Konfirmasi Kata Sandi
                </label>
                <div className="relative">
                  <input
                    id="konfirmasi-password"
                    type={showKonfirmasi ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    minLength={6}
                    disabled={isLoading}
                    value={konfirmasiPassword}
                    onChange={(e) => setKonfirmasiPassword(e.target.value)}
                    placeholder="Ulangi kata sandi"
                    className="w-full h-11 px-3.5 pr-11 rounded-lg border border-input bg-background text-sm font-semibold text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:bg-muted"
                  />
                  <button
                    type="button"
                    aria-label={showKonfirmasi ? 'Sembunyikan konfirmasi sandi' : 'Tampilkan konfirmasi sandi'}
                    onClick={() => setShowKonfirmasi(!showKonfirmasi)}
                    className="absolute inset-y-0 right-1 my-auto w-9 h-9 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted flex items-center justify-center"
                  >
                    {showKonfirmasi ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <div className="pt-1">
                <Button
                  type="submit"
                  variant="utama"
                  disabled={isLoading || isGoogleLoading}
                  className="w-full h-12 text-base font-bold rounded-lg gap-2"
                >
                  {isLoading ? (
                    <span>Mendaftarkan Akun...</span>
                  ) : (
                    <>
                      <UserPlus className="w-5 h-5" aria-hidden="true" />
                      <span>Daftar &amp; Mulai Belajar</span>
                    </>
                  )}
                </Button>
              </div>
            </form>
          )}

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-border" />
            <span className="mx-3 shrink-0 text-xs font-bold uppercase text-muted-foreground">
              atau
            </span>
            <div className="flex-grow border-t border-border" />
          </div>

          <Button
            type="button"
            variant="outline"
            disabled={isLoading || isGoogleLoading}
            onClick={handleGoogleLogin}
            className="w-full h-12 text-[15px] font-bold rounded-lg gap-2.5"
          >
            <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            <span>{isGoogleLoading ? 'Mengarahkan ke Google...' : 'Masuk dengan Google'}</span>
          </Button>
        </TpCard>

        <TombolInstalPwa />
      </div>
    </main>
  );
}
