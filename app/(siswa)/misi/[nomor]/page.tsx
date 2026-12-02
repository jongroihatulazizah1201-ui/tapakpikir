'use client';

import React, { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Target,
  Sparkles,
  ChevronRight,
  CheckCircle2,
  Lock,
  HelpCircle,
  Play,
  RotateCcw,
  BookOpen,
  ArrowRight,
  Compass,
} from 'lucide-react';
import { StatusNode } from '@/lib/engine/penguncian';
import { HalamanTerkunci } from '@/components/misi/HalamanTerkunci';
import PopUpP01Terkunci from '@/components/PopUpP01Terkunci';
import PopUpP03SesiDitutup from '@/components/PopUpP03SesiDitutup';

interface FaseAktivitasItem {
  id: string;
  urutan: number;
  jenis: string;
  status: StatusNode;
}

interface FaseItem {
  id: string;
  nomor: number;
  jenis: string;
  ct_utama: string[];
  status: StatusNode;
  totalAktivitas: number;
  aktivitasSelesai: number;
  aktivitas: FaseAktivitasItem[];
}

interface MisiData {
  misi: {
    id: string;
    nomor: number;
    judul: string;
    konteks_masalah: string;
    auto_t1_setelah_salah: number;
    status: StatusNode;
    semua_fase_selesai: boolean;
    refleksi_tersimpan: boolean;
  };
  fase: FaseItem[];
}

const NAMA_FASE_MAP: Record<number, { judul: string; labelCt: string; deskripsi: string }> = {
  1: {
    judul: 'Orientasi Masalah',
    labelCt: 'Dekomposisi',
    deskripsi: 'Memilih dan menyusun sub-pertanyaan kunci untuk membedah masalah menjadi bagian terkelola.',
  },
  2: {
    judul: 'Pengorganisasian Informasi',
    labelCt: 'Abstraksi & Dekomposisi',
    deskripsi: 'Menyortir data penting ke dalam kategori Diketahui, Ditanya, dan data Tidak Relevan.',
  },
  3: {
    judul: 'Penyelidikan Lapangan',
    labelCt: 'Pengenalan Pola & Abstraksi',
    deskripsi: 'Menganalisis hubungan gaya dan luas bidang tekan melalui simulasi interaktif.',
  },
  4: {
    judul: 'Pengembangan Solusi',
    labelCt: 'Desain Algoritma',
    deskripsi: 'Menyusun urutan langkah sistematis serta menghitung nilai tekanan dan satuan yang tepat.',
  },
  5: {
    judul: 'Evaluasi & Debugging',
    labelCt: 'Debugging',
    deskripsi: 'Menemukan kekeliruan perhitungan/satuan pada langkah solusi, memperbaiki, dan menghitung ulang.',
  },
};

