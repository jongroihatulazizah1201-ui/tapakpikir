'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FlaskConical, PlayCircle } from 'lucide-react';

interface SakelarValidasiProps {
  aktifAwal: boolean;
}

export default function SakelarValidasi({ aktifAwal }: SakelarValidasiProps) {
  const router = useRouter();
  const [aktif, setAktif] = useState(aktifAwal);
  const [loading, setLoading] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);

  const toggleMode = async () => {
    if (loading) return;
    setLoading(true);
    setGalat(null);
    const target = !aktif;
    try {
      const res = await fetch('/api/admin/mode-validasi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ aktif: target }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setGalat(json?.error?.pesan || 'Gagal mengubah Mode Uji Validasi.');
        return;
      }
      setAktif(target);
      router.refresh();
    } catch {
      setGalat('Gagal menghubungi server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      data-testid="panel-mode-validasi"
      className={`rounded-lg border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
        aktif
          ? 'bg-muted border-border'
          : 'bg-card border-border'
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`w-10 h-10 rounded-md flex items-center justify-center shrink-0 ${
            aktif ? 'bg-muted text-foreground' : 'bg-muted text-muted-foreground'
          }`}
        >
          <FlaskConical className="w-5 h-5" />
        </div>
        <div>
          <h2 className="font-bold text-base text-foreground">
            Mode Uji Validasi (A-04 · Bypass Kunci)
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            {aktif
              ? 'Aktif: seluruh materi, misi, petunjuk T1-T3, dan unduhan terbuka langsung. Interaksi tidak disimpan ke tabel penelitian.'
              : 'Nonaktif: aktifkan sebelum menguji layar siswa agar data percobaan tidak mengotori data skripsi.'}
          </p>
          {galat && <p className="text-xs text-foreground font-semibold mt-1">{galat}</p>}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {aktif && (
          <Link
            href="/beranda"
            className="min-h-[44px] px-4 py-2 rounded-md bg-primary text-primary-foreground font-bold text-sm inline-flex items-center gap-1.5 hover:bg-primary"
          >
            <PlayCircle className="w-4 h-4" />
            <span>Uji Layar Siswa</span>
          </Link>
        )}

        <button
          type="button"
          onClick={toggleMode}
          disabled={loading}
          data-testid="sakelar-mode-validasi"
          className={`min-h-[44px] px-4 py-2 rounded-md font-bold text-sm transition-colors disabled:opacity-50 ${
            aktif
              ? 'bg-primary text-primary-foreground hover:bg-primary'
              : 'bg-primary text-foreground hover:opacity-90 border border-border'
          }`}
        >
          {loading
            ? 'Menyimpan...'
            : aktif
            ? 'Matikan Mode Validasi'
            : 'Aktifkan Mode Validasi'}
        </button>
      </div>
    </section>
  );
}
