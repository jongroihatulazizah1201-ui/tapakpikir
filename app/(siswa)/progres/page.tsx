'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  BarChart3,
  CheckCircle2,
  AlertTriangle,
  Award,
  BookOpen,
  ArrowRight,
  HelpCircle,
  Sparkles,
  FileText,
  Star,
  RefreshCw,
  Layers,
  Cpu,
  Workflow,
  Search,
  Bug,
  ShieldAlert,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TpBadge, TpCard, TpProgressBar } from '@/components/ui/tp-components';

interface CTItem {
  komponen: 'dekomposisi' | 'pengenalan_pola' | 'abstraksi' | 'desain_algoritma' | 'debugging';
  tuntas: number;
  total: number;
  persentase: number;
}

interface AktivitasDibantu {
  id: string;
  urutan: number;
  jenis: string;
  komponen_ct: string;
  misi_nomor: number;
  misi_judul: string;
  fase_nomor: number;
  jumlah_salah: number;
  tingkat_tertinggi: number;
}

interface RefleksiItem {
  misi_id: string;
  misi_nomor: number;
  misi_judul: string;
  rating_keyakinan: number;
  catatan_refleksi: string;
  diisi_pada: string;
}

interface ProgresData {
  ringkasan_ct: CTItem[];
  aktivitas_dibantu: AktivitasDibantu[];
  refleksi_misi: RefleksiItem[];
  kuis_terakhir: {
    ada: boolean;
    percobaan_id?: string;
    resmi?: boolean;
    nilai?: number;
    nilai_resmi?: number | null;
    nilai_latihan_terbaik?: number | null;
    total_percobaan?: number;
    komponen_terlemah?: string | null;
  };
  ringkasan_umum: {
    materi_selesai: number;
    total_materi: number;
    misi_selesai: number;
    total_misi: number;
    persentase_total: number;
  };
}

const META_CT: Record<
  string,
  { nama: string; deskripsi: string; ikon: any; warna: string; bg: string }
> = {
  dekomposisi: {
    nama: 'Dekomposisi',
    deskripsi: 'Memilah masalah dan komponen gaya serta luas permukaan',
    ikon: Layers,
    warna: 'text-blue-600',
    bg: 'bg-blue-50 border-blue-200',
  },
  abstraksi: {
    nama: 'Abstraksi',
    deskripsi: 'Menyaring data penting dan mengabaikan variabel tidak relevan',
    ikon: Cpu,
    warna: 'text-purple-600',
    bg: 'bg-purple-50 border-purple-200',
  },
  pengenalan_pola: {
    nama: 'Pengenalan Pola',
    deskripsi: 'Menganalisis hubungan gaya dan luas terhadap besar tekanan',
    ikon: Search,
    warna: 'text-emerald-600',
    bg: 'bg-emerald-50 border-emerald-200',
  },
  desain_algoritma: {
    nama: 'Desain Algoritma',
    deskripsi: 'Menyusun urutan prosedur perhitungan rumus P = F / A',
    ikon: Workflow,
    warna: 'text-amber-600',
    bg: 'bg-amber-50 border-amber-200',
  },
  debugging: {
    nama: 'Debugging & Evaluasi',
    deskripsi: 'Menemukan kekeliruan langkah atau konversi satuan dan memperbaikinya',
    ikon: Bug,
    warna: 'text-rose-600',
    bg: 'bg-rose-50 border-rose-200',
  },
};

