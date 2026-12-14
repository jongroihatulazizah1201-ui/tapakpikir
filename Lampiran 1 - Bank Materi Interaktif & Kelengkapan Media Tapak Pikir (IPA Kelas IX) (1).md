# **LAMPIRAN 1: PERANGKAT PEMBELAJARAN MEDIA "TAPAK PIKIR"**

## **BANK MATERI INTERAKTIF, AKTIVITAS PBL, STRATEGI SCAFFOLDING (T1–T3), DAN KELENGKAPAN KOMPONEN MEDIA (IPA KELAS IX FASE D)**

# **TABEL IDENTITAS PERANGKAT PEMBELAJARAN**

| Aspek | Keterangan |
| :---- | :---- |
| **Judul Penelitian** | Pengembangan Aplikasi Android Berbasis Problem Based Learning dengan Strategi Scaffolding untuk Memfasilitasi Computational Thinking Siswa SMP pada Materi Tekanan Zat Padat |
| **Nama Peneliti / Pengembang** | Roihatul Azizah (NIM 1102421022\) — Kurikulum dan Teknologi Pendidikan, FIPP UNNES |
|  |  |
| **Dosen Pembimbing** | Nida Hanifa, S.Fil., M.Phil. |
| **Mata Pelajaran & Jenjang** | Ilmu Pengetahuan Alam (IPA) — Fase D / Kelas IX SMP |
| **Subjek Uji Coba & Penelitian** | Siswa Kelas IX-E SMP Negeri 24 Semarang (Tahun Ajaran 2026/2027) |
| **Acuan Kurikulum & Referensi** | Panduan Mata Pelajaran IPA Kurikulum Merdeka (Pusat Kurikulum dan Pembelajaran, 2025); Buku Ilmu Pengetahuan Alam untuk SMP/MTs Kelas VIII Edisi Revisi (Maryana et al., 2024); College Physics 2e (Urone & Hinrichs, 2022\) |

# **BAGIAN A. HASIL AUDIT KURIKULUM & KELENGKAPAN KOMPONEN MEDIA**

Seluruh perangkat materi dan modul aktivitas pada aplikasi Tapak Pikir telah ditelaah kesesuaiannya dengan Capaian Pembelajaran (CP) IPA Fase D Kurikulum Merdeka serta prinsip perancangan media pembelajaran interaktif yang mencakup Pendahuluan, Inti Materi, Aktivitas Problem Based Learning (PBL) ber-scaffolding, Evaluasi Formatif, dan Penutup/Pendukung. Seluruh penataan naskah ini dirancang dengan menaati 100% aturan main engine aplikasi (khususnya *lib/engine/penguncian.ts* dan *lib/engine/petunjuk.ts*) tanpa mengubah skema database, meliputi prasyarat waktu aktif membaca minimal 10 detik, kewajiban menggulir naskah hingga akhir halaman, kelulusan soal cek pemahaman, pembukaan bertingkat petunjuk T1–T3 dengan aturan fading otomatis dan manual, serta pencatatan status aktivitas dan penayangan pembahasan umpan balik.

| Komponen Media | Kondisi Eksisting | Status Audit | Penyempurnaan Tahap 1 |
| :---- | :---- | :---- | :---- |
| **Pendahuluan / Orientasi Media** | Sudah memuat layar *splash* dan 4 layar petunjuk penggunaan, namun belum mencantumkan identitas IPA Fase D Kelas IX-E, CP, Tujuan Pembelajaran (TP), dan apersepsi pemantik secara eksplisit. | Dilengkapi | Menambahkan kartu Orientasi Pembelajaran berisi identitas IPA Fase D Kelas IX-E, CP, 5 TP terpetakan ke indikator CT, dan apersepsi pemantik. |
| **Materi Dasar (M-01 s.d. M-05), Simulasi Interaktif, & Soal Cek** | Sudah memuat 5 bagian materi ringkas dilengkapi simulator interaktif terpadu (preset objek sehari-hari, animasi kedalaman amblas, isolasi variabel terkontrol, dan panel langkah matematis SI dinamis) serta 3 syarat bukti baca (waktu aktif \>= 10 detik, gulir akhir, soal cek), namun contoh resmi buku paket (kerikil vs batu besar, sepatu hak tinggi vs olahraga) dan rumus gaya berat F \= m × g (prasyarat Misi 3\) pada teks uraian belum eksplisit di awal. | Diperkaya | Memperkaya naskah M-01 dengan contoh buku paket Kemdikbud, memperjelas rumus gaya berat F \= m × g di M-02, pola hubungan di M-03, konversi cm² ke m² di M-04, serta pelurusan miskonsepsi di M-05 sesuai skema tabel materi\_bagian dan materi\_cek, dengan tetap mempertahankan integrasi simulator interaktif dan visualisasi langkah matematis SI pada tiap layar materi. |
| **Aktivitas PBL & Scaffolding (Misi 1–3)** | Sudah terbangun lengkap 3 Misi × 5 Fase PBL (23 aktivitas, 69 petunjuk bertingkat T1–T3, aturan fading 1 → 2 → null, dan pembahasan umpan balik saat status dibantu). | Sesuai Aturan | Didokumentasikan secara utuh dalam lampiran ini (mekanisme fading, syarat kemunculan pembahasan, dan seluruh teks T1–T3) untuk ditelaah oleh Validator Ahli Materi. |
| **Penutup & Pendukung Media** | Sudah tersedia fitur refleksi di akhir setiap misi, namun belum memuat rangkuman menyeluruh, glosarium istilah, daftar pustaka, dan profil pengembang. | Dilengkapi | Menambahkan menu pendukung non-blocking berisi Rangkuman Materi, Glosarium (Fisika & 5 Komponen CT), Daftar Pustaka, dan Profil Pengembang. |

## **A.2 Keunggulan Utama Media: Visualisasi & Simulasi Interaktif Real-Time per Materi dan Fase**

Aplikasi Tapak Pikir tidak hanya menyajikan teks bacaan pasif, melainkan dilengkapi Simulator Tekanan Zat Padat Interaktif di setiap bagian materi dan fase penyelidikan. Keunggulan rancang bangun visualisasi dan simulasi interaktif ini mencakup:

