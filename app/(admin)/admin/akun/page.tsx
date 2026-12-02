'use client';

import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  KeyRound,
  Upload,
  UserPlus,
  Users,
} from 'lucide-react';

interface AkunRow {
  id: string;
  username: string;
  nama: string;
  peran: 'siswa' | 'guru' | 'peneliti_validator';
  kelas_id: string | null;
  kelas_nama: string | null;
  is_active: boolean;
}

interface KelasOption {
  id: string;
  nama: string;
  tahun_ajaran: string;
}

export default function KelolaAkunPage() {
  const [akun, setAkun] = useState<AkunRow[]>([]);
  const [kelasList, setKelasList] = useState<KelasOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [pesan, setPesan] = useState<{ tipe: 'sukses' | 'galat'; teks: string } | null>(null);

  // Buat satu akun
  const [namaBaru, setNamaBaru] = useState('');
  const [peranBaru, setPeranBaru] = useState<'siswa' | 'guru' | 'peneliti_validator'>('siswa');
  const [kelasBaru, setKelasBaru] = useState('');
  const [usernameBaru, setUsernameBaru] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Buat massal
  const [fileMassal, setFileMassal] = useState<File | null>(null);
  const [massalLoading, setMassalLoading] = useState(false);

  const muatAkun = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/akun', { cache: 'no-store' });
      const json = await res.json();
      if (res.ok && json.ok) {
        setAkun(json.data.akun || []);
        setKelasList(json.data.kelas || []);
        if (!kelasBaru && json.data.kelas?.[0]?.id) {
          setKelasBaru(json.data.kelas[0].id);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    muatAkun();
  }, []);

  const handleBuatSatu = async (e: React.FormEvent) => {
    e.preventDefault();
    setPesan(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/akun', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nama: namaBaru,
          peran: peranBaru,
          kelas_id: peranBaru === 'siswa' ? kelasBaru : kelasBaru || null,
          username: usernameBaru.trim() || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setPesan({ tipe: 'galat', teks: json?.error?.pesan || 'Gagal membuat akun.' });
        return;
      }
      setPesan({
        tipe: 'sukses',
        teks: `Akun @${json.data.username} berhasil dibuat. Kata sandi awal: ${json.data.password_awal} (catat sekarang, tidak disimpan di server).`,
      });
      setNamaBaru('');
      setUsernameBaru('');
      await muatAkun();
    } finally {
      setSubmitting(false);
    }
  };

  const handleMassal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileMassal) return;
    setPesan(null);
    setMassalLoading(true);
    try {
      const fd = new FormData();
      fd.append('file', fileMassal);
      const res = await fetch('/api/admin/akun/massal', {
        method: 'POST',
        body: fd,
      });
      if (!res.ok) {
        const errJson = await res.json().catch(() => null);
        setPesan({ tipe: 'galat', teks: errJson?.error?.pesan || 'Gagal memproses akun massal.' });
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'kredensial-akun-tapak-pikir.xlsx';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setFileMassal(null);
      setPesan({
        tipe: 'sukses',
        teks: 'Pembuatan akun massal selesai. File Excel kredensial telah diunduh.',
      });
      await muatAkun();
    } finally {
      setMassalLoading(false);
    }
  };

  const handleToggleAktif = async (row: AkunRow) => {
    setPesan(null);
    const res = await fetch(`/api/admin/akun/${row.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_active: !row.is_active }),
    });
    const json = await res.json();
    if (!res.ok || !json.ok) {
      setPesan({ tipe: 'galat', teks: json?.error?.pesan || 'Gagal mengubah status akun.' });
      return;
    }
    await muatAkun();
  };

  const handleResetSandi = async (row: AkunRow) => {
    setPesan(null);
    const res = await fetch(`/api/admin/akun/${row.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reset_password: true }),
    });
    const json = await res.json();
    if (!res.ok || !json.ok) {
      setPesan({ tipe: 'galat', teks: json?.error?.pesan || 'Gagal mengatur ulang sandi.' });
      return;
    }
    setPesan({
      tipe: 'sukses',
      teks: `Kata sandi baru untuk @${row.username}: ${json.data.password_baru}`,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-neutral-900">Kelola Akun Pengguna (A-02)</h2>
        <p className="text-xs sm:text-sm text-neutral-600">
          Tidak ada pendaftaran mandiri siswa. Buat akun satuan atau unggah daftar nama (.xlsx/.csv) maksimal 50 baris per kelompok.
        </p>
      </div>

      {pesan && (
        <div
          className={`p-4 rounded-xl border text-sm font-semibold ${
            pesan.tipe === 'sukses'
              ? 'bg-neutral-100 border-neutral-300 text-neutral-900'
              : 'bg-neutral-100 border-neutral-300 text-neutral-900'
          }`}
        >
          {pesan.teks}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form Buat Satu Akun */}
        <form
          onSubmit={handleBuatSatu}
          className="bg-white rounded-2xl border border-neutral-300 p-5 shadow-xs space-y-4"
        >
          <div className="flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-neutral-900" />
            <h3 className="font-bold text-base text-neutral-900">Buat Satu Akun</h3>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-neutral-600 mb-1">
              Nama Lengkap
            </label>
            <input
              type="text"
              required
              value={namaBaru}
              onChange={(e) => setNamaBaru(e.target.value)}
              placeholder="Contoh: Siti Aminah"
              className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-300 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-neutral-600 mb-1">
                Peran
              </label>
              <select
                value={peranBaru}
                onChange={(e) => setPeranBaru(e.target.value as any)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-300 text-sm bg-white"
              >
                <option value="siswa">Siswa</option>
                <option value="guru">Guru</option>
                <option value="peneliti_validator">Peneliti / Validator</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-neutral-600 mb-1">
                Kelas {peranBaru === 'siswa' ? '(Wajib)' : '(Opsional)'}
              </label>
              <select
                value={kelasBaru}
                onChange={(e) => setKelasBaru(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-300 text-sm bg-white"
              >
                {peranBaru !== 'siswa' && <option value="">Tanpa kelas</option>}
                {kelasList.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.nama}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-neutral-600 mb-1">
              Username (Opsional, otomatis bila kosong)
            </label>
            <input
              type="text"
              value={usernameBaru}
              onChange={(e) => setUsernameBaru(e.target.value)}
              placeholder="Contoh: sitiaminah24"
              className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-300 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="min-h-[44px] px-5 py-2 rounded-xl bg-neutral-900 text-white font-bold text-sm inline-flex items-center gap-2 disabled:opacity-50"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{submitting ? 'Membuat...' : 'Buat Akun'}</span>
          </button>
        </form>

        {/* Form Buat Massal */}
        <form
          onSubmit={handleMassal}
          className="bg-white rounded-2xl border border-neutral-300 p-5 shadow-xs space-y-4"
        >
          <div className="flex items-center gap-2">
            <Upload className="w-5 h-5 text-neutral-900" />
            <h3 className="font-bold text-base text-neutral-900">Buat Akun Massal (.xlsx / .csv)</h3>
          </div>
          <p className="text-xs text-neutral-600">
            Kolom wajib: <code>nama</code>, <code>kelas</code>, dan <code>username</code> (opsional). Kata sandi acak 8 karakter dihasilkan sekali dalam file Excel balasan dan tidak disimpan di server.
          </p>

          <input
            type="file"
            accept=".xlsx,.csv"
            onChange={(e) => setFileMassal(e.target.files?.[0] || null)}
            className="block w-full text-sm text-neutral-900 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-neutral-100 file:text-neutral-900"
          />

          <button
            type="submit"
            disabled={!fileMassal || massalLoading}
            className="min-h-[44px] px-5 py-2 rounded-xl bg-neutral-900 text-white font-bold text-sm inline-flex items-center gap-2 disabled:opacity-50"
          >
            <Upload className="w-4 h-4" />
            <span>{massalLoading ? 'Memproses...' : 'Unggah & Unduh Kredensial'}</span>
          </button>
        </form>
      </div>

      {/* Daftar Akun */}
      <section className="bg-white rounded-2xl border border-neutral-300 p-5 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-neutral-900" />
          <h3 className="font-bold text-base text-neutral-900">
            Daftar Akun Terdaftar ({akun.length})
          </h3>
        </div>

        {loading ? (
          <p className="text-sm text-neutral-600">Memuat daftar akun...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-neutral-300 text-xs uppercase text-neutral-600">
                  <th className="py-2.5 pr-3">Nama &amp; Username</th>
                  <th className="py-2.5 px-2">Peran</th>
                  <th className="py-2.5 px-2">Kelas</th>
                  <th className="py-2.5 px-2">Status</th>
                  <th className="py-2.5 pl-2 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {akun.map((row) => (
                  <tr key={row.id}>
                    <td className="py-2.5 pr-3">
                      <div className="font-bold text-neutral-900">{row.nama}</div>
                      <div className="text-xs text-neutral-600">@{row.username}</div>
                    </td>
                    <td className="py-2.5 px-2 capitalize">{row.peran}</td>
                    <td className="py-2.5 px-2">{row.kelas_nama || '-'}</td>
                    <td className="py-2.5 px-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                          row.is_active
                            ? 'bg-neutral-100 text-neutral-900'
                            : 'bg-neutral-100 text-neutral-900'
                        }`}
                      >
                        {row.is_active ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="py-2.5 pl-2 text-right">
                      <div className="inline-flex flex-wrap justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleAktif(row)}
                          className="min-h-[44px] px-3 py-1.5 rounded-xl border border-neutral-300 text-xs font-bold text-neutral-900 hover:bg-neutral-100"
                        >
                          {row.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleResetSandi(row)}
                          className="min-h-[44px] px-3 py-1.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-xs font-bold text-neutral-900 inline-flex items-center gap-1"
                        >
                          <KeyRound className="w-3.5 h-3.5" />
                          <span>Reset Sandi</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
