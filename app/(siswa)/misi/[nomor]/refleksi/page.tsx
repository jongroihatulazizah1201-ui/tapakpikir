'use client';

import React, { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Sparkles,
  CheckCircle2,
  Send,
  Star,
  Award,
  ArrowRight,
  BookOpen,
  MessageSquare,
  RefreshCw,
  Compass,
} from 'lucide-react';
import { HalamanTerkunci } from '@/components/misi/HalamanTerkunci';
import PopUpP03SesiDitutup from '@/components/PopUpP03SesiDitutup';

interface MisiRefleksiData {
  misi: {
    id: string;
    nomor: number;
    judul: string;
    konteks_masalah: string;
    semua_fase_selesai: boolean;
    refleksi_tersimpan: boolean;
  };
}

const PILIHAN_KEYAKINAN = [
  { nilai: 1, label: 'Masih Bingung', emot: '🤔', deskripsi: 'Banyak konsep yang belum kupahami.' },
  { nilai: 2, label: 'Kurang Yakin', emot: '😐', deskripsi: 'Perlu banyak bimbingan dan bantuan petunjuk.' },
  { nilai: 3, label: 'Cukup Paham', emot: '🙂', deskripsi: 'Memahami alur dasar pemecahan masalah.' },
  { nilai: 4, label: 'Yakin', emot: '😊', deskripsi: 'Dapat menyelesaikan sebagian besar langkah mandiri.' },
  { nilai: 5, label: 'Sangat Paham', emot: '🚀', deskripsi: 'Menguasai konsep dan siap memecahkan variasi soal baru.' },
];

