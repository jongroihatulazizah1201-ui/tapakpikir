**PRD Aplikasi Pembelajaran PBL dengan Scaffolding untuk Computational Thinking**

Produk ini adalah aplikasi belajar tekanan zat padat untuk siswa kelas IX SMPN 24 Semarang yang membawa siswa lewat tiga misi pemecahan masalah (PBL), dengan petunjuk bertingkat otomatis yang melatih lima komponen *Computational Thinking* (CT). Dokumen ini menetapkan apa yang harus dibangun pada tahap *Development*; dasar datanya ada di Ringkasan Hasil Analisis Kebutuhan – Aplikasi Android PBL \+ Scaffolding untuk Computational Thinking.

1. **Ringkasan produk**  
1. Masalah: Tes diagnostik 26 siswa menghasilkan rata-rata nilai 55, dengan dekomposisi (43,3%) dan *debugging* (46,2%) terendah. Guru melaporkan siswa belum pernah menerima materi tekanan zat padat, mengira tekanan sama dengan berat, dan lambat memahami bacaan. Bantuan guru berupa penjelasan ulang belum berbentuk sistem yang berjalan per tahap pemecahan masalah, dan belum ada media digital yang memadukan masalah kontekstual, tahap PBL, dan bantuan bertahap  
2. Solusi: Aplikasi memuat (1) materi interaktif dari nol, (2) tiga misi masalah kontekstual dengan lima fase PBL, (3) petunjuk otomatis bertingkat yang mengecil seiring misi, (4) kuis dengan umpan balik, dan (5) refleksi. Fase PBL dipetakan ke komponen CT sesuai proposal   
3. Bentuk produk: Aplikasi web responsif (Next.js, Supabase, Netlify) yang dibuka lewat tautan di peramban Android; tidak dipasang dari Play Store (Proposal, subbab 3.5). Pilihan ini juga memungkinkan akses lewat laptop sekolah bila HP siswa tidak boleh dibawa.  
4. Posisi dalam penelitian: PRD ini menjadi acuan penerimaan produk sebelum validasi ahli. Efektivitas, kepraktisan, dan kelayakan produk tidak diasumsikan; semuanya diuji pada tahap berikutnya.  
2. **Tujuan dan ruang lingkup**  
   Produk dinyatakan selesai bila siswa dapat belajar tekanan zat padat dari nol melalui tiga misi PBL dengan bantuan bertahap, dan data belajarnya dapat dipakai peneliti.  
1. Tujuan produk  
1) Siswa memahami hubungan gaya, luas bidang sentuh, dan tekanan (P \= F/A) lewat masalah kontekstual, termasuk meluruskan anggapan "lebih berat berarti lebih menekan".  
2) Siswa melatih lima komponen CT dalam satu alur: dekomposisi, pengenalan pola, abstraksi, desain algoritma, *debugging*.  
3) Siswa yang macet mendapat petunjuk bertahap tanpa jawaban akhir, dan bantuan berkurang pada misi berikutnya.  
4) Guru dan peneliti melihat progres, kuis, dan pemakaian petunjuk tiap siswa.  
5) Aplikasi dapat dibuka dari HP Android atau laptop, selama waktu belajar yang diizinkan guru.  
2. Dalam lingkup  
1) Materi tekanan zat padat saja: gaya tekan, luas bidang sentuh, rumus P \= F/A, satuan pascal, penerapan sehari-hari.  
2) Enam kelompok fitur: beranda dan peta belajar, materi interaktif, misi PBL, petunjuk otomatis (*scaffolding*), kuis dan umpan balik, refleksi.  
3) Fitur pendukung penelitian: akun, panel guru/peneliti, ekspor data, akses validator.  
4) Pengguna: siswa kelas IX SMPN 24 Semarang, guru IPA, peneliti, dan validator.  
5) Hal yang tidak dikerjakan produk ini tercantum di bagian akhir.  
3. **Pengguna dan kebutuhan pengguna**

Pengguna utama adalah siswa kelas IX yang belum mengenal materi; guru, peneliti, dan validator memakai aplikasi sebagai pengamat atau penilai.

| Peran | Siapa | Yang bisa dilakukan |
| :---- | :---- | :---- |
| Siswa | Siswa kelas IX peserta penelitian | Membaca materi, mengerjakan misi dan kuis, meminta petunjuk, mengisi refleksi, mengunduh materi tambahan, dan melihat progres sendiri. |
| Guru | Guru IPA kelas IX | Melihat progres, hasil kuis, dan pemakaian petunjuk siswa di kelasnya; mengaktifkan atau menutup sesi belajar; menambah materi unduhan, video, dan kuis tambahan; serta mengunduh ringkasan kelas. |
| Peneliti & Validator (Admin) | Pengembang (peneliti), ahli materi, dan ahli media | Semua hak guru, membuat dan mengatur akun, mengubah konten misi, mengekspor seluruh data penelitian ke Excel, serta mengaktifkan Mode Uji Validasi (Bypass Kunci) untuk membuka dan menguji seluruh fitur/fase/petunjuk secara langsung tanpa mengotori data siswa. |