* **Preset Objek Sehari-hari Kontekstual (pada M-01):** Siswa dapat langsung memilih dan membandingkan luas bidang sentuh objek nyata kontekstual, yaitu Balok Uji (200 cm²), Ujung Paku (50 cm²), Kepala Paku (150 cm²), Kaki Ayam (75 cm²), dan Kaki Bebek (350 cm²).  
* **Visualisasi Animasi Kedalaman Amblas:** Animasi balok atau objek yang menekan permukaan tanah/lumpur disertai mistar ukur kedalaman amblas secara real-time pada skala 0 mm hingga 40 mm.  
* **Isolasi Variabel Terkontrol (Controlled Variable Locking):** Fitur penguncian otomatis salah satu variabel (misalnya Gaya Tekan F terkunci pada 600 N saat siswa mengeksplorasi slider Luas Bidang Sentuh A dari 50 cm² hingga 500 cm²) untuk mencegah beban kognitif berlebih dan membantu siswa mengamati hubungan sebab-akibat secara terarah.  
* **Representasi Ganda (Multiple Representations):** Menampilkan secara serentak dalam satu layar gawai: (1) visualisasi animasi tekanan dan amblas, (2) nilai tekanan digital dalam Pascal & kilopascal (misalnya 30.000 Pa / 30 kPa), (3) indikator bar spektrum Level Tekanan (Kecil – Sedang – Besar), (4) konversi otomatis cm² ke m², serta (5) panel Langkah Matematis (SI) yang bergerak dinamis mengikuti setiap pergeseran slider.  
* **Ilustrasi Animasi Interaktif Tantangan Masalah (Toggle Sebelum vs. Sesudah di Setiap Misi):** Pada kartu Tantangan Masalah di halaman pembuka Misi 1, Misi 2, dan Misi 3 (tahap Orientasi Siswa pada Masalah dalam sintaks PBL), siswa dapat menekan tombol perbandingan dua keadaan secara langsung (misalnya pada Misi 2: tombol 'Sepatu Bot (0,04 m²)' yang menampilkan animasi karakter dengan gaya berat F \= 600 N amblas sedalam 25 cm akibat tekanan 15.000 Pa melampaui batas salju 2.000 Pa, dibandingkan dengan tombol 'Pakai Papan Salju' yang menampilkan animasi karakter berdiri aman di permukaan salju karena tekanan turun menjadi ≤ 2.000 Pa). Fitur ini membantu siswa memvisualisasikan masalah kontekstual secara konkret sebelum masuk ke fase dekomposisi dan perhitungan.  
* **Ilustrasi Diagram Kontekstual Khusus di Setiap Sub-Materi (M-01 s.d. M-05):** Selain simulator interaktif, setiap layar bacaan M-01 hingga M-05 dilengkapi diagram visual SVG kontekstual yang menggambarkan secara langsung isi konsep pada layar tersebut (perbandingan kerikil runcing vs batu rata dan sepatu hak tinggi vs sol olahraga pada M-01; arah gaya tegak lurus 90° vs miring serta konversi massa ke gaya berat F \= m × g pada M-02; perbandingan gaya pukul dan posisi balok berdiri vs rebah pada M-03; kartu segitiga rumus P \= F ÷ A dan tangga konversi 1 m² \= 10.000 cm² pada M-04; serta perbandingan jarum suntik vs truk alat berat pada M-05).

# **BAGIAN B. NASKAH BAGIAN PENDAHULUAN MEDIA (ORIENTASI PEMBELAJARAN)**

## **1\. Identitas Media**

Tapak Pikir — Media Pembelajaran IPA Berbasis Problem Based Learning (PBL) dengan Strategi Scaffolding untuk Memfasilitasi Computational Thinking Siswa SMP Kelas IX (Fase D) pada Materi Tekanan Zat Padat.

## **2\. Capaian Pembelajaran (CP IPA Fase D)**

Peserta didik memahami konsep gerak, gaya, dan tekanan, serta mampu menerapkannya untuk menganalisis fenomena alam dan menyelesaikan permasalahan kontekstual dalam kehidupan sehari-hari secara sistematis.

## **3\. Tujuan Pembelajaran (TP) & Pemetaan Indikator Computational Thinking**

* **TP 1 (Decomposition):** Peserta didik mampu mengidentifikasi fenomena tekanan pada zat padat dalam kehidupan sehari-hari serta menguraikan besaran yang diketahui dan ditanyakan dari suatu permasalahan.  
* **TP 2 (Pattern Recognition):** Peserta didik mampu menemukan pola hubungan antara gaya tekan (F), luas bidang sentuh (A), dan besar tekanan (P) melalui simulasi interaktif dan perbandingan kasus.  
* **TP 3 (Abstraction):** Peserta didik mampu memilah informasi fisika yang relevan dari narasi masalah kontekstual dan merepresentasikannya ke dalam persamaan tekanan P \= F / A.  
* **TP 4 (Algorithm Design):** Peserta didik mampu menyusun dan menerapkan langkah-langkah penyelesaian secara runtut dan logis untuk menghitung tekanan, gaya tekan, atau luas bidang sentuh dalam satuan Sistem Internasional (SI).  
* **TP 5 (Debugging):** Peserta didik mampu menelusuri langkah penyelesaian masalah tekanan zat padat, mengidentifikasi letak kesalahan konsep, satuan, maupun perhitungan, serta memperbaikinya secara tepat.

## **4\. Apersepsi Pemantik (Ditampilkan pada Kartu Pembuka Peta Belajar)**

"Pernahkah kamu berjalan tanpa alas kaki di atas jalan berkerikil tajam dan membandingkannya dengan berjalan di atas batu pipih yang lebar? Meskipun berat tubuhmu sama persis, menginjak kerikil kecil terasa jauh lebih sakit di telapak kaki. Mengapa hal itu bisa terjadi? Ayo selidiki rahasianya bersama Piki\!"

# **BAGIAN C. NASKAH MATERI DASAR (M-01 s.d. M-05) & SOAL CEK PEMAHAMAN**

Berdasarkan aturan logika *lib/engine/penguncian.ts*, sub-materi M-01 dan M-02 terbuka secara langsung sejak awal sesi. Sementara itu, sub-materi M-03, M-04, dan M-05 terkunci dan baru terbuka secara berurutan setelah materi sebelumnya berstatus "Selesai Dibaca". Setiap halaman sub-materi dilengkapi Simulator Interaktif Tekanan Zat Padat yang menyatu dengan uraian materi sebelum siswa mengerjakan soal cek pemahaman. Status selesai dibaca wajib memenuhi 3 kriteria ketat sistem: (1) waktu aktif membaca minimal 10 detik, (2) posisi gulir layar telah mencapai bagian paling bawah halaman, dan (3) berhasil menjawab soal cek pemahaman interaktif dengan benar.

## **Sub-Materi M-01: Fenomena Tekanan Zat Padat di Sekitar Kita**

* **Uraian Materi:**  
  **\[Layar 1\]**  
  Pernahkah kamu membandingkan rasa di telapak kaki saat menginjak kerikil kecil yang runcing dengan batu besar yang rata?  
  Meski berat tubuhmu sama, menginjak kerikil terasa jauh lebih sakit. Mengapa?  
  • Kerikil runcing: permukaan sentuh sempit → gaya terpusat → **tekanan besar**.  
  • Batu rata: permukaan sentuh lebar → gaya menyebar → **tekanan kecil**.

  **\[Layar 2\]**  
  Prinsip tekanan zat padat ini banyak diterapkan di sekitar kita:  
  • **Memperbesar tekanan (ujung sempit):** ujung paku dibuat runcing dan mata pisau diasah tipis agar mudah menembus kayu atau memotong benda.  
  • **Memperkecil tekanan (alas lebar):** selaput kaki bebek dan sol sepatu olahraga memperlebar bidang pijakan agar tidak mudah amblas di lumpur.  
* **Visualisasi Kontekstual & Simulator di Layar:**  
  Diagram perbandingan telapak kaki menginjak kerikil runcing vs batu rata dan sepatu hak tinggi vs sepatu olahraga di tanah liat, serta Simulator Tekanan dengan Preset Objek Sehari-hari (Balok Uji 200 cm², Ujung Paku 50 cm², Kepala Paku 150 cm², Kaki Ayam 75 cm², Kaki Bebek 350 cm²).  
* **Soal Cek Pemahaman M-01:**  
  Seorang anak berjalan melewati tanah liat yang lembek menggunakan dua jenis sepatu berbeda secara bergantian: sepatu hak tinggi dan sepatu olahraga bersol datar. Sepatu manakah yang meninggalkan bekas pijakan lebih dalam, dan mengapa?  
  * a. Sepatu olahraga, karena solnya lebih lebar sehingga gaya berat anak bertambah besar  
  * b. Sepatu hak tinggi, karena luas bidang sentuh bagian haknya kecil sehingga tekanannya lebih besar  
  * c. Keduanya meninggalkan bekas sama dalam karena berat anak tidak berubah  
* **Kunci Jawaban:** b

## **Sub-Materi M-02: Pengertian Tekanan, Gaya Tekan, dan Gaya Berat**

