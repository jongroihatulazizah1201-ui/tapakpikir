'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Mail, AlertCircle, CheckCircle2 } from 'lucide-react';
import AppLogo from '@/components/AppLogo';
import { Button } from '@/components/ui/button';
import { TpCard } from '@/components/ui/tp-components';
import { createClient } from '@/lib/supabase/client';

export default function LupaSandiPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [terkirim, setTerkirim] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const emailTrim = email.trim().toLowerCase();
    if (!emailTrim || !emailTrim.includes('@')) {
      setErrorMsg('Masukkan alamat email Gmail yang terdaftar ya.');
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.resetPasswordForEmail(emailTrim, {
        redirectTo: `${window.location.origin}/atur-ulang-sandi`,
      });
      if (error) {
        setErrorMsg('Gagal mengirim tautan atur ulang sandi. Pastikan email benar dan coba lagi.');
        setLoading(false);
        return;
      }
      setTerkirim(true);
    } catch {
      setErrorMsg('Koneksi bermasalah. Coba beberapa saat lagi ya.');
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
              Lupa Kata Sandi
            </h1>
            <p className="text-sm text-muted-foreground font-semibold">
              Masukkan email Gmail yang kamu pakai saat mendaftar untuk mengatur ulang kata sandi.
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

          {terkirim ? (
            <div className="space-y-4">
              <div
                role="status"
                className="p-4 rounded-xl bg-[#015551]/10 border border-[#015551]/30 text-foreground text-sm font-semibold space-y-1.5"
              >
                <div className="flex items-center gap-2 font-extrabold text-[#015551]">
                  <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>Tautan Terkirim!</span>
                </div>
                <p>
                  Cek kotak masuk (atau folder <strong>Spam</strong>) di Gmail{' '}
                  <strong>{email.trim().toLowerCase()}</strong>, lalu klik tautan untuk membuat
                  kata sandi baru.
                </p>
              </div>
              <Button asChild variant="outline" className="w-full h-11 rounded-lg font-bold">
                <Link href="/masuk">
                  <ArrowLeft className="w-4 h-4 mr-2" aria-hidden="true" />
                  Kembali ke Halaman Masuk
                </Link>
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="email-reset" className="block text-sm font-bold text-foreground">
                  Email (Gmail)
                </label>
                <input
                  id="email-reset"
                  type="email"
                  required
                  disabled={loading}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Contoh: budi@gmail.com"
                  className="w-full h-12 px-4 rounded-lg border border-input bg-background text-base font-semibold text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:bg-muted"
                />
              </div>

              <Button
                type="submit"
                variant="utama"
                disabled={loading}
                className="w-full h-12 text-base font-bold rounded-lg gap-2"
              >
                <Mail className="w-5 h-5" aria-hidden="true" />
                <span>{loading ? 'Mengirim Tautan...' : 'Kirim Tautan Reset Sandi'}</span>
              </Button>

              <div className="text-center">
                <Link
                  href="/masuk"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-muted-foreground hover:text-foreground"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Kembali ke Halaman Masuk</span>
                </Link>
              </div>
            </form>
          )}
        </TpCard>
      </div>
    </main>
  );
}