Akun siswa dibuat oleh peneliti; tidak ada pendaftaran mandiri.

| Pengguna | Kebutuhan | Sumber | Dipenuhi oleh |
| :---- | :---- | :---- | :---- |
| Siswa | Dijelaskan konsep dari awal, dengan animasi | K-01, K-07 | Kelompok fitur 2 |
| Siswa | Masalah yang dekat dengan kehidupan, dengan teks ringkas | K-02 | Kelompok fitur 3 |
| Siswa | Dibantu memecah masalah dan memeriksa kesalahan tanpa langsung diberi jawaban | K-03, K-04, K-06 | Kelompok fitur 3 dan 4 |
| Siswa | Memahami mengapa luas, bukan hanya berat, menentukan tekanan | K-05 | Kelompok fitur 2, 3, dan 5 |
| Guru | Petunjuk otomatis dan kuis akhir yang melengkapi modul, PPT, dan video | K-06, K-07 | Kelompok fitur 4 dan 5 |
| Guru | Aplikasi tetap bisa dipakai walau HP dititipkan dan hanya dibuka saat belajar | P18, P20 | NFR-03, NFR-04 |
| Peneliti & Validator | Data jawaban, jumlah percobaan, dan pemakaian petunjuk tiap siswa, serta akses penuh tanpa kunci urutan untuk menilai kelayakan seluruh bagian produk | Prosedur uji coba & Lembar validasi | FR-24, FR-25, FR-26 |
| Pengguna | Kebutuhan | Sumber | Dipenuhi oleh |

Kode K-xx merujuk pada tabel sintesis kebutuhan di dokumen Ringkasan; P-xx merujuk pada nomor pertanyaan wawancara guru.

4. **Kerangka pedagogis**

Setiap misi mengikuti lima fase PBL; tiap fase memfasilitasi komponen CT tertentu dengan bentuk bantuan yang berbeda. Pemetaan fase–CT–bentuk bantuan berasal dari proposal kolom terakhir adalah usulan PRD agar jawaban dapat diperiksa otomatis.

| Fase PBL | Aktivitas siswa di aplikasi | CT utama | Bentuk *scaffolding* | Jenis interaksi (usulan) |
| :---- | :---- | :---- | :---- | :---- |
| 1\. Orientasi pada masalah | Membaca masalah kontekstual dan mengidentifikasi persoalannya | Dekomposisi | Pertanyaan pengarah, petunjuk | Memilih dan menyusun sub-pertanyaan dari daftar |
| 2\. Pengorganisasian belajar | Menentukan yang diketahui, ditanyakan, dan diperlukan | Dekomposisi, abstraksi | Petunjuk terarah, contoh, umpan balik | Menyortir informasi ke kolom diketahui / ditanya / tidak relevan |
| 3\. Penyelidikan | Membandingkan kasus dan menemukan hubungan gaya–luas–tekanan | Pengenalan pola, abstraksi | Petunjuk, contoh/pemodelan | Simulasi geser gaya dan luas, lalu memilih pernyataan hubungan yang benar |
| 4\. Pengembangan dan penyajian solusi | Menyusun langkah penyelesaian | Desain algoritma | Petunjuk, pemodelan, sebagian solusi | Menyusun urutan langkah, mengisi angka dan satuan |
| 5\. Analisis dan evaluasi proses | Memeriksa penyelesaian yang mengandung kesalahan, lalu memperbaikinya | *Debugging* | Umpan balik, petunjuk metakognitif | Menandai langkah yang keliru, memilih perbaikan, menghitung ulang |

Prinsip yang dijaga dari proposal: bantuan menyesuaikan respons siswa (*contingency*), berkurang seiring misi (*fading*), dan tanggung jawab berpindah ke siswa (*transfer of responsibility*). Dekomposisi dan *debugging* mendapat bantuan paling lengkap karena capaiannya terendah. Hubungan fase–CT tidak dianggap satu-satu: satu aktivitas boleh melibatkan lebih dari satu komponen.

5. **Aturan pembelajaran dan sistem**

Empat belas aturan berikut menjadi dasar fitur dan uji penerimaan. Aturan bertanda *usulan* adalah keputusan PRD yang belum ada di proposal dan perlu disetujui sebelum tahap *Design*.