* **Uraian Materi:**  
  **\[Layar 1\]**  
  Tekanan pada zat padat adalah besarnya **gaya tekan** yang bekerja secara **tegak lurus** pada suatu permukaan dibagi dengan **luas bidang sentuhnya**.  
  Arah gaya harus tegak lurus (90°) agar dorongan bekerja efektif. Itulah sebabnya kita memukul kepala paku lurus dari atas, bukan menyerong dari samping.

  **\[Layar 2\]**  
  Gaya tekan (F) bisa berasal dari dorongan tangan, pukulan palu, maupun gaya berat benda akibat gravitasi bumi.  
  Jika benda diam di atas lantai dan diketahui massanya (m dalam kg), hitung gaya beratnya terlebih dahulu:  
  **F \= m × g** (dengan gravitasi g ≈ 10 m/s²)  
* **Visualisasi Kontekstual & Simulator di Layar:**  
  Diagram arah gaya tegak lurus (90°) vs gaya miring pada kepala paku, diagram konversi massa peti (m \= 15 kg) menjadi gaya berat (F \= 150 N) di atas lantai, serta Simulator Tekanan interaktif.  
* **Soal Cek Pemahaman M-02:**  
  Sebuah peti bermassa 15 kg diletakkan diam di atas lantai datar (g \= 10 m/s²). Berapa besar gaya tekan (F) yang diberikan peti tersebut terhadap permukaan lantai?  
  * a. 15 N, karena gaya tekan sama dengan angka massa benda  
  * b. 1,5 N, karena massa benda dibagi dengan percepatan gravitasi  
  * c. 150 N, karena gaya tekan berasal dari gaya berat F \= m × g \= 15 kg × 10 m/s²  
* **Kunci Jawaban:** c

## **Sub-Materi M-03: Faktor-Faktor yang Memengaruhi Tekanan Zat Padat**

* **Uraian Materi:**  
  **\[Layar 1\]**  
  Besar kecilnya tekanan pada zat padat ditentukan oleh dua faktor utama:  
  **1\. Gaya Tekan (F) — Berbanding Lurus**  
  Jika luas bidang sentuh tetap, memperbesar gaya tekan akan memperbesar tekanan. Contohnya, memukul paku lebih kuat membuat paku menancap lebih dalam.

  **\[Layar 2\]**  
  **2\. Luas Bidang Sentuh (A) — Berbanding Terbalik**  
  Jika gaya tekan tetap, memperbesar luas bidang sentuh justru memperkecil tekanan.  
  Sebaliknya, memperkecil luas pijakan akan memperbesar tekanan. Jadi, membandingkan tekanan dua benda harus melihat rasio gaya terhadap luas alasnya.  
* **Visualisasi Kontekstual & Simulator di Layar:**  
  Diagram perbandingan pukulan pelan vs pukulan kuat pada luas paku sama, perbandingan posisi balok berdiri (alas sempit 0,02 m²) vs balok rebah (alas lebar 0,08 m²) pada gaya berat sama 80 N, serta Simulator dua variabel F dan A.  
* **Soal Cek Pemahaman M-03:**  
  Dua buah balok kayu identik memiliki gaya berat masing-masing 80 N. Balok X diletakkan pada posisi berdiri (luas alas 0,02 m²), sedangkan Balok Y diletakkan pada posisi rebah (luas alas 0,08 m²). Bagaimana perbandingan tekanan keduanya?  
  * a. Tekanan Balok X lebih besar daripada Balok Y karena luas bidang sentuh Balok X lebih kecil  
  * b. Tekanan Balok Y lebih besar daripada Balok X karena bidang sentuhnya lebih lebar  
  * c. Tekanan kedua balok sama besar karena gaya berat keduanya sama-sama 80 N  
* **Kunci Jawaban:** a

## **Sub-Materi M-04: Persamaan Tekanan, Satuan SI, dan Konversi Satuan Luas**

* **Uraian Materi:**  
  **\[Layar 1\]**  
  Hubungan antara tekanan, gaya tekan, dan luas bidang sentuh dirumuskan sebagai:  
  **P \= F ÷ A** (sehingga **F \= P × A** dan **A \= F ÷ P**)  
  Keterangan satuan Sistem Internasional (SI):  
  • **P** \= tekanan, satuan Pascal (Pa) atau N/m²  
  • **F** \= gaya tekan tegak lurus, satuan Newton (N)  
  • **A** \= luas bidang sentuh, satuan meter persegi (m²)

  **\[Layar 2\]**  
  **Aturan Konversi Satuan Luas:**  
  Soal sering menyajikan luas dalam cm². Ubah ke m² dengan dibagi 10.000 (1 m² \= 10.000 cm²).  
  **Contoh Hitung:**  
  Diketahui F \= 400 N dan A \= 200 cm².  
  • Ubah luas: A \= 200 ÷ 10.000 \= 0,02 m²  
  • Hitung tekanan: P \= 400 ÷ 0,02 \= 20.000 Pa  
* **Visualisasi Kontekstual & Simulator di Layar:**  
  Kartu visual hubungan rumus P \= F ÷ A beserta satuan SI, diagram alur konversi satuan luas (cm² ÷ 10.000 → m²) dengan contoh A \= 200 cm² \= 0,02 m², serta Simulator konversi otomatis.  
* **Soal Cek Pemahaman M-04:**  
  Sebuah kotak perkakas memberikan gaya tekan 300 N pada meja dengan luas alas 300 cm². Berapa besar tekanan yang dialami permukaan meja dalam satuan SI?  
  * a. 1 Pa, karena 300 N dibagi 300 cm² sama dengan 1  
  * b. 10.000 Pa, karena luas 300 cm² diubah dulu menjadi 0,03 m², lalu P \= 300 / 0,03  
  * c. 1.000 Pa, karena luas 300 cm² diubah menjadi 0,3 m²  
* **Kunci Jawaban:** b

## **Sub-Materi M-05: Penerapan Tekanan Zat Padat dan Pelurusan Miskonsepsi**

* **Uraian Materi:**  
  **\[Layar 1\]**  
  Banyak siswa mengira benda yang lebih berat pasti selalu menghasilkan tekanan lebih besar. Anggapan ini keliru.  
  • **Jarum suntik** sangat ringan, tetapi ujungnya sangat sempit sehingga tekanannya tinggi dan mudah menembus kulit.  
  • **Truk alat berat** memakai banyak ban lebar agar bobotnya tersebar luas dan tidak amblas.

  **\[Layar 2\]**  
  Penerapan tekanan zat padat selalu menyesuaikan tujuan:  
  • **Memperbesar tekanan (perkecil luas A):** ujung paku, mata kapak, pisau, jarum jahit, dan pul sepatu bola.  
  • **Memperkecil tekanan (perbesar luas A):** papan ski salju, tali tas ransel lebar, alas kaki furnitur, dan tapak fondasi gedung.  
* **Visualisasi Kontekstual & Simulator di Layar:**  
  Diagram perbandingan visual jarum suntik ringan (luas sangat kecil → tekanan tinggi) vs truk/traktor berat berban lebar (luas besar → tekanan rendah) serta infografis dua kelompok penerapan sehari-hari.  
* **Soal Cek Pemahaman M-05:**  
  Sebuah traktor pertanian berbobot 12.000 N menggunakan ban lebar sehingga tidak terperosok di sawah berlumpur, sedangkan seorang anak berbobot 400 N yang memakai sepatu berhak runcing justru terperosok. Kesimpulan fisika manakah yang paling tepat?  
  * a. Traktor menghasilkan tekanan lebih besar karena bobotnya 30 kali lebih berat daripada anak  
  * b. Benda yang lebih ringan dapat menghasilkan tekanan lebih besar daripada benda berat jika luas bidang sentuhnya jauh lebih kecil  
  * c. Luas ban traktor tidak memengaruhi tekanan di tanah berlumpur  
* **Kunci Jawaban:** b

# **BAGIAN D. ATURAN MAIN SISTEM, STRATEGI SCAFFOLDING (T1–T3), DAN NASKAH LENGKAP MISI PBL (MISI 1–3)**

