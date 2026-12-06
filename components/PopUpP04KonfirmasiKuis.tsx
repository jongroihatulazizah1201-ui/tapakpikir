'use client';

import React from 'react';
import { Send, AlertCircle, CheckCircle2, X } from 'lucide-react';

interface PopUpP04KonfirmasiKuisProps {
  isOpen: boolean;
  totalSoal: number;
  jumlahTerjawab: number;
  loading?: boolean;
  onKonfirmasi: () => void;
  onBatal: () => void;
}

/**
 * Pop-up P-04: Konfirmasi Kirim Kuis Akhir (BR-11, user-flow.md Bagian 2.1)
 * Menampilkan ringkasan soal belum dijawab dan mengingatkan status nilai resmi penelitian.
 */
export default function PopUpP04KonfirmasiKuis({
  isOpen,
  totalSoal,
  jumlahTerjawab,
  loading = false,
  onKonfirmasi,
  onBatal,
}: PopUpP04KonfirmasiKuisProps) {
  if (!isOpen) return null;

  const belumDijawab = Math.max(0, totalSoal - jumlahTerjawab);
  const semuaDijawab = belumDijawab === 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-card rounded-lg shadow-xl max-w-sm w-full p-5 space-y-4 border border-border">
        <div className="flex items-start justify-between">
          <div
            className={`w-12 h-12 rounded-lg flex items-center justify-center ${
              semuaDijawab
                ? 'bg-muted border border-border text-muted-foreground'
                : 'bg-muted border border-border text-muted-foreground'
            }`}
          >
            {semuaDijawab ? <CheckCircle2 className="w-6 h-6" /> : <AlertCircle className="w-6 h-6" />}
          </div>
          <button
            type="button"
            onClick={onBatal}
            disabled={loading}
            className="p-1.5 text-muted-foreground hover:text-foreground rounded-full hover:bg-muted min-w-[44px] min-h-[44px] flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="Tutup Pop-up"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div>
          <span className="text-[11px] font-bold text-foreground uppercase tracking-wider bg-muted px-2 py-0.5 rounded-md">
            P-04 · Konfirmasi Kuis
          </span>
          <h3 className="text-base font-extrabold text-foreground mt-1.5 leading-snug">
            Kirimkan Hasil Kuis Akhir?
          </h3>
          <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
            {semuaDijawab ? (
              <>
                Semua <strong>{totalSoal} soal</strong> telah berhasil kamu jawab! Pastikan kamu sudah yakin dengan semua pilihanmu.
              </>
            ) : (
              <>
                Kamu baru menjawab <strong>{jumlahTerjawab} dari {totalSoal} soal</strong>. Masih ada{' '}
                <strong className="text-foreground">{belumDijawab} soal yang belum terisi!</strong>
              </>
            )}
          </p>
        </div>

        {/* Peringatan Data Penelitian Resmi (BR-11) */}
        <div className="bg-muted border border-border rounded-md p-3 text-xs text-foreground space-y-1">
          <p className="font-bold flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            <span>Pemberitahuan Data Penelitian:</span>
          </p>
          <p className="text-[11px] text-foreground leading-normal font-normal pl-5">
            Nilai dari pengiriman pertama ini akan dicatat sebagai <strong>nilai resmi penelitian</strong>. Kamu tetap dapat mengulangi kuis nanti untuk latihan.
          </p>
        </div>

        <div className="pt-1 flex flex-col gap-2">
          <button
            type="button"
            onClick={onKonfirmasi}
            disabled={loading}
            className="w-full py-2.5 px-4 bg-primary hover:bg-primary text-primary-foreground font-bold text-xs rounded-md flex items-center justify-center gap-2 min-h-[44px] shadow-xs transition-all disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            <span>{loading ? 'Mengirim Jawaban...' : 'Ya, Kirim Sekarang'}</span>
          </button>
          <button
            type="button"
            onClick={onBatal}
            disabled={loading}
            className="w-full py-2.5 px-4 text-muted-foreground hover:text-foreground hover:bg-muted font-bold text-xs rounded-md min-h-[44px] transition-colors"
          >
            Periksa Kembali
          </button>
        </div>
      </div>
    </div>
  );
}
