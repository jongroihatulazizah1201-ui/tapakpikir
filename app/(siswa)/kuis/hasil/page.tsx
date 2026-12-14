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
import { IlustrasiSoalKuis } from '@/components/kuis/IlustrasiSoalKuis';
import { TeksSoalTerformat } from '@/components/kuis/TeksSoalTerformat';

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
  dekomposisi: { nama: 'Dekomposisi', ikon: Layers, warna: 'text-muted-foreground', bg: 'bg-muted border-border' },
  abstraksi: { nama: 'Abstraksi', ikon: Cpu, warna: 'text-muted-foreground', bg: 'bg-muted border-border' },
  pengenalan_pola: { nama: 'Pengenalan Pola', ikon: Search, warna: 'text-muted-foreground', bg: 'bg-muted border-border' },
  desain_algoritma: { nama: 'Desain Algoritma', ikon: Workflow, warna: 'text-muted-foreground', bg: 'bg-muted border-border' },
  debugging: { nama: 'Debugging', ikon: Bug, warna: 'text-muted-foreground', bg: 'bg-muted border-border' },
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

      if (percobaanId.startsWith('validation-percobaan-')) {
        try {
          const cached = sessionStorage.getItem(`tp_hasil_validasi:${percobaanId}`);
          if (cached) {
            setData(JSON.parse(cached));
            setLoading(false);
            return;
          }
        } catch {}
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
        <div className="h-32 bg-muted rounded-lg w-full" />
        <div className="h-44 bg-muted rounded-lg w-full" />
        <div className="h-64 bg-muted rounded-lg w-full" />
      </div>
    );
  }

  if (errorMsg || !data) {
    return (
      <div className="max-w-md mx-auto p-4 space-y-4">
        <div className="bg-muted border border-border rounded-lg p-4 text-center space-y-3">
          <AlertTriangle className="w-8 h-8 text-muted-foreground mx-auto" />
          <p className="text-xs text-foreground font-medium">{errorMsg || 'Data hasil kuis tidak ditemukan.'}</p>
          <Link
            href="/kuis"
            className="inline-block px-4 py-2 bg-primary text-primary-foreground text-xs font-bold rounded-md min-h-[44px]"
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
      <div className="bg-card rounded-lg border border-border p-4 shadow-xs space-y-1">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-foreground uppercase tracking-wider bg-muted px-2 py-0.5 rounded-md border border-border">
            S-22 · Hasil Kuis Akhir
          </span>
          <span
            className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md ${
              resmi
                ? 'bg-muted text-foreground border border-border'
                : 'bg-muted text-foreground border border-border'
            }`}
          >
            {resmi ? 'Data Resmi Penelitian' : `Mode Latihan (Ke-${percobaan_ke})`}
          </span>
        </div>
        <h2 className="text-lg font-black text-foreground leading-snug">
          Laporan Hasil Evaluasi Mandiri
        </h2>
        <p className="text-xs text-muted-foreground font-medium">
          Nilai dihitung otomatis di server dengan pembulatan ke bawah sesuai rumus BR-11.
        </p>
      </div>

      {/* Hero Skor Kuis */}
      <div className="bg-secondary text-secondary-foreground rounded-lg p-5 shadow-md space-y-3 text-center">
        <span className="text-xs font-bold uppercase tracking-widest text-secondary-foreground/90">
          Skor Akhir Siswa
        </span>
        <div className="flex items-baseline justify-center gap-1">
          <span className="text-5xl font-black tracking-tight">{nilai}</span>
          <span className="text-lg font-bold text-secondary-foreground/85">/ 100</span>
        </div>
        <div className="inline-flex items-center gap-2 bg-card/15 backdrop-blur-xs px-3 py-1.5 rounded-md text-xs font-semibold text-secondary-foreground">
          <CheckCircle2 className="w-4 h-4 text-secondary-foreground" />
          <span>
            Menjawab Benar <strong>{jumlah_benar}</strong> dari <strong>{jumlah_soal}</strong> Soal
          </span>
        </div>
        <p className="text-[11px] text-secondary-foreground/90 leading-tight">
          {nilai >= 80
            ? 'Luar biasa! Pemahaman konsep tekanan zat padat kamu sangat baik.'
            : nilai >= 60
            ? 'Bagus! Kamu telah menguasai sebagian besar konsep utama.'
            : 'Tetap semangat! Pelajari kembali materi dan catatan belajar di bawah untuk memperkuat pemahamanmu.'}
        </p>
      </div>

      {/* Ringkasan Capaian per Komponen CT */}
      <div className="bg-card rounded-lg border border-border p-4 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-foreground">Analisis Komponen CT</h3>
            <p className="text-[11px] text-muted-foreground">Komponen dengan penguasaan terendah ditandai</p>
          </div>
          <div className="w-7 h-7 rounded-lg bg-muted text-muted-foreground flex items-center justify-center">
            <BarChart3 className="w-4 h-4" />
          </div>
        </div>

        <div className="space-y-2.5 pt-1">
          {ringkasan_ct.map((ct) => {
            const meta = META_CT[ct.komponen] || {
              nama: ct.komponen,
              ikon: HelpCircle,
              warna: 'text-muted-foreground',
              bg: 'bg-muted border-border',
            };
            const Ikon = meta.ikon;

            return (
              <div
                key={ct.komponen}
                className={`p-3 rounded-md border transition-all ${
                  ct.lemah
                    ? 'bg-muted border-border'
                    : 'bg-muted border-border'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center border ${meta.bg}`}>
                      <Ikon className={`w-3.5 h-3.5 ${meta.warna}`} />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-foreground">{meta.nama}</span>
                        {ct.lemah && (
                          <span className="text-[9px] font-bold text-foreground bg-muted px-1.5 py-0.2 rounded-sm flex items-center gap-0.5">
                            <AlertTriangle className="w-2.5 h-2.5 text-foreground" />
                            <span>Perlu Latihan</span>
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-muted-foreground">
                        {(ct as any).benar ?? ct.jumlah_benar ?? 0} dari{' '}
                        {(ct as any).total ?? ct.jumlah_soal ?? 0} soal tepat
                      </span>
                    </div>
                  </div>
                  <span
                    className={`text-xs font-black ${
                      ct.lemah ? 'text-foreground' : 'text-foreground'
                    }`}
                  >
                    {ct.persentase}%
                  </span>
                </div>

                <div className="w-full bg-muted h-1.5 rounded-full overflow-hidden mt-2">
                  <div
                    className={`h-full rounded-full ${
                      ct.lemah ? 'bg-muted' : 'bg-primary'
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
      <div className="bg-card rounded-lg border border-border p-4 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-foreground">Pembahasan & Catatan Belajar</h3>
            <p className="text-[11px] text-muted-foreground">Kunci jawaban dan rekomendasi materi terkait</p>
          </div>
          <div className="w-7 h-7 rounded-lg bg-muted text-muted-foreground flex items-center justify-center">
            <FileText className="w-4 h-4" />
          </div>
        </div>

        <div className="space-y-4">
          {hasil_soal.map((item, idx) => {
            const ctKey = Array.isArray(item.komponen_ct)
              ? item.komponen_ct[0]
              : item.komponen_ct;
            const metaCT = META_CT[ctKey];

            return (
              <div
                key={item.soal_id}
                className={`p-4 rounded-md border space-y-3 ${
                  item.benar
                    ? 'bg-muted border-border'
                    : 'bg-muted border-border'
                }`}
              >
                {/* Header Butir */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-black text-foreground">Soal {idx + 1}</span>
                    {metaCT && (
                      <span className="text-[10px] font-bold text-muted-foreground bg-card px-2 py-0.5 rounded-md border border-border">
                        {metaCT.nama}
                      </span>
                    )}
                  </div>
                  <div
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-extrabold border ${
                      item.benar
                        ? 'bg-[#015551]/10 text-[#015551] border-[#015551]/25'
                        : 'bg-[#fe4f2d]/10 text-[#fe4f2d] border-[#fe4f2d]/25'
                    }`}
                  >
                    {item.benar ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Benar (+10 poin)</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>Belum Tepat (0 poin)</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Ilustrasi Ringkas */}
                {item.konten?.ilustrasi && (
                  <IlustrasiSoalKuis ilustrasi={item.konten.ilustrasi} kompak />
                )}

                {/* Teks Pertanyaan */}
                <div className="bg-card/80 p-3 rounded-lg border border-border">
                  <TeksSoalTerformat
                    ukuran="kecil"
                    teks={
                      item.konten?.pertanyaan ||
                      item.konten?.soal ||
                      item.konten?.instruksi ||
                      'Soal interaktif tekanan zat padat.'
                    }
                  />
                </div>

                {/* Kunci Jawaban Resmi & Pembahasan */}
                {(() => {
                  const rawPemb = item.pembahasan || '';
                  const matchRujukan = rawPemb.match(/\(Rujukan:\s*([^)]+)\)/i);
                  const rujukanTeks = matchRujukan ? matchRujukan[1].trim() : null;
                  const pembBersih = rawPemb.replace(/\s*\(Rujukan:\s*[^)]+\)/i, '').trim();

                  return (
                    <div className="p-3.5 bg-[#fdfbee] rounded-lg border border-[#015551]/20 space-y-2.5">
                      <div className="space-y-1">
                        <span className="text-[10px] font-extrabold text-[#015551] uppercase tracking-wider">
                          Kunci Jawaban Resmi:
                        </span>
                        <p className="text-xs font-bold text-foreground break-words">
                          {typeof item.kunci_terungkap === 'object' && item.kunci_terungkap !== null
                            ? JSON.stringify(item.kunci_terungkap)
                            : String(item.kunci_terungkap ?? 'Tertera pada pembahasan')}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-[#015551]/15 space-y-1.5">
                        <span className="text-[10px] font-extrabold text-muted-foreground uppercase tracking-wider block">
                          Pembahasan:
                        </span>
                        <p className="text-[12.5px] leading-[1.65] text-foreground whitespace-pre-line break-words">
                          {pembBersih}
                        </p>
                        {rujukanTeks && (
                          <div className="pt-1">
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#015551]/10 border border-[#015551]/20 text-[11px] font-extrabold text-[#015551]">
                              <BookOpen className="w-3 h-3 shrink-0" />
                              <span>Rujukan: {rujukanTeks}</span>
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })()}

                {/* Catatan Belajar & Miskonsepsi Otomatis (FR-19, BR-09) */}
                {item.catatan_belajar && !item.benar && (
                  <div className="p-3 bg-muted border border-border rounded-md space-y-2">
                    <div className="flex items-center gap-1.5 text-foreground">
                      <Sparkles className="w-4 h-4 text-muted-foreground" />
                      <span className="text-xs font-extrabold uppercase tracking-wide">
                        Catatan Belajar: Penguatan Konsep
                      </span>
                    </div>

                    <div className="space-y-1 text-xs text-foreground">
                      <p>
                        <strong>Miskonsepsi:</strong> {item.catatan_belajar.miskonsepsi}
                      </p>
                      <p className="text-[11px] text-foreground leading-relaxed font-normal">
                        {item.catatan_belajar.penjelasan}
                      </p>
                    </div>

                    {item.catatan_belajar.materi && (
                      <Link
                        href={`/materi/${item.catatan_belajar.materi.kode}`}
                        className="inline-flex items-center gap-1.5 py-2 px-3 bg-primary hover:bg-primary text-primary-foreground rounded-lg text-xs font-bold min-h-[44px] transition-colors"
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
          className="w-full py-3 px-4 bg-primary hover:bg-primary text-primary-foreground text-xs font-bold rounded-md flex items-center justify-center gap-2 min-h-[44px] transition-colors shadow-xs"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Ulangi Kuis (Mode Latihan)</span>
        </Link>

        <Link
          href="/progres"
          className="w-full py-2.5 px-4 bg-muted hover:bg-muted/80 text-foreground text-xs font-bold rounded-md flex items-center justify-center gap-2 min-h-[44px] transition-colors"
        >
          <BarChart3 className="w-4 h-4 text-muted-foreground" />
          <span>Buka Ringkasan Progres Belajar</span>
        </Link>

        <Link
          href="/beranda"
          className="w-full py-2.5 px-4 bg-card hover:bg-muted border border-border text-foreground text-xs font-bold rounded-md flex items-center justify-center gap-2 min-h-[44px] transition-colors"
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
          <div className="h-32 bg-muted rounded-lg w-full" />
          <div className="h-44 bg-muted rounded-lg w-full" />
          <div className="h-64 bg-muted rounded-lg w-full" />
        </div>
      }
    >
      <HasilKuisContent />
    </Suspense>
  );
}