## **D.1 Aturan Penguncian, Fading Scaffolding, dan Umpan Balik Pembahasan**

**1\. Penguncian Sesi & Alur Progresi Misi (penguncian.ts):**  
a. Sesi kelas IX-E harus aktif (terbuka \= true), kecuali jika pengguna berada dalam Mode Uji Validasi (A-04) yang diaktifkan oleh pengembang/peneliti.  
b. Siswa wajib menyelesaikan 4 layar Petunjuk Penggunaan hingga berstatus orientasi\_selesai \= true sebelum dapat memulai Misi 1\.  
c. Misi 1 terbuka langsung saat sesi aktif dan orientasi selesai. Misi 2 terbuka hanya jika seluruh 5 fase beserta refleksi Misi 1 telah tuntas. Misi 3 terbuka setelah seluruh fase dan refleksi Misi 2 tuntas. Kuis Akhir terbuka setelah Misi 1, 2, dan 3 tuntas lengkap beserta refleksinya.  
d. Di dalam setiap misi, Fase 1 sampai dengan Fase 5 terbuka secara berurutan (Fase n+1 terbuka setelah Fase n tuntas).  
**2\. Mekanisme Scaffolding Bertingkat (T1, T2, T3) & Aturan Fading Antar-Misi (petunjuk.ts):**  
Setiap aktivitas latihan pemecahan masalah dilengkapi dengan 3 tingkatan petunjuk (scaffolding):  
\- Tingkat 1 (T1 — Petunjuk Umum/Konseptual): Mengarahkan fokus perhatian siswa pada konsep dasar atau variabel penting yang relevan.  
\- Tingkat 2 (T2 — Petunjuk Terarah/Prosedural): Memberikan arahan langkah teknis, hubungan antarvariabel, atau panduan konversi besaran tanpa membocorkan jawaban.  
\- Tingkat 3 (T3 — Petunjuk Spesifik/Sebagian Solusi): Memberikan petunjuk operasional konkret atau pemodelan langkah akhir untuk membantu siswa yang mengalami kebuntuan belajar.  
Aturan Pelepasan Bantuan (Fading) Berdasarkan Nilai auto\_t1\_setelah\_salah:  
\- Misi 1 (High Scaffolding): Petunjuk T1 terbuka secara OTOMATIS setelah siswa melakukan kesalahan ke-1 (auto\_t1\_setelah\_salah \= 1).  
\- Misi 2 (Medium Scaffolding): Petunjuk T1 terbuka secara OTOMATIS setelah siswa melakukan kesalahan ke-2 (auto\_t1\_setelah\_salah \= 2).  
\- Misi 3 (Independent / Faded): Petunjuk T1 TIDAK PERNAH terbuka secara otomatis (auto\_t1\_setelah\_salah \= null). Bantuan T1 hanya akan terbuka jika siswa memintanya secara sadar dan mandiri.  
Aturan Permintaan Manual T2 dan T3: Petunjuk lanjutan hanya dapat diminta secara bertahap (T1 harus dibuka terlebih dahulu sebelum T2, dan T2 sebelum T3). Tombol permintaan petunjuk baru menjadi aktif apabila siswa telah melakukan minimal 1 kali kesalahan (jumlah\_salah \>= 1).  
**3\. Penentuan Status "dibantu" dan Kemunculan Pembahasan Umpan Balik:**  
\- Jika siswa berhasil menyelesaikan aktivitas secara mandiri (kesalahan \< 3 dan tanpa membuka T3), aktivitas ditandai tuntas mandiri.  
\- Aktivitas ditandai berstatus "dibantu" (status: "dibantu") dan antarmuka sistem memunculkan Pembahasan Umpan Balik Lengkap HANYA jika memenuhi kondisi: jumlah\_salah \>= 3 DAN petunjuk T3 telah terbuka.

## **D.2 Naskah Lengkap Aktivitas PBL, Scaffolding (T1–T3), dan Pembahasan (Misi 1 s.d. Misi 3\)**

### **MISI 1: Penyelamatan Sepatu di Tanah Berlumpur (auto\_t1\_setelah\_salah \= 1\)**