| Kode | Aturan |
| :---- | :---- |
| BR-01 | Hanya akun terdaftar yang dapat masuk. Sistem memiliki tiga peran: Siswa hanya melihat data dirinya; Guru melihat data siswa di kelasnya; Peneliti/Validator memiliki hak akses penuh ke seluruh fitur dan halaman sistem. Saat Peneliti/Validator mengaktifkan *Mode Uji Validasi*, penguncian urutan materi/misi/fase (BR-02, FR-30) dan penguncian tingkat petunjuk (BR-06) dinonaktifkan sementara untuk keperluan penilaian ahli, serta interaksi yang dilakukan tidak disimpan ke dalam tabel data penelitian siswa (BR-14). |
| BR-02 | Aplikasi memuat 3 misi kontekstual. Tiap misi memiliki lima fase PBL yang berurutan. Bagi siswa, fase berikutnya terbuka setelah fase sebelumnya selesai, dan misi berikutnya setelah misi sebelumnya selesai. Materi interaktif selalu terbuka karena siswa belum pernah menerima materi. |
| BR-03 | Fase selesai bila semua aktivitasnya terjawab benar atau ditandai "dibantu" (BR-08). Misi selesai setelah fase 5 selesai dan refleksi misi tersimpan. |
| BR-04 | Jawaban diperiksa otomatis di server. Aktivitas memakai interaksi terstruktur (memilih, menyusun urutan, menyortir, isian angka bersatuan, menandai langkah keliru). Untuk isian angka, sistem menormalisasi tanda koma dan titik desimal (misalnya 0,02 dan 0.02 dinilai sama). Untuk aktivitas multi-item (menyusun urutan atau menyortir kolom), sistem menampilkan penanda visual item mana yang sudah tepat dan mana yang masih keliru saat siswa menjawab salah. Teks bebas hanya dipakai pada refleksi dan tidak dinilai. |
| BR-05 | Petunjuk punya tiga tingkat: T1 pertanyaan pengarah umum; T2 petunjuk terarah pada informasi atau hubungan yang relevan; T3 contoh kasus serupa atau sebagian langkah. Tidak ada tingkat yang memuat jawaban akhir aktivitas itu. Isi petunjuk per aktivitas disusun di tahap *Design*. |
| BR-06 | T1 dapat diminta kapan saja. T2 dan T3 hanya terbuka setelah siswa pernah menjawab salah pada aktivitas itu, dan dibuka berurutan. |
| BR-07 | *Fading*: pada Misi 1, T1 muncul otomatis setelah jawaban salah pertama; pada Misi 2 setelah jawaban salah kedua; pada Misi 3 hanya atas permintaan siswa. |
| BR-08 | Setelah 3 jawaban salah dan T3 sudah dibuka, aplikasi menampilkan pembahasan langkah itu dan siswa melanjutkan; aktivitas ditandai "dibantu". Aturan ini mencegah siswa macet. |
| BR-09 | Setiap jawaban mendapat umpan balik yang menjelaskan alasan benar atau salah. Pada jawaban salah, umpan balik disertai catatan belajar otomatis: kemungkinan miskonsepsi di balik pilihan itu, penjelasan singkat, dan bagian materi yang perlu dibaca ulang, tanpa membuka jawaban. Catatan ditulis di muka untuk setiap pilihan salah dan tidak memakai AI. |
| BR-10 | Fase 5 setiap misi memuat penyelesaian berkesalahan yang meniru temuan tes diagnostik: rumus terbalik, luas atau satuan keliru, hasil hitung salah. Tiap misi memuat minimal dua jenis. |
| BR-11 | Kuis akhir terbuka setelah tiga misi selesai. Nilai \= jumlah benar dibagi jumlah soal dikali 100, dibulatkan ke bawah. Kunci jawaban tidak pernah dikirim ke peramban. Kuis dapat diulang untuk latihan belajar; nilai dan rincian jawaban pada percobaan pertama dikunci sebagai data resmi penelitian, sedangkan nilai terbaik dari pengulangan dicatat terpisah. |
| BR-12 | Refleksi tidak dinilai, tersimpan, dan hanya dapat dilihat siswa pemilik, guru, dan peneliti/validator. |
| BR-13 | *Pretest* dan *posttest* CT dilaksanakan di luar aplikasi. Konteks dan soal di misi dan kuis berbeda dari tes diagnostik, *pretest*, dan *posttest* agar hasil uji efektivitas tidak terkontaminasi. |
| BR-14 | Aplikasi mencatat tiap jawaban siswa, waktu, percobaan ke-, tingkat petunjuk yang dibuka, status "dibantu", dan isi refleksi. Data pribadi dibatasi pada nama dan kelas. Interaksi dari akun Peneliti/Validator dalam Mode Uji Validasi tidak dicatat ke dalam tabel respons siswa. |

6. **User story**

