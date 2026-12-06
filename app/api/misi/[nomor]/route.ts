import { NextRequest, NextResponse } from 'next/server';
import { ambilKonteks } from '@/lib/konteks';
import { createServiceClient } from '@/lib/supabase/service';
import { StatusNode } from '@/lib/engine/penguncian';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ nomor: string }> }
) {
  try {
    const { nomor } = await params;
    const nomorMisi = parseInt(nomor, 10);

    if (isNaN(nomorMisi) || nomorMisi < 1 || nomorMisi > 3) {
      return NextResponse.json(
        { ok: false, error: { kode: 'VALIDASI', pesan: 'Nomor misi tidak valid (1-3).' } },
        { status: 400 }
      );
    }

    const konteks = await ambilKonteks();
    if (!konteks) {
      return NextResponse.json(
        { ok: false, error: { kode: 'TIDAK_MASUK', pesan: 'Sesi tidak valid atau telah berakhir.' } },
        { status: 401 }
      );
    }

    const supabase = createServiceClient();

    // 1 & 2. Cek Sesi Belajar + Ambil Data Misi (+ Misi Sebelum jika > 1) secara paralel
    const sesiPromise =
      konteks.profil.peran === 'siswa' && konteks.profil.kelas_id
        ? supabase
            .from('sesi_belajar')
            .select('terbuka')
            .eq('kelas_id', konteks.profil.kelas_id)
            .maybeSingle()
        : Promise.resolve({ data: null });

    const misiPromise = supabase
      .from('misi')
      .select('id, nomor, judul, konteks_masalah, auto_t1_setelah_salah, terbit')
      .eq('nomor', nomorMisi)
      .maybeSingle();

    const misiSebelumPromise =
      !konteks.bypassKunci && nomorMisi > 1
        ? supabase
            .from('misi')
            .select('id, nomor, judul')
            .eq('nomor', nomorMisi - 1)
            .single()
        : Promise.resolve({ data: null });

    const [{ data: sesi }, { data: misi, error: errMisi }, { data: misiSebelum }] =
      await Promise.all([sesiPromise, misiPromise, misiSebelumPromise]);

    if (sesi && !sesi.terbuka) {
      return NextResponse.json(
        {
          ok: false,
          error: {
            kode: 'SESI_DITUTUP',
            pesan: 'Sesi belajar untuk kelas Anda sedang ditutup oleh guru.',
          },
        },
        { status: 423 }
      );
    }

    if (errMisi || !misi) {
      return NextResponse.json(
        { ok: false, error: { kode: 'TIDAK_ADA', pesan: 'Misi tidak ditemukan.' } },
        { status: 404 }
      );
    }

    // 3. Aturan Penguncian Misi (BR-02, FR-09) secara batch paralel (tanpa loop N+1)
    if (!konteks.bypassKunci && nomorMisi > 1 && misiSebelum) {
      const misiSebelumNomor = nomorMisi - 1;
      const [{ data: refleksiSebelum }, { data: faseSebelumList }] = await Promise.all([
        supabase
          .from('refleksi')
          .select('id')
          .eq('siswa_id', konteks.user.id)
          .eq('misi_id', misiSebelum.id)
          .maybeSingle(),
        supabase
          .from('fase')
          .select('id')
          .eq('misi_id', misiSebelum.id),
      ]);

      let semuaFaseSebelumSelesai = true;
      const faseSebelumIds = (faseSebelumList || []).map((f) => f.id);
      if (faseSebelumIds.length > 0) {
        const { data: aktSebelumList } = await supabase
          .from('aktivitas')
          .select('id')
          .in('fase_id', faseSebelumIds)
          .eq('terbit', true);

        const aktSebelumIds = (aktSebelumList || []).map((a) => a.id);
        if (aktSebelumIds.length > 0) {
          const { data: progSebelumList } = await supabase
            .from('aktivitas_progres')
            .select('aktivitas_id, status')
            .eq('siswa_id', konteks.user.id)
            .in('aktivitas_id', aktSebelumIds);

          const selesaiSet = new Set(
            (progSebelumList || [])
              .filter((p) => p.status === 'selesai' || p.status === 'dibantu')
              .map((p) => p.aktivitas_id)
          );
          if (selesaiSet.size < aktSebelumIds.length) {
            semuaFaseSebelumSelesai = false;
          }
        }
      }

      if (!refleksiSebelum || !semuaFaseSebelumSelesai) {
        return NextResponse.json(
          {
            ok: false,
            error: {
              kode: 'TERKUNCI',
              pesan: `Misi ${nomorMisi} belum terbuka. Tuntaskan seluruh fase Misi ${misiSebelumNomor} (${misiSebelum.judul}) dan isi refleksinya terlebih dahulu.`,
              rincian: {
                misi_sebelum: misiSebelumNomor,
                judul_sebelum: misiSebelum.judul,
                fase_selesai: semuaFaseSebelumSelesai,
                refleksi_tersimpan: Boolean(refleksiSebelum),
              },
            },
          },
          { status: 403 }
        );
      }
    }

    // 4. Ambil Daftar 5 Fase + Refleksi Misi Ini secara paralel
    const [{ data: faseList }, { data: refleksiMisiIni }] = await Promise.all([
      supabase
        .from('fase')
        .select('id, nomor, jenis, ct_utama')
        .eq('misi_id', misi.id)
        .order('nomor'),
      supabase
        .from('refleksi')
        .select('id, skala_keyakinan, langkah_sulit, dibuat_pada')
        .eq('siswa_id', konteks.user.id)
        .eq('misi_id', misi.id)
        .maybeSingle(),
    ]);

    // Ambil seluruh aktivitas & progresnya secara batch (menggantikan loop N+1)
    const faseIds = (faseList || []).map((f) => f.id);
    const { data: semuaAktList } =
      faseIds.length > 0
        ? await supabase
            .from('aktivitas')
            .select('id, fase_id, urutan, jenis')
            .in('fase_id', faseIds)
            .eq('terbit', true)
            .order('urutan')
        : { data: [] };

    const semuaAktIds = (semuaAktList || []).map((a) => a.id);
    const { data: semuaProgList } =
      semuaAktIds.length > 0
        ? await supabase
            .from('aktivitas_progres')
            .select('aktivitas_id, status')
            .eq('siswa_id', konteks.user.id)
            .in('aktivitas_id', semuaAktIds)
        : { data: [] };

    const progMap = new Map<string, string>();
    (semuaProgList || []).forEach((p) => {
      progMap.set(p.aktivitas_id, p.status);
    });

    const aktByFaseMap = new Map<string, Array<{ id: string; urutan: number; jenis: string }>>();
    (semuaAktList || []).forEach((a) => {
      const arr = aktByFaseMap.get(a.fase_id) || [];
      arr.push({ id: a.id, urutan: a.urutan, jenis: a.jenis });
      aktByFaseMap.set(a.fase_id, arr);
    });

    const resultFase: Array<{
      id: string;
      nomor: number;
      jenis: string;
      ct_utama: string[];
      status: StatusNode;
      totalAktivitas: number;
      aktivitasSelesai: number;
      aktivitas: Array<{
        id: string;
        urutan: number;
        jenis: string;
        status: StatusNode;
      }>;
    }> = [];

    let faseSebelumnyaSelesai = true;

    for (const f of faseList || []) {
      const aktList = aktByFaseMap.get(f.id) || [];
      const totalAkt = aktList.length;
      let aktSelesaiCount = 0;
      let aktDibantuCount = 0;

      const aktItems: Array<{
        id: string;
        urutan: number;
        jenis: string;
        status: StatusNode;
      }> = [];

      let aktSebelumnyaSelesai = true;

      for (const a of aktList) {
        const progStatus = progMap.get(a.id);

        let aStatus: StatusNode = 'terkunci';
        if (progStatus === 'selesai') {
          aStatus = 'selesai';
          aktSelesaiCount++;
        } else if (progStatus === 'dibantu') {
          aStatus = 'dibantu';
          aktDibantuCount++;
        } else if (konteks.bypassKunci || (faseSebelumnyaSelesai && aktSebelumnyaSelesai)) {
          aStatus = 'terbuka';
        }

        aktItems.push({
          id: a.id,
          urutan: a.urutan,
          jenis: a.jenis,
          status: aStatus,
        });

        aktSebelumnyaSelesai = aStatus === 'selesai' || aStatus === 'dibantu';
      }

      const totalBerhasil = aktSelesaiCount + aktDibantuCount;
      const faseAktivitasTuntas = totalAkt > 0 && totalBerhasil === totalAkt;
      const bolehTerbuka: boolean = Boolean(konteks.bypassKunci || faseSebelumnyaSelesai);
      const faseSelesai: boolean = bolehTerbuka && faseAktivitasTuntas;

      let faseStatus: StatusNode = 'terkunci';
      if (faseSelesai) {
        faseStatus = aktDibantuCount > 0 ? 'dibantu' : 'selesai';
      } else if (bolehTerbuka) {
        faseStatus = 'terbuka';
      }

      resultFase.push({
        id: f.id,
        nomor: f.nomor,
        jenis: f.jenis,
        ct_utama: f.ct_utama,
        status: faseStatus,
        totalAktivitas: totalAkt,
        aktivitasSelesai: totalBerhasil,
        aktivitas: aktItems,
      });

      faseSebelumnyaSelesai = faseSelesai;
    }

    // Status misi keseluruhan
    const semuaFaseSelesai = resultFase.length === 5 && resultFase.every((f) => f.status === 'selesai' || f.status === 'dibantu');
    let misiStatus: StatusNode = 'terbuka';
    if (semuaFaseSelesai && refleksiMisiIni) {
      misiStatus = 'selesai';
    }

    return NextResponse.json({
      ok: true,
      data: {
        misi: {
          id: misi.id,
          nomor: misi.nomor,
          judul: misi.judul,
          konteks_masalah: misi.konteks_masalah,
          auto_t1_setelah_salah: misi.auto_t1_setelah_salah,
          status: misiStatus,
          semua_fase_selesai: semuaFaseSelesai,
          refleksi_tersimpan: Boolean(refleksiMisiIni),
        },
        fase: resultFase,
      },
    });
  } catch (err: any) {
    console.error('Galat GET /api/misi/[nomor]:', err);
    return NextResponse.json(
      { ok: false, error: { kode: 'SERVER', pesan: err.message || 'Terjadi kesalahan server.' } },
      { status: 500 }
    );
  }
}
