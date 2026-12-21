'use client';

import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, UserCheck } from 'lucide-react';
import AppLogo from '@/components/AppLogo';
import { Button } from '@/components/ui/button';
import { TpCard } from '@/components/ui/tp-components';
import { createClient } from '@/lib/supabase/client';
import { DAFTAR_KELAS_SMP, rapikanNamaLengkap } from '@/lib/auth/kelas-absen';

export default function LengkapiProfilPage() {
  const [namaLengkap, setNamaLengkap] = useState('');
  const [kelas, setKelas] = useState<string>('IX-E');
  const [noAbsen, setNoAbsen] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      const metaNama =
        (data.user?.user_metadata?.full_name as string | undefined) ||
        (data.user?.user_metadata?.name as string | undefined) ||
        '';
      if (metaNama) {
        setNamaLengkap(rapikanNamaLengkap(metaNama));
      }
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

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

    setLoading(true);
    try {
      const res = await fetch('/api/profil/lengkapi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          namaLengkap: namaRapi,
          kelas,
          noAbsen: absenAngka,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setErrorMsg(json?.error?.pesan || 'Gagal menyimpan biodata siswa.');
        setLoading(false);
        return;
      }
      window.location.href = json.data?.redirectUrl || '/beranda';
    } catch {
      setErrorMsg('Koneksi bermasalah. Coba lagi sebentar ya.');
      setLoading(false);
    }
  };

  return (
    <main className="min-h-dvh flex flex-col justify-center items-center px-6 py-6">
      <div className="w-full max-w-[440px]">
        <TpCard variant="misi" className="p-6 sm:p-8 space-y-5 rounded-2xl shadow-sm">
          <div className="flex flex-col items-center text-center space-y-1.5">
            <AppLogo size={64} className="mb-1" />
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#015551]/10 text-[#015551] text-xs font-extrabold">
              <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Satu Langkah Lagi</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-foreground">
              Lengkapi Biodata Siswa
            </h1>
            <p className="text-sm text-muted-foreground font-semibold">
              Lengkapi nama resmi, kelas, dan no. absen agar progres belajarmu tercatat rapi di
              laporan guru.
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

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-col gap-1">
              <label htmlFor="nama-resmi" className="block text-sm font-bold text-foreground">
                Nama Lengkap Resmi
              </label>
              <input
                id="nama-resmi"
                type="text"
                required
                disabled={loading}
                value={namaLengkap}
                onChange={(e) => setNamaLengkap(e.target.value)}
                placeholder="Contoh: Budi Santoso"
                className="w-full h-12 px-4 rounded-lg border border-input bg-background text-base font-semibold text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:bg-muted"
              />
              <span className="text-xs text-muted-foreground font-medium">
                Sesuaikan dengan daftar hadir sekolah jika berbeda dari nama Google
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label htmlFor="kelas-lengkapi" className="block text-sm font-bold text-foreground">
                  Kelas
                </label>
                <select
                  id="kelas-lengkapi"
                  disabled={loading}
                  value={kelas}
                  onChange={(e) => setKelas(e.target.value)}
                  className="w-full h-12 px-3 rounded-lg border border-input bg-background text-base font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:bg-muted"
                >
                  {DAFTAR_KELAS_SMP.map((k) => (
                    <option key={k} value={k}>
                      {k}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="absen-lengkapi" className="block text-sm font-bold text-foreground">
                  No. Absen
                </label>
                <input
                  id="absen-lengkapi"
                  type="number"
                  min={1}
                  max={45}
                  required
                  disabled={loading}
                  value={noAbsen}
                  onChange={(e) => setNoAbsen(e.target.value)}
                  placeholder="1–45"
                  className="w-full h-12 px-4 rounded-lg border border-input bg-background text-base font-semibold text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:bg-muted"
                />
              </div>
            </div>

            <Button
              type="submit"
              variant="utama"
              disabled={loading}
              className="w-full h-12 text-base font-bold rounded-lg gap-2"
            >
              <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
              <span>{loading ? 'Menyimpan...' : 'Simpan & Masuk Beranda'}</span>
            </Button>
          </form>
        </TpCard>
      </div>
    </main>
  );
}
