'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Eye, EyeOff, KeyRound, AlertCircle, CheckCircle2, ArrowRight } from 'lucide-react';
import AppLogo from '@/components/AppLogo';
import { Button } from '@/components/ui/button';
import { TpCard } from '@/components/ui/tp-components';
import { createClient } from '@/lib/supabase/client';

export default function AturUlangSandiPage() {
  const [password, setPassword] = useState('');
  const [konfirmasi, setKonfirmasi] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showKonf, setShowKonf] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [berhasil, setBerhasil] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (password.length < 6) {
      setErrorMsg('Kata sandi baru minimal 6 karakter.');
      return;
    }
    if (password !== konfirmasi) {
      setErrorMsg('Konfirmasi kata sandi tidak sama.');
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        setErrorMsg(
          'Tautan atur ulang sandi sudah kedaluwarsa atau belum valid. Silakan ajukan ulang di Lupa Kata Sandi.'
        );
        setLoading(false);
        return;
      }
      setBerhasil(true);
    } catch {
      setErrorMsg('Terjadi kendala koneksi. Coba lagi sebentar ya.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-dvh flex flex-col justify-center items-center px-6 py-6">
      <div className="w-full max-w-[440px]">
        <TpCard variant="misi" className="p-6 sm:p-8 space-y-5 rounded-2xl shadow-sm">
          <div className="flex flex-col items-center text-center space-y-1.5">
            <AppLogo size={64} className="mb-1" />
            <h1 className="text-xl sm:text-2xl font-extrabold text-foreground">
              Buat Kata Sandi Baru
            </h1>
            <p className="text-sm text-muted-foreground font-semibold">
              Tulis kata sandi baru minimal 6 karakter yang mudah kamu ingat.
            </p>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="p-3.5 rounded-lg bg-muted border border-destructive text-foreground text-sm font-bold flex items-start gap-2.5"
            >
              <AlertCircle className="w-5 h-5 shrink-0 text-destructive mt-0.5" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          {berhasil ? (
            <div className="space-y-4">
              <div
                role="status"
                className="p-4 rounded-xl bg-[#015551]/10 border border-[#015551]/30 text-foreground text-sm font-semibold space-y-1"
              >
                <div className="flex items-center gap-2 font-extrabold text-[#015551]">
                  <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>Kata Sandi Diperbarui!</span>
                </div>
                <p>Sekarang kamu sudah bisa masuk menggunakan kata sandi barumu.</p>
              </div>
              <Button asChild variant="utama" className="w-full h-12 rounded-lg font-bold">
                <Link href="/masuk">
                  <span>Kembali ke Halaman Masuk</span>
                  <ArrowRight className="w-4 h-4 ml-2" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="pass-baru" className="block text-sm font-bold text-foreground">
                  Kata Sandi Baru
                </label>
                <div className="relative">
                  <input
                    id="pass-baru"
                    type={showPass ? 'text' : 'password'}
                    required
                    minLength={6}
                    disabled={loading}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    className="w-full h-12 px-4 pr-12 rounded-lg border border-input bg-background text-base font-semibold text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:bg-muted"
                  />
                  <button
                    type="button"
                    aria-label={showPass ? 'Sembunyikan sandi' : 'Tampilkan sandi'}
                    onClick={() => setShowPass(!showPass)}
                    className="absolute inset-y-0 right-1 my-auto w-10 h-10 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted flex items-center justify-center"
                  >
                    {showPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="konf-baru" className="block text-sm font-bold text-foreground">
                  Konfirmasi Kata Sandi Baru
                </label>
                <div className="relative">
                  <input
                    id="konf-baru"
                    type={showKonf ? 'text' : 'password'}
                    required
                    minLength={6}
                    disabled={loading}
                    value={konfirmasi}
                    onChange={(e) => setKonfirmasi(e.target.value)}
                    placeholder="Ulangi kata sandi baru"
                    className="w-full h-12 px-4 pr-12 rounded-lg border border-input bg-background text-base font-semibold text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:bg-muted"
                  />
                  <button
                    type="button"
                    aria-label={showKonf ? 'Sembunyikan konfirmasi' : 'Tampilkan konfirmasi'}
                    onClick={() => setShowKonf(!showKonf)}
                    className="absolute inset-y-0 right-1 my-auto w-10 h-10 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted flex items-center justify-center"
                  >
                    {showKonf ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                variant="utama"
                disabled={loading}
                className="w-full h-12 text-base font-bold rounded-lg gap-2"
              >
                <KeyRound className="w-5 h-5" aria-hidden="true" />
                <span>{loading ? 'Menyimpan...' : 'Simpan Kata Sandi Baru'}</span>
              </Button>
            </form>
          )}
        </TpCard>
      </div>
    </main>
  );
}