export default function ProgresSayaPage() {
  const [data, setData] = useState<ProgresData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function muatProgres() {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch('/api/progres');
      const json = await res.json();
      if (json.ok && json.data) {
        setData(json.data);
      } else {
        setError(json.error?.pesan || 'Gagal memuat ringkasan progres belajar.');
      }
    } catch (e: any) {
      console.error(e);
      setError('Terjadi kendala koneksi saat mengambil data progres.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    muatProgres();
  }, []);

  if (loading) {
    return (
      <div className="max-w-md mx-auto space-y-4 pb-16 animate-pulse">
        <div className="h-24 bg-slate-200 rounded-2xl w-full" />
        <div className="h-44 bg-slate-200 rounded-2xl w-full" />
        <div className="h-60 bg-slate-200 rounded-2xl w-full" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <TpCard variant="misi" className="text-center space-y-4 my-6">
        <AlertTriangle className="w-8 h-8 text-primary mx-auto" aria-hidden="true" />
        <p className="text-[16px] text-ink font-bold">{error || 'Data progres belum tersedia.'}</p>
        <Button type="button" variant="utama" onClick={muatProgres} className="w-full">
          Coba Lagi
        </Button>
      </TpCard>
    );
  }

  const ringkasan_ct = data.ringkasan_ct || [];
  const aktivitas_dibantu = data.aktivitas_dibantu || [];
  const refleksi_misi = data.refleksi_misi || [];
  const kuis_terakhir = data.kuis_terakhir || { ada: false };
  const ringkasan_umum = data.ringkasan_umum || {
    materi_selesai: 0,
    total_materi: 5,
    misi_selesai: 0,
    total_misi: 3,
    persentase_total: 0,
  };

  return (
    <div className="space-y-5 pb-6">
      {/* Header Progres Belajar */}
      <TpCard variant="hero" className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[14px] font-extrabold px-3 py-1 rounded-pill bg-accent text-ink border-2 border-bg">
            Progres Belajar
          </span>
          <span className="font-display text-[24px] font-extrabold text-bg">
            {ringkasan_umum.persentase_total}%
          </span>
        </div>
        <h2 className="font-display text-[24px] leading-[30px] font-extrabold text-bg">
          Capaian Berpikir Komputasional
        </h2>
        <p className="text-[15px] leading-[22px] text-bg/90 font-semibold">
          Lihat kemajuan belajarmu dari materi, misi, sampai kuis akhir.
        </p>
      </TpCard>

      {/* Lencana Pencapaian (DESIGN.md 3.7) */}
      <TpCard variant="misi" className="space-y-4">
        <h3 className="font-display text-[20px] font-extrabold text-secondary">
          Lencana Kamu
        </h3>
        <div className="grid grid-cols-3 gap-3">
          <TpBadge
            nama="Pembaca Tekanan"
            terbuka={ringkasan_umum.materi_selesai >= ringkasan_umum.total_materi}
          />
          <TpBadge
            nama="Penjelajah Misi"
            terbuka={ringkasan_umum.misi_selesai >= 1}
          />
          <TpBadge
            nama="Penuntas Kuis"
            terbuka={Boolean(kuis_terakhir?.ada)}
          />
        </div>
      </TpCard>

      {/* Ringkasan Status Kurikulum */}
      <TpCard variant="misi" className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[16px] font-extrabold text-ink">Ketuntasan Misi</span>
          <span className="text-[15px] font-extrabold text-secondary">
            {ringkasan_umum.misi_selesai} dari {ringkasan_umum.total_misi} Misi
          </span>
        </div>
        <TpProgressBar
          nilai={ringkasan_umum.persentase_total}
          keterangan={`${ringkasan_umum.materi_selesai} dari ${ringkasan_umum.total_materi} bagian materi selesai`}
        />
      </TpCard>

      {/* 5 Komponen Computational Thinking (FR-20, FR-23) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">Kompetensi 5 Elemen CT</h3>
            <p className="text-[11px] text-slate-500">Berdasarkan penyelesaian aktivitas di Misi 1–3</p>
          </div>
          <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
            <BarChart3 className="w-4 h-4" />
          </div>
        </div>

        <div className="space-y-3 pt-1">
          {ringkasan_ct.map((item) => {
            const meta = META_CT[item.komponen] || {
              nama: item.komponen,
              deskripsi: '',
              ikon: Cpu,
              warna: 'text-blue-600',
              bg: 'bg-blue-50 border-blue-200',
            };
            const Ikon = meta.ikon;
            const isLemah = kuis_terakhir?.komponen_terlemah === item.komponen;

            return (
              <div key={item.komponen} className="p-3 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center border ${meta.bg}`}>
                      <Ikon className={`w-4 h-4 ${meta.warna}`} />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h4 className="text-xs font-bold text-slate-900">{meta.nama}</h4>
                        {isLemah && (
                          <span className="text-[9px] font-bold text-amber-700 bg-amber-100 px-1.5 py-0.2 rounded-sm border border-amber-300">
                            Perlu Latihan
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-500 leading-tight">{meta.deskripsi}</p>
                    </div>
                  </div>
                  <span className="text-xs font-black text-slate-800">{item.persentase}%</span>
                </div>

                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      item.persentase >= 80 ? 'bg-emerald-500' : item.persentase >= 50 ? 'bg-blue-500' : 'bg-amber-500'
                    }`}
                    style={{ width: `${item.persentase}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>{item.tuntas} tuntas dari {item.total} aktivitas</span>
                  <span>{item.persentase >= 80 ? 'Sangat Baik' : item.persentase >= 50 ? 'Berkembang' : 'Dasar'}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bagian yang Dibantu (Scaffolding Assistance Tracker) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">Bagian yang Membutuhkan Bantuan</h3>
            <p className="text-[11px] text-slate-500">Aktivitas yang tuntas lewat pembahasan scaffolding (status dibantu)</p>
          </div>
          <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
            <ShieldAlert className="w-4 h-4" />
          </div>
        </div>

        {aktivitas_dibantu.length === 0 ? (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-1">
            <CheckCircle2 className="w-6 h-6 text-emerald-600 mx-auto" />
            <h4 className="text-xs font-bold text-emerald-900">Hebat! Kamu Belajar Mandiri</h4>
            <p className="text-[11px] text-emerald-700 leading-relaxed">
              Tidak ada aktivitas yang berstatus &quot;dibantu&quot;. Semua masalah PBL berhasil kamu pecahkan secara mandiri!
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {aktivitas_dibantu.map((akt) => (
              <div
                key={akt.id}
                className="p-3 bg-amber-50/60 border border-amber-200 rounded-xl flex items-center justify-between gap-2"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold text-amber-800 bg-amber-200/80 px-1.5 py-0.2 rounded-sm">
                      Misi {akt.misi_nomor} · Fase {akt.fase_nomor}
                    </span>
                    <span className="text-[10px] text-slate-500 font-medium">({akt.komponen_ct})</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900">{akt.misi_judul}</h4>
                  <p className="text-[10px] text-amber-800">
                    {akt.jumlah_salah} kali salah · Pembahasan petunjuk T{akt.tingkat_tertinggi} terbuka
                  </p>
                </div>
                <Link
                  href={`/misi/${akt.misi_nomor}`}
                  className="px-2.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-[11px] font-bold flex items-center gap-1 min-h-[44px] shrink-0 transition-colors"
                >
                  <span>Lihat</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Ringkasan Refleksi Misi (S-18) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">Ringkasan Refleksi Misi (S-18)</h3>
            <p className="text-[11px] text-slate-500">Catatan metakognitif dan keyakinan pemecahan masalah</p>
          </div>
          <div className="w-7 h-7 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
            <FileText className="w-4 h-4" />
          </div>
        </div>

        {refleksi_misi.length === 0 ? (
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-center space-y-1">
            <HelpCircle className="w-6 h-6 text-slate-400 mx-auto" />
            <p className="text-xs text-slate-500">Belum ada refleksi misi yang tersimpan.</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {refleksi_misi.map((ref) => (
              <div key={ref.misi_id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-blue-700">
                    Misi {ref.misi_nomor}: {ref.misi_judul}
                  </span>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-3.5 h-3.5 ${
                          star <= ref.rating_keyakinan
                            ? 'text-amber-500 fill-amber-500'
                            : 'text-slate-300'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                {ref.catatan_refleksi ? (
                  <p className="text-xs text-slate-700 italic bg-white p-2.5 rounded-lg border border-slate-200 leading-relaxed">
                    &quot;{ref.catatan_refleksi}&quot;
                  </p>
                ) : (
                  <p className="text-[11px] text-slate-400 italic">Tidak ada catatan tambahan tertulis.</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Evaluasi Kuis Akhir (S-20 s.d. S-22) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">Hasil Evaluasi Kuis Akhir</h3>
            <p className="text-[11px] text-slate-500">Data resmi penelitian dan evaluasi latihan</p>
          </div>
          <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
            <Award className="w-4 h-4" />
          </div>
        </div>

        {kuis_terakhir?.ada ? (
          <div className="space-y-3 pt-1">
            <div className="grid grid-cols-2 gap-2">
              <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl space-y-1">
                <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">
                  Nilai Resmi (P-1)
                </span>
                <p className="text-2xl font-black text-blue-700">
                  {kuis_terakhir.nilai_resmi ?? '-'}
                </p>
                <p className="text-[10px] text-blue-600">Percobaan pertama penelitian</p>
              </div>
              <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-1">
                <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">
                  Latihan Terbaik
                </span>
                <p className="text-2xl font-black text-emerald-700">
                  {kuis_terakhir.nilai_latihan_terbaik ?? kuis_terakhir.nilai ?? '-'}
                </p>
                <p className="text-[10px] text-emerald-600">Total {kuis_terakhir.total_percobaan} kali dicoba</p>
              </div>
            </div>

            {kuis_terakhir.komponen_terlemah && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div className="text-[11px] text-amber-900">
                  <span className="font-bold">Rekomendasi Pemulihan:</span> Nilai komponen{' '}
                  <strong>{META_CT[kuis_terakhir.komponen_terlemah]?.nama || kuis_terakhir.komponen_terlemah}</strong>{' '}
                  masih memerlukan penguatan. Buka kembali catatan belajar materi terkait.
                </div>
              </div>
            )}

            <div className="flex gap-2 pt-1">
              {kuis_terakhir.percobaan_id && (
                <Link
                  href={`/kuis/hasil?id=${kuis_terakhir.percobaan_id}`}
                  className="flex-1 py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 min-h-[44px] transition-colors"
                >
                  <FileText className="w-4 h-4 text-slate-600" />
                  <span>Lihat Pembahasan</span>
                </Link>
              )}
              <Link
                href="/kuis"
                className="flex-1 py-2.5 px-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 min-h-[44px] transition-colors shadow-xs"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Ulangi Kuis</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-center space-y-3">
            <p className="text-xs text-slate-600 font-medium leading-relaxed">
              Kamu belum mengerjakan Kuis Akhir. Selesaikan seluruh Misi 1, 2, dan 3 untuk membuka evaluasi kuis akhir.
            </p>
            <Link
              href="/kuis"
              className="inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl min-h-[44px] transition-colors shadow-xs"
            >
              <span>Buka Menu Kuis Akhir</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
