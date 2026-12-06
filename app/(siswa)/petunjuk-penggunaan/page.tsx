'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Target, Cpu, HelpCircle, Lock, ChevronRight, ChevronLeft, ArrowRight, CheckCircle2 } from 'lucide-react';

const SLIDES = [
  {
    nomor: 1,
    judul: '1. Pembelajaran Berbasis Masalah (PBL)',
    subjudul: 'Memecahkan Masalah Nyata Tekanan Zat Padat',
    icon: Target,
    warna: 'bg-muted text-foreground',
    poin: [
      {
        judul: 'Tiga Misi Kontekstual',
        teks: 'Kamu akan menyelesaikan 3 skenario dunia nyata yang dekat dengan kehidupan sehari-hari: menyelamatkan sepatu dari lumpur, merancang papan salju/pasir, dan mengevaluasi fondasi gedung sekolah.',
      },
      {
        judul: 'Eksplorasi Konsep Tekanan ($P = F / A$)',
        teks: 'Besar tekanan ditentukan oleh gaya tekan yang bekerja dan luas bidang sentuh. Melalui aplikasi ini, kamu akan membuktikan bahwa benda berat tidak selalu menghasilkan tekanan paling besar jika luas permukaannya memadai.',
      },
    ],
  },
  {
    nomor: 2,
    judul: '2. Lima Fase Berpikir Komputasional (CT)',
    subjudul: 'Melatih 5 Keterampilan Logis Pemecahan Masalah',
    icon: Cpu,
    warna: 'bg-muted text-foreground',
    poin: [
      {
        judul: 'Fase 1: Dekomposisi',
        teks: 'Memecah masalah utama menjadi sub-pertanyaan yang terfokus agar lebih mudah ditangani tahap demi tahap.',
      },
      {
        judul: 'Fase 2: Abstraksi',
        teks: 'Menyortir informasi yang diketahui dan ditanya, serta membuang informasi pengecoh yang tidak relevan dengan persoalan.',
      },
      {
        judul: 'Fase 3: Pengenalan Pola',
        teks: 'Melakukan uji coba interaktif pada simulasi fisika untuk mengidentifikasi pola hubungan matematis antara gaya, luas, dan tekanan.',
      },
      {
        judul: 'Fase 4: Desain Algoritma',
        teks: 'Menyusun urutan langkah penyelesaian matematis dan menghitung nilai tekanan dengan satuan yang benar (Pascal/Pa).',
      },
      {
        judul: 'Fase 5: Debugging (Analisis Kesalahan)',
        teks: 'Memeriksa lembar kerja yang memuat kesalahan diagnostik (rumus terbalik, satuan keliru, atau hasil hitung salah), menandai kesalahannya, dan memperbaiki perhitungan.',
      },
    ],
  },
  {
    nomor: 3,
    judul: '3. Sistem Petunjuk Otomatis (Scaffolding)',
    subjudul: 'Bantuan Bertingkat T1, T2, hingga T3',
    icon: HelpCircle,
    warna: 'bg-warning/10 text-warning',
    poin: [
      {
        judul: 'Petunjuk T1 (Pengarah Umum)',
        teks: 'Dapat dibuka kapan saja saat kamu merasa bingung mengenai arah penyelidikan masalah.',
      },
      {
        judul: 'Petunjuk T2 & T3 (Petunjuk Terarah & Analogi)',
        teks: 'Terbuka berurutan setelah kamu pernah menjawab salah. Petunjuk memandu hubungan konsep tanpa pernah membocorkan jawaban akhir.',
      },
      {
        judul: 'Bantuan Darurat ("Dibantu")',
        teks: 'Jika kamu mengalami 3 kali jawaban keliru dan petunjuk T3 telah dibuka, aplikasi akan menampilkan pembahasan langkah tersebut sehingga kamu dapat melanjutkan belajar tanpa mengalami hambatan.',
      },
    ],
  },
  {
    nomor: 4,
    judul: '4. Aturan Penguncian & Alur Belajar',
    subjudul: 'Progres Bertahap dan Penyimpanan Otomatis',
    icon: Lock,
    warna: 'bg-success/10 text-success',
    poin: [
      {
        judul: 'Materi Pokok Selalu Terbuka',
        teks: 'Materi 1 dan 2 terbuka langsung. Kamu dapat membuka kembali materi kapan saja, bahkan saat sedang berada di tengah pengerjaan misi.',
      },
      {
        judul: 'Urutan Fase & Misi Terkunci',
        teks: 'Selesaikan fase sebelumnya untuk membuka fase berikutnya. Setelah 5 fase di suatu misi selesai, isi Refleksi Misi untuk membuka misi selanjutnya.',
      },
      {
        judul: 'Kuis Akhir dan Data Penelitian',
        teks: 'Kuis akhir terbuka setelah Misi 1, 2, dan 3 tuntas. Nilai percobaan pertama dikunci sebagai data penelitian skripsi resmi, namun kamu tetap dapat mengulangi kuis untuk latihan.',
      },
    ],
  },
];

