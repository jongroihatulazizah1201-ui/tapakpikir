'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Lock, Save, ShieldCheck } from 'lucide-react';

interface MisiRow {
  id: string;
  nomor: number;
  judul: string;
  konteks_masalah: string;
  terbit: boolean;
}

interface FaseRow {
  id: string;
  misi_id: string;
  nomor: number;
  jenis: string;
}

interface AktivitasRow {
  id: string;
  fase_id: string;
  urutan: number;
  jenis: string;
  konten: Record<string, any>;
  terbit: boolean;
  sudah_ada_respons: boolean;
}

interface PetunjukRow {
  aktivitas_id: string;
  tingkat: number;
  isi: string;
}

export default function KelolaKontenPage() {
  const [misiList, setMisiList] = useState<MisiRow[]>([]);
  const [faseList, setFaseList] = useState<FaseRow[]>([]);
  const [aktivitasList, setAktivitasList] = useState<AktivitasRow[]>([]);
  const [petunjukList, setPetunjukList] = useState<PetunjukRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [pesan, setPesan] = useState<{ tipe: 'sukses' | 'galat'; teks: string } | null>(null);
  const [hasilPeriksa, setHasilPeriksa] = useState<{
    lolos: boolean;
    galat: Array<{ kode: string; lokasi: string; pesan: string }>;
    peringatan: Array<{ kode: string; lokasi: string; pesan: string }>;
  } | null>(null);
  const [memeriksa, setMemeriksa] = useState(false);

  const muatKonten = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/konten', { cache: 'no-store' });
      const json = await res.json();
      if (res.ok && json.ok) {
        setMisiList(json.data.misi || []);
        setFaseList(json.data.fase || []);
        setAktivitasList(json.data.aktivitas || []);
        setPetunjukList(json.data.petunjuk || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    muatKonten();
  }, []);

  const simpanMisi = async (m: MisiRow) => {
    setPesan(null);
    const res = await fetch(`/api/admin/konten/misi/${m.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        judul: m.judul,
        konteks_masalah: m.konteks_masalah,
        terbit: m.terbit,
      }),
    });
    const json = await res.json();
    if (!res.ok || !json.ok) {
      setPesan({ tipe: 'galat', teks: json?.error?.pesan || 'Gagal menyimpan misi.' });
      return;
    }
    setPesan({ tipe: 'sukses', teks: `Misi ${m.nomor} berhasil diperbarui.` });
  };

  const simpanPetunjuk = async (p: PetunjukRow) => {
    setPesan(null);
    const res = await fetch(`/api/admin/konten/petunjuk/${p.aktivitas_id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tingkat: p.tingkat, isi: p.isi }),
    });
    const json = await res.json();
    if (!res.ok || !json.ok) {
      setPesan({ tipe: 'galat', teks: json?.error?.pesan || 'Gagal menyimpan petunjuk.' });
      return;
    }
    setPesan({ tipe: 'sukses', teks: `Petunjuk T${p.tingkat} berhasil diperbarui.` });
  };

  const jalankanPeriksa = async () => {
    setMemeriksa(true);
    setPesan(null);
    try {
      const res = await fetch('/api/admin/konten/periksa', { method: 'POST' });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setPesan({ tipe: 'galat', teks: json?.error?.pesan || 'Gagal memeriksa konten.' });
        return;
      }
      setHasilPeriksa(json.data);
    } finally {
      setMemeriksa(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-neutral-900">Kelola Konten Misi (A-03)</h2>
          <p className="text-xs sm:text-sm text-neutral-600">
            Ubah konteks masalah misi, status terbit, dan petunjuk T1–T3. Aktivitas yang sudah memiliki respons siswa dikunci otomatis oleh trigger database.
          </p>
        </div>

        <button
          type="button"
          onClick={jalankanPeriksa}
          disabled={memeriksa}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-900 text-white text-sm font-bold inline-flex items-center gap-2 disabled:opacity-50"
        >
          <ShieldCheck className="w-4 h-4 text-neutral-900" />
          <span>{memeriksa ? 'Memeriksa...' : 'Periksa Sebelum Terbit'}</span>
        </button>
      </div>

      {hasilPeriksa && (
        <div
          className={`p-4 rounded-xl border text-sm space-y-2 ${
            hasilPeriksa.lolos
              ? 'bg-neutral-100 border-neutral-300 text-neutral-900'
              : 'bg-neutral-100 border-neutral-300 text-neutral-900'
          }`}
        >
          <div className="font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {hasilPeriksa.lolos
                ? 'Pemeriksaan Konten Lolos (Siap Terbit)'
                : `Ditemukan ${hasilPeriksa.galat.length} galat sebelum terbit`}
            </span>
          </div>
          {hasilPeriksa.galat.map((g, i) => (
            <div key={i} className="text-xs">
              • [{g.lokasi}] {g.pesan}
            </div>
          ))}
          {hasilPeriksa.peringatan.map((p, i) => (
            <div key={i} className="text-xs text-neutral-900">
              ⚠ [{p.lokasi}] {p.pesan}
            </div>
          ))}
        </div>
      )}

      {pesan && (
        <div
          className={`p-3.5 rounded-xl border text-sm font-semibold ${
            pesan.tipe === 'sukses'
              ? 'bg-neutral-100 border-neutral-300 text-neutral-900'
              : 'bg-neutral-100 border-neutral-300 text-neutral-900'
          }`}
        >
          {pesan.teks}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-neutral-600">Memuat konten...</p>
      ) : (
        <div className="space-y-6">
          {misiList.map((m) => {
            const faseMisi = faseList.filter((f) => f.misi_id === m.id);
            return (
              <section
                key={m.id}
                className="bg-white rounded-2xl border border-neutral-300 p-5 shadow-xs space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-bold text-base text-neutral-900">Misi {m.nomor}</h3>
                  <label className="inline-flex items-center gap-2 text-sm font-semibold">
                    <input
                      type="checkbox"
                      checked={m.terbit}
                      onChange={(e) =>
                        setMisiList((prev) =>
                          prev.map((row) =>
                            row.id === m.id ? { ...row, terbit: e.target.checked } : row
                          )
                        )
                      }
                    />
                    <span>Terbitkan Misi</span>
                  </label>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold uppercase text-neutral-600 mb-1">
                      Judul Misi
                    </label>
                    <input
                      type="text"
                      value={m.judul}
                      onChange={(e) =>
                        setMisiList((prev) =>
                          prev.map((row) =>
                            row.id === m.id ? { ...row, judul: e.target.value } : row
                          )
                        )
                      }
                      className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-neutral-600 mb-1">
                      Konteks Masalah
                    </label>
                    <textarea
                      rows={2}
                      value={m.konteks_masalah}
                      onChange={(e) =>
                        setMisiList((prev) =>
                          prev.map((row) =>
                            row.id === m.id
                              ? { ...row, konteks_masalah: e.target.value }
                              : row
                          )
                        )
                      }
                      className="w-full p-3 rounded-xl border border-neutral-300 text-sm"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => simpanMisi(m)}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-neutral-900 text-white text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <Save className="w-4 h-4" /> Simpan Misi {m.nomor}
                  </button>
                </div>

                <div className="pt-3 border-t border-neutral-300 space-y-3">
                  <div className="text-xs font-bold uppercase text-neutral-600">
                    Aktivitas &amp; Petunjuk T1–T3
                  </div>
                  {faseMisi.map((f) => {
                    const akts = aktivitasList.filter((a) => a.fase_id === f.id);
                    return akts.map((a) => {
                      const pts = petunjukList.filter((p) => p.aktivitas_id === a.id);
                      return (
                        <div
                          key={a.id}
                          className="p-3.5 rounded-xl bg-neutral-100 border border-neutral-300 space-y-2.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-bold text-sm text-neutral-900">
                              M{m.nomor}-F{f.nomor}-A{a.urutan} ({a.jenis})
                            </span>
                            {a.sudah_ada_respons && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-neutral-100 text-neutral-900">
                                <Lock className="w-3 h-3" /> Terkunci (Ada Respons)
                              </span>
                            )}
                          </div>

                          <div className="space-y-2">
                            {pts.map((pt) => (
                              <div key={`${pt.aktivitas_id}-${pt.tingkat}`} className="flex gap-2">
                                <span className="min-w-[32px] font-bold text-xs text-neutral-600 pt-2.5">
                                  T{pt.tingkat}
                                </span>
                                <input
                                  type="text"
                                  value={pt.isi}
                                  onChange={(e) =>
                                    setPetunjukList((prev) =>
                                      prev.map((row) =>
                                        row.aktivitas_id === pt.aktivitas_id &&
                                        row.tingkat === pt.tingkat
                                          ? { ...row, isi: e.target.value }
                                          : row
                                      )
                                    )
                                  }
                                  className="flex-1 min-h-[44px] px-3 rounded-xl border border-neutral-300 bg-white text-xs sm:text-sm"
                                />
                                <button
                                  type="button"
                                  onClick={() => simpanPetunjuk(pt)}
                                  className="min-h-[44px] px-3 rounded-xl bg-white border border-neutral-300 hover:bg-neutral-100 text-xs font-bold text-neutral-900"
                                >
                                  Simpan
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    });
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
