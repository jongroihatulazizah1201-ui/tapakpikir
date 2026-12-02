'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  Award,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  BookOpen,
  RefreshCw,
  ArrowRight,
  FileText,
  BarChart3,
  Layers,
  Cpu,
  Search,
  Workflow,
  Bug,
  HelpCircle,
  Sparkles,
  ExternalLink,
} from 'lucide-react';

interface CTResult {
  komponen: 'dekomposisi' | 'pengenalan_pola' | 'abstraksi' | 'desain_algoritma' | 'debugging';
  jumlah_soal: number;
  jumlah_benar: number;
  persentase: number;
  lemah: boolean;
}

interface SoalHasilItem {
  soal_id: string;
  urutan: number;
  jenis: string;
  komponen_ct: string;
  konten: any;
  jawaban_siswa: any;
  benar: boolean;
  kunci_terungkap: any;
  pembahasan: string;
  catatan_belajar?: {
    id: string;
    miskonsepsi: string;
    penjelasan: string;
    materi?: {
      kode: string;
      judul: string;
    };
  } | null;
}

interface HasilKuisData {
  percobaan_id: string;
  percobaan_ke: number;
  resmi: boolean;
  nilai: number;
  jumlah_benar: number;
  jumlah_soal: number;
  ringkasan_ct: CTResult[];
  mulai_pada: string;
  kirim_pada: string;
  hasil_soal: SoalHasilItem[];
}

const META_CT: Record<
  string,
  { nama: string; ikon: any; warna: string; bg: string }
> = {
  dekomposisi: { nama: 'Dekomposisi', ikon: Layers, warna: 'text-neutral-600', bg: 'bg-neutral-100 border-neutral-300' },
  abstraksi: { nama: 'Abstraksi', ikon: Cpu, warna: 'text-neutral-600', bg: 'bg-neutral-100 border-neutral-300' },
  pengenalan_pola: { nama: 'Pengenalan Pola', ikon: Search, warna: 'text-neutral-600', bg: 'bg-neutral-100 border-neutral-300' },
  desain_algoritma: { nama: 'Desain Algoritma', ikon: Workflow, warna: 'text-neutral-600', bg: 'bg-neutral-100 border-neutral-300' },
  debugging: { nama: 'Debugging', ikon: Bug, warna: 'text-neutral-600', bg: 'bg-neutral-100 border-neutral-300' },
};

function HasilKuisContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const percobaanId = searchParams.get('id');

  const [data, setData] = useState<HasilKuisData | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    async function muatHasil() {
      if (!percobaanId) {
        setErrorMsg('ID percobaan kuis tidak valid.');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setErrorMsg(null);
        const res = await fetch(`/api/kuis/${percobaanId}/hasil`);
        const json = await res.json();

        if (json.ok && json.data) {
          setData(json.data);
        } else {
          setErrorMsg(json.error?.pesan || 'Gagal memuat rincian hasil kuis.');
        }
      } catch (e: any) {
        console.error(e);
        setErrorMsg('Terjadi kendala jaringan saat memuat hasil evaluasi.');
      } finally {
        setLoading(false);
      }
    }

    muatHasil();
  }, [percobaanId]);

  if (loading) {
    return (
      <div className="max-w-md mx-auto space-y-4 pb-16 animate-pulse">
        <div className="h-32 bg-neutral-200 rounded-2xl w-full" />
        <div className="h-44 bg-neutral-200 rounded-2xl w-full" />
        <div className="h-64 bg-neutral-200 rounded-2xl w-full" />
      </div>
    );
  }

  if (errorMsg || !data) {
    return (
      <div className="max-w-md mx-auto p-4 space-y-4">
        <div className="bg-neutral-100 border border-neutral-300 rounded-2xl p-4 text-center space-y-3">
          <AlertTriangle className="w-8 h-8 text-neutral-600 mx-auto" />
          <p className="text-xs text-neutral-900 font-medium">{errorMsg || 'Data hasil kuis tidak ditemukan.'}</p>
          <Link
            href="/kuis"
            className="inline-block px-4 py-2 bg-neutral-900 text-white text-xs font-bold rounded-xl min-h-[44px]"
          >
            Kembali ke Menu Kuis
          </Link>
        </div>
      </div>
    );
  }

  const { nilai, jumlah_benar, jumlah_soal, resmi, percobaan_ke, ringkasan_ct, hasil_soal } = data;

  return (
    <div className="max-w-md mx-auto space-y-4 pb-24">
      {/* Header S-22 */}
      <div className="bg-white rounded-2xl border border-neutral-300 p-4 shadow-xs space-y-1">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-neutral-900 uppercase tracking-wider bg-neutral-100 px-2 py-0.5 rounded-md border border-neutral-300">
            S-22 · Hasil Kuis Akhir
          </span>
          <span
            className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md ${
              resmi
                ? 'bg-neutral-100 text-neutral-900 border border-neutral-300'
                : 'bg-neutral-100 text-neutral-900 border border-neutral-300'
            }`}
          >
            {resmi ? 'Data Resmi Penelitian' : `Mode Latihan (Ke-${percobaan_ke})`}
          </span>
        </div>
        <h2 className="text-lg font-black text-neutral-900 leading-snug">
          Laporan Hasil Evaluasi Mandiri
        </h2>
        <p className="text-xs text-neutral-600 font-medium">
          Nilai dihitung otomatis di server dengan pembulatan ke bawah sesuai rumus BR-11.
        </p>
      </div>

      {/* Hero Skor Kuis */}
      <div className="bg-neutral-100 text-white rounded-2xl p-5 shadow-md space-y-3 text-center">
        <span className="text-xs font-bold uppercase tracking-widest text-neutral-400">
          Skor Akhir Siswa
        </span>
        <div className="flex items-baseline justify-center gap-1">
          <span className="text-5xl font-black tracking-tight">{nilai}</span>
          <span className="text-lg font-bold text-neutral-400">/ 100</span>
        </div>
        <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-xs px-3 py-1.5 rounded-xl text-xs font-semibold text-neutral-400">
          <CheckCircle2 className="w-4 h-4 text-neutral-400" />
          <span>
            Menjawab Benar <strong>{jumlah_benar}</strong> dari <strong>{jumlah_soal}</strong> Soal
          </span>
        </div>
        <p className="text-[11px] text-neutral-400 leading-tight">
          {nilai >= 80
            ? 'Luar biasa! Pemahaman konsep tekanan zat padat Anda sangat baik.'
            : nilai >= 60
            ? 'Bagus! Anda telah menguasai sebagian besar konsep utama.'
            : 'Perlu penguatan! Pelajari kembali materi dan catatan belajar di bawah.'}
        </p>
      </div>

      {/* Ringkasan Capaian per Komponen CT (FR-20) */}
      <div className="bg-white rounded-2xl border border-neutral-300 p-4 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-neutral-900">Analisis Komponen CT (FR-20)</h3>
            <p className="text-[11px] text-neutral-600">Komponen dengan penguasaan terendah ditandai</p>
          </div>
          <div className="w-7 h-7 rounded-lg bg-neutral-100 text-neutral-600 flex items-center justify-center">
            <BarChart3 className="w-4 h-4" />
          </div>
        </div>

        <div className="space-y-2.5 pt-1">
          {ringkasan_ct.map((ct) => {
            const meta = META_CT[ct.komponen] || {
              nama: ct.komponen,
              ikon: HelpCircle,
              warna: 'text-neutral-600',
              bg: 'bg-neutral-100 border-neutral-300',
            };
            const Ikon = meta.ikon;

            return (
              <div
                key={ct.komponen}
                className={`p-3 rounded-xl border transition-all ${
                  ct.lemah
                    ? 'bg-neutral-100 border-neutral-300'
                    : 'bg-neutral-100 border-neutral-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center border ${meta.bg}`}>
                      <Ikon className={`w-3.5 h-3.5 ${meta.warna}`} />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-neutral-900">{meta.nama}</span>
                        {ct.lemah && (
                          <span className="text-[9px] font-bold text-neutral-900 bg-neutral-200 px-1.5 py-0.2 rounded-sm flex items-center gap-0.5">
                            <AlertTriangle className="w-2.5 h-2.5 text-neutral-900" />
                            <span>Perlu Latihan</span>
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-neutral-600">
                        {ct.jumlah_benar} dari {ct.jumlah_soal} soal tepat
                      </span>
                    </div>
                  </div>
                  <span
                    className={`text-xs font-black ${
                      ct.lemah ? 'text-neutral-900' : 'text-neutral-900'
                    }`}
                  >
                    {ct.persentase}%
                  </span>
                </div>

                <div className="w-full bg-neutral-200 h-1.5 rounded-full overflow-hidden mt-2">
                  <div
                    className={`h-full rounded-full ${
                      ct.lemah ? 'bg-neutral-200' : 'bg-neutral-900'
                    }`}
                    style={{ width: `${ct.persentase}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Pembahasan & Catatan Belajar per Soal (FR-19, FR-21, BR-09) */}
      <div className="bg-white rounded-2xl border border-neutral-300 p-4 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-neutral-900">Pembahasan & Catatan Belajar</h3>
            <p className="text-[11px] text-neutral-600">Kunci jawaban dan rekomendasi materi terkait</p>
          </div>
          <div className="w-7 h-7 rounded-lg bg-neutral-100 text-neutral-600 flex items-center justify-center">
            <FileText className="w-4 h-4" />
          </div>
        </div>

        <div className="space-y-4">
          {hasil_soal.map((item, idx) => {
            const metaCT = META_CT[item.komponen_ct];

            return (
              <div
                key={item.soal_id}
                className={`p-4 rounded-xl border space-y-3 ${
                  item.benar
                    ? 'bg-neutral-100 border-neutral-300'
                    : 'bg-neutral-100 border-neutral-300'
                }`}
              >
                {/* Header Butir */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-neutral-900">Soal {idx + 1}</span>
                    {metaCT && (
                      <span className="text-[10px] font-bold text-neutral-600 bg-white px-2 py-0.5 rounded-md border border-neutral-300">
                        {metaCT.nama}
                      </span>
                    )}
                  </div>
                  <div
                    className={`flex items-center gap-1 text-xs font-bold ${
                      item.benar ? 'text-neutral-900' : 'text-neutral-900'
                    }`}
                  >
                    {item.benar ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Tepat</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4" />
                        <span>Kurang Tepat</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Teks Pertanyaan */}
                <div className="text-xs text-neutral-900 font-medium leading-relaxed bg-white/70 p-2.5 rounded-lg border border-neutral-300">
                  {item.konten?.pertanyaan || item.konten?.instruksi || 'Soal interaktif tekanan zat padat.'}
                </div>

                {/* Kunci Jawaban Resmi yang Terungkap (FR-21) */}
                <div className="p-3 bg-white rounded-xl border border-neutral-300 space-y-1">
                  <span className="text-[10px] font-bold text-neutral-600 uppercase tracking-wider">
                    Kunci Jawaban Resmi:
                  </span>
                  <p className="text-xs font-bold text-neutral-900">
                    {typeof item.kunci_terungkap === 'object'
                      ? JSON.stringify(item.kunci_terungkap)
                      : String(item.kunci_terungkap || 'Tertera pada pembahasan')}
                  </p>
                  <p className="text-xs text-neutral-600 pt-1 leading-relaxed border-t border-neutral-300">
                    <strong>Alasan / Pembahasan:</strong> {item.pembahasan}
                  </p>
                </div>

                {/* Catatan Belajar & Miskonsepsi Otomatis (FR-19, BR-09) */}
                {item.catatan_belajar && !item.benar && (
                  <div className="p-3 bg-neutral-100 border border-neutral-300 rounded-xl space-y-2">
                    <div className="flex items-center gap-1.5 text-neutral-900">
                      <Sparkles className="w-4 h-4 text-neutral-600" />
                      <span className="text-xs font-extrabold uppercase tracking-wide">
                        Catatan Belajar: Penguatan Konsep
                      </span>
                    </div>

                    <div className="space-y-1 text-xs text-neutral-900">
                      <p>
                        <strong>Miskonsepsi:</strong> {item.catatan_belajar.miskonsepsi}
                      </p>
                      <p className="text-[11px] text-neutral-900 leading-relaxed font-normal">
                        {item.catatan_belajar.penjelasan}
                      </p>
                    </div>

                    {item.catatan_belajar.materi && (
                      <Link
                        href={`/materi/${item.catatan_belajar.materi.kode}`}
                        className="inline-flex items-center gap-1.5 py-2 px-3 bg-neutral-900 hover:bg-neutral-900 text-white rounded-lg text-xs font-bold min-h-[44px] transition-colors"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>
                          Buka Materi {item.catatan_belajar.materi.kode}: {item.catatan_belajar.materi.judul}
                        </span>
                        <ExternalLink className="w-3.5 h-3.5 ml-0.5" />
                      </Link>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Tombol Aksi Bawah */}
      <div className="space-y-2 pt-2">
        <Link
          href="/kuis"
          className="w-full py-3 px-4 bg-neutral-900 hover:bg-neutral-900 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 min-h-[44px] transition-colors shadow-xs"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Ulangi Kuis (Mode Latihan)</span>
        </Link>

        <Link
          href="/progres"
          className="w-full py-2.5 px-4 bg-neutral-100 hover:bg-neutral-200 text-neutral-900 text-xs font-bold rounded-xl flex items-center justify-center gap-2 min-h-[44px] transition-colors"
        >
          <BarChart3 className="w-4 h-4 text-neutral-600" />
          <span>Buka Ringkasan Progres Belajar (S-19)</span>
        </Link>

        <Link
          href="/beranda"
          className="w-full py-2.5 px-4 bg-white hover:bg-neutral-100 border border-neutral-300 text-neutral-900 text-xs font-bold rounded-xl flex items-center justify-center gap-2 min-h-[44px] transition-colors"
        >
          <span>Kembali ke Beranda</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}

export default function HasilKuisPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-md mx-auto space-y-4 pb-16 animate-pulse">
          <div className="h-32 bg-neutral-200 rounded-2xl w-full" />
          <div className="h-44 bg-neutral-200 rounded-2xl w-full" />
          <div className="h-64 bg-neutral-200 rounded-2xl w-full" />
        </div>
      }
    >
      <HasilKuisContent />
    </Suspense>
  );
}