| Kode | User story | Aturan | Fitur |
| :---- | :---- | :---- | :---- |
| US-01 | Sebagai siswa, saya ingin masuk dan langsung melihat peta belajar serta progres saya agar tahu harus mulai dari mana. | BR-01, BR-02 | FR-01 sampai FR-04 |
| US-02 | Sebagai siswa, saya ingin membaca materi tekanan dari fenomena sehari-hari dan mencoba animasinya agar paham tanpa harus sudah belajar sebelumnya. | BR-02 | FR-05 sampai FR-08 |
| US-03 | Sebagai siswa, saya ingin memecah masalah menjadi bagian kecil dan menentukan informasi yang diperlukan agar tahu langkah pertama. | BR-02, BR-04 | FR-09, FR-10 |
| US-04 | Sebagai siswa, saya ingin membandingkan kasus untuk menemukan hubungan gaya, luas, dan tekanan agar tidak lagi mengira berat saja yang menentukan. | BR-04, BR-09 | FR-10, FR-11 |
| US-05 | Sebagai siswa, saya ingin menyusun langkah penyelesaian secara berurutan dan memeriksa penyelesaian yang salah agar terbiasa mengecek jawaban. | BR-04, BR-10 | FR-12, FR-13 |
| US-06 | Sebagai siswa, saya ingin meminta petunjuk saat macet dan mendapat bantuan yang makin spesifik tanpa langsung diberi jawaban. | BR-05 sampai BR-08 | FR-14 sampai FR-17 |
| US-07 | Sebagai siswa, saya ingin mengerjakan kuis akhir dan melihat penjelasan tiap jawaban agar tahu bagian yang masih lemah. | BR-09, BR-11 | FR-18 sampai FR-21 |
| US-08 | Sebagai siswa, saya ingin menuliskan apa yang sudah dan belum saya pahami setelah tiap misi. | BR-12 | FR-22, FR-23 |
| US-09 | Sebagai guru, saya ingin melihat siapa yang sudah selesai, siapa yang macet, dan seberapa sering siswa memakai petunjuk. | BR-01, BR-14 | FR-24 |
| US-10 | Sebagai peneliti sekaligus validator (admin), saya ingin membuat akun pengguna, mengelola konten, serta mengekspor data jawaban siswa ke Excel agar dapat dianalisis. | BR-01, BR-14 | FR-24, FR-25 |
| US-11 | Sebagai peneliti/validator, saya ingin mengaktifkan mode uji validasi untuk membuka seluruh materi, fase misi, petunjuk T1–T3, dan kuis secara langsung tanpa terkunci aturan urutan siswa agar dapat menilai produk secara menyeluruh. | BR-01, BR-02 | FR-26 |

7. **Spesifikasi enam kelompok fitur**

Setiap fitur memiliki kode FR dan kriteria penerimaan yang dapat diuji. Kelompok 1–6 sesuai daftar fitur proposal (subbab 3.5); fitur pendukung penelitian ada di akhir bagian ini.

Kelompok 1\. Beranda dan Peta Belajar 

| Kode | Kebutuhan fungsional | Kriteria penerimaan |
| :---- | :---- | :---- |
| FR-01 | Pengguna masuk dengan nama pengguna dan kata sandi dari peneliti, dan dapat keluar. | Akun salah ditolak dengan pesan jelas. Sesi bertahan setelah halaman dimuat ulang. Halaman tidak terbuka tanpa masuk (BR-01). |
| FR-02 | Beranda menampilkan sapaan, tombol "Lanjutkan" ke aktivitas terakhir, dan ringkasan progres. Kriteria penerimaan: Tombol membawa ke aktivitas terakhir yang belum selesai. Bagi siswa baru yang belum pernah memulai aktivitas apa pun, tombol ini diarahkan secara otomatis ke Petunjuk Penggunaan (S-02). | Tombol membawa ke aktivitas terakhir yang belum selesai. Siswa baru diarahkan ke petunjuk penggunaan. |
| FR-03 | (Catatan Desain Antarmuka Siswa): Antarmuka utama siswa menggunakan kombinasi Top App Bar (untuk judul/profil) dan Bottom Navigation Bar (untuk akses cepat ke Beranda, Peta Belajar, Materi Tambahan, dan Progres) agar konsisten serta mudah diakses lewat peramban HP maupun laptop sekolah. | Bagi siswa, misi terkunci tidak dapat dibuka, termasuk lewat alamat langsung (BR-02). Status berubah setelah misi selesai (BR-03). |
| FR-04 | Petunjuk penggunaan singkat tampil saat masuk pertama dan dapat dibuka lagi. | Maksimal 4 layar. Dapat dibuka dari menu kapan saja. |

Kelompok 2\. Materi Interaktif Tekanan Zat Padat

| Kode | Kebutuhan fungsional | Kriteria penerimaan |
| :---- | :---- | :---- |
| FR-05 | Materi dibagi menjadi 5 bagian pendek berurutan: (1) Fenomena Sehari-hari, (2) Pengertian Tekanan & Gaya Tekan, (3) Faktor yang Memengaruhi (Gaya & Luas), (4) Persamaan dan Satuan (\$P \= F/A\$), serta (5) Penerapan dalam Kehidupan Sehari-hari & Pelurusan Miskonsepsi. Urutan materi mengikuti alur mengajar guru (P2). Setiap bagian berisi teks ringkas dan satu visual | Urutan penyajian kelima bagian materi konsisten dengan alur mengajar guru kelas IX SMPN 24 Semarang. Setiap bagian memuat maksimal 200 kata teks disertai tepat satu visual utama. Bagian M-01 dan M-02 (Fenomena Sehari-hari dan Pengertian Tekanan) selalu terbuka tanpa syarat bagi siswa, sedangkan bagian berikutnya terbuka mengikuti aturan pembacaan materi (FR-30) |
| FR-06 | Animasi interaktif hubungan gaya, luas, dan tekanan. | Siswa dapat mengubah gaya dan luas; nilai tekanan dan satuannya berubah sesuai P=F/A. Ada skenario "gaya sama, luas berbeda" dan "luas sama, gaya berbeda" untuk meluruskan miskonsepsi (K-05). |
| FR-07 | Bagian materi ditandai sudah dibaca otomatis setelah syarat FR-30 terpenuhi, dan dapat dibuka kembali dari dalam misi. | Penanda tersimpan. Materi tetap terbuka walau misi belum dimulai (BR-02). |

