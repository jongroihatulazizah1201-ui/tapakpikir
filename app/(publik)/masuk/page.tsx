'use client';

import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, LogIn, AlertCircle } from 'lucide-react';
import AppLogo from '@/components/AppLogo';
import { Button } from '@/components/ui/button';
import { TpCard } from '@/components/ui/tp-components';
import { createClient } from '@/lib/supabase/client';

export default function HalamanMasuk() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const err = params.get('error');
    if (err === 'nonaktif') {
      setErrorMsg('Akun ini sedang dinonaktifkan. Hubungi guru atau peneliti.');
    } else if (err === 'oauth') {
      setErrorMsg('Gagal masuk dengan akun Google. Coba lagi ya.');
    }
  }, []);

  const handleGoogleLogin = async () => {
    setErrorMsg(null);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!username.trim() || !password) {
      setErrorMsg('Isi nama pengguna dan kata sandi dulu, ya.');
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
        setErrorMsg(data?.error?.pesan || 'Nama pengguna atau kata sandi belum cocok.');
        setIsLoading(false);
        return;
      }

      window.location.href = data.data.redirectUrl || '/beranda';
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

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="username"
                className="block text-sm font-bold text-foreground"
              >
                Nama Pengguna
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
                placeholder="Contoh: siswa01"
                className="w-full h-12 px-4 rounded-lg border border-input bg-background text-base font-semibold text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:bg-muted disabled:text-muted-foreground/70"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="password"
                className="block text-sm font-bold text-foreground"
              >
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
            </div>

            <div className="mt-6">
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
      </div>
    </main>
  );
}