export default function PetunjukPenggunaanPage() {
  const router = useRouter();
  const [slideAktif, setSlideAktif] = useState(0);
  const [loading, setLoading] = useState(false);

  const current = SLIDES[slideAktif];
  const isTerakhir = slideAktif === SLIDES.length - 1;

  async function handleSelesai() {
    setLoading(true);
    try {
      localStorage.setItem('hasCompletedGuide', 'true');
      localStorage.setItem('tp_petunjuk_popup_tutup', '1');
    } catch {
      // Abaikan jika localStorage tidak tersedia
    }
    try {
      await fetch('/api/orientasi/selesai', { method: 'POST' });
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      router.push('/beranda');
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header Orientasi */}
      <div className="bg-card rounded-md p-5 sm:p-6 border border-border flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 rounded-md flex items-center justify-center ${current.warna}`}>
            <current.icon className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-foreground uppercase tracking-wider">
              Layar {slideAktif + 1} dari {SLIDES.length}
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-text-primary leading-tight mt-0.5">
              {current.judul}
            </h2>
          </div>
        </div>
      </div>

      {/* Konten Slide */}
      <div className="bg-card rounded-md p-6 border border-border space-y-5">
        <h3 className="text-sm font-semibold text-text-secondary border-b border-border pb-2">
          {current.subjudul}
        </h3>

        <div className="space-y-4">
          {current.poin.map((item, idx) => (
            <div key={idx} className="bg-muted/40 rounded-lg p-4 border border-border/60">
              <h4 className="text-sm font-bold text-text-primary mb-1">{item.judul}</h4>
              <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">{item.teks}</p>
            </div>
          ))}
        </div>

        {/* Indikator Titik Slide */}
        <div className="flex items-center justify-center gap-2 pt-2">
          {SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => setSlideAktif(i)}
              className={`h-2 rounded-full transition-all ${
                i === slideAktif ? 'w-8 bg-primary' : 'w-2 bg-muted'
              }`}
              aria-label={`Layar ${i + 1}`}
            />
          ))}
        </div>
      </div>

      {/* Navigasi Footer */}
      <div className="flex items-center justify-between gap-3 p-4 bg-card rounded-md border border-border">
        <button
          onClick={() => setSlideAktif((prev) => Math.max(0, prev - 1))}
          disabled={slideAktif === 0}
          className={`px-4 py-2.5 rounded-lg text-sm font-medium flex items-center gap-1.5 min-h-[44px] transition-colors ${
            slideAktif === 0
              ? 'text-muted-foreground/40 cursor-not-allowed'
              : 'text-text-primary hover:bg-muted'
          }`}
        >
          <ChevronLeft className="w-4 h-4" />
          Sebelumnya
        </button>

        {isTerakhir ? (
          <button
            onClick={handleSelesai}
            disabled={loading}
            className="px-6 py-2.5 bg-primary hover:bg-primary text-primary-foreground font-bold text-sm rounded-lg flex items-center gap-2 min-h-[44px] transition-all"
          >
            <CheckCircle2 className="w-4 h-4" />
            {loading ? 'Menyimpan...' : 'Mulai Menjelajahi Beranda'}
          </button>
        ) : (
          <button
            onClick={() => setSlideAktif((prev) => Math.min(SLIDES.length - 1, prev + 1))}
            className="px-6 py-2.5 bg-primary hover:bg-primary text-primary-foreground font-bold text-sm rounded-lg flex items-center gap-1.5 min-h-[44px] transition-all"
          >
            Lanjut
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}

