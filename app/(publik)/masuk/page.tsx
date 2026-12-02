'use client';

import React, { useState } from 'react';
import { Eye, EyeOff, LogIn, AlertCircle } from 'lucide-react';
import LogoTapakPikir from '@/components/LogoTapakPikir';
import { Button } from '@/components/ui/button';
import { TpCard } from '@/components/ui/tp-components';

export default function HalamanMasuk() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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
    <main className="min-h-screen flex flex-col justify-center items-center px-[20px] py-8 bg-white">
      <div className="w-full max-w-[480px]">
        <TpCard variant="misi" className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col items-center text-center space-y-2">
            <LogoTapakPikir size="lg" variant="badge-blue" className="mb-1" />
            <h1 className="text-[28px] leading-[34px] font-extrabold text-neutral-900">
              Tapak Pikir
            </h1>
            <p className="text-[16px] leading-[24px] font-semibold text-neutral-600">
              Belajar Tekanan Zat Padat dengan Misi Seru
            </p>
            <span className="inline-block px-3.5 py-1 text-[14px] font-extrabold text-neutral-900 bg-neutral-100 border-2 border-neutral-300 rounded-full">
              SMPN 24 Semarang
            </span>
          </div>

          {errorMsg && (
            <div
              id="pesan-error-masuk"
              role="alert"
              aria-live="polite"
              className="p-3.5 rounded-sm bg-neutral-100 border-2 border-neutral-900 text-neutral-900 text-[15px] font-bold flex items-start gap-2.5"
            >
              <AlertCircle className="w-5 h-5 shrink-0 text-neutral-900 mt-0.5" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label
                htmlFor="username"
                className="block text-[16px] leading-[22px] font-extrabold text-neutral-900"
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
                className="w-full min-h-[56px] px-4 rounded-sm border-2 border-neutral-300 bg-white text-[17px] font-bold text-neutral-900 disabled:bg-neutral-100 disabled:text-neutral-400"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="password"
                className="block text-[16px] leading-[22px] font-extrabold text-neutral-900"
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
                  className="w-full min-h-[56px] px-4 pr-14 rounded-sm border-2 border-neutral-300 bg-white text-[17px] font-bold text-neutral-900 disabled:bg-neutral-100 disabled:text-neutral-400"
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-1 my-auto w-12 h-12 rounded-full text-neutral-900 hover:bg-neutral-100 flex items-center justify-center"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" aria-hidden="true" />
                  ) : (
                    <Eye className="w-5 h-5" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                variant="utama"
                disabled={isLoading}
                className="w-full"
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
        </TpCard>
      </div>
    </main>
  );
}