| FR-08 | Contoh soal berlangkah memakai format diketahui, ditanya, dijawab. | Setiap contoh menampilkan langkah satu per satu, lengkap dengan satuan. |
| :---- | :---- | :---- |

Kelompok 3\. Misi Pemecahan Masalah Berbasis PBL

| Kode | Kebutuhan fungsional | Kriteria penerimaan |
| :---- | :---- | :---- |
| FR-09 | Tiap misi menyajikan satu masalah kontekstual dan lima fase PBL berurutan. | Lima fase muncul berurutan; bagi siswa, fase berikutnya terkunci sampai fase sebelumnya selesai (BR-02, BR-03). Konteks masalah berbeda dengan soal tes diagnostik, *pretest*, dan *posttest* (BR-13). |
| FR-10 | Fase 1–2: siswa memilih dan menyusun sub-pertanyaan, lalu menyortir informasi ke kolom diketahui, ditanya, dan tidak relevan. | Jawaban diperiksa server (BR-04). Informasi yang tidak relevan dapat dikenali dan ditolak. Penanda visual menunjukkan item yang sudah tepat dan yang masih keliru. Umpan balik menjelaskan alasan (BR-09). |
| FR-11 | Fase 3: siswa membandingkan kasus dengan simulasi lalu memilih pernyataan hubungan yang benar. | Pernyataan benar hanya diterima bila memuat gaya dan luas sekaligus (K-05). |
| FR-12 | Fase 4: siswa menyusun langkah penyelesaian dan mengisi angka serta satuan. | Urutan langkah diperiksa. Isian angka menormalisasi titik/koma desimal dan diterima hanya dengan satuan yang benar (BR-04). |
| FR-13 | Fase 5: siswa menandai langkah yang keliru pada penyelesaian berkesalahan, memilih perbaikan, dan menghitung ulang. | Setiap misi memuat minimal dua jenis kesalahan dari BR-10. Hasil hitung ulang diperiksa server. |

Kelompok 4\. Petunjuk Otomatis (*Scaffolding*)

| Kode | Kebutuhan fungsional | Kriteria penerimaan |
| :---- | :---- | :---- |
| FR-14 | Setiap aktivitas misi memiliki tombol petunjuk dengan tiga tingkat (T1–T3). | Bagi siswa, T1 dapat dibuka kapan saja; T2 dan T3 terkunci sampai ada jawaban salah, dan terbuka berurutan (BR-05, BR-06). |
| FR-15 | Isi petunjuk disesuaikan dengan aktivitas dan komponen CT-nya. | Tidak ada petunjuk yang memuat jawaban akhir (BR-05). Petunjuk pada fase 1–2 dan 5 memandu dekomposisi dan *debugging* (K-03, K-04). |
| FR-16 | Petunjuk muncul otomatis menurut aturan *fading*. | Misi 1: otomatis setelah jawaban salah pertama; Misi 2: setelah jawaban salah kedua; Misi 3: hanya atas permintaan (BR-07). |
| FR-17 | Setelah 3 jawaban salah dan T3 dibuka, aplikasi menampilkan pembahasan langkah itu. | Siswa dapat melanjutkan; aktivitas ditandai "dibantu" dan tercatat (BR-08, BR-14). |

Kelompok 5\. Kuis dan Umpan Balik

| Kode | Kebutuhan fungsional | Kriteria penerimaan |
| :---- | :---- | :---- |
| FR-18 | Kuis akhir dengan variasi interaksi, terbuka setelah tiga misi selesai. | Bagi siswa, kuis terkunci sebelum misi ketiga selesai. Tiap komponen CT diwakili minimal satu soal. Jumlah soal final ditetapkan dalam kisi-kisi (tahap *Design*). |
| FR-19 | Umpan balik setiap jawaban beserta alasannya, dan catatan belajar otomatis untuk jawaban salah. | Jawaban benar dan salah sama-sama disertai penjelasan. Setiap pilihan salah menampilkan catatan belajar yang sesuai dengan pilihan itu, lengkap dengan tautan ke bagian materi terkait (BR-09). |
| FR-20 | Hasil kuis menampilkan nilai dan ringkasan per komponen CT. | Nilai mengikuti rumus BR-11. Ringkasan menunjukkan komponen yang masih lemah. |
| FR-21 | Penilaian dilakukan di server. | Kunci jawaban tidak terlihat di tab *Network* peramban sebelum kuis dikirim (BR-11). |

