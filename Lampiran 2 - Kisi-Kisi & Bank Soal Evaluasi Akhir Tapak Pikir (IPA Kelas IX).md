# **LAMPIRAN 2: PERANGKAT EVALUASI MEDIA "TAPAK PIKIR"**

KISI-KISI, NASKAH 15 BUTIR BANK SOAL EVALUASI AKHIR (KUIS AKHIR), KUNCI JAWABAN, PEMBAHASAN, DAN RUBRIK PENSKORAN (IPA KELAS IX FASE D)

# **TABEL IDENTITAS PERANGKAT EVALUASI**

| Aspek | Keterangan |
| :---- | :---- |
| **Judul Penelitian** | Pengembangan Aplikasi Android Berbasis Problem Based Learning dengan Strategi Scaffolding untuk Memfasilitasi Computational Thinking Siswa SMP pada Materi Tekanan Zat Padat |
| **Peneliti / Pengembang** | Roihatul Azizah (NIM 1102421022\) — Kurikulum dan Teknologi Pendidikan, FIPP UNNES |
| **Dosen Pembimbing** | Nida Hanifa, S.Fil., M.Phil. |
| **Mata Pelajaran & Jenjang** | Ilmu Pengetahuan Alam (IPA) — Fase D / Kelas IX SMP |
| **Subjek Penelitian** | Siswa Kelas IX-E SMP Negeri 24 Semarang (Tahun Ajaran 2026/2027) |
| **Nama Modul Aplikasi** | Kuis Akhir Evaluasi (`/kuis`, `/kuis/kerjakan`, `/kuis/hasil` — tabel database `kuis_soal` & `kuis_kunci`) |
| **Acuan Kurikulum & Referensi** | Panduan Mata Pelajaran IPA Kurikulum Merdeka (Pusat Kurikulum dan Pembelajaran, 2025); Buku Ilmu Pengetahuan Alam untuk SMP/MTs Kelas VIII Edisi Revisi (Maryana et al., 2024); Anderson (2016) & Hurt et al. (2023) |

# **BAGIAN A. PRINSIP PENYUSUNAN BANK SOAL & ATURAN SISTEM EVALUASI AKHIR**

Penyusunan instrumen evaluasi akhir pada media pembelajaran *Tapak Pikir* berlandaskan pada enam prinsip perancangan asesmen digital:

1. **Validitas Isi dan Berbasis Kisi-Kisi:** Seluruh 15 butir instrumen diturunkan secara linier dari Capaian Pembelajaran (CP) IPA Fase D, 5 Tujuan Pembelajaran (TP 1–5), materi pembelajaran M-01 s.d. M-05, serta 5 pilar *Computational Thinking* (*Decomposition*, *Pattern Recognition*, *Abstraction*, *Algorithm Design*, dan *Debugging*). Komposisi pilar disajikan secara proporsional dengan alokasi masing-masing 3 butir soal (20,0%).  
2. **Keseimbangan Tingkat Kognitif (LOTS hingga HOTS):** Distribusi level taksonomi kognitif dirancang seimbang mencakup pemahaman konsep hingga evaluasi analitik: C2 Memahami (3 butir / 20,0%), C3 Mengaplikasi (4 butir / 26,7%), C4 Menganalisis (5 butir / 33,3%), dan C5 Mengevaluasi (3 butir / 20,0%).  
3. **Proporsi Tingkat Kesukaran:** Butir soal dikembangkan dengan distribusi kesulitan bertingkat, meliputi kategori Mudah sebanyak 5 butir (33,3%), Sedang sebanyak 7 butir (46,7%), dan Sukar sebanyak 3 butir (20,0%).  
4. **Variasi Bentuk Soal Digital yang Didukung Sistem:** Sistem evaluasi mengintegrasikan 5 modalitas respon interaktif yang tervalidasi pada *engine* aplikasi *Tapak Pikir*, yakni Pilihan Ganda Tunggal / `pilih_tunggal` (8 butir), Pilihan Ganda Kompleks / `pilih_ganda` (3 butir), Isian Numerik \+ Satuan / `isian_angka` (2 butir), Menyusun Urutan Prosedural / `susun_urutan` (1 butir), serta Menandai dan Memperbaiki Langkah Galat / `tandai_langkah` (1 butir).  
5. **Pengacakan dan Umpan Balik Edukatif:** Pada rute `/kuis/kerjakan`, sistem mengacak (*shuffle*) urutan penyajian butir soal beserta urutan opsi pilihan secara acak terprogram guna mereduksi potensi kecurangan atau hafalan posisi visual. Setelah sesi pengerjaan diselesaikan, antarmuka `/kuis/hasil` secara otomatis menyajikan pembahasan terperinci, analisis pilar *Computational Thinking*, serta tautan penguatan materi rujukan (M-01 s.d. M-05).  
6. **Aturan Akses dan Penguncian Modul (`penguncian.ts`):** Akses terhadap Kuis Akhir diproteksi oleh modul kontrol `penguncian.ts`. Modul hanya dapat diakses siswa setelah menuntaskan seluruh 3 Misi PBL (Misi 1, 2, dan 3\) beserta pengisian instrumen refleksi secara lengkap, atau dibuka melalui otorisasi khusus peneliti via bypass Mode Uji Validasi A-04.  
7. **Dukungan Visualisasi Kontekstual & Tipografi Ramah Siswa SMP:** Setiap butir soal dilengkapi ilustrasi diagram kontekstual (SVG ringan) yang menggambarkan situasi fisika pada soal (seperti perbandingan alas sepatu, ukuran balok, dan distribusi kaki penyangga) serta disajikan dengan penulisan notasi matematika standar dan bahasa pembahasan yang komunikatif bagi siswa SMP Kelas IX.

# **BAGIAN B. MATRIKS KISI-KISI BANK SOAL EVALUASI AKHIR (15 BUTIR SOAL)**

