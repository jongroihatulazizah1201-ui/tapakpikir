'use client';

import React, { useState } from 'react';
import { CheckCircle2, Download, FileSpreadsheet, ShieldCheck } from 'lucide-react';

export default function EksporPenelitianPage() {
  const [jenis, setJenis] = useState<'lengkap' | 'refleksi' | 'ringkasan'>('lengkap');
  const [anonim, setAnonim] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sukses, setSukses] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);

  const handleUnduh = async () => {
    setLoading(true);
    setSukses(false);
    setGalat(null);
    try {
      const qs = new URLSearchParams({
        jenis,
        anonim: anonim ? '1' : '0',
      });
      const res = await fetch(`/api/admin/ekspor.xlsx?${qs.toString()}`);
      if (!res.ok) {
        const json = await res.json().catch(() => null);
        setGalat(json?.error?.pesan || 'Gagal mengunduh berkas ekspor.');
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ekspor-penelitian-${jenis}${anonim ? '-anonim' : ''}.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setSukses(true);
    } catch {
      setGalat('Koneksi terputus saat mengunduh ekspor.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-xl font-extrabold text-[#0B1E33]">Ekspor Data Penelitian (A-05)</h2>
        <p className="text-xs sm:text-sm text-slate-600 mt-1">
          Menghasilkan berkas Excel (.xlsx) dengan streaming per 1.000 baris, waktu WIB, kode aktivitas M2-F3-A1, dan hanya menyertakan akun siswa (data Mode Uji Validasi dikecualikan).
        </p>
      </div>

      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
        <div className="space-y-2">
          <span className="block text-xs font-bold uppercase text-slate-500">
            Pilih Jenis Ekspor
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {(
              [
                [
                  'lengkap',
                  'Jawaban Lengkap (9 Lembar)',
                  'Siswa, Respons, Aktivitas, Petunjuk, Materi, Kuis, Kuis_Jawaban, Refleksi, Kamus',
                ],
                [
                  'refleksi',
                  'Refleksi Siswa',
                  'Siswa, Refleksi (skala keyakinan & langkah sulit), Kamus',
                ],
                [
                  'ringkasan',
                  'Ringkasan Progres',
                  'Siswa, Aktivitas, Petunjuk, Materi, Kuis, Kamus',
                ],
              ] as const
            ).map(([kode, judul, ket]) => (
              <button
                key={kode}
                type="button"
                onClick={() => setJenis(kode)}
                className={`p-4 rounded-xl border text-left transition-colors ${
                  jenis === kode
                    ? 'border-[#1E7FE0] bg-blue-50/70'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="font-bold text-sm text-[#0B1E33] flex items-center gap-2">
                  <FileSpreadsheet className="w-4 h-4 text-[#1E7FE0]" />
                  <span>{judul}</span>
                </div>
                <p className="text-xs text-slate-600 mt-1">{ket}</p>
              </button>
            ))}
          </div>
        </div>

        <label className="min-h-[44px] p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={anonim}
            onChange={(e) => setAnonim(e.target.checked)}
            className="mt-1"
          />
          <div>
            <div className="font-bold text-sm text-[#0B1E33] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Mode Anonim (?anonim=1) untuk Lampiran Skripsi</span>
            </div>
            <p className="text-xs text-slate-600 mt-0.5">
              Mengganti nama siswa dengan kode anonim (S-001, dst.) pada seluruh lembar kecuali lembar Siswa.
            </p>
          </div>
        </label>

        {galat && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800 font-semibold">
            {galat}
          </div>
        )}

        {sukses && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>Berkas ekspor penelitian (.xlsx) berhasil diunduh.</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleUnduh}
          disabled={loading}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1E7FE0] hover:bg-[#196ec4] text-white font-bold text-sm inline-flex items-center gap-2 disabled:opacity-50"
        >
          <Download className="w-4 h-4" />
          <span>{loading ? 'Menyiapkan Ekspor...' : 'Unduh Ekspor Penelitian (.xlsx)'}</span>
        </button>
      </section>
    </div>
  );
}
