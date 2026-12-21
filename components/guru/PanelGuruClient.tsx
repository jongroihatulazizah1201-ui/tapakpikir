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
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-muted text-foreground">
        <CheckCircle2 className="w-3 h-3" /> Selesai
      </span>
    );
  }
  if (status === 'berlangsung') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-muted text-foreground">
        <Clock className="w-3 h-3 text-foreground" /> Proses
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-muted text-muted-foreground">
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
  const [tabMobile, setTabMobile] = useState<'ringkasan' | 'siswa' | 'sesi'>('ringkasan');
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
    <div className="space-y-4 md:space-y-6">
      {/* Bar Kontrol Atas: Ringkas 1 baris di Mobile, Lengkap di Desktop */}
      <section className="md:bg-card md:rounded-lg md:border md:border-border md:p-5 md:shadow-xs md:space-y-3">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 md:gap-4">
          <div className="space-y-1">
            <label htmlFor="pilih-kelas" className="hidden md:block text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Kelas Aktif
            </label>
            <div className="flex items-center gap-2">
              <select
                id="pilih-kelas"
                value={kelasId}
                onChange={(e) => gantiKelas(e.target.value)}
                aria-label="Pilih kelas aktif"
                className="flex-1 min-w-0 min-h-[44px] px-3 py-2 rounded-lg border border-border bg-card text-foreground font-bold text-sm focus:outline-none focus:ring-2 focus:ring-ring"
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
                className="min-h-[44px] min-w-[44px] px-3 py-2 rounded-lg border border-border bg-card hover:bg-muted text-foreground text-sm font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 disabled:opacity-50"
                title="Muat ulang sekarang"
                aria-label="Muat ulang data kelas"
              >
                <RefreshCw className={`w-4 h-4 ${memuat ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">Muat Ulang</span>
              </button>
            </div>
            {terakhirMuat && (
              <p className="hidden md:block text-[11px] text-muted-foreground">
                Pembaruan otomatis 30d · Terakhir: {terakhirMuat}
              </p>
            )}
          </div>

          <div className="hidden md:flex md:flex-wrap items-center gap-2.5">
            {/* G-04 Sakelar Sesi Belajar (Desktop) */}
            {kelasAktif && (
              <button
                type="button"
                onClick={toggleSesi}
                disabled={ubahSesiLoading}
                data-testid="toggle-sesi-belajar"
                className={`min-h-[44px] px-4 py-2 rounded-md font-bold text-sm inline-flex items-center justify-center gap-1.5 transition-colors ${
                  kelasAktif.sesi_terbuka
                    ? 'bg-secondary text-secondary-foreground hover:opacity-90'
                    : 'bg-muted text-foreground hover:bg-muted/80 border border-border'
                }`}
              >
                {kelasAktif.sesi_terbuka ? (
                  <>
                    <Unlock className="w-4 h-4 shrink-0" />
                    <span>Sesi Dibuka</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4 shrink-0" />
                    <span>Sesi Ditutup</span>
                  </>
                )}
              </button>
            )}

            {/* G-05 Unduh Ringkasan Kelas (Desktop) */}
            <button
              type="button"
              onClick={unduhRingkasan}
              disabled={!kelasId || statusUnduh === 'mengunduh'}
              className="min-h-[44px] px-4 py-2 rounded-md bg-primary hover:opacity-90 text-primary-foreground font-bold text-sm inline-flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>
                {statusUnduh === 'mengunduh'
                  ? 'Mengunduh...'
                  : statusUnduh === 'sukses'
                  ? 'Terunduh'
                  : 'Unduh (.xlsx)'}
              </span>
            </button>
          </div>
        </div>

        {pesanGalat && (
          <div className="p-3 rounded-md bg-muted border border-border text-foreground text-sm font-medium">
            {pesanGalat}
          </div>
        )}
      </section>

      {/* Tab Pemisah Fitur Khusus Android / Mobile */}
      <div
        role="tablist"
        aria-label="Bagian panel guru"
        className="md:hidden grid grid-cols-3 gap-1.5 bg-card p-1.5 rounded-lg border border-border"
      >
        {(
          [
            ['ringkasan', 'Ringkasan'],
            ['siswa', `Siswa (${daftarSiswa.length})`],
            ['sesi', 'Sesi & Unduh'],
          ] as const
        ).map(([kode, label]) => (
          <button
            key={kode}
            type="button"
            role="tab"
            aria-selected={tabMobile === kode}
            onClick={() => setTabMobile(kode)}
            className={`min-h-[44px] px-2 py-1.5 rounded-md text-xs font-bold transition-colors ${
              tabMobile === kode
                ? 'bg-primary text-primary-foreground'
                : 'text-foreground hover:bg-muted'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tab Sesi & Unduh khusus Mobile */}
      {tabMobile === 'sesi' && (
        <section className="md:hidden space-y-3">
          {kelasAktif && (
            <div className="bg-card rounded-lg border border-border p-4 space-y-3">
              <div>
                <h2 className="text-sm font-bold text-foreground">Kontrol Sesi Belajar</h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Buka atau tutup akses belajar siswa untuk {kelasAktif.nama}.
                </p>
              </div>
              <button
                type="button"
                onClick={toggleSesi}
                disabled={ubahSesiLoading}
                className={`w-full min-h-[48px] px-4 py-2 rounded-md font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors ${
                  kelasAktif.sesi_terbuka
                    ? 'bg-secondary text-secondary-foreground hover:opacity-90'
                    : 'bg-muted text-foreground hover:bg-muted/80 border border-border'
                }`}
              >
                {kelasAktif.sesi_terbuka ? (
                  <>
                    <Unlock className="w-4 h-4" />
                    <span>Sesi Dibuka — Ketuk untuk Tutup</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Sesi Ditutup — Ketuk untuk Buka</span>
                  </>
                )}
              </button>
            </div>
          )}

          <div className="bg-card rounded-lg border border-border p-4 space-y-3">
            <div>
              <h2 className="text-sm font-bold text-foreground">Unduh Ringkasan Kelas</h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Simpan rekap nilai dan progres siswa dalam format Excel (.xlsx).
              </p>
            </div>
            <button
              type="button"
              onClick={unduhRingkasan}
              disabled={!kelasId || statusUnduh === 'mengunduh'}
              className="w-full min-h-[48px] px-4 py-2 rounded-md bg-primary hover:opacity-90 text-primary-foreground font-bold text-sm inline-flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              <span>
                {statusUnduh === 'mengunduh'
                  ? 'Mengunduh...'
                  : statusUnduh === 'sukses'
                  ? 'Berhasil Diunduh (.xlsx)'
                  : 'Unduh Ringkasan (.xlsx)'}
              </span>
            </button>
          </div>
        </section>
      )}

      {/* Kartu Ringkas Statistik Kelas */}
      <section
        className={`${
          tabMobile === 'ringkasan' ? 'grid' : 'hidden md:grid'
        } grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4`}
      >
        <div className="bg-card rounded-lg border border-border p-4 shadow-xs">
          <div className="flex items-center justify-between text-muted-foreground text-xs font-bold uppercase">
            <span>Total Siswa</span>
            <Users className="w-4 h-4 text-foreground" />
          </div>
          <div className="text-2xl font-extrabold text-foreground mt-1">{daftarSiswa.length}</div>
        </div>

        <div className="bg-card rounded-lg border border-border p-4 shadow-xs">
          <div className="flex items-center justify-between text-muted-foreground text-xs font-bold uppercase">
            <span>Siswa Macet</span>
            <AlertTriangle className="w-4 h-4 text-muted-foreground" />
          </div>
          <div className="text-2xl font-extrabold text-foreground mt-1">{jumlahMacet}</div>
          <div className="text-[11px] text-muted-foreground">Salah ≥ 3 di aktivitas aktif</div>
        </div>

        <div className="bg-card rounded-lg border border-border p-4 shadow-xs">
          <div className="flex items-center justify-between text-muted-foreground text-xs font-bold uppercase">
            <span>Selesai Kuis</span>
            <CheckCircle2 className="w-4 h-4 text-muted-foreground" />
          </div>
          <div className="text-2xl font-extrabold text-foreground mt-1">
            {jumlahSelesaiKuis}
          </div>
        </div>

        <div className="bg-card rounded-lg border border-border p-4 shadow-xs">
          <div className="flex items-center justify-between text-muted-foreground text-xs font-bold uppercase">
            <span>Total Petunjuk</span>
            <HelpCircle className="w-4 h-4 text-muted-foreground" />
          </div>
          <div className="text-2xl font-extrabold text-foreground mt-1">
            {daftarSiswa.reduce((acc, s) => acc + s.total_petunjuk, 0)}
          </div>
        </div>
      </section>

      {/* Filter & Pencarian G-01 */}
      <section
        className={`${
          tabMobile === 'siswa' ? 'block' : 'hidden md:block'
        } md:bg-card md:rounded-lg md:border md:border-border md:p-5 md:shadow-xs space-y-3 md:space-y-4`}
      >
        <div className="flex flex-col-reverse md:flex-row md:items-center justify-between gap-2.5 md:gap-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-0.5 md:pb-0 md:flex-wrap">
            {(
              [
                ['semua', 'Semua'],
                ['macet', `Macet (${jumlahMacet})`],
                ['dibantu', 'Dibantu'],
                ['belum_kuis', 'Belum Kuis'],
              ] as const
            ).map(([kode, label]) => (
              <button
                key={kode}
                type="button"
                onClick={() => setFilter(kode)}
                className={`min-h-[38px] md:min-h-[44px] px-3.5 py-1.5 md:py-2 rounded-full md:rounded-md text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-colors border ${
                  filter === kode
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-card md:bg-muted text-foreground border-border hover:bg-muted/80'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 text-muted-foreground/70 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={cari}
              onChange={(e) => setCari(e.target.value)}
              placeholder="Cari nama atau username..."
              className="w-full min-h-[44px] pl-9 pr-3 py-2 rounded-lg md:rounded-md border border-border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        </div>

        {/* Kartu Mobile (Android / Layar Kecil) */}
        <div className="md:hidden space-y-3">
          {siswaTersaring.length === 0 ? (
            <div className="py-8 text-center text-sm text-muted-foreground">
              Tidak ada siswa yang sesuai dengan filter.
            </div>
          ) : (
            siswaTersaring.map((s) => (
              <div
                key={s.siswa_id}
                className="rounded-lg border border-border bg-card p-3.5 space-y-3 shadow-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-bold text-foreground flex flex-wrap items-center gap-1.5">
                      <span className="truncate">{s.nama}</span>
                      {s.macet && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-muted text-foreground border border-border">
                          <AlertTriangle className="w-3 h-3" /> Macet
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {s.no_absen !== null && s.no_absen !== undefined
                        ? `Absen ${String(s.no_absen).padStart(2, '0')} · @${s.username}`
                        : `@${s.username}`}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-[11px] uppercase text-muted-foreground font-semibold">
                      Kuis
                    </div>
                    <div className="text-base font-extrabold text-foreground">
                      {s.nilai_kuis_resmi !== null ? s.nilai_kuis_resmi : '-'}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-md bg-card border border-border p-1.5 space-y-1">
                    <div className="text-[10px] font-bold uppercase text-muted-foreground">
                      Misi 1
                    </div>
                    {labelStatusMisi(s.misi1_status)}
                  </div>
                  <div className="rounded-md bg-card border border-border p-1.5 space-y-1">
                    <div className="text-[10px] font-bold uppercase text-muted-foreground">
                      Misi 2
                    </div>
                    {labelStatusMisi(s.misi2_status)}
                  </div>
                  <div className="rounded-md bg-card border border-border p-1.5 space-y-1">
                    <div className="text-[10px] font-bold uppercase text-muted-foreground">
                      Misi 3
                    </div>
                    {labelStatusMisi(s.misi3_status)}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs text-muted-foreground bg-card rounded-md border border-border px-3 py-2">
                  <div>
                    <span className="block text-[10px] uppercase">Petunjuk</span>
                    <span className="font-bold text-foreground">{s.total_petunjuk}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] uppercase">Dibantu</span>
                    <span className="font-bold text-foreground">{s.jumlah_dibantu}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] uppercase">Materi</span>
                    <span className="font-bold text-foreground">
                      {s.materi_dibaca}/{s.materi_total}
                    </span>
                  </div>
                </div>

                <Link
                  href={`/guru/siswa/${s.siswa_id}`}
                  className="w-full min-h-[44px] px-3 py-2 rounded-md bg-muted hover:bg-primary hover:text-primary-foreground text-foreground text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>Lihat Detail Siswa</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))
          )}
        </div>

        {/* Tabel Desktop */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-border text-xs uppercase text-muted-foreground">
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
            <tbody className="divide-y divide-border">
              {siswaTersaring.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-muted-foreground">
                    Tidak ada siswa yang sesuai dengan filter.
                  </td>
                </tr>
              ) : (
                siswaTersaring.map((s) => (
                  <tr key={s.siswa_id} className="hover:bg-muted">
                    <td className="py-3 pr-3">
                      <div className="font-bold text-foreground flex items-center gap-2">
                        <span>{s.nama}</span>
                        {s.macet && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-muted text-foreground border border-border">
                            <AlertTriangle className="w-3 h-3" /> Macet
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground">
                      {s.no_absen !== null && s.no_absen !== undefined
                        ? `Absen ${String(s.no_absen).padStart(2, '0')} · @${s.username}`
                        : `@${s.username}`}
                    </div>
                    </td>
                    <td className="py-3 px-2">{labelStatusMisi(s.misi1_status)}</td>
                    <td className="py-3 px-2">{labelStatusMisi(s.misi2_status)}</td>
                    <td className="py-3 px-2">{labelStatusMisi(s.misi3_status)}</td>
                    <td className="py-3 px-2 text-center font-bold text-foreground">
                      {s.nilai_kuis_resmi !== null ? s.nilai_kuis_resmi : '-'}
                    </td>
                    <td className="py-3 px-2 text-center">
                      <span className="font-semibold text-foreground">{s.total_petunjuk}</span>
                      <span className="block text-[10px] text-muted-foreground">
                        T1:{s.petunjuk_t1} T2:{s.petunjuk_t2} T3:{s.petunjuk_t3}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-center font-semibold text-foreground">
                      {s.jumlah_dibantu}
                    </td>
                    <td className="py-3 px-2 text-center">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-foreground">
                        <BookOpen className="w-3.5 h-3.5 text-foreground" />
                        {s.materi_dibaca}/{s.materi_total}
                      </span>
                    </td>
                    <td className="py-3 pl-2 text-right">
                      <Link
                        href={`/guru/siswa/${s.siswa_id}`}
                        className="min-h-[44px] px-3 py-2 rounded-md bg-muted hover:bg-primary hover:text-white text-foreground text-xs font-bold inline-flex items-center gap-1 transition-colors"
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