| No | Komponen CT | Indikator Pencapaian Soal | Rujukan Materi | Level Kognitif | Tingkat Kesukaran | Bentuk Soal Digital |
| :---- | :---- | :---- | :---- | :---- | :---- | :---- |
| 1 | Decomposition | Mengidentifikasi besaran fisika penyebab dan akibat dari fenomena sehari-hari tekanan zat padat (paku dan palu). | M-01, M-02 | C2 (Memahami) | Mudah | Pilihan Ganda (pilih\_tunggal) |
| 2 | Decomposition | Menguraikan dua faktor fisika yang memengaruhi perbedaan kedalaman bekas pijakan sepatu hak tinggi dan sol datar. | M-01, M-03 | C3 (Mengaplikasi) | Sedang | PG Kompleks (pilih\_ganda) |
| 3 | Decomposition | Menguraikan komponen gaya berat dari massa (F \= m × g) dan luas bidang sentuh (cm² ke m²) untuk menghitung tekanan balok. | M-02, M-04 | C4 (Menganalisis) | Sukar | Isian Numerik (isian\_angka) |
| 4 | Pattern Recognition | Mengenali kesamaan pola hubungan berbanding terbalik antara luas bidang sentuh dan tekanan pada berbagai alat berujung runcing. | M-03, M-05 | C2 (Memahami) | Mudah | Pilihan Ganda (pilih\_tunggal) |
| 5 | Pattern Recognition | Menemukan kesamaan nilai tekanan dari tabel perbandingan empat balok dengan variasi gaya berat dan luas alas berbeda. | M-03, M-04 | C4 (Menganalisis) | Sedang | Pilihan Ganda (pilih\_tunggal) |
| 6 | Pattern Recognition | Menyimpulkan dua pola perubahan tekanan berdasarkan skenario manipulasi gaya tekan dan luas bidang sentuh. | M-03 | C4 (Menganalisis) | Sedang | PG Kompleks (pilih\_ganda) |
| 7 | Abstraction | Memilih informasi fisika yang relevan untuk menghitung tekanan dan mengabaikan detail pengecoh (waktu, bahan, warna). | M-02, M-04 | C2 (Memahami) | Mudah | Pilihan Ganda (pilih\_tunggal) |
| 8 | Abstraction | Menyaring dua keputusan desain teknis yang relevan untuk merancang fondasi jembatan di atas tanah rawa lunak. | M-05 | C4 (Menganalisis) | Sedang | PG Kompleks (pilih\_ganda) |
| 9 | Abstraction | Mengevaluasi dan menentukan ukuran luas minimum alas sepatu salju agar tekanan tidak melampaui daya dukung salju lunak. | M-04, M-05 | C5 (Mengevaluasi) | Sukar | Pilihan Ganda (pilih\_tunggal) |
| 10 | Algorithm Design | Menerapkan prosedur perhitungan tekanan zat padat dengan mengonversi satuan luas cm² ke m² secara tepat. | M-04 | C3 (Mengaplikasi) | Mudah | Pilihan Ganda (pilih\_tunggal) |
| 11 | Algorithm Design | Menyusun urutan langkah algoritma penyelesaian masalah untuk menentukan luas alas minimal sebuah balok secara sistematis. | M-04 | C3 (Mengaplikasi) | Sedang | Susun Urutan (susun\_urutan) |
| 12 | Algorithm Design | Menerapkan langkah multi-tahap untuk menghitung tekanan total lemari arsip berkaki empat pada permukaan lantai. | M-04, M-05 | C4 (Menganalisis) | Sedang | Isian Numerik (isian\_angka) |
| 13 | Debugging | Mengidentifikasi letak kesalahan pertama pada konversi satuan luas (cm² dibagi 100\) dalam contoh penyelesaian soal tekanan. | M-04 | C3 (Mengaplikasi) | Mudah | Pilihan Ganda (pilih\_tunggal) |
| 14 | Debugging | Menandai langkah keliru (rumus terbalik P \= A/F), memilih perbaikannya, dan menghitung ulang nilai tekanan yang benar. | M-04 | C4 (Menganalisis) | Sedang | Tandai Langkah (tandai\_langkah) |
| 15 | Debugging | Mengevaluasi kebenaran klaim perbandingan tekanan dua balok berbeda massa dan luas alas serta merumuskan koreksinya. | M-03, M-05 | C5 (Mengevaluasi) | Sukar | Pilihan Ganda (pilih\_tunggal) |

# **BAGIAN C. NASKAH LENGKAP 15 BUTIR BANK SOAL EVALUASI AKHIR, KUNCI JAWABAN, & PEMBAHASAN**

*Petunjuk Pengerjaan: Bacalah setiap permasalahan kontekstual dengan cermat. Kerjakan seluruh 15 butir soal evaluasi akhir secara mandiri. Urutan soal dan pilihan jawaban diacak oleh sistem. Setiap jawaban benar bernilai 10 poin (skor maksimal 150, dikonversi ke skala 0–100). Setelah mengirim jawaban, pelajari pembahasan pada setiap nomor.*

## **Butir Soal 1**

* **Identitas Soal:** Komponen CT: Dekomposisi \| Level Kognitif: C2 (Memahami) \| Tingkat Kesukaran: Mudah \| Bentuk: `pilih_tunggal`  
* **Ilustrasi Visual Pendukung:** Diagram palu memukul kepala paku yang tumpul dan ujung paku yang runcing menancap ke dinding dengan panah gaya dorong (F).  
* **Pertanyaan / Instruksi:**  
  Seorang tukang kayu hendak memasang pigura foto di dinding menggunakan paku besi dan palu. Ketika ia memukul kepala paku dengan gaya dorong lurus, ujung paku yang runcing dapat menembus tembok dengan mudah, sedangkan bagian kepala paku yang tumpul tidak melukai palu. Jika kasus ini diuraikan ke dalam besaran fisika tekanan zat padat, pasangan variabel penyebab dan akibat yang paling tepat adalah ....  