*Konteks Masalah: Seorang siswa terjebak di tanah becek berlumpur sepulang sekolah. Temukan strategi agar sepatunya tidak terperosok lebih dalam dengan menerapkan konsep tekanan zat padat.*  
**Ilustrasi Animasi Interaktif Tantangan Masalah (Toggle):** Membandingkan kondisi 'Sepatu Biasa' (luas bidang sentuh sempit sehingga tekanan tinggi dan alas sepatu terperosok ke tanah berlumpur) dengan kondisi 'Sol Diperlebar' (luas bidang sentuh diperbesar sehingga tekanan menurun dan sepatu tertahan di permukaan lumpur).  
**• Fase 1: Orientasi pada Masalah (Indikator CT: Decomposition) — Aktivitas 1 (pilih\_tunggal)**  
\- Instruksi: Identifikasi pertanyaan utama untuk memecahkan masalah sepatu yang terperosok ke dalam lumpur.  
\- Pertanyaan: Saat sepatu terperosok ke dalam lumpur, besaran fisika apa yang paling menentukan kedalaman amblasnya sepatu tersebut?  
\- Pilihan: opt1) Warna dan bahan tali sepatu; opt2) Tekanan yang diberikan alas sepatu ke permukaan lumpur \[KUNCI: opt2\]; opt3) Kecepatan angin di sekitar lokasi; opt4) Suhu udara pada saat kejadian.  
\- Petunjuk T1: Ingat kembali materi tentang apa yang menyebabkan benda menekan permukaan ke bawah.  
\- Petunjuk T2: Pikirkan hubungan antara gaya tekan (berat anak) dan luas alas sepatu terhadap permukaan tanah.  
\- Petunjuk T3: Perhatikan rumus P \= F / A. Besaran yang memengaruhi amblas adalah tekanan.  
\- Pembahasan Umpan Balik: Kedalaman amblasnya benda pada zat lunak/lumpur ditentukan oleh besarnya tekanan (P \= F/A), yaitu perbandingan gaya berat terhadap luas bidang sentuh alas sepatu.  
**• Fase 2: Mengorganisasi Siswa untuk Belajar (Indikator CT: Abstraction & Decomposition) — Aktivitas 1 (sortir\_kolom)**  
\- Instruksi: Pilahlah setiap informasi dari kasus sepatu Rani ke dalam kolom yang sesuai: Diketahui, Ditanya, atau Tidak Relevan.  
\- Pemetaan Kunci: b\_gaya ("Gaya tekan berat anak: F \= 400 N") → Diketahui; b\_luas ("Luas alas sepatu biasa: A \= 200 cm² (0,02 m²)") → Diketahui; b\_tekanan ("Besar tekanan pada lumpur (P)") → Ditanya; b\_warna ("Sepatu Rani berwarna hitam") → Tidak Relevan; b\_waktu ("Kejadian saat pulang sekolah pukul 14.00") → Tidak Relevan.  
\- Petunjuk T1: Fokuskan perhatian pada variabel fisika yang diperlukan untuk menghitung tekanan pada rumus P \= F/A.  
\- Petunjuk T2: Besaran seperti gaya (N) dan luas (cm² atau m²) sudah ada nilainya, sedangkan tekanan adalah besaran yang ingin dicari.  
\- Petunjuk T3: Detail seperti warna sepatu dan jam kejadian tidak memengaruhi nilai tekanan fisika, sehingga masuk ke kelompok Tidak Relevan.  
\- Pembahasan Umpan Balik: Informasi penting yang diketahui untuk menyelesaikan masalah tekanan adalah gaya tekan F (400 N) dan luas bidang sentuh A (200 cm²). Yang ditanya adalah besar tekanan P. Warna sepatu dan waktu kejadian adalah detail pengecoh yang tidak relevan dengan rumus fisika P \= F/A.  
**• Fase 3: Membimbing Penyelidikan Mandiri (Indikator CT: Pattern Recognition & Abstraction) — Aktivitas 1 (simulasi\_pilih)**  
\- Instruksi: Eksplorasi hubungan gaya tekan dan luas bidang sentuh pada simulator spons di bawah (gaya default 400 N, luas default 200 cm²), lalu tentukan kesimpulan pola fisika yang benar.  
\- Pertanyaan: Berdasarkan pengujian simulasi, pernyataan manakah yang merumuskan hubungan matematis antara gaya, luas alas, dan tekanan secara tepat?  
\- Pilihan: stmt1) Tekanan berbanding terbalik dengan gaya tekan dan berbanding lurus dengan luas bidang sentuh; stmt2) Tekanan berbanding lurus dengan gaya tekan dan berbanding terbalik dengan luas bidang sentuh \[KUNCI: stmt2\]; stmt3) Tekanan hanya dipengaruhi oleh luas bidang sentuh saja tanpa memedulikan besarnya gaya tekan; stmt4) Semakin besar luas bidang sentuh, semakin dalam amblasnya permukaan lumpur.  
\- Petunjuk T1: Coba geser slider luas bidang sentuh A ke nilai yang lebih besar di simulasi, lalu perhatikan apa yang terjadi pada nilai tekanan P dan kedalaman amblas spons.  
\- Petunjuk T2: Ketika luas diperbesar, balok makin sedikit amblas (tekanan menurun). Ketika gaya tekan F diperbesar, balok makin dalam amblas (tekanan meningkat).  
\- Petunjuk T3: Pola tersebut dirumuskan dalam persamaan P \= F / A: berbanding lurus dengan F dan berbanding terbalik dengan A.  
\- Pembahasan Umpan Balik: Sesuai persamaan P \= F / A, tekanan (P) berbanding lurus dengan gaya tekan (F) sehingga gaya makin besar menghasilkan tekanan makin besar. Sebaliknya, tekanan berbanding terbalik dengan luas bidang sentuh (A) sehingga memperbesar luas alas akan memperkecil tekanan.  
**• Fase 4: Mengembangkan dan Menyajikan Hasil Karya (Indikator CT: Algorithm Design) — 2 Aktivitas**  
1\. Aktivitas 1 (susun\_urutan): Urutkan langkah algoritma penyelesaian sistematis untuk menghitung besar tekanan sepatu Rani dari langkah pertama sampai hasil akhir. Kunci Urutan (1 → 4): (1) Identifikasi nilai gaya F \= 400 N dan luas bidang sentuh A \= 200 cm²; (2) Konversikan satuan luas ke Sistem Internasional: A \= 200 / 10.000 \= 0,02 m²; (3) Tuliskan persamaan tekanan zat padat: P \= F / A; (4) Substitusi angka dan hitung hasil akhir: P \= 400 / 0,02 \= 20.000 Pa.  
\- Petunjuk T1: Langkah awal selalu dimulai dari pengumpulan data yang diketahui sebelum melakukan perhitungan rumus.  
\- Petunjuk T2: Ingat bahwa sebelum menghitung rumus dalam satuan Pascal (N/m²), satuan cm² harus dikonversi terlebih dahulu ke m².  
\- Petunjuk T3: Urutannya: 1\. Identifikasi → 2\. Konversi satuan → 3\. Tulis rumus P=F/A → 4\. Hitung hasil akhir.  
\- Pembahasan Umpan Balik: Langkah logis dimulai dari mengidentifikasi besaran yang diketahui, menyamakan satuan ke Sistem Internasional (m²), merumuskan persamaan P \= F / A, kemudian melakukan perhitungan pembagian hingga diperoleh 20.000 Pa.  
2\. Aktivitas 2 (isian\_angka): Hitunglah nilai tekanan alas sepatu Rani pada lumpur berdasarkan gaya 400 N dan luas 0,02 m². Kunci Jawaban: 20000 Pa (atau N/m²).  
\- Petunjuk T1: Gunakan persamaan P \= F / A dengan memasukkan F \= 400 dan A \= 0,02.  
\- Petunjuk T2: Membagi 400 dengan 0,02 sama dengan membagi 400 dengan 2/100, atau mengalikan 400 dengan 100 lalu dibagi 2\.  
\- Petunjuk T3: Hasil hitungnya adalah 20000 dengan satuan Pa atau N/m2.  
\- Pembahasan Umpan Balik: P \= F / A \= 400 N / 0,02 m² \= 20.000 Pa (atau 20.000 N/m²). Tekanan inilah yang menyebabkan sepatu Rani amblas ke lumpur.  
**• Fase 5: Menganalisis dan Mengevaluasi Proses Pemecahan Masalah (Indikator CT: Debugging) — Aktivitas 1 (tandai\_langkah)**  
\- Soal: Seorang teman Rani mencoba menghitung tekanan sepatu modifikasi dengan sol diperlebar menjadi luas A \= 400 cm² (0,04 m²) untuk gaya berat F \= 400 N. Periksa langkah-langkahnya, tandai langkah yang keliru, pilih opsi perbaikannya, dan hitung nilai tekanan yang benar: (l1) Diketahui F \= 400 N dan A \= 0,04 m² \[Benar\]; (l2) Rumus P \= F / A \[Benar\]; (l3) P \= 400 / 0,04 \= 1.000 \[KELIRU — perbaikan p3b: P \= 400 / 0,04 \= 10.000\]; (l4) Jadi besar tekanan adalah 1.000 N \[KELIRU — perbaikan p4a: Satuan tekanan harus dinyatakan dalam Pa (Pascal)\]. Hitung Ulang: 10000 Pa.  
\- Petunjuk T1: Cek ketepatan hasil pembagian pada langkah 3 dan periksa satuan yang dicantumkan pada kesimpulan langkah 4\.  
\- Petunjuk T2: 400 dibagi 0,04 sama dengan 40.000 dibagi 4 \= 10.000. Satuan tekanan dalam SI adalah Pascal (Pa), bukan Newton.  
\- Petunjuk T3: Tandai langkah l3 dan l4 sebagai keliru, pilih perbaikan p3b dan p4a, serta masukkan 10000 Pa pada hitung ulang.  
\- Pembahasan Umpan Balik: Langkah 3 memuat kesalahan hasil hitung pembagian desimal: 400 / 0,04 adalah 10.000, bukan 1.000. Langkah 4 memuat kesalahan satuan karena Newton (N) adalah satuan gaya, sedangkan tekanan bersatuan Pascal (Pa). Nilai tekanan yang benar adalah 10.000 Pa.

### **MISI 2: Rancangan Papan Salju dan Pasir (auto\_t1\_setelah\_salah \= 2\)**