export default function RefleksiMisiPage({
  params,
}: {
  params: Promise<{ nomor: string }>;
}) {
  const resolvedParams = use(params);
  const nomorMisi = parseInt(resolvedParams.nomor, 10);
  const router = useRouter();

  const [data, setData] = useState<MisiRefleksiData | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorTerkunci, setErrorTerkunci] = useState<{
    pesan: string;
    rincian?: any;
  } | null>(null);
  const [sesiDitutup, setSesiDitutup] = useState(false);

  // Form State
  const [skalaKeyakinan, setSkalaKeyakinan] = useState<number>(4);
  const [langkahSulit, setLangkahSulit] = useState<string>('');
  const [sudahSelesai, setSudahSelesai] = useState<boolean>(false);

  async function muatStatusMisi() {
    try {
      setLoading(true);
      setErrorTerkunci(null);
      setSesiDitutup(false);

      const res = await fetch(`/api/misi/${nomorMisi}`);
      const json = await res.json();

      if (res.status === 423) {
        setSesiDitutup(true);
        return;
      }

      if (res.status === 403) {
        setErrorTerkunci({
          pesan: json?.error?.pesan || `Misi ${nomorMisi} belum terbuka.`,
          rincian: json?.error?.rincian || null,
        });
        return;
      }

      if (!json.ok || !json.data) {
        setErrorTerkunci({
          pesan: json?.error?.pesan || 'Gagal memuat status misi.',
        });
        return;
      }

      const m = json.data.misi;

      // Verifikasi seluruh 5 fase sudah tuntas
      if (!m.semua_fase_selesai) {
        setErrorTerkunci({
          pesan: `Refleksi Misi ${nomorMisi} belum terbuka.`,
          rincian: {
            syarat: `Selesaikan seluruh 5 fase penyelidikan pada Misi ${nomorMisi} terlebih dahulu sebelum menulis refleksi akhir.`,
          },
        });
        return;
      }

      setData(json.data);
      if (m.refleksi_tersimpan) {
        setSudahSelesai(true);
      }
    } catch (err: any) {
      setErrorTerkunci({
        pesan: err?.message || 'Terjadi kesalahan jaringan.',
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    muatStatusMisi();
  }, [nomorMisi]);

  async function handleSubmitRefleksi(e: React.FormEvent) {
    e.preventDefault();
    if (submitting || !langkahSulit.trim()) return;

    try {
      setSubmitting(true);
      const res = await fetch(`/api/misi/${nomorMisi}/refleksi`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          skala_keyakinan: skalaKeyakinan,
          langkah_sulit: langkahSulit.trim(),
        }),
      });

      const json = await res.json();

      if (json.ok) {
        setSudahSelesai(true);
      } else {
        alert(json?.error?.pesan || 'Gagal menyimpan refleksi.');
      }
    } catch (err: any) {
      alert(err?.message || 'Terjadi kesalahan saat menyimpan refleksi.');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4 py-6 max-w-lg mx-auto">
        <div className="h-6 w-32 bg-neutral-200 rounded animate-pulse" />
        <div className="h-8 w-3/4 bg-neutral-200 rounded animate-pulse" />
        <div className="h-40 bg-neutral-100 rounded-3xl animate-pulse" />
        <div className="h-64 bg-neutral-100 rounded-3xl animate-pulse" />
      </div>
    );
  }

  if (errorTerkunci) {
    return (
      <HalamanTerkunci
        judul={`Refleksi Misi ${nomorMisi} Terkunci`}
        pesan={errorTerkunci.pesan}
        rincian={errorTerkunci.rincian}
        targetHref={`/misi/${nomorMisi}`}
        targetLabel={`Kembali ke Misi ${nomorMisi}`}
      />
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-5 pb-12 max-w-lg mx-auto">
      {/* 1. Header & Breadcrumb */}
      <div className="flex items-center justify-between">
        <Link
          href={`/misi/${nomorMisi}`}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-600 hover:text-neutral-900 min-h-[44px] px-2 -ml-2 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Pengantar Misi {nomorMisi}</span>
        </Link>

        <span className="text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 bg-neutral-100 text-neutral-900 rounded-full border border-neutral-300">
          Refleksi Akhir · S-18
        </span>
      </div>

      {/* 2. Judul Refleksi */}
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-neutral-900 tracking-tight">
          Refleksi Misi {nomorMisi}
        </h1>
        <p className="text-xs text-neutral-600 font-medium mt-1">
          {data.misi.judul}
        </p>
      </div>

      {/* 3. Tampilan Sukses / Perayaan bila refleksi telah tersimpan */}
      {sudahSelesai ? (
        <div className="bg-neutral-100 border border-neutral-300 rounded-3xl p-6 text-center space-y-4 shadow-sm animate-in fade-in duration-300">
          <div className="w-16 h-16 bg-neutral-100 text-neutral-900 rounded-2xl flex items-center justify-center mx-auto shadow-2xs">
            <Award className="w-9 h-9 stroke-[2.2]" />
          </div>

          <div className="space-y-1.5">
            <span className="text-[11px] font-extrabold text-neutral-900 bg-neutral-200 px-3 py-1 rounded-full uppercase tracking-wider">
              Misi PBL {nomorMisi} Tuntas!
            </span>
            <h2 className="text-lg font-black text-neutral-900">
              Refleksi Berhasil Disimpan
            </h2>
            <p className="text-xs sm:text-sm text-neutral-900 font-normal max-w-sm mx-auto leading-relaxed">
              Hebat! Kamu telah menuntaskan seluruh 5 fase penyelidikan dan merangkum proses berpikirmu dengan baik.
            </p>
          </div>

          <div className="pt-3 flex flex-col gap-2.5">
            {nomorMisi < 3 ? (
              <Link
                href={`/misi/${nomorMisi + 1}`}
                className="w-full py-3.5 px-4 bg-neutral-900 hover:bg-neutral-900 text-white font-bold text-xs sm:text-sm rounded-xl flex items-center justify-center gap-2 min-h-[44px] shadow-sm transition-all"
              >
                <span>Lanjutkan ke Misi {nomorMisi + 1}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <Link
                href="/kuis"
                className="w-full py-3.5 px-4 bg-neutral-900 hover:bg-neutral-900 text-white font-bold text-xs sm:text-sm rounded-xl flex items-center justify-center gap-2 min-h-[44px] shadow-sm transition-all"
              >
                <span>Lanjut ke Kuis Evaluasi Akhir</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}

            <Link
              href="/peta"
              className="w-full py-3 px-4 bg-white hover:bg-neutral-100 text-neutral-900 font-bold text-xs sm:text-sm rounded-xl border border-neutral-300 flex items-center justify-center gap-1.5 min-h-[44px] transition-all"
            >
              <span>Kembali ke Peta Belajar</span>
            </Link>
          </div>
        </div>
      ) : (
        /* 4. Form Pengisian Refleksi */
        <form onSubmit={handleSubmitRefleksi} className="space-y-5">
          {/* Card Penjelasan Metakognisi */}
          <div className="p-4 bg-neutral-100 border border-neutral-300 rounded-2xl flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-neutral-900 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-neutral-900 leading-relaxed font-medium">
              Refleksi membantumu menyadari strategi pemecahan masalah yang efektif dan mengenali bagian konsep yang perlu diperkuat kembali.
            </p>
          </div>

          {/* Bagian 1: Skala Keyakinan (1-5) */}
          <div className="bg-white p-5 rounded-3xl border border-neutral-300 shadow-xs space-y-3">
            <label className="block text-xs sm:text-sm font-extrabold text-neutral-900">
              1. Bagaimana tingkat keyakinanmu terhadap konsep tekanan zat padat pada misi ini?
            </label>

            <div className="grid grid-cols-1 gap-2">
              {PILIHAN_KEYAKINAN.map((item) => {
                const isSelected = skalaKeyakinan === item.nilai;
                return (
                  <button
                    key={item.nilai}
                    type="button"
                    onClick={() => setSkalaKeyakinan(item.nilai)}
                    className={`w-full p-3 rounded-xl border text-left flex items-center justify-between gap-3 min-h-[44px] transition-all ${
                      isSelected
                        ? 'bg-neutral-100 border-neutral-300 ring-1 ring-neutral-400 shadow-2xs'
                        : 'bg-white border-neutral-300 hover:border-neutral-300'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-lg">{item.emot}</span>
                      <div>
                        <span
                          className={`text-xs font-bold leading-tight ${
                            isSelected ? 'text-neutral-900' : 'text-neutral-900'
                          }`}
                        >
                          {item.label}
                        </span>
                        <p className="text-[11px] text-neutral-600 font-normal">
                          {item.deskripsi}
                        </p>
                      </div>
                    </div>

                    <div
                      className={`w-5 h-5 rounded-full border flex items-center justify-center flex-shrink-0 ${
                        isSelected
                          ? 'border-neutral-300 bg-neutral-900 text-white'
                          : 'border-neutral-300 bg-white'
                      }`}
                    >
                      {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bagian 2: Pertanyaan Terbuka */}
          <div className="bg-white p-5 rounded-3xl border border-neutral-300 shadow-xs space-y-2.5">
            <label
              htmlFor="langkah_sulit"
              className="block text-xs sm:text-sm font-extrabold text-neutral-900 leading-snug"
            >
              2. Langkah atau konsep mana yang paling menantang bagimu, dan bagaimana kamu menyelesaikannya?
            </label>
            <p className="text-[11px] text-neutral-600 font-normal">
              Contoh: &ldquo;Awalnya saya kesulitan mengonversi satuan cm² ke m², lalu saya mengingat pembagian 10.000...&rdquo;
            </p>

            <textarea
              id="langkah_sulit"
              rows={4}
              value={langkahSulit}
              onChange={(e) => setLangkahSulit(e.target.value)}
              placeholder="Tuliskan pengalaman belajarmu di sini..."
              required
              className="w-full p-3 text-xs sm:text-sm rounded-xl border border-neutral-300 focus:outline-hidden focus:ring-2 focus:ring-neutral-400 focus:border-transparent transition-all placeholder:text-slate-400 font-normal resize-none leading-relaxed"
            />
          </div>

          {/* Tombol Simpan Refleksi */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting || !langkahSulit.trim()}
              className="w-full py-3.5 px-4 bg-neutral-900 hover:bg-neutral-900 active:bg-neutral-900 disabled:bg-neutral-200 disabled:text-neutral-400 text-white font-bold text-xs sm:text-sm rounded-xl flex items-center justify-center gap-2 min-h-[44px] shadow-sm transition-all"
            >
              {submitting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Menyimpan Refleksi...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Simpan Refleksi & Tuntaskan Misi</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* Pop-up P-03 Sesi Ditutup */}
      <PopUpP03SesiDitutup
        isOpen={sesiDitutup}
        onClose={() => router.push('/peta')}
      />
    </div>
  );
}
