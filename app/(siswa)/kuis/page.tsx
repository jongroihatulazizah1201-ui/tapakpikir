'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Award,
  Lock,
  Play,
  ArrowRight,
  RefreshCw,
  FileCheck2,
  AlertCircle,
  HelpCircle,
  Clock,
  Sparkles,
  BookOpen,
  CheckCircle2,
} from 'lucide-react';

interface KuisData {
  terbuka: boolean;
  sesi_terbuka: boolean;
  syarat_belum_terpenuhi: string | null;
  percobaan_aktif: {
    id: string;
    percobaan_ke: number;
    resmi: boolean;
    draf: Record<string, any>;
    mulai_pada: string;
  } | null;
  riwayat: Array<{
    id: string;
    percobaan_ke: number;
    resmi: boolean;
    nilai: number;
    jumlah_benar: number;
    jumlah_soal: number;
    kirim_pada: string;
  }>;
  nilai_resmi: number | null;
  nilai_latihan_terbaik: number | null;
  percobaan_terakhir: any;
}

export default function PengantarKuisPage() {
  const router = useRouter();
  const [data, setData] = useState<KuisData | null>(null);
  const [loading, setLoading] = useState(true);
  const [mulaiLoading, setMulaiLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function muatKuis() {
    try {
      setLoading(true);
      setErrorMsg(null);
      const res = await fetch('/api/kuis');
      const json = await res.json();
      if (json.ok && json.data) {
        setData(json.data);
      } else {
        setErrorMsg(json.error?.pesan || 'Gagal memuat status kuis akhir.');
      }
    } catch (e: any) {
      console.error(e);
      setErrorMsg('Terjadi kendala koneksi saat memeriksa akses kuis.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    muatKuis();
  }, []);

  async function handleMulaiKuis() {
    try {
      setMulaiLoading(true);
      setErrorMsg(null);
      const res = await fetch('/api/kuis/mulai', {
        method: 'POST',
      });
      const json = await res.json();
      if (json.ok && json.data) {
        const percobaanId = json.data.percobaan_id;
        router.push(`/kuis/kerjakan?id=${percobaanId}`);
      } else {
        setErrorMsg(json.error?.pesan || 'Gagal memulai percobaan kuis.');
      }
    } catch (e: any) {
      console.error(e);
      setErrorMsg('Gagal memulai kuis. Periksa koneksi internet Anda.');
    } finally {
      setMulaiLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="max-w-md mx-auto space-y-4 pb-16 animate-pulse">
        <div className="h-32 bg-neutral-200 rounded-2xl w-full" />
        <div className="h-48 bg-neutral-200 rounded-2xl w-full" />
        <div className="h-28 bg-neutral-200 rounded-2xl w-full" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="max-w-md mx-auto p-4 space-y-4">
        <div className="bg-neutral-100 border border-neutral-300 rounded-2xl p-4 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-neutral-600 mx-auto" />
          <p className="text-xs text-neutral-900 font-medium">{errorMsg || 'Data kuis tidak ditemukan.'}</p>
          <button
            type="button"
            onClick={muatKuis}
            className="px-4 py-2 bg-neutral-900 hover:bg-neutral-900 text-white text-xs font-bold rounded-xl min-h-[44px]"
          >
            Coba Lagi
          </button>
        </div>
      </div>
    );
  }

  // 1. Kuis Terkunci (Misi 1-3 belum selesai)
  if (!data.terbuka) {
    return (
      <div className="max-w-md mx-auto space-y-4 pb-20">
        <div className="bg-white rounded-2xl border border-neutral-300 p-4 shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-neutral-600 uppercase tracking-wider bg-neutral-100 px-2 py-0.5 rounded-md">
            S-20 · Kuis Akhir
          </span>
          <h2 className="text-lg font-black text-neutral-900 leading-snug">
            Kuis Akhir Terkunci (P-01)
          </h2>
          <p className="text-xs text-neutral-600 font-medium">
            Evaluasi integratif seluruh kompetensi Computational Thinking materi tekanan zat padat.
          </p>
        </div>

        <div className="bg-neutral-100 border border-neutral-300 rounded-2xl p-5 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-neutral-100 border border-neutral-300 text-neutral-900 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-extrabold text-neutral-900">
              Syarat Kuis Belum Terpenuhi
            </h3>
            <p className="text-xs text-neutral-900 leading-relaxed font-normal">
              {data.syarat_belum_terpenuhi ||
                'Selesaikan seluruh aktivitas Misi 1, 2, dan 3 serta simpan seluruh catatan refleksinya terlebih dahulu.'}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-neutral-300 p-4 shadow-xs space-y-3">
          <h4 className="text-xs font-bold text-neutral-900 uppercase tracking-wider text-neutral-600">
            Langkah Selanjutnya
          </h4>
          <p className="text-xs text-neutral-600 leading-relaxed">
            Kembalilah ke Peta Belajar atau Misi PBL untuk menuntaskan fase dan refleksi yang masih belum selesai.
          </p>
          <Link
            href="/peta"
            className="w-full py-3 px-4 bg-neutral-900 hover:bg-neutral-900 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 min-h-[44px] transition-colors shadow-xs"
          >
            <span>Buka Peta Belajar</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  // 2. Sesi Belajar Ditutup Guru (P-03)
  if (!data.sesi_terbuka) {
    return (
      <div className="max-w-md mx-auto space-y-4 pb-20">
        <div className="bg-white rounded-2xl border border-neutral-300 p-4 shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-neutral-600 uppercase tracking-wider bg-neutral-100 px-2 py-0.5 rounded-md">
            P-03 · Sesi Belajar
          </span>
          <h2 className="text-lg font-black text-neutral-900 leading-snug">
            Sesi Kelas Sedang Ditutup
          </h2>
          <p className="text-xs text-neutral-600 font-medium">
            Guru pengampu telah menutup akses pengerjaan untuk kelas Anda saat ini.
          </p>
        </div>

        <div className="bg-neutral-100 border border-neutral-300 rounded-2xl p-5 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-neutral-200 text-neutral-600 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <p className="text-xs text-neutral-600 leading-relaxed">
            Seluruh data belajar dan progres Anda telah aman tersimpan di sistem. Tunggu hingga guru Anda membuka kembali sesi belajar berikutnya.
          </p>
        </div>
      </div>
    );
  }

  const adaPercobaanAktif = !!data.percobaan_aktif;
  const sudahPernahKirim = (data.riwayat || []).length > 0;
  const percobaanBerikutnya = (data.riwayat || []).length + 1;
  const isModeResmi = !sudahPernahKirim;

  return (
    <div className="max-w-md mx-auto space-y-4 pb-20">
      {/* Header S-20 */}
      <div className="bg-white rounded-2xl border border-neutral-300 p-4 shadow-xs space-y-1">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-neutral-900 uppercase tracking-wider bg-neutral-100 px-2 py-0.5 rounded-md border border-neutral-300">
            S-20 · Kuis Akhir
          </span>
          <span
            className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md ${
              isModeResmi
                ? 'bg-neutral-100 text-neutral-900 border border-neutral-300'
                : 'bg-neutral-100 text-neutral-900 border border-neutral-300'
            }`}
          >
            {isModeResmi ? 'Mode Resmi Penelitian' : `Mode Latihan (Ke-${percobaanBerikutnya})`}
          </span>
        </div>
        <h2 className="text-lg font-black text-neutral-900 leading-snug">
          Evaluasi Mandiri: Kuis Akhir
        </h2>
        <p className="text-xs text-neutral-600 font-medium">
          Uji pemahaman komprehensif materi tekanan zat padat serta 5 komponen Computational Thinking.
        </p>
      </div>

      {errorMsg && (
        <div className="p-3 bg-neutral-100 border border-neutral-300 rounded-xl text-xs text-neutral-900 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-neutral-600 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Jika Ada Percobaan Aktif yang Belum Selesai */}
      {adaPercobaanAktif ? (
        <div className="bg-neutral-100 border border-neutral-300 rounded-2xl p-4 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-neutral-900">
            <Clock className="w-5 h-5 text-neutral-900" />
            <h3 className="text-xs font-extrabold uppercase tracking-wide">
              Percobaan Sedang Berjalan
            </h3>
          </div>
          <p className="text-xs text-neutral-900 leading-relaxed">
            Kamu memiliki sesi kuis yang belum dikirimkan (<strong>Percobaan Ke-{data.percobaan_aktif?.percobaan_ke}</strong>). Draf jawabanmu tersimpan aman di server.
          </p>
          <button
            type="button"
            onClick={() => router.push(`/kuis/kerjakan?id=${data.percobaan_aktif?.id}`)}
            className="w-full py-3 px-4 bg-neutral-900 hover:bg-neutral-900 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 min-h-[44px] transition-colors shadow-xs"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Lanjutkan Mengerjakan Kuis</span>
          </button>
        </div>
      ) : null}

      {/* Ringkasan Skor Sebelumnya (Jika Sudah Pernah Mengerjakan) */}
      {sudahPernahKirim && (
        <div className="bg-white rounded-2xl border border-neutral-300 p-4 shadow-xs space-y-3">
          <h3 className="text-xs font-bold text-neutral-900 uppercase tracking-wider">
            Riwayat Evaluasi Kuis
          </h3>
          <div className="grid grid-cols-2 gap-2">
            <div className="p-3 bg-neutral-100 border border-neutral-300 rounded-xl space-y-0.5">
              <span className="text-[10px] font-bold text-neutral-900 uppercase tracking-wider">
                Nilai Resmi (P-1)
              </span>
              <p className="text-2xl font-black text-neutral-900">{data.nilai_resmi ?? '-'}</p>
              <p className="text-[10px] text-neutral-600">Tercatat untuk data skripsi</p>
            </div>
            <div className="p-3 bg-neutral-100 border border-neutral-300 rounded-xl space-y-0.5">
              <span className="text-[10px] font-bold text-neutral-900 uppercase tracking-wider">
                Latihan Terbaik
              </span>
              <p className="text-2xl font-black text-neutral-900">
                {data.nilai_latihan_terbaik ?? '-'}
              </p>
              <p className="text-[10px] text-neutral-600">Dari {data.riwayat.length} percobaan</p>
            </div>
          </div>

          {data.percobaan_terakhir && (
            <Link
              href={`/kuis/hasil?id=${data.percobaan_terakhir.id}`}
              className="w-full py-2.5 px-3 bg-neutral-100 hover:bg-neutral-200 text-neutral-900 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 min-h-[44px] transition-colors"
            >
              <FileCheck2 className="w-4 h-4 text-neutral-600" />
              <span>Lihat Pembahasan Terakhir</span>
            </Link>
          )}
        </div>
      )}

      {/* Informasi Tata Cara Pengerjaan & Aturan BR-11 */}
      <div className="bg-white rounded-2xl border border-neutral-300 p-4 shadow-xs space-y-3">
        <h3 className="text-xs font-bold text-neutral-900 uppercase tracking-wider flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-neutral-600" />
          <span>Ketentuan Pengerjaan (BR-11)</span>
        </h3>

        <ul className="space-y-2 text-xs text-neutral-600">
          <li className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-neutral-600 shrink-0 mt-0.5" />
            <span>
              Kuis terdiri dari <strong>soal pilihan dan interaktif</strong> yang menguji 5 kemampuan Computational Thinking.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-neutral-600 shrink-0 mt-0.5" />
            <span>
              <strong>Draf otomatis tersimpan:</strong> Jawaban yang kamu pilih otomatis tersimpan ke server sehingga tidak akan hilang bila koneksi terputus.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-neutral-600 shrink-0 mt-0.5" />
            <span>
              <strong>Penilaian server-side:</strong> Nilai dihitung dengan rumus jumlah benar / jumlah soal × 100 dengan pembulatan ke bawah.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-neutral-600 shrink-0 mt-0.5" />
            <span>
              <strong>Kunci terungkap setelah selesai:</strong> Kunci jawaban dan catatan belajar lengkap baru akan terbuka setelah kamu mengirimkan kuis.
            </span>
          </li>
        </ul>

        {isModeResmi ? (
          <div className="p-3 bg-neutral-100 border border-neutral-300 rounded-xl text-xs text-neutral-900 space-y-1">
            <p className="font-bold flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-neutral-600 shrink-0" />
              <span>Catatan Percobaan Pertama:</span>
            </p>
            <p className="text-[11px] text-neutral-900 leading-normal pl-5 font-normal">
              Percobaan ini merupakan pengerjaan pertama Anda. Nilai dan rincian jawaban akan <strong>dikunci sebagai data resmi penelitian skripsi</strong>. Anda tetap dapat mengulang kuis setelah ini untuk mode latihan belajar mandiri.
            </p>
          </div>
        ) : (
          <div className="p-3 bg-neutral-100 border border-neutral-300 rounded-xl text-xs text-neutral-900 space-y-1">
            <p className="font-bold flex items-center gap-1.5">
              <RefreshCw className="w-4 h-4 text-neutral-600 shrink-0" />
              <span>Mode Latihan Mandiri:</span>
            </p>
            <p className="text-[11px] text-neutral-900 leading-normal pl-5 font-normal">
              Nilai resmi penelitian Anda tidak akan berubah. Manfaatkan kesempatan pengulangan ini untuk memperbaiki pemahaman konsep dan mengatasi miskonsepsi yang masih ada.
            </p>
          </div>
        )}
      </div>

      {/* Tombol CTA Mulai / Ulangi */}
      {!adaPercobaanAktif && (
        <button
          type="button"
          onClick={handleMulaiKuis}
          disabled={mulaiLoading}
          className="w-full py-3.5 px-4 bg-neutral-900 hover:bg-neutral-900 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 min-h-[44px] transition-colors shadow-md disabled:opacity-50"
        >
          {isModeResmi ? (
            <>
              <Play className="w-4 h-4 fill-white" />
              <span>{mulaiLoading ? 'Menyiapkan Soal...' : 'Mulai Kuis Akhir Sekarang'}</span>
            </>
          ) : (
            <>
              <RefreshCw className="w-4 h-4" />
              <span>{mulaiLoading ? 'Menyiapkan Soal...' : `Mulai Latihan Percobaan Ke-${percobaanBerikutnya}`}</span>
            </>
          )}
        </button>
      )}
    </div>
  );
}