*Konteks Masalah: Raka membawa perlengkapan ekspedisi dengan gaya berat total F \= 600 N melintasi padang salju lunak berdaya tahan maksimal P \= 2.000 Pa. Dengan sepatu bot biasa (luas alas 0,04 m²), tekanannya mencapai 15.000 Pa sehingga kakinya amblas sedalam 25 cm. Rancang ukuran papan salju agar Raka tidak amblas\!*  
**Ilustrasi Animasi Interaktif Tantangan Masalah (Toggle):** Membandingkan tombol 'Sepatu Bot (0,04 m²)' (animasi karakter dengan gaya berat F \= 600 N amblas sedalam 25 cm karena tekanan 15.000 Pa melebihi batas salju 2.000 Pa) dengan tombol 'Pakai Papan Salju' (animasi karakter berdiri stabil di permukaan salju dengan indikator hijau: papan salju memperluas pijakan agar tekanan turun ≤ 2.000 Pa).  
**• Fase 1: Orientasi pada Masalah (Indikator CT: Decomposition) — Aktivitas 1 (pilih\_tunggal)**  
\- Pertanyaan: Solusi fisika utama apa yang harus dilakukan Raka agar tidak amblas tanpa membuang perlengkapannya?  
\- Pilihan: opt1) Memperkecil luas bidang sentuh alas kaki; opt2) Memperbesar luas bidang sentuh pijakan memakai papan salju sampai tekanan turun maksimal 2.000 Pa \[KUNCI: opt2\]; opt3) Berjalan sambil melompat-lompat; opt4) Mengganti sepatu dengan bahan logam yang lebih berat.  
\- Petunjuk T1: Perhatikan dua hal yang memengaruhi besar tekanan pada permukaan lunak: berat benda dan seberapa lebar alas yang menyentuh permukaan.  
\- Petunjuk T2: Syarat soal menyatakan gaya tekan tetap 600 N. Pikirkan cara mengecilkan tekanan jika gaya tidak bisa diubah.  
\- Petunjuk T3: Tekanan berbanding terbalik dengan luas bidang sentuh. Pilih opsi yang memperluas area pijakan memakai papan salju.  
\- Pembahasan Umpan Balik: Dengan sepatu biasa, tekanan Raka mencapai 15.000 Pa, jauh di atas batas kuat salju 2.000 Pa. Karena gaya 600 N tetap, satu-satunya cara menurunkan tekanan adalah memperbesar luas bidang sentuh dengan papan salju.  
**• Fase 2: Mengorganisasi Siswa untuk Belajar (Indikator CT: Abstraction & Decomposition) — Aktivitas 1 (sortir\_kolom)**  
\- Pemetaan Kunci: b\_gaya ("Gaya berat total Raka dan perlengkapannya: F \= 600 N") → Diketahui; b\_tekanan ("Batas tekanan aman maksimal salju lunak: P \= 2.000 Pa") → Diketahui; b\_luas ("Luas minimal total sepasang papan salju (A) agar tidak amblas") → Ditanya; b\_suhu ("Suhu udara di lereng salju \-4 °C") → Tidak Relevan; b\_jarak ("Panjang lintasan salju 150 meter") → Tidak Relevan; b\_warna ("Warna papan salju kayu cokelat tua") → Tidak Relevan.  
\- Petunjuk T1: Pisahkan informasi angka besaran fisika tekanan dari keterangan tambahan yang sifatnya deskriptif.  
\- Petunjuk T2: Rumus tekanan hanya membutuhkan gaya, luas bidang, dan tekanan. Di luar itu masuk kolom Tidak Relevan.  
\- Petunjuk T3: Masukkan gaya 600 N dan tekanan 2.000 Pa ke Diketahui, luas minimal papan ke Ditanya, sisanya ke Tidak Relevan.  
\- Pembahasan Umpan Balik: Besaran fisika yang dibutuhkan hanya gaya tekan (600 N) dan batas tekanan aman (2.000 Pa) untuk mencari luas bidang sentuh (A). Suhu udara, panjang lintasan, dan warna papan tidak memengaruhi perhitungan tekanan.  
**• Fase 3: Membimbing Penyelidikan Mandiri (Indikator CT: Pattern Recognition & Abstraction) — Aktivitas 1 (simulasi\_pilih, PG Kompleks)**  
\- Instruksi: Uji skenario Gaya sama, luas beda pada F \= 600 N (bandingkan luas 50 cm², 250 cm², dan 500 cm²) di simulator, lalu pilih 2 pernyataan pola hubungan yang benar.  
\- Pilihan: stmt1) Memperbesar luas bidang sentuh 10 kali lipat dari 50 cm² ke 500 cm² menurunkan tekanan menjadi sepersepuluhnya, dari 120.000 Pa ke 12.000 Pa \[KUNCI\]; stmt2) Pada gaya tekan tetap 600 N, makin lebar luas alas pijakan, tekanan makin kecil dan balok amblas makin dangkal \[KUNCI\]; stmt3) Memperbesar luas bidang sentuh membuat tekanan ikut naik; stmt4) Kedalaman amblas tetap sama.  
\- Petunjuk T1: Geser ukuran luas bidang sentuh dari 50 cm² ke 500 cm² di simulator, lalu amati angka tekanan dan kedalaman amblas.  
\- Petunjuk T2: Bandingkan angka tekanan saat luas 50 cm² dengan saat luas 500 cm², lihat apakah mengecil atau membesar.  
\- Petunjuk T3: Saat luas naik 10 kali lipat, tekanan turun dari 120.000 Pa menjadi 12.000 Pa dan balok amblas lebih dangkal. Pilih dua pernyataan itu (A dan B).  
\- Pembahasan Umpan Balik: Pada gaya tetap 600 N, saat luas naik dari 50 cm² ke 500 cm², tekanan turun dari 120.000 Pa menjadi 12.000 Pa. Terbukti luas bidang sentuh berbanding terbalik dengan tekanan.  
**• Fase 4: Mengembangkan dan Menyajikan Hasil Karya (Indikator CT: Algorithm Design) — 2 Aktivitas**  
1\. Aktivitas 1 (susun\_urutan): Kunci Urutan (1 → 4): (1) Identifikasi gaya tekan total F \= 600 N dan batas tekanan aman P \= 2.000 Pa; (2) Ubah persamaan dasar P \= F / A menjadi A \= F / P; (3) Masukkan nilai besaran ke rumus: A \= 600 N / 2.000 Pa; (4) Selesaikan pembagian untuk memperoleh luas total minimal papan salju sebesar 0,3 m².  
\- Petunjuk T1: Mulai dari pencatatan besaran yang diketahui sebelum membalik rumus.  
\- Petunjuk T2: Setelah rumus A \= F / P siap, barulah angka 600 N dan 2.000 Pa dimasukkan untuk dihitung.  
\- Petunjuk T3: Urutannya: 1\. Identifikasi F & P → 2\. Ubah rumus jadi A \= F / P → 3\. Substitusi angka → 4\. Hitung hasil 0,3 m².  
\- Pembahasan Umpan Balik: Langkah algoritma dimulai dengan mengidentifikasi F dan P, membalik rumus P \= F / A menjadi A \= F / P, melakukan substitusi nilai, lalu menghitung hasil akhir sebesar 0,3 m².  
2\. Aktivitas 2 (isian\_angka): Hitung luas total minimal A kedua papan salju dalam satuan m² agar Raka tidak melebihi batas tekanan aman 2.000 Pa. Kunci Jawaban: 0,3 m² (toleransi 0,01).  
\- Petunjuk T1: Gunakan hubungan antara gaya tekan, luas bidang sentuh, dan tekanan untuk mencari nilai luas.  
\- Petunjuk T2: Bagi gaya berat total 600 N dengan tekanan maksimal 2.000 Pa, lalu tulis satuan luas SI.  
\- Petunjuk T3: Hitung 600 ÷ 2.000 \= 0,3, lalu ketik 0,3 dengan satuan m².  
\- Pembahasan Umpan Balik: Gunakan rumus A \= F / P \= 600 N / 2.000 Pa \= 0,3 m². Jadi luas minimal kedua papan salju adalah 0,3 m².  
**• Fase 5: Menganalisis dan Mengevaluasi Proses Pemecahan Masalah (Indikator CT: Debugging) — Aktivitas 1 (tandai\_langkah)**  
\- Soal: Rekan Raka menghitung tekanan peti logistik F \= 450 N di atas papan pasir seluas 1.500 cm² dengan batas aman 3.500 Pa: (l1) Catat F \= 450 N dan A \= 1.500 cm² \[Benar\]; (l2) Konversi luas dibagi 100 menjadi 15 m² \[KELIRU — perbaikan p2b: dibagi 10.000 menjadi 0,15 m²\]; (l3) P \= 450 N / 15 m² \= 30 Pa \[KELIRU — perbaikan p3a: P \= 450 N / 0,15 m² \= 3.000 Pa\]; (l4) Simpulkan papan pasir aman dipakai \[Benar\]. Hitung Ulang: 3000 Pa.  
\- Petunjuk T1: Cek ketelitian konversi satuan luas dari cm² ke m² sebelum menghitung rumus tekanan.  
\- Petunjuk T2: Ingat 1 m² \= 10.000 cm². Jika angka luas salah, hasil pembagian di langkah berikutnya ikut salah.  
\- Petunjuk T3: Tandai Langkah 2 dan Langkah 3\. Ubah luas menjadi 0,15 m², lalu hitung 450 / 0,15 \= 3.000 Pa.  
\- Pembahasan Umpan Balik: Kesalahan ada di Langkah 2 karena 1.500 cm² seharusnya dibagi 10.000 menjadi 0,15 m², sehingga Langkah 3 juga keliru. Hasil tekanan yang benar adalah 450 N / 0,15 m² \= 3.000 Pa.