* **Pilihan Jawaban:**  
  * a. Gaya dorong palu dan luas ujung paku menentukan besar tekanan yang dihasilkan pada tembok  
  * b. Jenis cat tembok dan panjang paku menentukan besar gaya berat palu  
  * c. Suhu udara ruangan dan warna besi paku menentukan kelenturan dinding  
  * d. Waktu pemukulan paku dan tinggi dinding menentukan luas permukaan palu  
* **Kunci Jawaban:** `a`  
* **Pembahasan & Rujukan:** Paku bisa menembus tembok karena dipengaruhi dua hal utama dalam rumus tekanan (P \= F ÷ A), yaitu gaya dorong dari pukulan palu (F) dan luas permukaan ujung paku yang runcing (A). Sedangkan jenis cat, warna besi, atau suhu ruangan tidak memengaruhi besar tekanan. *(Rujukan: Materi M-01 & M-02)*

## **Butir Soal 2**

* **Identitas Soal:** Komponen CT: Dekomposisi \| Level Kognitif: C3 (Mengaplikasi) \| Tingkat Kesukaran: Sedang \| Bentuk: `pilih_ganda`  
* **Ilustrasi Visual Pendukung:** Perbandingan dua jenis alas kaki di atas permukaan pasir basah — sepatu hak runcing (jejak dalam) vs sepatu sandal bersol lebar (jejak dangkal).  
* **Pertanyaan / Instruksi:**  
  Dina dan adiknya berjalan bersama melewati halaman berpasir basah. Dina memiliki berat badan lebih besar daripada adiknya dan memakai sepatu hak runcing, sedangkan adiknya memakai sepatu sandal bersol lebar. Bekas pijakan Dina tampak jauh lebih dalam dibandingkan adiknya. Pilih DUA pernyataan penguraian masalah yang tepat untuk menjelaskan peristiwa tersebut\!  
* **Pilihan Jawaban:**  
  * a. Gaya tekan ke pasir berasal dari berat badan masing-masing anak yang bekerja tegak lurus ke bawah  
  * b. Luas bidang sentuh alas sepatu Dina lebih kecil sehingga memperbesar tekanan pada pasir  
  * c. Warna pasir yang basah memperbesar gaya gravitasi yang menarik tubuh Dina  
  * d. Sepatu bersol lebar milik adik Dina membuat gaya beratnya hilang sepenuhnya  
* **Kunci Jawaban:** `["a", "b"]`  
* **Pembahasan & Rujukan:** Kedalaman jejak kaki di pasir dipengaruhi oleh dua hal, yaitu gaya tekan dari berat badan masing-masing anak (F) dan luas alas sepatu yang menyentuh pasir (A). Karena berat badan Dina lebih besar dan luas hak sepatunya sempit, tekanan pada pasir menjadi jauh lebih besar. *(Rujukan: Materi M-01 & M-03)*

## **Butir Soal 3**

* **Identitas Soal:** Komponen CT: Dekomposisi \| Level Kognitif: C4 (Menganalisis) \| Tingkat Kesukaran: Sukar \| Bentuk: `isian_angka`  
* **Ilustrasi Visual Pendukung:** Gambar kotak peralatan bermassa 24 kg di atas meja datar dengan ukuran alas persegi panjang 40 cm × 30 cm dan panah gravitasi g \= 10 m/s².  
* **Pertanyaan / Instruksi:**  
  Sebuah kotak peralatan laboratorium bermassa 24 kg diletakkan diam di atas meja praktikum yang datar (percepatan gravitasi bumi g \= 10 m/s²). Bagian alas kotak yang menyentuh permukaan meja berbentuk persegi panjang berukuran panjang 40 cm dan lebar 30 cm. Uraikan besaran gaya berat dan luas bidang sentuhnya dalam satuan SI, lalu hitunglah besar tekanan yang diberikan kotak tersebut pada meja\!  
* **Label Input:** `Besar Tekanan`  
* **Kunci Jawaban:** Nilai \= `2000`, Toleransi \= `0`, Satuan Valid \= `pa`, `pascal`, `n/m2`, `n/m^2`, `n/m²`  
* **Pembahasan & Rujukan:** Dekomposisi perhitungan besaran:  
  1. Hitung gaya berat kotak: F \= m × g \= 24 kg × 10 m/s² \= 240 N  
  2. Hitung luas alas kotak dan ubah ke m²: A \= 40 cm × 30 cm \= 1.200 cm² \= 1.200 ÷ 10.000 \= 0,12 m²  
  3. Hitung tekanan pada meja: P \= F ÷ A \= 240 N ÷ 0,12 m² \= 2.000 Pa (Rujukan: Materi M-02 & M-04)

## **Butir Soal 4**

* **Identitas Soal:** Komponen CT: Pengenalan Pola \| Level Kognitif: C2 (Memahami) \| Tingkat Kesukaran: Mudah \| Bentuk: `pilih_tunggal`  
* **Ilustrasi Visual Pendukung:** Tiga gambar alat berujung sempit/runcing: (1) mata kapak tipis, (2) ujung jarum suntik runcing, dan (3) paku payung lancip.  
* **Pertanyaan / Instruksi:**  
  Perhatikan tiga benda berikut:  
  (1) Mata kapak diasah hingga sangat tipis.  
  (2) Jarum suntik dibuat berujung sangat runcing.  
  (3) Paku payung memiliki ujung lancip.  
  Kesamaan pola fisika yang diterapkan pada ketiga benda tersebut adalah ....  
