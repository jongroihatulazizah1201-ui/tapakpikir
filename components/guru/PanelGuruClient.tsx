'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  HelpCircle,
  Lock,
  RefreshCw,
  Search,
  Unlock,
  Users,
} from 'lucide-react';
import type { KelasGuruItem, RingkasanSiswaRow } from '@/lib/repo/guru';

interface PanelGuruClientProps {
  kelasAwal: KelasGuruItem[];
  siswaAwal: RingkasanSiswaRow[];
  kelasIdAwal: string | null;
}

type FilterTipe = 'semua' | 'macet' | 'dibantu' | 'belum_kuis';

function labelStatusMisi(status: string) {
  if (status === 'selesai') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-neutral-100 text-neutral-900">
        <CheckCircle2 className="w-3 h-3" /> Selesai
      </span>
    );
  }
  if (status === 'berlangsung') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-neutral-100 text-neutral-900">
        <Clock className="w-3 h-3 text-neutral-900" /> Proses
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-neutral-100 text-neutral-600">
      Belum
    </span>
  );
}

export default function PanelGuruClient({
  kelasAwal,
  siswaAwal,
  kelasIdAwal,
}: PanelGuruClientProps) {
  const [daftarKelas, setDaftarKelas] = useState<KelasGuruItem[]>(kelasAwal);
  const [kelasId, setKelasId] = useState<string>(kelasIdAwal || '');
  const [daftarSiswa, setDaftarSiswa] = useState<RingkasanSiswaRow[]>(siswaAwal);
  const [filter, setFilter] = useState<FilterTipe>('semua');
  const [cari, setCari] = useState('');
  const [memuat, setMemuat] = useState(false);
  const [ubahSesiLoading, setUbahSesiLoading] = useState(false);
  const [statusUnduh, setStatusUnduh] = useState<'idle' | 'mengunduh' | 'sukses' | 'galat'>('idle');
  const [terakhirMuat, setTerakhirMuat] = useState<string>('');
  const [pesanGalat, setPesanGalat] = useState<string | null>(null);

  const kelasAktif = useMemo(
    () => daftarKelas.find((k) => k.id === kelasId) || null,
    [daftarKelas, kelasId]
  );

  const muatDataKelas = useCallback(async (targetKelasId: string) => {
    if (!targetKelasId) return;
    setMemuat(true);
    setPesanGalat(null);
    try {
      const res = await fetch(`/api/guru/siswa?kelasId=${encodeURIComponent(targetKelasId)}`, {
        cache: 'no-store',
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setPesanGalat(json?.error?.pesan || 'Gagal memuat data kelas.');
        return;
      }
      setDaftarKelas(json.data.kelas || []);
      setDaftarSiswa(json.data.siswa || []);
      setTerakhirMuat(
        new Date().toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    } catch {
      setPesanGalat('Koneksi terputus saat memuat ringkasan kelas.');
    } finally {
      setMemuat(false);
    }
  }, []);

  // Muat ulang otomatis tiap 30 detik (Bagian 11.3)
  useEffect(() => {
    setTerakhirMuat(
      new Date().toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    );
    if (!kelasId) return;
    const timer = setInterval(() => {
      muatDataKelas(kelasId);
    }, 30_000);
    return () => clearInterval(timer);
  }, [kelasId, muatDataKelas]);

  const gantiKelas = (idBaru: string) => {
    setKelasId(idBaru);
    muatDataKelas(idBaru);
  };

  // G-04: Toggle sesi belajar kelas
  const toggleSesi = async () => {
    if (!kelasAktif || ubahSesiLoading) return;
    setUbahSesiLoading(true);
    setPesanGalat(null);
    try {
      const targetTerbuka = !kelasAktif.sesi_terbuka;
      const res = await fetch(`/api/guru/sesi/${kelasAktif.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ terbuka: targetTerbuka }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setPesanGalat(json?.error?.pesan || 'Gagal mengubah status sesi belajar.');
        return;
      }
      setDaftarKelas((prev) =>
        prev.map((k) =>
          k.id === kelasAktif.id ? { ...k, sesi_terbuka: targetTerbuka } : k
        )
      );
    } catch {
      setPesanGalat('Gagal menghubungi server saat mengubah sesi.');
    } finally {
      setUbahSesiLoading(false);
    }
  };

  // G-05: Unduh ringkasan Excel kelas
  const unduhRingkasan = async () => {
    if (!kelasId || statusUnduh === 'mengunduh') return;
    setStatusUnduh('mengunduh');
    try {
      const res = await fetch(`/api/guru/ringkasan.xlsx?kelasId=${encodeURIComponent(kelasId)}`);
      if (!res.ok) {
        setStatusUnduh('galat');
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ringkasan-${kelasAktif?.nama || 'kelas'}.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setStatusUnduh('sukses');
      setTimeout(() => setStatusUnduh('idle'), 3000);
    } catch {
      setStatusUnduh('galat');
    }
  };

  const siswaTersaring = useMemo(() => {
    return daftarSiswa.filter((s) => {
      if (filter === 'macet' && !s.macet) return false;
      if (filter === 'dibantu' && s.jumlah_dibantu === 0) return false;
      if (filter === 'belum_kuis' && s.nilai_kuis_resmi !== null) return false;
      if (cari.trim()) {
        const q = cari.trim().toLowerCase();
        return (
          s.nama.toLowerCase().includes(q) || s.username.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [daftarSiswa, filter, cari]);

  const jumlahMacet = daftarSiswa.filter((s) => s.macet).length;
  const jumlahSelesaiKuis = daftarSiswa.filter((s) => s.nilai_kuis_resmi !== null).length;

  return (
    <div className="space-y-6">
      {/* Bar Kontrol Atas: Pilih Kelas (G-01), Kontrol Sesi (G-04), Unduh Ringkasan (G-05) */}
      <section className="bg-white rounded-2xl border border-neutral-300 p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1">
            <label htmlFor="pilih-kelas" className="text-xs font-bold uppercase tracking-wider text-neutral-600 block">
              Kelas Aktif
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <select
                id="pilih-kelas"
                value={kelasId}
                onChange={(e) => gantiKelas(e.target.value)}
                className="min-h-[44px] px-3 py-2 rounded-xl border border-neutral-300 bg-white text-neutral-900 font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-neutral-400"
              >
                {daftarKelas.length === 0 && <option value="">Belum ada kelas</option>}
                {daftarKelas.map((k) => (
                  <option key={k.id} value={k.id}>
                    Kelas {k.nama} ({k.tahun_ajaran})
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => muatDataKelas(kelasId)}
                disabled={memuat || !kelasId}
                className="min-h-[44px] px-3 py-2 rounded-xl border border-neutral-300 bg-neutral-100 hover:bg-neutral-100 text-neutral-900 text-sm font-semibold inline-flex items-center gap-1.5 disabled:opacity-50"
                title="Muat ulang sekarang"
              >
                <RefreshCw className={`w-4 h-4 ${memuat ? 'animate-spin' : ''}`} />
                <span>Muat Ulang</span>
              </button>
              {terakhirMuat && (
                <span className="text-xs text-neutral-600">
                  Pembaruan otomatis 30d · Terakhir: {terakhirMuat}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* G-04 Sakelar Sesi Belajar */}
            {kelasAktif && (
              <button
                type="button"
                onClick={toggleSesi}
                disabled={ubahSesiLoading}
                data-testid="toggle-sesi-belajar"
                className={`min-h-[44px] px-4 py-2 rounded-xl font-bold text-sm inline-flex items-center gap-2 transition-colors ${
                  kelasAktif.sesi_terbuka
                    ? 'bg-neutral-900 text-neutral-900 hover:opacity-90 border border-neutral-300'
                    : 'bg-neutral-200 text-neutral-900 hover:bg-neutral-200 border border-neutral-300'
                }`}
              >
                {kelasAktif.sesi_terbuka ? (
                  <>
                    <Unlock className="w-4 h-4" />
                    <span>Sesi Dibuka</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Sesi Ditutup</span>
                  </>
                )}
              </button>
            )}

            {/* G-05 Unduh Ringkasan Kelas */}
            <button
              type="button"
              onClick={unduhRingkasan}
              disabled={!kelasId || statusUnduh === 'mengunduh'}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-900 text-white font-bold text-sm inline-flex items-center gap-2 disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              <span>
                {statusUnduh === 'mengunduh'
                  ? 'Mengunduh...'
                  : statusUnduh === 'sukses'
                  ? 'Berhasil Diunduh'
                  : 'Unduh Ringkasan (.xlsx)'}
              </span>
            </button>
          </div>
        </div>

        {pesanGalat && (
          <div className="p-3 rounded-xl bg-neutral-100 border border-neutral-300 text-neutral-900 text-sm font-medium">
            {pesanGalat}
          </div>
        )}
      </section>

      {/* Kartu Ringkas Statistik Kelas */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-2xl border border-neutral-300 p-4 shadow-xs">
          <div className="flex items-center justify-between text-neutral-600 text-xs font-bold uppercase">
            <span>Total Siswa</span>
            <Users className="w-4 h-4 text-neutral-900" />
          </div>
          <div className="text-2xl font-extrabold text-neutral-900 mt-1">{daftarSiswa.length}</div>
        </div>

        <div className="bg-white rounded-2xl border border-neutral-300 p-4 shadow-xs">
          <div className="flex items-center justify-between text-neutral-600 text-xs font-bold uppercase">
            <span>Siswa Macet</span>
            <AlertTriangle className="w-4 h-4 text-neutral-600" />
          </div>
          <div className="text-2xl font-extrabold text-neutral-900 mt-1">{jumlahMacet}</div>
          <div className="text-[11px] text-neutral-600">Salah ≥ 3 di aktivitas aktif</div>
        </div>

        <div className="bg-white rounded-2xl border border-neutral-300 p-4 shadow-xs">
          <div className="flex items-center justify-between text-neutral-600 text-xs font-bold uppercase">
            <span>Selesai Kuis</span>
            <CheckCircle2 className="w-4 h-4 text-neutral-600" />
          </div>
          <div className="text-2xl font-extrabold text-neutral-900 mt-1">
            {jumlahSelesaiKuis}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-neutral-300 p-4 shadow-xs">
          <div className="flex items-center justify-between text-neutral-600 text-xs font-bold uppercase">
            <span>Total Petunjuk</span>
            <HelpCircle className="w-4 h-4 text-neutral-600" />
          </div>
          <div className="text-2xl font-extrabold text-neutral-900 mt-1">
            {daftarSiswa.reduce((acc, s) => acc + s.total_petunjuk, 0)}
          </div>
        </div>
      </section>

      {/* Filter & Pencarian G-01 */}
      <section className="bg-white rounded-2xl border border-neutral-300 p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['semua', 'Semua Siswa'],
                ['macet', `Macet (${jumlahMacet})`],
                ['dibantu', 'Ada Dibantu'],
                ['belum_kuis', 'Belum Kuis'],
              ] as const
            ).map(([kode, label]) => (
              <button
                key={kode}
                type="button"
                onClick={() => setFilter(kode)}
                className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
                  filter === kode
                    ? 'bg-neutral-900 text-white'
                    : 'bg-neutral-100 text-neutral-900 hover:bg-neutral-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={cari}
              onChange={(e) => setCari(e.target.value)}
              placeholder="Cari nama / username..."
              className="w-full min-h-[44px] pl-9 pr-3 py-2 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-400"
            />
          </div>
        </div>

        {/* Tabel Desktop / Kartu Mobile */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-neutral-300 text-xs uppercase text-neutral-600">
                <th className="py-3 pr-3">Siswa</th>
                <th className="py-3 px-2">Misi 1</th>
                <th className="py-3 px-2">Misi 2</th>
                <th className="py-3 px-2">Misi 3</th>
                <th className="py-3 px-2 text-center">Kuis</th>
                <th className="py-3 px-2 text-center">Petunjuk</th>
                <th className="py-3 px-2 text-center">Dibantu</th>
                <th className="py-3 px-2 text-center">Materi</th>
                <th className="py-3 pl-2 text-right">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {siswaTersaring.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-neutral-600">
                    Tidak ada siswa yang sesuai dengan filter.
                  </td>
                </tr>
              ) : (
                siswaTersaring.map((s) => (
                  <tr key={s.siswa_id} className="hover:bg-neutral-100">
                    <td className="py-3 pr-3">
                      <div className="font-bold text-neutral-900 flex items-center gap-2">
                        <span>{s.nama}</span>
                        {s.macet && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-neutral-100 text-neutral-900 border border-neutral-300">
                            <AlertTriangle className="w-3 h-3" /> Macet
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-neutral-600">@{s.username}</div>
                    </td>
                    <td className="py-3 px-2">{labelStatusMisi(s.misi1_status)}</td>
                    <td className="py-3 px-2">{labelStatusMisi(s.misi2_status)}</td>
                    <td className="py-3 px-2">{labelStatusMisi(s.misi3_status)}</td>
                    <td className="py-3 px-2 text-center font-bold text-neutral-900">
                      {s.nilai_kuis_resmi !== null ? s.nilai_kuis_resmi : '-'}
                    </td>
                    <td className="py-3 px-2 text-center">
                      <span className="font-semibold text-neutral-900">{s.total_petunjuk}</span>
                      <span className="block text-[10px] text-neutral-600">
                        T1:{s.petunjuk_t1} T2:{s.petunjuk_t2} T3:{s.petunjuk_t3}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-center font-semibold text-neutral-900">
                      {s.jumlah_dibantu}
                    </td>
                    <td className="py-3 px-2 text-center">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-900">
                        <BookOpen className="w-3.5 h-3.5 text-neutral-900" />
                        {s.materi_dibaca}/{s.materi_total}
                      </span>
                    </td>
                    <td className="py-3 pl-2 text-right">
                      <Link
                        href={`/guru/siswa/${s.siswa_id}`}
                        className="min-h-[44px] px-3 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-900 hover:text-white text-neutral-900 text-xs font-bold inline-flex items-center gap-1 transition-colors"
                      >
                        <span>Detail</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
