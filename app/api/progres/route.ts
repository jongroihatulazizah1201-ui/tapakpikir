import { NextResponse } from 'next/server';
import { ambilKonteks } from '@/lib/konteks';
import { createServiceClient } from '@/lib/supabase/service';
import { KomponenCT, DAFTAR_KOMPONEN_CT } from '@/lib/engine/nilai-kuis';

export async function GET() {
  try {
    const konteks = await ambilKonteks();

    if (!konteks) {
      return NextResponse.json(
        { ok: false, error: { kode: 'TIDAK_MASUK', pesan: 'Sesi tidak valid.' } },
        { status: 401 }
      );
    }

    const supabase = createServiceClient();
    const siswaId = konteks.user.id;

    // 1. Ambil seluruh aktivitas terbit dan progres siswa untuk kalkulasi CT
    const { data: semuaAktivitas } = await supabase
      .from('aktivitas')
      .select(`
        id, urutan, jenis, komponen_ct,
        fase:fase_id (
          id, nomor, jenis,
          misi:misi_id (
            id, nomor, judul
          )
        )
      `)
      .eq('terbit', true);

    const { data: semuaProgres } = await supabase
      .from('aktivitas_progres')
      .select('aktivitas_id, status, jumlah_salah, tingkat_tertinggi')
      .eq('siswa_id', siswaId);

    const mapProgres = new Map((semuaProgres || []).map((p) => [p.aktivitas_id, p]));

    // Hitung per komponen CT dari aktivitas PBL
    const ctStats: Record<KomponenCT, { tuntas: number; total: number }> = {
      dekomposisi: { tuntas: 0, total: 0 },
      pengenalan_pola: { tuntas: 0, total: 0 },
      abstraksi: { tuntas: 0, total: 0 },
      desain_algoritma: { tuntas: 0, total: 0 },
      debugging: { tuntas: 0, total: 0 },
    };

    const daftarAktivitasDibantu: Array<{
      id: string;
      urutan: number;
      jenis: string;
      komponen_ct: string;
      misi_nomor: number;
      misi_judul: string;
      fase_nomor: number;
      jumlah_salah: number;
      tingkat_tertinggi: number;
    }> = [];

    for (const akt of semuaAktivitas || []) {
      const prog = mapProgres.get(akt.id);
      const isSelesai = prog?.status === 'selesai' || prog?.status === 'dibantu';
      const isDibantu = prog?.status === 'dibantu';

      const ctList = Array.isArray(akt.komponen_ct)
        ? (akt.komponen_ct as string[])
        : akt.komponen_ct
        ? [String(akt.komponen_ct)]
        : [];

      for (const ctItem of ctList) {
        if (ctItem in ctStats) {
          const key = ctItem as KomponenCT;
          ctStats[key].total += 1;
          if (isSelesai) {
            ctStats[key].tuntas += 1;
          }
        }
      }

      if (isDibantu) {
        const f = (akt as any).fase;
        const m = f?.misi;
        daftarAktivitasDibantu.push({
          id: akt.id,
          urutan: akt.urutan,
          jenis: akt.jenis,
          komponen_ct: ctList[0] || '',
          misi_nomor: m?.nomor || 1,
          misi_judul: m?.judul || 'Misi PBL',
          fase_nomor: f?.nomor || 1,
          jumlah_salah: prog?.jumlah_salah || 3,
          tingkat_tertinggi: prog?.tingkat_tertinggi || 3,
        });
      }
    }

    const ringkasanCt = DAFTAR_KOMPONEN_CT.map((k) => {
      const s = ctStats[k];
      const persentase = s.total > 0 ? Math.round((s.tuntas * 100) / s.total) : 0;
      return {
        komponen: k,
        tuntas: s.tuntas,
        total: s.total,
        persentase,
      };
    });

    // 2. Ambil seluruh catatan refleksi siswa (FR-22, FR-23)
    const { data: refleksiList } = await supabase
      .from('refleksi')
      .select(`
        id, skala_keyakinan, langkah_sulit, dibuat_pada,
        misi:misi_id (
          id, nomor, judul
        )
      `)
      .eq('siswa_id', siswaId)
      .order('dibuat_pada', { ascending: true });

    const daftarRefleksi = (refleksiList || []).map((r) => ({
      id: r.id,
      skala_keyakinan: r.skala_keyakinan,
      langkah_sulit: r.langkah_sulit,
      dibuat_pada: r.dibuat_pada,
      misi_nomor: (r as any).misi?.nomor || 0,
      misi_judul: (r as any).misi?.judul || 'Misi',
    }));

    // 3. Ambil data nilai kuis akhir siswa
    const { data: kuisResmi } = await supabase
      .from('kuis_percobaan')
      .select('id, percobaan_ke, nilai, jumlah_benar, jumlah_soal, ringkasan_ct, kirim_pada')
      .eq('siswa_id', siswaId)
      .eq('resmi', true)
      .not('kirim_pada', 'is', null)
      .maybeSingle();

    const { data: kuisLatihanList } = await supabase
      .from('kuis_percobaan')
      .select('id, percobaan_ke, nilai, jumlah_benar, jumlah_soal, ringkasan_ct, kirim_pada')
      .eq('siswa_id', siswaId)
      .eq('resmi', false)
      .not('kirim_pada', 'is', null)
      .order('nilai', { ascending: false });

    const kuisLatihanTerbaik = kuisLatihanList && kuisLatihanList.length > 0 ? kuisLatihanList[0] : null;

    // Cari komponen CT terlemah dari hasil kuis resmi (FR-20)
    let kuisKomponenLemah: string | null = null;
    if (kuisResmi?.ringkasan_ct && Array.isArray(kuisResmi.ringkasan_ct)) {
      const itemLemah = kuisResmi.ringkasan_ct.find((item: any) => item.lemah);
      if (itemLemah) {
        kuisKomponenLemah = itemLemah.komponen;
      }
    }

    // 4. Hitung ringkasan umum (materi & misi)
    const [{ count: totalMateriCount }, { count: materiSelesaiCount }, { count: totalMisiCount }] =
      await Promise.all([
        supabase
          .from('materi_bagian')
          .select('id', { count: 'exact', head: true })
          .eq('terbit', true),
        supabase
          .from('progres_materi')
          .select('bagian_id', { count: 'exact', head: true })
          .eq('siswa_id', siswaId)
          .not('dibaca_pada', 'is', null),
        supabase.from('misi').select('id', { count: 'exact', head: true }),
      ]);

    const totalMisi = totalMisiCount || 3;
    const misiSelesai = daftarRefleksi.length;
    const totalMateri = totalMateriCount || 5;
    const materiSelesai = materiSelesaiCount || 0;
    const totalItem = totalMateri + totalMisi;
    const tuntasItem = materiSelesai + misiSelesai;
    const persentaseTotal = totalItem > 0 ? Math.round((tuntasItem * 100) / totalItem) : 0;

    const ringkasanUmum = {
      materi_selesai: materiSelesai,
      total_materi: totalMateri,
      misi_selesai: misiSelesai,
      total_misi: totalMisi,
      persentase_total: persentaseTotal,
    };

    const kuisInfo = {
      ada: Boolean(kuisResmi),
      sudah_mengerjakan: Boolean(kuisResmi),
      percobaan_id: kuisResmi?.id || kuisLatihanTerbaik?.id || undefined,
      resmi: Boolean(kuisResmi),
      nilai: kuisResmi?.nilai ?? kuisLatihanTerbaik?.nilai ?? undefined,
      nilai_resmi: kuisResmi?.nilai ?? null,
      jumlah_benar_resmi: kuisResmi?.jumlah_benar ?? null,
      total_soal_resmi: kuisResmi?.jumlah_soal ?? null,
      ringkasan_ct_resmi: kuisResmi?.ringkasan_ct ?? null,
      komponen_lemah: kuisKomponenLemah,
      komponen_terlemah: kuisKomponenLemah,
      total_percobaan: (kuisResmi ? 1 : 0) + (kuisLatihanList?.length || 0),
      nilai_latihan_terbaik: kuisLatihanTerbaik?.nilai ?? null,
    };

    return NextResponse.json({
      ok: true,
      data: {
        ringkasan_ct: ringkasanCt,
        aktivitas_dibantu: daftarAktivitasDibantu,
        daftar_refleksi: daftarRefleksi,
        refleksi_misi: daftarRefleksi.map((r) => ({
          misi_id: r.id,
          misi_nomor: r.misi_nomor,
          misi_judul: r.misi_judul,
          rating_keyakinan: r.skala_keyakinan,
          catatan_refleksi: r.langkah_sulit,
          diisi_pada: r.dibuat_pada,
        })),
        kuis: kuisInfo,
        kuis_terakhir: kuisInfo,
        ringkasan_umum: ringkasanUmum,
      },
    });
  } catch (err: any) {
    console.error('Galat GET /api/progres:', err);
    return NextResponse.json(
      { ok: false, error: { kode: 'SERVER', pesan: err.message || 'Terjadi kesalahan server.' } },
      { status: 500 }
    );
  }
}
