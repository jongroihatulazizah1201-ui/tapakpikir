'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  FileText,
  Video,
  HelpCircle,
  Download,
  Lock,
  ArrowRight,
  ExternalLink,
  Sparkles,
} from 'lucide-react';
import PopUpP02UnduhTerkunci from '@/components/PopUpP02UnduhTerkunci';

interface MateriTambahanItem {
  id: string;
  jenis: 'pdf' | 'video' | 'kuis';
  judul: string;
  keterangan: string;
  ukuran_byte?: number;
  video_url?: string;
  terkunci: boolean;
  syarat?: {
    bagianKode: string;
    bagianJudul: string;
    waktuAktifDetik: number;
    batasDetik: number;
    gulirSelesai: boolean;
    cekBenar: boolean;
  } | null;
}

export default function MateriTambahanPage() {
  const [items, setItems] = useState<MateriTambahanItem[]>([]);
  const [loading, setLoading] = useState(true);

  // State untuk Pop-up P-02
  const [popupP02, setPopupP02] = useState<{
    isOpen: boolean;
    judul: string;
    syarat: any;
  }>({
    isOpen: false,
    judul: '',
    syarat: null,
  });

  async function muatTambahan() {
    try {
      setLoading(true);
      const res = await fetch('/api/tambahan');
      const json = await res.json();
      if (json.ok && json.data) {
        setItems(json.data.items || []);
      }
    } catch (e) {
      console.error('Gagal memuat materi tambahan:', e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    muatTambahan();
  }, []);

  function handleKlikUnduh(item: MateriTambahanItem) {
    if (item.terkunci) {
      setPopupP02({
        isOpen: true,
        judul: item.judul,
        syarat: item.syarat,
      });
    } else {
      // Buka unduhan berkas PDF
      window.open(`/api/unduhan/${item.id}`, '_blank');
    }
  }

  function formatUkuran(byte?: number) {
    if (!byte) return '';
    const mb = byte / (1024 * 1024);
    return `${mb.toFixed(1)} MB`;
  }

  return (
    <div className="max-w-md mx-auto space-y-4 pb-16">
      {/* Header S-08 */}
      <div className="bg-card rounded-lg border border-border p-4 shadow-xs space-y-1">
        <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
          Pengayaan Guru
        </span>
        <h2 className="text-lg font-extrabold text-foreground leading-snug">
          Materi Tambahan & Pengayaan
        </h2>
        <p className="text-xs text-muted-foreground font-medium">
          Modul PDF, video pembelajaran, dan kuis latihan mandiri dari guru IPA.
        </p>
      </div>

      {loading ? (
        <div className="space-y-3 animate-pulse">
          <div className="h-28 bg-muted rounded-lg w-full" />
          <div className="h-28 bg-muted rounded-lg w-full" />
          <div className="h-28 bg-muted rounded-lg w-full" />
        </div>
      ) : items.length === 0 ? (
        <div className="bg-card rounded-lg border border-border p-8 text-center space-y-3 shadow-xs">
          <div className="w-14 h-14 bg-muted rounded-lg flex items-center justify-center text-muted-foreground mx-auto">
            <FileText className="w-7 h-7" />
          </div>
          <h3 className="text-sm font-bold text-foreground">Belum Ada Materi Tambahan</h3>
          <p className="text-xs text-muted-foreground max-w-xs mx-auto leading-relaxed">
            Guru belum menambahkan materi pengayaan untuk kelasmu saat ini. Silakan fokus pada modul materi pokok dan misi di Peta Belajar.
          </p>
          <div className="pt-2">
            <Link
              href="/peta"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary hover:bg-primary text-primary-foreground rounded-md text-xs font-bold min-h-[44px] shadow-xs"
            >
              <span>Buka Peta Belajar</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const isPdf = item.jenis === 'pdf';
            const isVideo = item.jenis === 'video';
            const isKuis = item.jenis === 'kuis';

            return (
              <div
                key={item.id}
                className="bg-card rounded-lg border border-border p-4 shadow-xs space-y-3 transition-all"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-10 h-10 rounded-md flex items-center justify-center flex-shrink-0 mt-0.5 ${
                        isPdf
                          ? 'bg-muted text-muted-foreground border border-border'
                          : isVideo
                          ? 'bg-muted text-muted-foreground border border-border'
                          : 'bg-muted text-muted-foreground border border-border'
                      }`}
                    >
                      {isPdf && <FileText className="w-5 h-5" />}
                      {isVideo && <Video className="w-5 h-5" />}
                      {isKuis && <HelpCircle className="w-5 h-5" />}
                    </div>
                    <div>
                      <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md bg-muted text-foreground">
                        {isPdf ? 'Berkas PDF' : isVideo ? 'Video YouTube' : 'Kuis Latihan'}
                      </span>
                      <h3 className="text-sm font-bold text-foreground mt-1 leading-snug">
                        {item.judul}
                      </h3>
                      {item.keterangan && (
                        <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed font-normal">
                          {item.keterangan}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Aksi Berdasarkan Jenis */}
                <div className="pt-2 border-t border-border flex items-center justify-between">
                  <span className="text-[11px] text-muted-foreground font-medium">
                    {isPdf && item.ukuran_byte ? formatUkuran(item.ukuran_byte) : 'Materi Pengayaan'}
                  </span>

                  {isPdf && (
                    <button
                      type="button"
                      onClick={() => handleKlikUnduh(item)}
                      className={`py-2 px-3.5 text-xs font-bold rounded-md flex items-center gap-1.5 min-h-[44px] shadow-xs transition-all ${
                        item.terkunci
                          ? 'bg-muted text-foreground hover:bg-muted/80 border border-border'
                          : 'bg-primary text-primary-foreground hover:bg-primary'
                      }`}
                    >
                      {item.terkunci ? (
                        <>
                          <Lock className="w-4 h-4 text-foreground" />
                          <span>Unduh Terkunci (P-02)</span>
                        </>
                      ) : (
                        <>
                          <Download className="w-4 h-4" />
                          <span>Unduh PDF</span>
                        </>
                      )}
                    </button>
                  )}

                  {isVideo && item.video_url && (
                    <a
                      href={item.video_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2 px-3.5 bg-primary text-primary-foreground hover:bg-primary text-xs font-bold rounded-md flex items-center gap-1.5 min-h-[44px] shadow-xs"
                    >
                      <Video className="w-4 h-4" />
                      <span>Tonton Video</span>
                      <ExternalLink className="w-3.5 h-3.5 ml-0.5" />
                    </a>
                  )}

                  {isKuis && (
                    <button
                      type="button"
                      className="py-2 px-3.5 bg-primary text-primary-foreground hover:bg-primary text-xs font-bold rounded-md flex items-center gap-1.5 min-h-[44px] shadow-xs"
                    >
                      <HelpCircle className="w-4 h-4" />
                      <span>Mulai Kuis</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pop-up P-02: Pop-up Unduh Terkunci */}
      <PopUpP02UnduhTerkunci
        isOpen={popupP02.isOpen}
        judulMateri={popupP02.judul}
        syarat={popupP02.syarat}
        onClose={() => setPopupP02({ ...popupP02, isOpen: false })}
      />
    </div>
  );
}