* **Pilihan Jawaban:**  
  * a. Memperkecil luas bidang sentuh agar menghasilkan tekanan lebih besar pada gaya tekan yang sama  
  * b. Memperbesar luas bidang sentuh agar gaya tekan berkurang saat digunakan  
  * c. Memperbesar massa benda agar tekanan ke permukaan menjadi semakin kecil  
  * d. Menghilangkan pengaruh luas permukaan terhadap besar gaya dorong  
* **Kunci Jawaban:** `a`  
* **Pembahasan & Rujukan:** Ketiga alat tersebut sengaja dibuat runcing atau tipis agar luas bidang sentuhnya (A) sangat kecil. Dengan gaya dorong yang sama, luas sentuh yang kecil menghasilkan tekanan (P \= F ÷ A) yang jauh lebih besar sehingga mudah memotong atau menusuk benda. *(Rujukan: Materi M-03 & M-05)*

## **Butir Soal 5**

* **Identitas Soal:** Komponen CT: Pengenalan Pola \| Level Kognitif: C4 (Menganalisis) \| Tingkat Kesukaran: Sedang \| Bentuk: `pilih_tunggal`  
* **Ilustrasi Visual Pendukung:** Diagram perbandingan empat balok logam (Balok P, Q, R, S) di atas lantai datar dengan label gaya berat dan luas alas masing-masing.  
* **Pertanyaan / Instruksi:**  
  Perhatikan data empat buah balok logam yang diletakkan di atas lantai datar berikut:  
  * Balok P: Gaya berat \= 120 N, Luas alas \= 0,04 m²  
  * Balok Q: Gaya berat \= 120 N, Luas alas \= 0,02 m²  
  * Balok R: Gaya berat \= 240 N, Luas alas \= 0,04 m²  
  * Balok S: Gaya berat \= 300 N, Luas alas \= 0,10 m²  
    Berdasarkan pola perbandingan gaya dan luas alasnya, pasangan balok yang menghasilkan besar tekanan SAMA PERSIS adalah ....  
* **Pilihan Jawaban:**  
  * a. Balok P dan Balok S  
  * b. Balok P dan Balok R  
  * c. Balok Q dan Balok S  
  * d. Balok R dan Balok S  
* **Kunci Jawaban:** `a`  
* **Pembahasan & Rujukan:** Kita hitung besar tekanan tiap balok dengan rumus P \= F ÷ A:  
  * Balok P \= 120 ÷ 0,04 \= 3.000 Pa  
  * Balok Q \= 120 ÷ 0,02 \= 6.000 Pa  
  * Balok R \= 240 ÷ 0,04 \= 6.000 Pa  
  * Balok S \= 300 ÷ 0,10 \= 3.000 Pa  
    Jadi, pasangan balok yang tekanannya sama persis adalah Balok P dan Balok S (sama-sama 3.000 Pa). *(Rujukan: Materi M-03 & M-04)*

## **Butir Soal 6**

* **Identitas Soal:** Komponen CT: Pengenalan Pola \| Level Kognitif: C4 (Menganalisis) \| Tingkat Kesukaran: Sedang \| Bentuk: `pilih_ganda`  
* **Ilustrasi Visual Pendukung:** Ilustrasi balok kayu menekan plastisin lunak dengan panah gaya tekan (F) dari atas dan penanda lebar alas (A).  
* **Pertanyaan / Instruksi:**  
  Dalam sebuah percobaan menekan plastisin menggunakan balok kayu, siswa mengubah besar gaya tekan (F) dan luas bidang tekan (A). Pilih DUA pernyataan pola hubungan yang selalu benar sesuai prinsip tekanan zat padat\!  
* **Pilihan Jawaban:**  
  * a. Jika luas bidang sentuh dijaga tetap dan gaya tekan diperbesar 3 kali lipat, tekanan meningkat menjadi 3 kali lipat  
  * b. Jika gaya tekan dijaga tetap dan luas bidang sentuh diperlebar 2 kali lipat, tekanan turun menjadi setengahnya  
  * c. Jika gaya tekan dan luas bidang sentuh sama-sama diperbesar 2 kali lipat, tekanan meningkat menjadi 4 kali lipat  
  * d. Perubahan luas bidang sentuh tidak akan mengubah tekanan selama balok terbuat dari kayu  
* **Kunci Jawaban:** `["a", "b"]`  
* **Pembahasan & Rujukan:** Dari rumus P \= F ÷ A, tekanan berbanding lurus dengan gaya tekan (F) dan berbanding terbalik dengan luas bidang sentuh (A). Artinya, jika gaya diperbesar 3 kali lipat (luas tetap), tekanan ikut naik 3 kali lipat. Sebaliknya, jika luas alas diperlebar 2 kali lipat (gaya tetap), tekanan turun menjadi setengahnya. *(Rujukan: Materi M-03)*

## **Butir Soal 7**

* **Identitas Soal:** Komponen CT: Abstraksi \| Level Kognitif: C2 (Memahami) \| Tingkat Kesukaran: Mudah \| Bentuk: `pilih_tunggal`  
* **Ilustrasi Visual Pendukung:** Gambar akuarium kaca berbentuk balok di atas meja kayu dengan label data F \= 250 N, tinggi kaca \= 40 cm, dan luas alas \= 0,25 m².  
* **Pertanyaan / Instruksi:**  
  Bacalah cerita berikut dengan cermat:  
  "Pada pukul 07.30 WIB, Budi meletakkan sebuah akuarium kaca berbentuk balok berwarna bening di atas meja kayu ruang kelas. Akuarium tersebut memiliki gaya berat total 250 N, tinggi kaca 40 cm, dan luas alas 0,25 m²."  
  Informasi manakah yang RELEVAN dan cukup digunakan untuk menghitung tekanan akuarium pada permukaan meja?  
* **Pilihan Jawaban:**  
  * a. Gaya berat total 250 N dan luas alas 0,25 m²  
  * b. Tinggi kaca 40 cm dan luas alas 0,25 m²  
  * c. Gaya berat total 250 N, tinggi kaca 40 cm, dan waktu 07.30 WIB  
  * d. Bahan meja kayu dan warna kaca akuarium yang bening  
