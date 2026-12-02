import { PassThrough } from 'node:stream';
import ExcelJS from 'exceljs';
import { createServiceClient } from '@/lib/supabase/service';
import {
  buatKodeAktivitas,
  buatKodeSiswa,
  formatWaktuWIB,
  ratakanJawaban,
} from '@/lib/engine/ekspor';
import type { KelasGuruItem } from './guru';
import { ambilRingkasanKelas } from './guru';

const BATCH_SIZE = 1000;

function buatWorkbookStreaming(): {
  workbook: ExcelJS.stream.xlsx.WorkbookWriter;
  stream: PassThrough;
  toBuffer: Promise<Buffer>;
} {
  const stream = new PassThrough();
  const chunks: Buffer[] = [];
  const toBuffer = new Promise<Buffer>((resolve, reject) => {
    stream.on('data', (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
    stream.on('end', () => resolve(Buffer.concat(chunks)));
    stream.on('error', reject);
  });

  const workbook = new ExcelJS.stream.xlsx.WorkbookWriter({
    stream,
    useStyles: true,
    useSharedStrings: true,
  });

  return { workbook, stream, toBuffer };
}

function tambahHeader(
  sheet: ExcelJS.Worksheet,
  kolom: Array<{ header: string; key: string; width?: number }>
) {
  sheet.columns = kolom.map((k) => ({ header: k.header, key: k.key, width: k.width ?? 18 }));
  sheet.views = [{ state: 'frozen', ySplit: 1 }];
  const headerRow = sheet.getRow(1);
  headerRow.font = { bold: true };
  headerRow.commit();
}

/**
 * Mengambil seluruh baris dalam kelompok 1.000 baris untuk mencegah kehabisan memori.
 */
async function* paginasiTabel<T = any>(
  queryBuilder: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: any }>
): AsyncGenerator<T[], void, unknown> {
  let offset = 0;
  while (true) {
    const { data, error } = await queryBuilder(offset, offset + BATCH_SIZE - 1);
    if (error) {
      throw new Error(error.message || 'Gagal membaca data ekspor.');
    }
    if (!data || data.length === 0) break;
    yield data;
    if (data.length < BATCH_SIZE) break;
    offset += BATCH_SIZE;
  }
}

export async function bangunEksporPeneliti(opsi: {
  anonim: boolean;
  jenis?: 'lengkap' | 'refleksi' | 'ringkasan';
}): Promise<Buffer> {
  const supabase = createServiceClient();
  const { workbook, toBuffer } = buatWorkbookStreaming();

  // 1. Ambil seluruh siswa (hanya peran = 'siswa', sehingga peneliti/guru tidak pernah masuk ekspor)
  const siswaMap = new Map<
    string,
    { kode: string; nama: string; namaTampil: string; kelas: string }
  >();

  let urutanSiswa = 1;
  for await (const batch of paginasiTabel((from, to) =>
    supabase
      .from('profiles')
      .select('id, nama, username, kelas:kelas_id(nama)')
      .eq('peran', 'siswa')
      .order('nama', { ascending: true })
      .range(from, to)
  )) {
    for (const s of batch as any[]) {
      const kode = buatKodeSiswa(urutanSiswa++);
      const kelasObj = Array.isArray(s.kelas) ? s.kelas[0] : s.kelas;
      const kelasNama = kelasObj?.nama ?? '';
      siswaMap.set(s.id, {
        kode,
        nama: s.nama,
        namaTampil: opsi.anonim ? kode : s.nama,
        kelas: kelasNama,
      });
    }
  }

  // Ambil metadata aktivitas (kode M2-F3-A1) & materi & kuis soal
  const [{ data: aktivitasList }, { data: materiList }, { data: kuisSoalList }] =
    await Promise.all([
      supabase
        .from('aktivitas')
        .select('id, urutan, jenis, komponen_ct, fase:fase_id(nomor, misi:misi_id(nomor, judul))'),
      supabase.from('materi_bagian').select('id, kode, judul, urutan').order('urutan'),
      supabase.from('kuis_soal').select('id, urutan, jenis, komponen_ct').order('urutan'),
    ]);

  const aktivitasMap = new Map<
    string,
    { kode: string; jenis: string; ct: string; misiNomor: number; faseNomor: number; urutan: number }
  >();
  for (const a of (aktivitasList || []) as any[]) {
    const fase = Array.isArray(a.fase) ? a.fase[0] : a.fase;
    const misi = fase ? (Array.isArray(fase.misi) ? fase.misi[0] : fase.misi) : null;
    const misiNomor = misi?.nomor ?? 0;
    const faseNomor = fase?.nomor ?? 0;
    const kode = buatKodeAktivitas(misiNomor, faseNomor, a.urutan);
    aktivitasMap.set(a.id, {
      kode,
      jenis: a.jenis,
      ct: Array.isArray(a.komponen_ct) ? a.komponen_ct.join(', ') : '',
      misiNomor,
      faseNomor,
      urutan: a.urutan,
    });
  }

  const materiMap = new Map<string, { kode: string; judul: string }>();
  for (const m of materiList || []) {
    materiMap.set(m.id, { kode: m.kode, judul: m.judul });
  }

  const kuisSoalMap = new Map<string, { urutan: number; jenis: string; ct: string }>();
  for (const ks of kuisSoalList || []) {
    kuisSoalMap.set(ks.id, {
      urutan: ks.urutan,
      jenis: ks.jenis,
      ct: Array.isArray(ks.komponen_ct) ? ks.komponen_ct.join(', ') : '',
    });
  }

  // Lembar 1: Siswa (selalu tampilkan nama asli di lembar Siswa sesuai spesifikasi 11.2)
  const wsSiswa = workbook.addWorksheet('Siswa');
  tambahHeader(wsSiswa, [
    { header: 'kode_siswa', key: 'kode_siswa', width: 14 },
    { header: 'nama', key: 'nama', width: 28 },
    { header: 'kelas', key: 'kelas', width: 14 },
  ]);
  for (const s of siswaMap.values()) {
    wsSiswa.addRow({ kode_siswa: s.kode, nama: s.nama, kelas: s.kelas }).commit();
  }
  await wsSiswa.commit();

  // Lembar 2: Respons (jika jenis = 'lengkap' atau tidak dispesifikasikan)
  const sertakanLengkap = !opsi.jenis || opsi.jenis === 'lengkap';

  if (sertakanLengkap) {
    const wsRespons = workbook.addWorksheet('Respons');
    tambahHeader(wsRespons, [
      { header: 'kode_siswa', key: 'kode_siswa', width: 14 },
      { header: 'nama', key: 'nama', width: 24 },
      { header: 'kode_aktivitas', key: 'kode_aktivitas', width: 16 },
      { header: 'jenis', key: 'jenis', width: 16 },
      { header: 'komponen_ct', key: 'komponen_ct', width: 22 },
      { header: 'percobaan_ke', key: 'percobaan_ke', width: 14 },
      { header: 'jawaban', key: 'jawaban', width: 32 },
      { header: 'benar', key: 'benar', width: 10 },
      { header: 'waktu_wib', key: 'waktu_wib', width: 22 },
      { header: 'durasi_detik', key: 'durasi_detik', width: 14 },
    ]);

    for await (const batch of paginasiTabel((from, to) =>
      supabase
        .from('respons_siswa')
        .select('siswa_id, aktivitas_id, percobaan_ke, jawaban, benar, dijawab_pada, durasi_detik')
        .order('dijawab_pada', { ascending: true })
        .range(from, to)
    )) {
      for (const r of batch as any[]) {
        const s = siswaMap.get(r.siswa_id);
        if (!s) continue; // Abaikan jika bukan peran siswa
        const akt = aktivitasMap.get(r.aktivitas_id);
        wsRespons
          .addRow({
            kode_siswa: s.kode,
            nama: s.namaTampil,
            kode_aktivitas: akt?.kode ?? r.aktivitas_id,
            jenis: akt?.jenis ?? '',
            komponen_ct: akt?.ct ?? '',
            percobaan_ke: Number(r.percobaan_ke),
            jawaban: ratakanJawaban(akt?.jenis ?? '', r.jawaban),
            benar: r.benar ? 'Ya' : 'Tidak',
            waktu_wib: formatWaktuWIB(r.dijawab_pada),
            durasi_detik: r.durasi_detik !== null ? Number(r.durasi_detik) : null,
          })
          .commit();
      }
    }
    await wsRespons.commit();
  }

  // Lembar 3: Aktivitas
  if (sertakanLengkap || opsi.jenis === 'ringkasan') {
    const wsAktivitas = workbook.addWorksheet('Aktivitas');
    tambahHeader(wsAktivitas, [
      { header: 'kode_siswa', key: 'kode_siswa', width: 14 },
      { header: 'nama', key: 'nama', width: 24 },
      { header: 'kode_aktivitas', key: 'kode_aktivitas', width: 16 },
      { header: 'status', key: 'status', width: 14 },
      { header: 'jumlah_salah', key: 'jumlah_salah', width: 14 },
      { header: 'tingkat_tertinggi', key: 'tingkat_tertinggi', width: 16 },
      { header: 'dibantu', key: 'dibantu', width: 10 },
    ]);

    for await (const batch of paginasiTabel((from, to) =>
      supabase
        .from('aktivitas_progres')
        .select('siswa_id, aktivitas_id, status, jumlah_salah, tingkat_tertinggi')
        .range(from, to)
    )) {
      for (const ap of batch as any[]) {
        const s = siswaMap.get(ap.siswa_id);
        if (!s) continue;
        const akt = aktivitasMap.get(ap.aktivitas_id);
        wsAktivitas
          .addRow({
            kode_siswa: s.kode,
            nama: s.namaTampil,
            kode_aktivitas: akt?.kode ?? ap.aktivitas_id,
            status: ap.status,
            jumlah_salah: Number(ap.jumlah_salah),
            tingkat_tertinggi: Number(ap.tingkat_tertinggi),
            dibantu: ap.status === 'dibantu' ? 'Ya' : 'Tidak',
          })
          .commit();
      }
    }
    await wsAktivitas.commit();
  }

  // Lembar 4: Petunjuk
  if (sertakanLengkap || opsi.jenis === 'ringkasan') {
    const wsPetunjuk = workbook.addWorksheet('Petunjuk');
    tambahHeader(wsPetunjuk, [
      { header: 'kode_siswa', key: 'kode_siswa', width: 14 },
      { header: 'nama', key: 'nama', width: 24 },
      { header: 'kode_aktivitas', key: 'kode_aktivitas', width: 16 },
      { header: 'tingkat', key: 'tingkat', width: 10 },
      { header: 'pemicu', key: 'pemicu', width: 14 },
      { header: 'setelah_salah_ke', key: 'setelah_salah_ke', width: 16 },
      { header: 'waktu_wib', key: 'waktu_wib', width: 22 },
    ]);

    for await (const batch of paginasiTabel((from, to) =>
      supabase
        .from('pemakaian_petunjuk')
        .select('siswa_id, aktivitas_id, tingkat, pemicu, setelah_salah_ke, dibuka_pada')
        .order('dibuka_pada', { ascending: true })
        .range(from, to)
    )) {
      for (const p of batch as any[]) {
        const s = siswaMap.get(p.siswa_id);
        if (!s) continue;
        const akt = aktivitasMap.get(p.aktivitas_id);
        wsPetunjuk
          .addRow({
            kode_siswa: s.kode,
            nama: s.namaTampil,
            kode_aktivitas: akt?.kode ?? p.aktivitas_id,
            tingkat: Number(p.tingkat),
            pemicu: p.pemicu,
            setelah_salah_ke: Number(p.setelah_salah_ke),
            waktu_wib: formatWaktuWIB(p.dibuka_pada),
          })
          .commit();
      }
    }
    await wsPetunjuk.commit();
  }

  // Lembar 5: Materi
  if (sertakanLengkap || opsi.jenis === 'ringkasan') {
    const wsMateri = workbook.addWorksheet('Materi');
    tambahHeader(wsMateri, [
      { header: 'kode_siswa', key: 'kode_siswa', width: 14 },
      { header: 'nama', key: 'nama', width: 24 },
      { header: 'kode_bagian', key: 'kode_bagian', width: 14 },
      { header: 'judul_bagian', key: 'judul_bagian', width: 28 },
      { header: 'waktu_aktif_detik', key: 'waktu_aktif_detik', width: 18 },
      { header: 'gulir_selesai', key: 'gulir_selesai', width: 14 },
      { header: 'cek_benar', key: 'cek_benar', width: 12 },
      { header: 'dibaca_pada_wib', key: 'dibaca_pada_wib', width: 22 },
    ]);

    for await (const batch of paginasiTabel((from, to) =>
      supabase
        .from('progres_materi')
        .select('siswa_id, bagian_id, waktu_aktif_detik, gulir_selesai, cek_benar, dibaca_pada')
        .range(from, to)
    )) {
      for (const pm of batch as any[]) {
        const s = siswaMap.get(pm.siswa_id);
        if (!s) continue;
        const mat = materiMap.get(pm.bagian_id);
        wsMateri
          .addRow({
            kode_siswa: s.kode,
            nama: s.namaTampil,
            kode_bagian: mat?.kode ?? pm.bagian_id,
            judul_bagian: mat?.judul ?? '',
            waktu_aktif_detik: Number(pm.waktu_aktif_detik),
            gulir_selesai: pm.gulir_selesai ? 'Ya' : 'Tidak',
            cek_benar: pm.cek_benar ? 'Ya' : 'Tidak',
            dibaca_pada_wib: formatWaktuWIB(pm.dibaca_pada),
          })
          .commit();
      }
    }
    await wsMateri.commit();
  }

  // Lembar 6: Kuis
  const percobaanMeta = new Map<
    string,
    { siswa_id: string; percobaan_ke: number; resmi: boolean }
  >();
  if (sertakanLengkap || opsi.jenis === 'ringkasan') {
    const wsKuis = workbook.addWorksheet('Kuis');
    tambahHeader(wsKuis, [
      { header: 'kode_siswa', key: 'kode_siswa', width: 14 },
      { header: 'nama', key: 'nama', width: 24 },
      { header: 'percobaan_ke', key: 'percobaan_ke', width: 14 },
      { header: 'jenis_percobaan', key: 'jenis_percobaan', width: 16 },
      { header: 'nilai', key: 'nilai', width: 10 },
      { header: 'jumlah_benar', key: 'jumlah_benar', width: 14 },
      { header: 'jumlah_soal', key: 'jumlah_soal', width: 14 },
      { header: 'ct_dekomposisi', key: 'ct_dekomposisi', width: 16 },
      { header: 'ct_pengenalan_pola', key: 'ct_pengenalan_pola', width: 18 },
      { header: 'ct_abstraksi', key: 'ct_abstraksi', width: 14 },
      { header: 'ct_desain_algoritma', key: 'ct_desain_algoritma', width: 20 },
      { header: 'ct_debugging', key: 'ct_debugging', width: 14 },
      { header: 'mulai_pada_wib', key: 'mulai_pada_wib', width: 22 },
      { header: 'kirim_pada_wib', key: 'kirim_pada_wib', width: 22 },
    ]);

    for await (const batch of paginasiTabel((from, to) =>
      supabase
        .from('kuis_percobaan')
        .select(
          'id, siswa_id, percobaan_ke, resmi, nilai, jumlah_benar, jumlah_soal, ringkasan_ct, mulai_pada, kirim_pada'
        )
        .order('mulai_pada', { ascending: true })
        .range(from, to)
    )) {
      for (const kp of batch as any[]) {
        const s = siswaMap.get(kp.siswa_id);
        if (!s) continue;
        percobaanMeta.set(kp.id, {
          siswa_id: kp.siswa_id,
          percobaan_ke: Number(kp.percobaan_ke),
          resmi: Boolean(kp.resmi),
        });
        const rct = (kp.ringkasan_ct || {}) as Record<string, { benar?: number; total?: number }>;
        const formatCt = (k: string) =>
          rct[k] ? `${rct[k].benar ?? 0}/${rct[k].total ?? 0}` : '';

        wsKuis
          .addRow({
            kode_siswa: s.kode,
            nama: s.namaTampil,
            percobaan_ke: Number(kp.percobaan_ke),
            jenis_percobaan: kp.resmi ? 'Resmi' : 'Latihan',
            nilai: kp.nilai !== null ? Number(kp.nilai) : null,
            jumlah_benar: kp.jumlah_benar !== null ? Number(kp.jumlah_benar) : null,
            jumlah_soal: kp.jumlah_soal !== null ? Number(kp.jumlah_soal) : null,
            ct_dekomposisi: formatCt('dekomposisi'),
            ct_pengenalan_pola: formatCt('pengenalan_pola'),
            ct_abstraksi: formatCt('abstraksi'),
            ct_desain_algoritma: formatCt('desain_algoritma'),
            ct_debugging: formatCt('debugging'),
            mulai_pada_wib: formatWaktuWIB(kp.mulai_pada),
            kirim_pada_wib: formatWaktuWIB(kp.kirim_pada),
          })
          .commit();
      }
    }
    await wsKuis.commit();
  }

  // Lembar 7: Kuis_Jawaban
  if (sertakanLengkap) {
    const wsKuisJawaban = workbook.addWorksheet('Kuis_Jawaban');
    tambahHeader(wsKuisJawaban, [
      { header: 'kode_siswa', key: 'kode_siswa', width: 14 },
      { header: 'nama', key: 'nama', width: 24 },
      { header: 'percobaan_ke', key: 'percobaan_ke', width: 14 },
      { header: 'jenis_percobaan', key: 'jenis_percobaan', width: 16 },
      { header: 'urutan_soal', key: 'urutan_soal', width: 14 },
      { header: 'jenis_soal', key: 'jenis_soal', width: 16 },
      { header: 'komponen_ct', key: 'komponen_ct', width: 22 },
      { header: 'jawaban', key: 'jawaban', width: 32 },
      { header: 'benar', key: 'benar', width: 10 },
    ]);

    for await (const batch of paginasiTabel((from, to) =>
      supabase
        .from('kuis_jawaban')
        .select('percobaan_id, soal_id, jawaban, benar')
        .range(from, to)
    )) {
      for (const kj of batch as any[]) {
        const pMeta = percobaanMeta.get(kj.percobaan_id);
        if (!pMeta) continue;
        const s = siswaMap.get(pMeta.siswa_id);
        if (!s) continue;
        const soal = kuisSoalMap.get(kj.soal_id);
        wsKuisJawaban
          .addRow({
            kode_siswa: s.kode,
            nama: s.namaTampil,
            percobaan_ke: pMeta.percobaan_ke,
            jenis_percobaan: pMeta.resmi ? 'Resmi' : 'Latihan',
            urutan_soal: soal?.urutan ?? null,
            jenis_soal: soal?.jenis ?? '',
            komponen_ct: soal?.ct ?? '',
            jawaban: ratakanJawaban(soal?.jenis ?? '', kj.jawaban),
            benar: kj.benar ? 'Ya' : 'Tidak',
          })
          .commit();
      }
    }
    await wsKuisJawaban.commit();
  }

  // Lembar 8: Refleksi
  if (sertakanLengkap || opsi.jenis === 'refleksi') {
    const wsRefleksi = workbook.addWorksheet('Refleksi');
    tambahHeader(wsRefleksi, [
      { header: 'kode_siswa', key: 'kode_siswa', width: 14 },
      { header: 'nama', key: 'nama', width: 24 },
      { header: 'misi_nomor', key: 'misi_nomor', width: 12 },
      { header: 'skala_keyakinan', key: 'skala_keyakinan', width: 16 },
      { header: 'langkah_sulit', key: 'langkah_sulit', width: 42 },
      { header: 'waktu_wib', key: 'waktu_wib', width: 22 },
    ]);

    const { data: misiList } = await supabase.from('misi').select('id, nomor');
    const misiMap = new Map((misiList || []).map((m) => [m.id, m.nomor]));

    for await (const batch of paginasiTabel((from, to) =>
      supabase
        .from('refleksi')
        .select('siswa_id, misi_id, skala_keyakinan, langkah_sulit, dibuat_pada')
        .order('dibuat_pada', { ascending: true })
        .range(from, to)
    )) {
      for (const rf of batch as any[]) {
        const s = siswaMap.get(rf.siswa_id);
        if (!s) continue;
        wsRefleksi
          .addRow({
            kode_siswa: s.kode,
            nama: s.namaTampil,
            misi_nomor: misiMap.get(rf.misi_id) ?? null,
            skala_keyakinan: Number(rf.skala_keyakinan),
            langkah_sulit: rf.langkah_sulit ?? '',
            waktu_wib: formatWaktuWIB(rf.dibuat_pada),
          })
          .commit();
      }
    }
    await wsRefleksi.commit();
  }

  // Lembar 9: Kamus
  const wsKamus = workbook.addWorksheet('Kamus');
  tambahHeader(wsKamus, [
    { header: 'kategori', key: 'kategori', width: 18 },
    { header: 'kode_atau_kolom', key: 'kode_atau_kolom', width: 26 },
    { header: 'arti_keterangan', key: 'arti_keterangan', width: 56 },
  ]);

  const kamusKolom: Array<[string, string, string]> = [
    ['Umum', 'kode_siswa', 'Kode unik anonim per siswa (S-001, S-002, dst.)'],
    ['Umum', 'kode_aktivitas', 'Format M{misi}-F{fase}-A{urutan}, mis. M2-F3-A1 = Misi 2 Fase 3 Aktivitas 1'],
    ['Umum', 'waktu_wib', 'Stempel waktu dalam zona Waktu Indonesia Barat (yyyy-mm-dd hh:mm:ss)'],
    ['Respons', 'jawaban', 'Diratakan: isian_angka=nilai|satuan; susun_urutan=a>b>c; sortir_kolom=butir:kolom;...'],
    ['Aktivitas', 'dibantu', 'Ya jika siswa salah >= 3 kali dan T3 terbuka (status dibantu)'],
    ['Kuis', 'jenis_percobaan', 'Resmi = percobaan ke-1 (data efektivitas); Latihan = percobaan ulang'],
  ];

  for (const [kategori, kode, arti] of kamusKolom) {
    wsKamus.addRow({ kategori, kode_atau_kolom: kode, arti_keterangan: arti }).commit();
  }

  const aktSorted = Array.from(aktivitasMap.values()).sort(
    (a, b) => a.misiNomor - b.misiNomor || a.faseNomor - b.faseNomor || a.urutan - b.urutan
  );
  for (const akt of aktSorted) {
    wsKamus
      .addRow({
        kategori: 'Kode Aktivitas',
        kode_atau_kolom: akt.kode,
        arti_keterangan: `Misi ${akt.misiNomor}, Fase ${akt.faseNomor}, Aktivitas ${akt.urutan} (${akt.jenis}; CT: ${akt.ct})`,
      })
      .commit();
  }
  await wsKamus.commit();

  await workbook.commit();
  return toBuffer;
}

/**
 * Membangun ringkasan kelas Excel untuk Guru (GET /api/guru/ringkasan.xlsx).
 * Satu lembar per kelas yang diampu, TANPA jawaban lengkap dan TANPA refleksi (FR-24).
 */
export async function bangunRingkasanGuru(kelasList: KelasGuruItem[]): Promise<Buffer> {
  const { workbook, toBuffer } = buatWorkbookStreaming();

  if (kelasList.length === 0) {
    const ws = workbook.addWorksheet('Kosong');
    tambahHeader(ws, [{ header: 'keterangan', key: 'keterangan', width: 40 }]);
    ws.addRow({ keterangan: 'Belum ada kelas yang diampu.' }).commit();
    await ws.commit();
    await workbook.commit();
    return toBuffer;
  }

  for (const kelas of kelasList) {
    // Nama sheet Excel maks 31 karakter dan tanpa karakter terlarang
    const namaSheet = kelas.nama.replace(/[\\/*?:[\]]/g, '_').slice(0, 31) || 'Kelas';
    const ws = workbook.addWorksheet(namaSheet);
    tambahHeader(ws, [
      { header: 'No', key: 'no', width: 6 },
      { header: 'Nama Siswa', key: 'nama', width: 28 },
      { header: 'Username', key: 'username', width: 18 },
      { header: 'Misi 1', key: 'misi1', width: 14 },
      { header: 'Misi 2', key: 'misi2', width: 14 },
      { header: 'Misi 3', key: 'misi3', width: 14 },
      { header: 'Nilai Kuis Resmi', key: 'nilai_resmi', width: 16 },
      { header: 'Nilai Kuis Terbaik', key: 'nilai_terbaik', width: 18 },
      { header: 'Total Petunjuk', key: 'total_petunjuk', width: 15 },
      { header: 'Jumlah Dibantu', key: 'jumlah_dibantu', width: 15 },
      { header: 'Materi Dibaca', key: 'materi_dibaca', width: 15 },
      { header: 'Status Macet', key: 'macet', width: 14 },
    ]);

    const rows = await ambilRingkasanKelas(kelas.id);
    rows.forEach((r, idx) => {
      ws.addRow({
        no: idx + 1,
        nama: r.nama,
        username: r.username,
        misi1: r.misi1_status,
        misi2: r.misi2_status,
        misi3: r.misi3_status,
        nilai_resmi: r.nilai_kuis_resmi,
        nilai_terbaik: r.nilai_kuis_terbaik,
        total_petunjuk: r.total_petunjuk,
        jumlah_dibantu: r.jumlah_dibantu,
        materi_dibaca: `${r.materi_dibaca}/${r.materi_total}`,
        macet: r.macet ? 'Macet' : 'Lancar',
      }).commit();
    });
    await ws.commit();
  }

  await workbook.commit();
  return toBuffer;
}
