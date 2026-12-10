# Paket Rancangan End-to-End SERASI

Paket versi 2.0 menyelaraskan proses, matriks RACI, UML, ERD, dan LRS untuk alur servis end-to-end. Baca urutannya:

Nilai produk yang diuji: **paspor servis digital yang menautkan estimasi, stok/ETA, bukti QC, dan klaim garansi pada satu nomor tiket**. Lihat [Dokumentasi Produk dan Alur](../Dokumentasi-Lengkap-Proyek-SERASI.md) untuk penjelasan dan batas prototype.

1. [Draf Final Sistem](Draf-Final-Sistem-SERASI.md) — tujuan, ruang lingkup, role, alur bisnis, status, form, tabel, keamanan, asumsi, dan urutan lanjutan.
2. [UML](UML-SERASI.md) — use case lima role, activity servis, sequence persetujuan estimasi dan klaim QR, serta class diagram.
3. [LRS](LRS-SERASI.md) — struktur logis tabel, field, tipe data, PK/FK, kardinalitas, dan aturan integritas.
4. [ERD Mermaid](ERD-Mermaid-SERASI.md) — diagram relasional Mermaid `erDiagram` yang lebih mudah dirender pada preview Markdown.

## Arah rancangan versi 2

- Ada lima role internal: Super Admin, Admin, Teknisi, QC, dan Pemilik; Pelanggan adalah aktor eksternal.
- Persetujuan lingkup awal dicatat lisan saat intake; persetujuan estimasi sesudah diagnosis merupakan keputusan tersendiri dan menjadi gerbang sebelum reservasi stok/perbaikan.
- Master servis menyimpan tarif jasa, durasi, garansi, saran komponen, dan checklist QC; item persediaan memiliki harga acuan, saldo, reservasi, dan mutasi.
- Stok cukup direservasi setelah estimasi disetujui; kekurangan stok memperbarui ETA dan menahan pekerjaan.
- Pesan estimasi/siap diambil dapat disalin untuk dikirim manual; integrasi tawk.to belum aktif.
- Pemilik memantau laporan dan menyetujui pengecualian bisnis. Super Admin mengelola sistem/akses dan perubahan darurat; semua tindakan sensitif diaudit.
- Stok, pembelian, perbaikan berulang, QC, pembayaran terpisah, handover, garansi, dan klaim menjadi satu siklus data.
- Tiket garansi baru menautkan `klaim_garansi_id`; tidak ada relasi tabel `tiket_servis` ke dirinya sendiri.
- Status badge satu kata dan domain status tidak dicampur.
- Kardinalitas relasi memakai notasi yang umum di kelas: 1:1, 1:N, dan N:M. FK `NULL` atau `NN` menjelaskan apakah pengisian relasinya wajib.
- Hubungan konseptual Peran–Hak Akses adalah N:M; pada tabel LRS hubungan ini menjadi dua relasi 1:N lewat tabel penghubung.

## Batas rancangan dan prototype

ERD/LRS menunjukkan model target backend dan belum menjadi schema aplikasi. Prototype frontend menyimpan data di `localStorage`, sehingga alurnya hanya simulasi browser tunggal. Portal ref/nomor HP bukan verifikasi aman untuk produksi; backend, OTP/token QR, sinkronisasi lintas perangkat, dan tawk.to memerlukan pekerjaan lanjutan. Tarif, garansi, biaya diagnosis, ETA pemasok, dan approval tetap perlu disahkan pusat servis.