* **Kunci Jawaban:** `a`  
* **Pembahasan & Rujukan:** Untuk menghitung tekanan akuarium pada meja (P \= F ÷ A), kita hanya membutuhkan dua data utama, yaitu gaya berat total (250 N) dan luas alas yang menyentuh meja (0,25 m²). Tinggi kaca, warna bening, bahan meja, maupun jam kejadian adalah informasi tambahan yang tidak memengaruhi perhitungan tekanan. *(Rujukan: Materi M-02 & M-04)*

## **Butir Soal 8**

* **Identitas Soal:** Komponen CT: Abstraksi \| Level Kognitif: C4 (Menganalisis) \| Tingkat Kesukaran: Sedang \| Bentuk: `pilih_ganda`  
* **Ilustrasi Visual Pendukung:** Sketsa tiang jembatan dengan tapak fondasi beton di atas lapisan tanah rawa yang lunak.  
* **Pertanyaan / Instruksi:**  
  Seorang insinyur sipil merancang fondasi jembatan di atas tanah rawa yang lunak agar jembatan tidak ambles saat dilalui kendaraan berat. Pilih DUA keputusan desain yang tepat berdasarkan prinsip tekanan zat padat\!  
* **Pilihan Jawaban:**  
  * a. Memperlebar luas tapak fondasi beton yang menyentuh tanah agar gaya beban tersebar merata dan tekanan mengecil  
  * b. Menggunakan material struktur atas yang kuat namun lebih ringan untuk mengurangi gaya tekan total ke tanah  
  * c. Mengecat tiang jembatan dengan warna cerah agar gaya berat kendaraan berkurang  
  * d. Memperkecil ujung bawah tiang pancang menjadi runcing tanpa tapak agar beban terpusat di satu titik  
* **Kunci Jawaban:** `["a", "b"]`  
* **Pembahasan & Rujukan:** Agar jembatan tidak ambles di tanah rawa yang lunak, tekanan pada tanah (P \= F ÷ A) harus diperkecil. Caranya ada dua: memperlebar tapak fondasi beton agar beban tersebar luas (A diperbesar) dan memilih bahan struktur atas yang lebih ringan agar beban total berkurang (F diperkecil). *(Rujukan: Materi M-05)*

## **Butir Soal 9**

* **Identitas Soal:** Komponen CT: Abstraksi \| Level Kognitif: C5 (Mengevaluasi) \| Tingkat Kesukaran: Sukar \| Bentuk: `pilih_tunggal`  
* **Ilustrasi Visual Pendukung:** Ilustrasi pendaki (gaya berat total 500 N) melintasi jalur salju lunak berdaya tahan maksimal 4.000 Pa.  
* **Pertanyaan / Instruksi:**  
  Seorang pendaki dengan gaya berat total 500 N harus melintasi jalur salju lunak yang hanya mampu menahan tekanan maksimal sebesar 4.000 Pa agar tidak terperosok. Tersedia empat pilihan ukuran total luas sepasang alas sepatu salju berikut. Pilihan manakah yang PALING EFEKTIF dan aman digunakan pendaki tersebut?  
* **Pilihan Jawaban:**  
  * a. 800 cm², karena menghasilkan tekanan 6.250 Pa yang lebih besar dari batas salju  
  * b. 1.000 cm², karena menghasilkan tekanan 5.000 Pa yang mendekati batas salju  
  * c. 1.250 cm², karena menghasilkan tekanan tepat 4.000 Pa sehingga memenuhi batas aman maksimal salju  
  * d. 500 cm², karena luas yang kecil mempermudah langkah pendaki di salju  
* **Kunci Jawaban:** `c`  
* **Pembahasan & Rujukan:** Kita hitung luas minimal alas sepatu yang dibutuhkan agar tekanan tidak melebihi batas salju 4.000 Pa:  
  A minimal \= F ÷ P maksimal \= 500 N ÷ 4.000 Pa \= 0,125 m² \= 1.250 cm².  
  Jika luas alas kurang dari 1.250 cm² (seperti 500 cm², 800 cm², atau 1.000 cm²), tekanannya melebihi 4.000 Pa sehingga pendaki akan terperosok. Jadi ukuran yang paling tepat dan aman adalah 1.250 cm². *(Rujukan: Materi M-04 & M-05)*

## **Butir Soal 10**

* **Identitas Soal:** Komponen CT: Desain Algoritma \| Level Kognitif: C3 (Mengaplikasi) \| Tingkat Kesukaran: Mudah \| Bentuk: `pilih_tunggal`  
* **Ilustrasi Visual Pendukung:** Gambar peti kemas kecil (F \= 750 N) di atas lantai gudang dengan luas alas 2.500 cm².  
* **Pertanyaan / Instruksi:**  
  Sebuah peti kemas kecil memiliki gaya berat 750 N dan diletakkan di atas lantai gudang dengan luas bidang sentuh alas sebesar 2.500 cm². Dengan menerapkan langkah konversi satuan dan rumus tekanan yang benar, besar tekanan peti pada lantai gudang adalah ....  
* **Pilihan Jawaban:**  
  * a. 0,3 Pa  
  * b. 30 Pa  
  * c. 300 Pa  
  * d. 3.000 Pa  
* **Kunci Jawaban:** `d`  
* **Pembahasan & Rujukan:** Ikuti dua langkah hitungnya secara berurutan:  
  1. Ubah luas alas dari cm² ke m²: A \= 2.500 cm² ÷ 10.000 \= 0,25 m²  
  2. Hitung tekanan: P \= F ÷ A \= 750 N ÷ 0,25 m² \= 3.000 Pa (Rujukan: Materi M-04)

## **Butir Soal 11**