### **MISI 3: Evaluasi Fondasi Bangunan Sekolah (auto\_t1\_setelah\_salah \= null)**

*Konteks Masalah: Gedung baru sekolah akan dibangun di atas tanah lempung lunak dengan daya dukung aman maksimal 25.000 Pa. Tiap tiang utama menahan beban struktur atas 1.600 kg (16.000 N) di atas pelat fondasi beton 400 kg (4.000 N) dengan tapak persegi 80 cm × 80 cm. Evaluasi apakah desain fondasi aman\! (Mencakup 2 varian latihan per fase: Varian Massa dalam kg dengan g \= 10 m/s² dan Varian Gaya langsung dalam Newton).*  
**Ilustrasi Animasi Interaktif Tantangan Masalah (Toggle):** Membandingkan kondisi 'Tapak Awal (80 cm × 80 cm)' (tekanan aktual 31.250 Pa melampaui daya dukung tanah lempung 25.000 Pa sehingga fondasi berisiko amblas) dengan kondisi 'Tapak Diperlebar (100 cm × 100 cm)' (tekanan turun menjadi 20.000 Pa ≤ 25.000 Pa sehingga struktur bangunan berdiri aman).  
**• Fase 1: Orientasi pada Masalah (Indikator CT: Decomposition) — 2 Aktivitas (Varian Massa & Varian Gaya, pilih\_ganda)**  
\- Kunci: opt1 (Jumlahkan massa struktur atas \+ fondasi lalu kalikan gravitasi / jumlahkan gaya tekan gabungan untuk mendapat gaya tekan total) dan opt2 (Hitung luas tapak fondasi dalam m² lalu bandingkan tekanan P \= F / A dengan batas aman 25.000 Pa).  
\- Petunjuk T1: Identifikasi seluruh sumber beban/gaya tekan yang menekan tanah lempung dan cara menguji batas kuat tanahnya.  
\- Petunjuk T2: Ada dua sumber beban yang bertumpu di atas tanah, sementara ukuran sisi tapak masih dalam sentimeter.  
\- Petunjuk T3: Pilih dua pernyataan yang menghitung gaya berat/tekan gabungan lalu mengonversi luas tapak ke m² untuk dibandingkan dengan 25.000 Pa.  
\- Pembahasan Umpan Balik: Dekomposisi masalah fondasi memerlukan penjumlahan beban struktur atas dan pelat fondasi beton (total F \= 20.000 N) serta konversi ukuran tapak 80 cm × 80 cm ke meter persegi (0,64 m²) untuk diuji terhadap daya dukung tanah 25.000 Pa.  
**• Fase 2: Mengorganisasi Siswa untuk Belajar (Indikator CT: Abstraction & Decomposition) — 2 Aktivitas (Varian Massa & Varian Gaya, sortir\_kolom)**  
\- Pemetaan Kunci: Beban struktur atas (1.600 kg / 16.000 N) & fondasi beton (400 kg / 4.000 N), ukuran alas tapak 80 cm × 80 cm (dan g \= 10 m/s²), serta daya dukung aman maksimal tanah lempung 25.000 Pa → Diketahui; Besar tekanan aktual (P) yang diterima tanah → Ditanya; Biaya pembelian 50 sak semen dan jumlah ruang kelas → Tidak Relevan.  
\- Petunjuk T1: Saring data teknis yang berkaitan dengan gaya berat bangunan, luas permukaan alas, dan batas kekuatan tanah.  
\- Petunjuk T2: Data anggaran proyek dan jumlah ruangan tidak berpengaruh ke besar tekanan, jadi harus dipisahkan.  
\- Petunjuk T3: Masukkan data beban, ukuran tapak 80 cm × 80 cm, dan batas 25.000 Pa ke Diketahui; tekanan aktual ke Ditanya; biaya & jumlah kelas ke Tidak Relevan.  
\- Pembahasan Umpan Balik: Abstraksi menyaring besaran fisika F, A, dan batas P\_aman dari informasi administratif proyek (biaya semen dan jumlah kelas) yang tidak memengaruhi perhitungan tekanan tanah.  
**• Fase 3: Membimbing Penyelidikan Mandiri (Indikator CT: Pattern Recognition & Abstraction) — 1 Aktivitas (simulasi\_pilih, PG Kompleks)**  
\- Kunci: stmt1 (Pada luas tapak tetap 250 cm², kenaikan beban dua kali lipat dari 600 N ke 1.200 N membuat tekanan ke tanah naik dua kali lipat dari 24.000 Pa ke 48.000 Pa) dan stmt2 (Saat beban 1.200 N, memperlebar luas tapak dua kali lipat dari 250 cm² ke 500 cm² menurunkan tekanan menjadi setengahnya, yaitu 24.000 Pa).  
\- Petunjuk T1: Uji dua kondisi di simulator: ubah gaya tekan saat luas tetap 250 cm², lalu ubah luas bidang saat gaya tetap 1.200 N.  
\- Petunjuk T2: Catat angka tekanan pada tiga titik uji lalu bandingkan rasio perubahannya.  
\- Petunjuk T3: Gaya dua kali lebih besar membuat tekanan naik dua kali lipat ke 48.000 Pa, sementara luas dua kali lebih lebar memangkas tekanan menjadi setengahnya ke 24.000 Pa.  
\- Pembahasan Umpan Balik: Simulasi membuktikan bahwa tekanan berbanding lurus dengan beban bangunan dan berbanding terbalik dengan luas tapak fondasi.  
**• Fase 4: Mengembangkan dan Menyajikan Hasil Karya (Indikator CT: Algorithm Design) — 4 Aktivitas (Varian Massa & Varian Gaya)**  
1 & 3\. Aktivitas 1 & 3 (susun\_urutan): (1) Hitung gaya tekan total F \= 20.000 N; (2) Hitung dan konversikan luas tapak 80 cm × 80 cm \= 6.400 cm² \= 0,64 m²; (3) Hitung tekanan aktual P \= F / A \= 20.000 / 0,64; (4) Bandingkan hasil 31.250 Pa dengan batas aman 25.000 Pa (tidak aman).  
\- Petunjuk T1: Sebelum membagi gaya dengan luas, hitung dulu gaya berat total dan konversikan luas ke m².  
\- Petunjuk T2: Kesimpulan keamanan baru bisa diambil setelah nilai tekanan aktual dibandingkan dengan 25.000 Pa.  
\- Petunjuk T3: Urutannya: 1\. Hitung F \= 20.000 N → 2\. Hitung & konversi A \= 0,64 m² → 3\. Hitung P \= F / A → 4\. Bandingkan dengan 25.000 Pa.  
2 & 4\. Aktivitas 2 & 4 (isian\_angka): Hitung tekanan aktual P pada tapak 80 cm × 80 cm. Kunci Jawaban: 31250 Pa (atau N/m²).  
\- Petunjuk T1: Ubah massa total menjadi gaya berat (jika dalam kg) dan ubah sisi sentimeter menjadi luas dalam m² terlebih dahulu.  
\- Petunjuk T2: Gaya tekan total 20.000 N dan luas tapak 0,64 m². Gunakan rumus P \= F / A.  
\- Petunjuk T3: Hitung 20.000 ÷ 0,64 \= 31.250, lalu ketik 31250 dengan satuan Pa.  
\- Pembahasan Umpan Balik: P \= F / A \= 20.000 N / 0,64 m² \= 31.250 Pa. Karena 31.250 Pa melebihi daya dukung aman tanah 25.000 Pa, ukuran tapak 80 cm × 80 cm tidak aman dan harus diperlebar.  
**• Fase 5: Menganalisis dan Mengevaluasi Proses Pemecahan Masalah (Indikator CT: Debugging) — 2 Aktivitas (Varian Massa & Varian Gaya, tandai\_langkah)**  
\- Soal: Audit perhitungan tapak revisi 100 cm × 100 cm untuk beban total F \= 20.000 N: (l1) Gaya total F \= 20.000 N \[Benar\]; (l2) Luas 100 cm × 100 cm \= 10.000 cm² \= 10 m² \[KELIRU — perbaikan p2a: 10.000 cm² \= 1 m²\]; (l3) P \= 20.000 N / 10 m² \= 2.000 Pa \[KELIRU — perbaikan p3a: P \= 20.000 N / 1 m² \= 20.000 Pa\]; (l4) Simpulkan desain tapak 100 cm × 100 cm aman karena di bawah 25.000 Pa \[Benar\]. Hitung Ulang: 20000 Pa.  
\- Petunjuk T1: Cek ukuran sisi tapak revisi dalam satuan meter: 100 cm sama dengan berapa meter?  
\- Petunjuk T2: Karena 100 cm \= 1 m, luas persegi 100 cm × 100 cm adalah 1 m². Perbaiki luasnya lalu hitung ulang P \= F / A.  
\- Petunjuk T3: Tandai Langkah 2 dan Langkah 3\. Pilih perbaikan luas 1 m² dan pembagian P \= 20.000 / 1 \= 20.000 Pa.  
\- Pembahasan Umpan Balik: Ukuran 100 cm \= 1 m, sehingga luas tapak 100 cm × 100 cm \= 10.000 cm² \= 1 m² (bukan 10 m²). Dengan luas 1 m², tekanan aktual menjadi 20.000 Pa yang berada di bawah batas aman 25.000 Pa.

