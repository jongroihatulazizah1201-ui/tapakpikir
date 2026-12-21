'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Pencil, X, AlertCircle, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DAFTAR_KELAS_SMP, rapikanNamaLengkap } from '@/lib/auth/kelas-absen';

interface EditBiodataSiswaModalProps {
  siswaId: string;
  namaAwal: string;
  kelasAwal: string;
  noAbsenAwal: number | null;
}

export default function EditBiodataSiswaModal({
  siswaId,
  namaAwal,
  kelasAwal,
  noAbsenAwal,
}: EditBiodataSiswaModalProps) {
  const router = useRouter();
  const [buka, setBuka] = useState(false);
  const [nama, setNama] = useState(namaAwal);
  const [kelas, setKelas] = useState(
    (DAFTAR_KELAS_SMP as readonly string[]).includes(kelasAwal) ? kelasAwal : 'IX-E'
  );
  const [noAbsen, setNoAbsen] = useState(
    noAbsenAwal !== null && noAbsenAwal !== undefined ? String(noAbsenAwal) : ''
  );
  const [loading, setLoading] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);

  const handleSimpan = async (e: React.FormEvent) => {
    e.preventDefault();
    setGalat(null);

    const namaRapi = rapikanNamaLengkap(nama);
    if (namaRapi.length < 3) {
      setGalat('Nama lengkap minimal 3 karakter.');
      return;
    }

    let absenVal: number | null = null;
    if (noAbsen.trim() !== '') {
      const angka = Number(noAbsen);
      if (!Number.isInteger(angka) || angka < 1 || angka > 45) {
        setGalat('No. absen harus angka 1 sampai 45 (atau kosongkan).');
        return;
      }
      absenVal = angka;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/guru/siswa/${siswaId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nama: namaRapi,
          kelas,
          noAbsen: absenVal,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setGalat(json?.error?.pesan || 'Gagal menyimpan biodata siswa.');
        setLoading(false);
        return;
      }
      setBuka(false);
      router.refresh();
    } catch {
      setGalat('Koneksi terputus. Coba lagi sebentar.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setGalat(null);
          setBuka(true);
        }}
        className="min-h-[44px] px-3.5 py-2 rounded-md bg-card border border-border hover:bg-muted text-foreground text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
      >
        <Pencil className="w-4 h-4" aria-hidden="true" />
        <span>Edit Biodata</span>
      </button>

      {buka && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/55"
          onClick={() => !loading && setBuka(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="judul-edit-biodata"
            className="w-full max-w-md bg-card border border-border rounded-xl p-5 space-y-4 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 id="judul-edit-biodata" className="text-base font-extrabold text-foreground">
                Edit Biodata Siswa
              </h3>
              <button
                type="button"
                aria-label="Tutup modal"
                disabled={loading}
                onClick={() => setBuka(false)}
                className="w-9 h-9 rounded-full hover:bg-muted flex items-center justify-center text-muted-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {galat && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-muted border border-destructive text-xs font-bold text-foreground flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
                <span>{galat}</span>
              </div>
            )}

            <form onSubmit={handleSimpan} className="space-y-3.5">
              <div className="space-y-1">
                <label htmlFor="edit-nama" className="block text-xs font-bold text-foreground">
                  Nama Lengkap
                </label>
                <input
                  id="edit-nama"
                  type="text"
                  required
                  disabled={loading}
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  className="w-full h-11 px-3 rounded-lg border border-input bg-background text-sm font-semibold text-foreground"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="edit-kelas" className="block text-xs font-bold text-foreground">
                    Kelas
                  </label>
                  <select
                    id="edit-kelas"
                    disabled={loading}
                    value={kelas}
                    onChange={(e) => setKelas(e.target.value)}
                    className="w-full h-11 px-3 rounded-lg border border-input bg-background text-sm font-semibold text-foreground"
                  >
                    {DAFTAR_KELAS_SMP.map((k) => (
                      <option key={k} value={k}>
                        {k}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label htmlFor="edit-absen" className="block text-xs font-bold text-foreground">
                    No. Absen
                  </label>
                  <input
                    id="edit-absen"
                    type="number"
                    min={1}
                    max={45}
                    disabled={loading}
                    value={noAbsen}
                    onChange={(e) => setNoAbsen(e.target.value)}
                    placeholder="Kosong / 1–45"
                    className="w-full h-11 px-3 rounded-lg border border-input bg-background text-sm font-semibold text-foreground"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={loading}
                  onClick={() => setBuka(false)}
                >
                  Batal
                </Button>
                <Button type="submit" variant="utama" disabled={loading} className="gap-1.5">
                  <Check className="w-4 h-4" />
                  <span>{loading ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