Kelompok 6\. Refleksi

| Kode | Kebutuhan fungsional | Kriteria penerimaan |
| :---- | :---- | :---- |
| FR-22 | Setelah fase 5 tiap misi, siswa mengisi refleksi: skala keyakinan dan pertanyaan terbuka singkat tentang langkah yang sulit. | Misi baru selesai setelah refleksi tersimpan (BR-03). Isian tidak dinilai (BR-12). |
| FR-23 | Ringkasan refleksi menampilkan progres per komponen CT dan bagian yang dibantu. | Ringkasan hanya dapat dilihat siswa pemilik, guru, dan peneliti/validator. |

Fitur Pendukung Penelitian

| Kode | Kebutuhan fungsional | Kriteria penerimaan |
| :---- | :---- | :---- |
| FR-24 | Panel guru dan peneliti/validator: daftar siswa, status misi, hasil kuis, jumlah petunjuk dan penanda "dibantu" per siswa. | Guru hanya melihat kelasnya. Data sesuai catatan BR-14. Guru dapat mengunduh ringkasan per siswa di kelasnya ke Excel (status misi, nilai kuis, jumlah petunjuk, penanda "dibantu"); jawaban lengkap dan refleksi dapat diunduh oleh peneliti/validator. |
| FR-25 | Peneliti/validator membuat dan mengatur akun pengguna, serta mengekspor data jawaban ke Excel (.xlsx). | Akun dapat dibuat massal dari daftar nama. Ekspor memuat kolom pada BR-14 dan terbuka di Excel dengan kolom yang rapi. |
| FR-26 | Hak akses penuh Peneliti/Validator dengan fitur sakelar Mode Uji Validasi (*Bypass Kunci*). | Saat Mode Uji Validasi diaktifkan oleh akun Peneliti/Validator: (1) seluruh bagian materi, 3 misi, 5 fase PBL, tingkat petunjuk T1–T3, catatan belajar, dan kuis akhir terbuka langsung tanpa harus diselesaikan berurutan; (2) tombol unduh PDF dapat diuji tanpa terhalang syarat FR-30; dan (3) seluruh klik atau jawaban percobaan selama mode ini aktif diabaikan oleh pencatat data penelitian (BR-14) sehingga tidak mengotori ekspor Excel siswa (FR-25). |

Fitur tambahan: konten oleh guru dan bukti membaca (*usulan*)

Guru dapat menambah materi unduhan, video, dan kuis di bagian *Materi tambahan*, terpisah dari tiga misi dan kuis akhir yang dikelola peneliti. Pemisahan ini menjaga data penelitian: aktivitas di materi tambahan tidak dihitung sebagai data uji efektivitas, dan soal kuis tambahan tidak boleh sama dengan soal tes diagnostik, *pretest*, atau *posttest* (BR-13).

| Kode | Kebutuhan fungsional | Kriteria penerimaan |
| :---- | :---- | :---- |
| FR-27 | Guru mengunggah materi unduhan (PDF) dan menetapkan kelas yang boleh mengaksesnya. | Ukuran maksimal 10 MB. File disimpan di penyimpanan privat Supabase dan diunduh lewat tautan sementara. Hanya siswa kelas terpilih dan peneliti/validator yang dapat mengunduh. |
| FR-28 | Guru menambahkan video pembelajaran lewat tautan (misalnya YouTube) dengan judul dan keterangan. | Video tampil di dalam aplikasi. Tautan tidak valid ditolak dengan pesan jelas. Video tidak diunggah ke server aplikasi. |
| FR-29 | Guru membuat kuis tambahan pilihan ganda dengan kunci dan catatan belajar per pilihan salah. | Kuis berstatus draf sampai diterbitkan. Kunci tidak dikirim ke peramban. Kuis tidak dapat diubah setelah ada siswa yang mengerjakan. Perilaku nilai dan catatan sama dengan BR-09 dan BR-11. |
| FR-30 | Sebuah bagian materi dinyatakan sudah dibaca bila tiga syarat terpenuhi: (a) waktu baca aktif mencapai batas minimum, (b) siswa menggulir sampai akhir bagian, (c) siswa menjawab benar satu soal cek pemahaman. | Waktu aktif berjalan saat halaman materi terbuka di peramban. Batas minimum \= 40% dari perkiraan waktu baca (jumlah kata dibagi 200 kata per menit). Soal cek boleh diulang dan memuat catatan belajar. Ketiga syarat tercatat per bagian. |
| FR-31 | Tombol unduh materi terbuka setelah bagian yang bersangkutan dinyatakan sudah dibaca (FR-30). | Bagi siswa, tombol terkunci sebelum syarat terpenuhi dan menampilkan alasan serta syarat yang belum dipenuhi. Guru dapat melihat status baca tiap siswa di panel (FR-24). |

8. **Data utama**

