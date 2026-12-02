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

  let namaKelas = 'IX-A';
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
    <div className="min-h-screen flex flex-col bg-white text-neutral-900 antialiased">
      <TopAppBar
        nama={profil.nama}
        peran={profil.peran}
        kelas={namaKelas}
        validationMode={profil.validation_mode}
      />

      <main className="flex-1 w-full max-w-[480px] mx-auto px-[20px] py-4 pb-28">
        {children}
      </main>

      <BottomNav />
    </div>
  );
}