* **Identitas Soal:** Komponen CT: Desain Algoritma \| Level Kognitif: C3 (Mengaplikasi) \| Tingkat Kesukaran: Sedang \| Bentuk: `susun_urutan`  
* **Ilustrasi Visual Pendukung:** Bagan alur 4 kotak langkah berurutan (1 → 2 → 3 → 4\) untuk menentukan luas alas minimal (A) sebuah balok.  
* **Pertanyaan / Instruksi:**  
  Susunlah urutan langkah algoritma yang paling logis dan sistematis untuk menentukan luas alas minimal (\$A\$) sebuah balok agar tekanan yang dihasilkannya tidak melebihi batas tertentu\!  
* **Daftar Langkah:**  
  * `step_1`: Mengidentifikasi besar gaya tekan (\$F\$) dalam Newton dan batas tekanan maksimal (\$P\$) dalam Pascal.  
  * `step_2`: Mengubah persamaan dasar P \= F ÷ A menjadi rumus untuk mencari luas bidang sentuh A \= F ÷ P.  
  * `step_3`: Memasukkan nilai F dan P ke dalam persamaan A \= F ÷ P lalu menghitung hasil pembagiannya dalam satuan m².  
  * `step_4`: Memeriksa kembali hasil perhitungan dengan mengalikan nilai P dan A untuk memastikan hasilnya sama dengan F.  
* **Kunci Urutan:** `["step_1", "step_2", "step_3", "step_4"]`  
* **Pembahasan & Rujukan:** Langkah penyelesaian yang runtut dimulai dari: (1) mencatat gaya tekan F dan batas tekanan P yang diketahui, (2) membalik rumus menjadi A \= F ÷ P, (3) memasukkan angka dan menghitung hasilnya dalam m², lalu (4) memeriksa kembali hasil hitung dengan memastikan P × A \= F. *(Rujukan: Materi M-04)*

## **Butir Soal 12**

* **Identitas Soal:** Komponen CT: Desain Algoritma \| Level Kognitif: C4 (Menganalisis) \| Tingkat Kesukaran: Sedang \| Bentuk: `isian_angka`  
* **Ilustrasi Visual Pendukung:** Gambar lemari arsip besi (gaya berat total 900 N) berdiri di atas 4 kaki penyangga yang identik dengan luas alas masing-masing 25 cm².  
* **Pertanyaan / Instruksi:**  
  Sebuah lemari arsip besi memiliki gaya berat total 900 N dan ditopang oleh 4 buah kaki penyangga yang identik. Jika luas alas masing-masing kaki penyangga adalah 25 cm², hitunglah besar tekanan total yang diberikan keempat kaki lemari tersebut pada lantai dalam satuan Pascal\!  
* **Label Input:** `Tekanan Total`  
* **Kunci Jawaban:** Nilai \= `90000`, Toleransi \= `0`, Satuan Valid \= `pa`, `pascal`, `n/m2`, `n/m^2`, `n/m²`  
* **Pembahasan & Rujukan:** Ikuti langkah algoritma penyelesaian berikut:  
  1. Hitung luas total keempat kaki lemari: A total \= 4 × 25 cm² \= 100 cm²  
  2. Ubah ke satuan SI (m²): A total \= 100 ÷ 10.000 \= 0,01 m²  
  3. Hitung tekanan total pada lantai: P \= F ÷ A total \= 900 N ÷ 0,01 m² \= 90.000 Pa (Rujukan: Materi M-04)

## **Butir Soal 13**

* **Identitas Soal:** Komponen CT: Debugging \| Level Kognitif: C3 (Mengaplikasi) \| Tingkat Kesukaran: Mudah \| Bentuk: `pilih_tunggal`  
* **Ilustrasi Visual Pendukung:** Gambar balok (F \= 500 N, A \= 250 cm²) disertai kartu catatan 4 langkah pengerjaan siswa yang perlu diperiksa.  
* **Pertanyaan / Instruksi:**  
  Perhatikan langkah pengerjaan seorang siswa berikut saat menghitung tekanan sebuah balok (F \= 500 N, luas alas A \= 250 cm²):  
  * Langkah 1: Diketahui F \= 500 N dan A \= 250 cm².  
  * Langkah 2: Konversi satuan luas A \= 250 cm² ÷ 100 \= 2,5 m².  
  * Langkah 3: P \= F ÷ A \= 500 N ÷ 2,5 m² \= 200 Pa.  
  * Langkah 4: Jadi tekanan balok adalah 200 Pa.  
    Letak kesalahan pertama yang menyebabkan hasil akhir keliru terdapat pada ....  
* **Pilihan Jawaban:**  
  * a. Langkah 1, karena satuan gaya seharusnya kilogram  
  * b. Langkah 2, karena konversi cm² ke m² seharusnya dibagi 10.000 menjadi 0,025 m² (bukan dibagi 100\)  
  * c. Langkah 3, karena rumus tekanan seharusnya F × A  
  * d. Langkah 4, karena satuan tekanan seharusnya Joule  
* **Kunci Jawaban:** `b`  
* **Pembahasan & Rujukan:** Kesalahan pertama ada pada Langkah 2\. Karena 1 m² \= 10.000 cm², mengubah 250 cm² ke m² harus dibagi 10.000 (hasilnya 0,025 m²), bukan dibagi 100\. Dengan luas 0,025 m², tekanan yang benar adalah 500 ÷ 0,025 \= 20.000 Pa. *(Rujukan: Materi M-04)*

## **Butir Soal 14**

* **Identitas Soal:** Komponen CT: Debugging \| Level Kognitif: C4 (Menganalisis) \| Tingkat Kesukaran: Sedang \| Bentuk: `tandai_langkah`  
* **Ilustrasi Visual Pendukung:** Gambar meja belajar (F \= 640 N, luas total kaki meja 0,032 m²) disertai daftar 4 langkah perhitungan untuk diaudit.  
* **Pertanyaan / Instruksi:**  
  Sebuah meja belajar memiliki gaya berat total 640 N dengan luas bidang sentuh seluruh kakinya 0,032 m². Periksa empat langkah perhitungan berikut, tandai langkah yang keliru, pilih perbaikannya, dan hitung nilai tekanan yang benar:  