## **E.1 Rangkuman Materi**

1. Tekanan pada zat padat (P) merupakan besarnya gaya tekan tegak lurus (F) dibagi dengan luas bidang sentuh (A), dirumuskan P \= F / A dengan satuan SI Pascal (1 Pa \= 1 N/m²).  
2. Jika suatu benda diam di atas permukaan datar dan diketahui massanya (m), gaya tekan berasal dari gaya berat benda F \= m × g.  
3. Tekanan berbanding lurus dengan gaya tekan (F) dan berbanding terbalik dengan luas bidang sentuh (A).  
4. Untuk memperbesar tekanan pada suatu permukaan, luas bidang sentuh diperkecil (misalnya ujung paku dan mata pisau). Sebaliknya, untuk memperkecil tekanan agar benda tidak mudah terperosok, luas bidang sentuh diperbesar (misalnya tapak fondasi bangunan dan roda traktor).

## **E.2 Glosarium Istilah Penting**

| Istilah | Pengertian |
| :---- | :---- |
| **Tekanan (P)** | Besar gaya tekan tegak lurus yang bekerja pada setiap satuan luas permukaan bidang sentuh (satuan SI: Pascal / Pa atau N/m²). |
| **Gaya Tekan (F)** | Gaya dorong atau gaya tarik yang bekerja tegak lurus terhadap permukaan suatu benda (satuan SI: Newton / N). |
| **Gaya Berat (w atau F)** | Gaya tarik gravitasi bumi yang bekerja pada benda bermassa m, dihitung melalui F \= m × g (satuan SI: Newton / N). |
| **Luas Bidang Sentuh (A)** | Luas permukaan bagian benda yang bersentuhan langsung dengan bidang tekan (satuan SI: m²; 1 m² \= 10.000 cm²). |
| **Dekomposisi (*Decomposition*)** | Kemampuan menguraikan suatu masalah yang kompleks menjadi bagian-bagian atau variabel yang lebih sederhana. |
| **Pengenalan Pola (*Pattern Recognition*)** | Kemampuan mengenali keteraturan hubungan antarbesaran (F, A, dan P) dari beberapa situasi berbeda. |
| **Abstraksi (*Abstraction*)** | Kemampuan menyaring informasi fisika yang relevan, mengabaikan detail pengecoh, dan merepresentasikan masalah dalam model matematis. |
| **Perancangan Algoritma (*Algorithm Design*)** | Kemampuan menyusun urutan langkah penyelesaian masalah secara sistematis, runtut, dan logis. |
| ***Debugging*** | Kemampuan menelusuri kembali proses penyelesaian masalah untuk menemukan letak kesalahan dan memperbaikinya secara tepat. |

## **E.3 Daftar Pustaka & Referensi Materi**

* Maryana, O. F. T., Inabuy, V., Sutia, C., Hardanie, B. D., & Lestari, S. H. (2024). *Ilmu Pengetahuan Alam untuk SMP/MTs Kelas VIII (Edisi Revisi)*. Jakarta: Pusat Perbukuan Kemdikbudristek.  
* Pusat Kurikulum dan Pembelajaran. (2025). *Panduan Mata Pelajaran Ilmu Pengetahuan Alam (IPA) Fase D*. Jakarta: Kemendikdasmen.  
* Urone, P. P., & Hinrichs, R. (2022). *College Physics 2e*. Houston: OpenStax.

## **E.4 Profil Pengembang Media**

* **Nama Pengembang:** Roihatul Azizah (NIM 1102421022\)  
* **Program Studi:** S1 Kurikulum dan Teknologi Pendidikan, Fakultas Ilmu Pendidikan dan Psikologi, Universitas Negeri Semarang (UNNES)  
* **Dosen Pembimbing:** Nida Hanifa, S.Fil., M.Phil.  
* **Tahun Pengembangan:** 2026

# **BAGIAN F. LEMBAR PENGESAHAN / CATATAN TELAAH VALIDATOR AHLI MATERI**

| Uraian Komponen Validasi Materi Pembelajaran & Scaffolding CT |
| :---- |
| **Catatan / Saran Perbaikan Validator:** |
| *(Berikan catatan evaluatif terkait kebenaran konsep IPA, kesesuaian sintaks PBL, kesesuaian simulasi interaktif terpadu—meliputi preset objek sehari-hari, isolasi variabel terkontrol, animasi kedalaman amblas, dan langkah matematis SI—serta ilustrasi animasi interaktif tantangan masalah pada setiap misi, dengan konsep IPA dan indikator Computational Thinking, ketepatan tingkat bantuan scaffolding T1–T3, aturan fading antar-misi, serta pemenuhan 5 indikator Computational Thinking)* |
|  |
| **Pernyataan Kelayakan:** |
| \[   \] Layak digunakan tanpa revisi |
| \[   \] Layak digunakan dengan revisi sesuai saran |
| \[   \] Belum layak |

| Peran | Nama Terang & Tanda Tangan | Tanggal Pengesahan |
| :---- | :---- | :---- |
| **Validator Ahli Materi** | Person | Date |
| **Peneliti / Pengembang** | Roihatul AzizahNIM 1102421022 | Date |