Sembilan kelompok data disimpan di Supabase; rincian tabel, kolom, dan relasi disusun sebagai ERD di tahap *Design*.

| Data | Isi penting |
| :---- | :---- |
| Profil akun | nama, kelas, peran (siswa, guru, peneliti\_validator), mode uji validasi (boolean), status aktif |
| Misi | nomor urut, judul, konteks masalah, status terbit |
| Fase dan aktivitas | misi, fase PBL, komponen CT, jenis interaksi, isi aktivitas, kunci penilaian (rahasia), catatan belajar per pilihan salah |
| Petunjuk | aktivitas, tingkat (T1–T3), isi petunjuk |
| Respons siswa | siswa, aktivitas, percobaan ke-, jawaban, benar atau salah, waktu |
| Pemakaian petunjuk | siswa, aktivitas, tingkat dibuka, otomatis atau diminta, status "dibantu" |
| Progres | siswa, bagian materi dibaca, fase dan misi selesai |
| Kuis | soal, komponen CT, kunci jawaban (rahasia), catatan belajar per pilihan salah, percobaan kuis pertama (resmi penelitian), nilai terbaik |
| Refleksi | siswa, misi, skala keyakinan, isi refleksi |

9. **Kriteria keberhasilan dan penerimaan**

Produk dinilai berhasil bila valid, praktis, dan efektif sesuai indikator proposal (subbab 3.12); sebelum itu, produk diterima untuk validasi ahli bila seluruh daftar penerimaan di bawah terpenuhi.

| Aspek | Indikator | Kriteria | Tahap pengukuran |
| :---- | :---- | :---- | :---- |
| Validitas | Penilaian ahli materi dan ahli media | ≥ 61% (valid) | Validasi ahli |
| Kepraktisan | Respons guru dan siswa | ≥ 61% (praktis) | Uji coba terbatas |
| Efektivitas | Peningkatan CT pretest–posttest (N-Gain) | g ≥ 0,30 (kategori sedang) | Uji efektivitas |

Kriteria efektivitas mengacu pada Hake (1999); validitas dan kepraktisan pada Akbar (2013), sebagaimana tertulis di proposal.

Daftar penerimaan produk (siap divalidasi)

☐ Aplikasi dapat dibuka lewat tautan dari HP Android dan laptop; tiga peran dapat masuk dengan akun uji dan hanya melihat menu sesuai peran (FR-01, FR-26, BR-01).

☐ Peta belajar menampilkan status misi dan menolak misi terkunci, termasuk lewat alamat langsung (FR-03, BR-02).

☐ Materi interaktif dan animasi gaya–luas–tekanan bekerja sesuai P \= F/A, dengan dua skenario pelurus miskonsepsi (FR-05 sampai FR-08).

☐ Tiga misi memuat lima fase PBL berurutan, dengan aktivitas untuk lima komponen CT (FR-09 sampai FR-13).

☐ Setiap misi memuat minimal dua jenis kesalahan pada fase *debugging* (BR-10, FR-13).

☐ Petunjuk tiga tingkat terbuka sesuai aturan kontingensi dan *fading*, dan tidak ada petunjuk yang memuat jawaban akhir (FR-14 sampai FR-16, BR-05 sampai BR-07).

☐ Setelah 3 jawaban salah dan T3 dibuka, pembahasan tampil dan aktivitas ditandai "dibantu" (FR-17, BR-08).

☐ Kunci jawaban tidak terlihat di tab Network peramban; nilai kuis dihitung di server dan dibulatkan ke bawah (FR-21, BR-11).

☐ Setiap pilihan jawaban salah di aktivitas dan kuis menampilkan catatan belajar otomatis yang sesuai pilihan itu, dengan tautan ke bagian materi (FR-19, BR-09).

☐ Refleksi tersimpan setelah tiap misi dan hanya dapat dilihat siswa pemilik, guru, dan peneliti (FR-22, FR-23, BR-12).

☐ Siswa A tidak dapat membaca data siswa B walau memanggil API langsung (NFR-06, BR-01).

☐ Jawaban tersimpan otomatis; siswa melanjutkan dari titik terakhir setelah berhenti (NFR-03, NFR-08).

☐ Panel guru/peneliti menampilkan progres dan pemakaian petunjuk; ekspor Excel peneliti memuat kolom BR-14 dan guru dapat mengunduh ringkasan kelasnya (FR-24, FR-25).

☐ Seluruh FR diuji dengan kriteria penerimaannya dan hasil serta revisi didokumentasikan (NFR-10).

☐ Guru dapat menambah materi unduhan, video, dan kuis tambahan; siswa di kelas lain tidak dapat mengaksesnya (FR-27 sampai FR-29).

☐ Bagian materi baru ditandai sudah dibaca setelah waktu aktif, gulir sampai akhir, dan soal cek terpenuhi; tombol unduh terkunci sebelumnya (FR-30, FR-31).

Di luar lingkup, asumsi, risiko, dan pertanyaan terbuka