* **Struktur Penelaahan Langkah:**  
  * `l1`: Diketahui gaya tekan F \= 640 N dan luas bidang sentuh A \= 0,032 m². *(Status: Benar)*  
  * `l2`: Karena satuan sudah dalam N dan m², tidak perlu konversi satuan lagi. *(Status: Benar)*  
  * `l3`: Menghitung tekanan menggunakan rumus P \= A ÷ F \= 0,032 ÷ 640 \= 0,00005. *(Status: KELIRU — Jenis Galat: `rumus_keliru`)*  
    * *Opsi Perbaikan Terpilih:* `p3a`: P \= F ÷ A \= 640 N ÷ 0,032 m² \= 20.000 Pa  
    * *Opsi Pengecoh:* `p3b`: P \= F × A \= 640 N × 0,032 m² \= 20,48 Pa  
  * `l4`: Menuliskan satuan tekanan akhir dalam Pascal (Pa). *(Status: Benar)*  
* **Input Perhitungan Ulang (`Tekanan yang benar`):** Nilai \= `20000`, Toleransi \= `0`, Satuan Valid \= `pa`, `pascal`, `n/m2`, `n/m^2`, `n/m²`  
* **Pembahasan & Rujukan:** Kesalahan terjadi pada Langkah 3 karena rumusnya terbalik menjadi P \= A ÷ F. Seharusnya tekanan dihitung dengan gaya dibagi luas bidang sentuh: P \= F ÷ A \= 640 N ÷ 0,032 m² \= 20.000 Pa. *(Rujukan: Materi M-04)*

## **Butir Soal 15**

* **Identitas Soal:** Komponen CT: Debugging \| Level Kognitif: C5 (Mengevaluasi) \| Tingkat Kesukaran: Sukar \| Bentuk: `pilih_tunggal`  
* **Ilustrasi Visual Pendukung:** Perbandingan visual dua balok di atas lantai: Balok X (lebih kecil & ramping: 6 kg, alas 30 cm²) vs Balok Y (lebih besar & lebar: 12 kg, alas 120 cm²).  
* **Pertanyaan / Instruksi:**  
  Perhatikan data dua balok di atas lantai berikut (g \= 10 m/s²):  
  * Balok X bermassa 6 kg dengan luas alas 30 cm².  
  * Balok Y bermassa 12 kg dengan luas alas 120 cm².  
    Rudi menyimpulkan: "Balok Y pasti menghasilkan tekanan dua kali lebih besar daripada Balok X karena massa Balok Y dua kali lebih berat." Evaluasi dan koreksi yang paling tepat terhadap pernyataan Rudi adalah ....  
* **Pilihan Jawaban:**  
  * a. Pernyataan Rudi benar karena massa adalah satu-satunya faktor penentu tekanan  
  * b. Pernyataan Rudi keliru; tekanan Balok X (20.000 Pa) justru dua kali lebih besar daripada Balok Y (10.000 Pa) karena luas alas Balok Y empat kali lebih lebar  
  * c. Pernyataan Rudi keliru karena kedua balok menghasilkan tekanan yang sama besar yaitu 10.000 Pa  
  * d. Pernyataan Rudi benar karena luas alas Balok Y lebih besar sehingga memperbesar tekanannya  
* **Kunci Jawaban:** `b`  
* **Pembahasan & Rujukan:** Kita hitung tekanan kedua balok satu per satu:  
  1. Balok X: F \= 6 × 10 \= 60 N, luas A \= 30 cm² \= 0,003 m² → P \= 60 ÷ 0,003 \= 20.000 Pa  
  2. Balok Y: F \= 12 × 10 \= 120 N, luas A \= 120 cm² \= 0,012 m² → P \= 120 ÷ 0,012 \= 10.000 Pa  
     Jadi pernyataan Rudi keliru. Meskipun massa Balok Y dua kali lebih berat, luas alasnya empat kali lebih lebar sehingga tekanan Balok X justru dua kali lebih besar daripada Balok Y. *(Rujukan: Materi M-03, M-04, & M-05)*

# **BAGIAN D. PEDOMAN PENSKORAN OTOMATIS & RUBRIK ANALITIK COMPUTATIONAL THINKING**

## **D.1 Sistem Penskoran Otomatis Kuis Akhir dalam Aplikasi**

Evaluasi akhir menggunakan sistem penilaian otomatis terkomputasi (`lib/engine/nilai-kuis.ts`) dengan kriteria:

* Masing-masing butir soal dari total 15 nomor bernilai bobot maksimal 10 poin jika dijawab dengan tepat, dan 0 poin jika salah.  
* Skor mentah maksimum akumulatif adalah 150 poin.  
* Skor dikonversi ke skala standar 0–100 melalui algoritma:  
  \$\$\\text{Nilai Akhir} \= \\left(\\frac{\\text{Skor Mentah Diperoleh}}{150}\\right) \\times 100\$\$  
* Pada bentuk soal interaktif khusus:  
  1. *Pilihan Ganda Kompleks (`pilih_ganda`):* Nilai 10 diberikan apabila peserta didik menandai tepat kedua opsi valid tanpa memilih distraktor keliru.  
  2. *Susun Urutan (`susun_urutan`):* Nilai 10 diberikan apabila susunan indeks rantai permutasi `[step_1, step_2, step_3, step_4]` tepat 100% secara berurutan.  
  3. *Isian Numerik (`isian_angka`):* Nilai 10 diberikan jika nilai skalar numerik tepat sesuai batas toleransi nol dan diikuti satuan metrik yang terdaftar pada leksikon valid sistem (`pa`, `pascal`, `n/m2`, `n/m^2`, `n/m²`).  
  4. *Tandai Langkah (`tandai_langkah`):* Nilai 10 diberikan jika peserta didik berhasil mendeteksi letak galat (`l3`), memilih formulasi koreksi yang tepat (`p3a`), dan memasukkan nilai rekalkulasi yang akurat (\$20.000\\text{ Pa}\$).