export default function PengantarMisiPage({
  params,
}: {
  params: Promise<{ nomor: string }>;
}) {
  const resolvedParams = use(params);
  const nomorMisi = parseInt(resolvedParams.nomor, 10);
  const router = useRouter();

  const [data, setData] = useState<MisiData | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorTerkunci, setErrorTerkunci] = useState<{
    pesan: string;
    rincian?: any;
  } | null>(null);
  const [sesiDitutup, setSesiDitutup] = useState(false);

  // Modal P-01 Terkunci untuk fase yang belum terbuka
  const [modalP01, setModalP01] = useState<{
    isOpen: boolean;
    judul: string;
    pesanSyarat: string;
    targetHref?: string;
  }>({
    isOpen: false,
    judul: '',
    pesanSyarat: '',
  });

  async function muatDataMisi() {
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

      if (json.ok && json.data) {
        setData(json.data);
      } else {
        setErrorTerkunci({
          pesan: json?.error?.pesan || 'Gagal memuat data misi.',
        });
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
    muatDataMisi();
  }, [nomorMisi]);

  if (loading) {
    return (
      <div className="space-y-4 py-6 max-w-lg mx-auto">
        <div className="h-6 w-32 bg-neutral-200 rounded animate-pulse" />
        <div className="h-10 w-3/4 bg-neutral-200 rounded animate-pulse" />
        <div className="h-44 bg-neutral-100 rounded-3xl animate-pulse" />
        <div className="space-y-3 pt-3">
          <div className="h-20 bg-neutral-100 rounded-2xl animate-pulse" />
          <div className="h-20 bg-neutral-100 rounded-2xl animate-pulse" />
          <div className="h-20 bg-neutral-100 rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  // Tampilkan Halaman Terkunci jika 403 TERKUNCI (user-flow.md Bagian 2.1 & 3.1)
  if (errorTerkunci) {
    return (
      <HalamanTerkunci
        judul={`Misi ${nomorMisi} Belum Terbuka`}
        pesan={errorTerkunci.pesan}
        rincian={errorTerkunci.rincian}
        targetHref="/peta"
        targetLabel="Kembali ke Peta Belajar"
      />
    );
  }

  if (!data) return null;

  const { misi, fase } = data;

  // Cari fase aktif pertama yang belum selesai
  const faseAktif =
    fase.find((f) => f.status === 'terbuka') ||
    fase.find((f) => f.status !== 'selesai' && f.status !== 'dibantu') ||
    fase[0];

  function handleKlikFase(f: FaseItem) {
    if (f.status === 'terkunci') {
      const faseSebelumnya = fase.find((prev) => prev.nomor === f.nomor - 1);
      setModalP01({
        isOpen: true,
        judul: `Fase ${f.nomor}: ${NAMA_FASE_MAP[f.nomor]?.judul || f.jenis} Terkunci`,
        pesanSyarat: `Tuntaskan seluruh aktivitas pada Fase ${f.nomor - 1}${
          faseSebelumnya ? ` (${NAMA_FASE_MAP[faseSebelumnya.nomor]?.judul})` : ''
        } sebelum melanjutkan.`,
        targetHref: `/misi/${nomorMisi}/fase/${faseAktif.nomor}`,
      });
      return;
    }

    router.push(`/misi/${nomorMisi}/fase/${f.nomor}`);
  }

  return (
    <div className="space-y-5 pb-10 max-w-lg mx-auto">
      {/* 1. Navigasi & Breadcrumb */}
      <div className="flex items-center justify-between gap-2">
        <Link
          href="/peta"
          className="inline-flex items-center gap-2 text-[14px] font-extrabold text-neutral-900 hover:bg-neutral-100 min-h-[48px] px-3 rounded-full border-2 border-neutral-300 bg-white"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Peta Belajar</span>
        </Link>

        <span className="text-[14px] font-extrabold px-3.5 py-1 bg-neutral-100 text-neutral-900 rounded-full border-2 border-neutral-300">
          Misi {nomorMisi} dari 3
        </span>
      </div>

      {/* 2. Judul Misi */}
      <div>
        <h1 className="text-[28px] leading-[34px] font-extrabold text-neutral-900">
          {misi.judul}
        </h1>
        <p className="text-[16px] leading-[24px] text-neutral-600 font-semibold mt-1">
          Selesaikan 5 langkah penyelidikan berikut secara berurutan.
        </p>
      </div>

      {/* 3. Kartu Konteks Masalah */}
      <div className="bg-neutral-900 text-white p-5 rounded-md border-2 border-neutral-300 space-y-3">
        <div className="flex items-center gap-2 text-white font-extrabold text-[18px]">
          <Target className="w-5 h-5" aria-hidden="true" />
          <span>Tantangan Masalah</span>
        </div>

        <p className="text-[16px] leading-[25px] text-white font-semibold">
          {misi.konteks_masalah}
        </p>

        <div className="pt-2.5 flex items-center gap-2 text-[14px] text-bg/90 font-bold border-t-2 border-bg/20">
          <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Gunakan konsep tekanan zat padat (P = F/A) untuk memecahkannya.</span>
        </div>
      </div>

      {/* 4. Daftar 5 Fase PBL (Wireframe S-09) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-xs sm:text-sm font-extrabold text-neutral-900 uppercase tracking-wider">
            Alur 5 Fase Investigasi
          </h2>
          <span className="text-xs text-neutral-600 font-semibold">
            {fase.filter((f) => f.status === 'selesai' || f.status === 'dibantu').length} dari 5 Fase
          </span>
        </div>

        <div className="space-y-2.5">
          {fase.map((f) => {
            const info = NAMA_FASE_MAP[f.nomor] || {
              judul: f.jenis,
              labelCt: f.ct_utama?.join(', ') || 'CT',
              deskripsi: '',
            };

            const isTerkunci = f.status === 'terkunci';
            const isSelesai = f.status === 'selesai';
            const isDibantu = f.status === 'dibantu';
            const isTerbuka = f.status === 'terbuka';

            return (
              <div
                key={f.id}
                onClick={() => handleKlikFase(f)}
                className={`w-full p-4 rounded-2xl border text-left transition-all cursor-pointer min-h-[44px] flex items-start justify-between gap-3 ${
                  isTerkunci
                    ? 'bg-neutral-100 border-neutral-300 text-neutral-400 opacity-75'
                    : isSelesai
                    ? 'bg-neutral-100 border-neutral-300 hover:border-neutral-300 shadow-2xs'
                    : isDibantu
                    ? 'bg-neutral-100 border-neutral-300 hover:border-neutral-300 shadow-2xs'
                    : 'bg-white border-neutral-300 hover:border-neutral-300 shadow-xs ring-1 ring-neutral-400'
                }`}
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[11px] font-extrabold text-neutral-600">
                      FASE {f.nomor}
                    </span>
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-neutral-100 text-neutral-900">
                      {info.labelCt}
                    </span>
                    {isSelesai && (
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-neutral-100 text-neutral-900 inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-neutral-600" />
                        Selesai
                      </span>
                    )}
                    {isDibantu && (
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-neutral-100 text-neutral-900 inline-flex items-center gap-1">
                        <HelpCircle className="w-3 h-3 text-neutral-600" />
                        Dibantu
                      </span>
                    )}
                    {isTerbuka && (
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-neutral-900 text-white animate-pulse">
                        Sedang Aktif
                      </span>
                    )}
                  </div>

                  <h3
                    className={`text-sm font-bold leading-snug ${
                      isTerkunci ? 'text-neutral-600' : 'text-neutral-900'
                    }`}
                  >
                    {info.judul}
                  </h3>

                  <p className="text-[11px] text-neutral-600 font-normal leading-relaxed line-clamp-2">
                    {info.deskripsi}
                  </p>

                  <div className="pt-1 flex items-center gap-2 text-[10px] text-neutral-400 font-medium">
                    <span>
                      {f.aktivitasSelesai} dari {f.totalAktivitas} aktivitas tuntas
                    </span>
                  </div>
                </div>

                <div className="self-center flex-shrink-0">
                  {isTerkunci ? (
                    <div className="w-9 h-9 rounded-xl bg-neutral-200 text-neutral-400 flex items-center justify-center">
                      <Lock className="w-4 h-4" />
                    </div>
                  ) : isSelesai ? (
                    <div className="w-9 h-9 rounded-xl bg-neutral-100 text-neutral-900 flex items-center justify-center">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                  ) : isDibantu ? (
                    <div className="w-9 h-9 rounded-xl bg-neutral-100 text-neutral-900 flex items-center justify-center">
                      <HelpCircle className="w-5 h-5" />
                    </div>
                  ) : (
                    <div className="w-9 h-9 rounded-xl bg-neutral-900 text-white flex items-center justify-center shadow-xs">
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. Tombol Aksi Utama */}
      <div className="pt-3 space-y-3">
        {misi.semua_fase_selesai ? (
          misi.refleksi_tersimpan ? (
            <div className="space-y-3">
              <div className="p-4 bg-neutral-100 border-2 border-neutral-300 rounded-md flex items-center gap-2.5 text-neutral-900 text-[15px] font-extrabold">
                <CheckCircle2 className="w-5 h-5 text-neutral-900 shrink-0" aria-hidden="true" />
                <span>Semua 5 fase dan refleksi Misi {nomorMisi} sudah selesai!</span>
              </div>
              <Link
                href={`/misi/${nomorMisi}/refleksi`}
                className="w-full min-h-[56px] px-6 py-3 bg-white text-neutral-900 border-2 border-neutral-300 rounded-full font-extrabold text-[18px] flex items-center justify-center gap-2"
              >
                <span>Lihat Catatan Refleksi</span>
                <ChevronRight className="w-5 h-5" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <Link
              href={`/misi/${nomorMisi}/refleksi`}
              className="w-full min-h-[56px] px-6 py-3 bg-neutral-900 text-surface border-2 border-neutral-300 rounded-full font-extrabold text-[19px] flex items-center justify-center gap-2"
            >
              <span>Tulis Refleksi Misi</span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </Link>
          )
        ) : (
          <Link
            href={`/misi/${nomorMisi}/fase/${faseAktif.nomor}`}
            className="w-full min-h-[56px] px-6 py-3 bg-neutral-900 text-surface border-2 border-neutral-300 rounded-full font-extrabold text-[19px] flex items-center justify-center gap-2"
          >
            <Play className="w-5 h-5 fill-current" aria-hidden="true" />
            <span>
              {faseAktif.aktivitasSelesai > 0
                ? `Lanjut Fase ${faseAktif.nomor}`
                : `Mulai Fase ${faseAktif.nomor}`}
            </span>
          </Link>
        )}
      </div>

      {/* Pop-up P-01 Terkunci */}
      <PopUpP01Terkunci
        isOpen={modalP01.isOpen}
        judul={modalP01.judul}
        pesanSyarat={modalP01.pesanSyarat}
        targetHref={modalP01.targetHref}
        targetLabel="Lanjutkan ke Fase Aktif"
        onClose={() => setModalP01((prev) => ({ ...prev, isOpen: false }))}
      />

      {/* Pop-up P-03 Sesi Ditutup */}
      <PopUpP03SesiDitutup
        isOpen={sesiDitutup}
        onClose={() => router.push('/peta')}
      />
    </div>
  );
}
