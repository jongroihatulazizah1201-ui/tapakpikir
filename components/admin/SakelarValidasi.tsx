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
      className={`rounded-2xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
        aktif
          ? 'bg-amber-50 border-amber-400'
          : 'bg-white border-slate-200'
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
            aktif ? 'bg-amber-400 text-[#0B1E33]' : 'bg-slate-100 text-slate-600'
          }`}
        >
          <FlaskConical className="w-5 h-5" />
        </div>
        <div>
          <h2 className="font-bold text-base text-[#0B1E33]">
            Mode Uji Validasi (A-04 · Bypass Kunci)
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            {aktif
              ? 'Aktif: seluruh materi, misi, petunjuk T1-T3, dan unduhan terbuka langsung. Interaksi tidak disimpan ke tabel penelitian.'
              : 'Nonaktif: aktifkan sebelum menguji layar siswa agar data percobaan tidak mengotori data skripsi.'}
          </p>
          {galat && <p className="text-xs text-red-700 font-semibold mt-1">{galat}</p>}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {aktif && (
          <Link
            href="/beranda"
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#1E7FE0] text-white font-bold text-sm inline-flex items-center gap-1.5 hover:bg-[#196ec4]"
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
          className={`min-h-[44px] px-4 py-2 rounded-xl font-bold text-sm transition-colors disabled:opacity-50 ${
            aktif
              ? 'bg-[#0B1E33] text-white hover:bg-slate-800'
              : 'bg-[#B9E831] text-[#0B1E33] hover:opacity-90 border border-lime-500'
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