## **D.2 Rubrik Analitik Kemampuan Computational Thinking (Skala 0–3)**

| Komponen CT | Skor 0 (Kurang Sekali) | Skor 1 (Kurang) | Skor 2 (Cukup) | Skor 3 (Sangat Baik) |
| :---- | :---- | :---- | :---- | :---- |
| **Decomposition** *(Dekomposisi)* | Siswa tidak mampu mengidentifikasi maupun menguraikan masalah; mencampuradukkan variabel yang tidak relevan. | Siswa hanya mampu mengenali salah satu variabel bebas tanpa menguraikan hubungan sebab-akibat fisika. | Siswa mampu menguraikan sebagian besar besaran fisika (\$F\$ dan \$A\$), namun melakukan kekeliruan kecil pada satuan konversi. | Siswa secara tepat dan sistematis menguraikan fenomena ke dalam variabel gaya (\$F\$), luas (\$A\$), dan tekanan (\$P\$) beserta konversi SI. |
| **Pattern Recognition** *(Pengenalan Pola)* | Siswa gagal mengenali keteraturan fenomena atau hubungan proporsional antardata. | Siswa mengenali adanya pola umum tetapi membuat kesimpulan yang keliru terkait hubungan antarbesaran. | Siswa mampu mengidentifikasi kesamaan pola hubungan berbanding lurus/terbalik, namun belum konsisten pada data numerik majemuk. | Siswa secara tepat menganalisis tren, kesamaan perbandingan rasio, serta merumuskan simpulan pola data secara akurat. |
| **Abstraction** *(Abstraksi)* | Siswa tidak dapat membedakan data relevan dengan distraktor; seluruh informasi dianggap setara. | Siswa memilah beberapa data yang relevan tetapi masih terpengaruh informasi pengecoh dalam kalkulasi. | Siswa memusatkan perhatian pada variabel utama (\$F\$ dan \$A\$) namun ragu-ragu saat mengabaikan variabel sekunder yang kompleks. | Siswa secara mandiri dan kritis menyaring seluruh informasi esensial serta mengeliminasi data distraktor secara presisi. |
| **Algorithm Design** *(Desain Algoritma)* | Siswa tidak memiliki urutan atau rancangan langkah logis dalam memecahkan masalah kuantitatif. | Prosedur perhitungan acak; urutan operasi konversi dan pembagian dilakukan tanpa alur yang terstruktur. | Langkah penyelesaian disusun secara berurutan, namun terdapat kekeliruan kecil pada tahap eksekusi akhir. | Siswa merumuskan alur instruksi terstruktur secara logis: identifikasi input \$\\rightarrow\$ manipulasi rumus \$\\rightarrow\$ kalkulasi \$\\rightarrow\$ verifikasi. |
| **Debugging** *(Pengawakutuan)* | Siswa tidak menyadari adanya galat konseptual, matematis, maupun prosedural dalam sajian masalah. | Menyadari hasil akhir keliru tetapi tidak mampu melacak lokasi baris instruksi penyebab galat pertama. | Mampu melacak lokasi langkah yang keliru secara tepat namun belum tepat dalam mengeksekusi perbaikan/rekalkulasi. | Mampu mendeteksi posisi galat, menjelaskan penyebab anomali, memilih solusi perbaikan yang benar, dan merekonstruksi perhitungan. |

# **BAGIAN E. LEMBAR PENGESAHAN / CATATAN TELAAH VALIDATOR AHLI MATERI & EVALUASI**

## **Catatan dan Saran Perbaikan Telaah Ahli**

| Objek Penelaahan | Catatan & Umpan Balik Perbaikan Validator |
| :---- | :---- |
| **Validitas Isi Berbasis Kisi-Kisi** | Seluruh butir soal telah selaras dengan CP IPA Fase D, Tujuan Pembelajaran, serta distribusi 5 pilar *Computational Thinking*. |
| **Keseimbangan Kognitif (LOTS–HOTS)** | Proporsi C2 s.d. C5 telah mencerminkan penjenjangan kognitif yang memadai bagi peserta didik kelas IX SMP. |
| **Proporsi Tingkat Kesukaran** | Komposisi Mudah (33,3%), Sedang (46,7%), dan Sukar (20,0%) telah memenuhi kaidah kurva evaluasi standar. |
| **Kaidah Penulisan Soal Digital** | Pokok pikiran (*stem*) dan pilihan (*options*) tidak mengandung petunjuk ganda dan bebas dari bias interpretasi. |
| **Ketepatan Kunci Jawaban & Pembahasan** | Penulisan formula ilmiah, konversi satuan metrik, serta penjelasan edukatif pada setiap butir soal telah valid. |
| **Rubrik Analitik CT** | Deskriptor skala 0–3 telah operasional, terukur, dan mencerminkan indikator pemecahan masalah komputasional. |

## **Pernyataan Kelayakan Instrumen**

Berdasarkan hasil telaah dan penilaian komprehensif, perangkat instrumen evaluasi akhir ini dinyatakan:

- [ ] Layak digunakan di lapangan tanpa revisi  
- [x] Layak digunakan di lapangan dengan revisi sesuai saran  
- [ ] Belum layak digunakan di lapangan

Semarang, Date

Validator Ahli Materi & Evaluasi,

Person  
NIP. Person

Peneliti / Pengembang,

Roihatul Azizah  
NIM 1102421022