Empat pertanyaan terbuka perlu dijawab sebelum tahap *Design*; yang paling menentukan adalah bentuk platform dan jumlah misi.

10. **Di luar lingkup**  
1) Aplikasi Android asli (APK) dan distribusi lewat Play Store.  
2) Materi selain tekanan zat padat, misalnya tekanan zat cair dan gas.  
3) Penilaian otomatis jawaban teks bebas, dan pembelajaran adaptif berbasis AI.  
4) *Pretest* dan *posttest* CT di dalam aplikasi (dilakukan di luar aplikasi, BR-13).  
5) Kerja kelompok antar-siswa di dalam aplikasi; aplikasi dipakai secara individual.  
6) Poin, papan peringkat, dan hadiah (tidak diminta guru; dapat dipertimbangkan sebagai nilai tambah).  
11. **Asumsi**  
1) Siswa menggunakan aplikasi hanya pada jam pelajaran saat guru mengizinkan HP dibuka (P18).  
2) Akun siswa dibuat peneliti dari daftar nama yang diberikan sekolah.  
3) Tiga misi cukup untuk memfasilitasi lima komponen CT; jumlah final mengikuti peta materi.  
12. **Risiko**

| Risiko | Dampak | Penanganan |
| :---- | :---- | :---- |
| HP dititipkan dan guru enggan menyimpan sekitar 300 HP (P20) | Waktu pakai sangat pendek atau akses tidak ada | Sesi pendek yang dapat dilanjutkan (NFR-03), akses lewat laptop (NFR-04), jadwal pemakaian disepakati dengan guru |
| Jadwal Bab 3 bergeser karena Bab 2 dan kegiatan kokurikuler (P1) | Uji coba mundur; proposal menargetkan seluruh rangkaian selesai paling lambat Desember 2026 | Konfirmasi jadwal dengan guru sebelum tahap *Development* selesai; siapkan produk lebih awal |
| Teks bacaan terlalu panjang | Siswa lambat memahami (P6) | Batas teks ringkas (NFR-05); uji keterbacaan pada uji coba terbatas |
| Soal misi atau kuis mirip soal *pretest*/*posttest* | Hasil efektivitas terkontaminasi | BR-13; periksa konteks soal sebelum validasi |
| Petunjuk terlalu mudah atau terlalu sulit | *Scaffolding* tidak berfungsi | Data pemakaian petunjuk (BR-14) dipakai untuk revisi setelah uji coba |

13. **Keputusan Desain Final (Ketetapan Pra-Desain)**  
1) Bentuk Final Platform Produk: Meskipun judul proposal menggunakan istilah payung "Aplikasi Android", bentuk teknis final produk ditetapkan berupa Aplikasi Web Responsif (*Responsive Web App* berbasis Next.js, Supabase, dan Netlify) yang diakses langsung melalui peramban Chrome di HP Android maupun laptop sekolah tanpa instalasi dari Play Store. Keputusan ini selaras dengan subbab 3.5 proposal dan menjadi solusi wajib atas kendala lapangan di mana HP siswa dititipkan serta keterbatasan waktu pemakaian perangkat di sekolah (P18, P20, NFR-04).  
2) Jumlah Misi Pembelajaran: Jumlah misi dikunci sebanyak 3 Misi Kontekstual. Tiga misi ini ditetapkan karena paling proporsional dengan ketersediaan jam pelajaran di sekolah dan berpasangan langsung dengan tiga tahapan pengurangan bantuan (*fading scaffolding*) pada BR-07: bantuan otomatis penuh setelah 1 kali salah pada Misi 1, bantuan otomatis setelah 2 kali salah pada Misi 2, dan bantuan mandiri atas permintaan siswa pada Misi 3\.  
3) Acuan Kurikulum dan Buku Materi: Materi aplikasi mengacu pada Capaian Pembelajaran (CP) IPA Fase D Kurikulum Merdeka yang berlaku di SMPN 24 Semarang, di mana submateri Tekanan Zat Padat diajarkan pada Kelas IX Bab 3\. Substansi konsep dasar (gaya tekan, luas bidang sentuh, rumus P=F/A, satuan Pascal, dan penerapan sehari-hari) tetap merujuk pada buku teks resmi Kemendikbudristek (Maryana et al., 2024\) yang tercantum di proposal, namun disesuaikan urutan penyajiannya mengikuti alur mengajar guru kelas IX SMPN 24 Semarang (P2, FR-05).  
4) Aturan Pengulangan Kuis Akhir (BR-11): Kuis akhir ditetapkan boleh diulang oleh siswa agar fungsi umpan balik dan catatan belajar tetap dapat dimanfaatkan siswa untuk memperbaiki pemahamannya. Namun, untuk menjaga keabsahan data penelitian, sistem memisahkan penyimpanan data: nilai dan rincian jawaban pada percobaan pertama dikunci sebagai data resmi penelitian, sedangkan percobaan kedua dan seterusnya hanya disimpan pada kolom nilai latihan terbaik siswa.

