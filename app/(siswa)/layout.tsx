import React from 'react';
import { redirect } from 'next/navigation';
import { ambilKonteks } from '@/lib/konteks';
import { createServiceClient } from '@/lib/supabase/service';
import TopAppBar from '@/components/TopAppBar';
import BottomNav from '@/components/BottomNav';

export default async function SiswaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const konteks = await ambilKonteks();

  if (!konteks || !konteks.profil || !konteks.profil.is_active) {
    redirect('/masuk');
  }

  const { profil } = konteks;

  let namaKelas = 'IX-E';
  if (profil.kelas_id && profil.kelas_id !== 'mock-kelas-id') {
    try {
      const supabaseAdmin = createServiceClient();
      const { data: k } = await supabaseAdmin
        .from('kelas')
        .select('nama')
        .eq('id', profil.kelas_id)
        .maybeSingle();
      if (k) namaKelas = k.nama;
    } catch {}
  }

  return (
    <div className="h-[100dvh] overflow-hidden flex flex-col text-foreground antialiased overscroll-none">
      <TopAppBar
        nama={profil.nama}
        peran={profil.peran}
        kelas={namaKelas}
        validationMode={konteks.bypassKunci}
      />

      <main className="flex-1 min-h-0 overflow-y-auto overscroll-y-contain w-full max-w-[480px] mx-auto px-[20px] py-4 pb-6">
        {children}
      </main>

      <BottomNav />
    </div>
  );
}
