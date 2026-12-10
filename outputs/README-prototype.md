# Prototipe Web SERASI

Dokumen ini mengikuti alur SERASI versi 2.0. Untuk ringkasan fitur dan cara menjalankan prototype, lihat [README proyek](../README.md). Untuk tanggung jawab per role, proses, UML, ERD, dan LRS target backend, lihat [Paket Rancangan End-to-End](Draft-Final-SERASI/README.md).

## Cakupan prototype yang terlihat

- Dasbor analitik servis dan daftar operasional dengan pencarian, filter, nomor baris, ukuran halaman, dan navigasi halaman.
- Intake/edit tiket dengan konsultasi awal, persetujuan lisan, pilihan master servis, dan detail perangkat.
- Master servis berisi tarif, durasi, garansi, komponen saran, dan checklist QC.
- Diagnosis memilih komponen dari katalog persediaan; estimasi menunggu keputusan pelanggan.
- Persediaan menampilkan harga acuan dan biaya, stok, reservasi, penerimaan, pemakaian, retur, dan riwayat mutasi.
- Pekerjaan teknisi, QC checklist, pembayaran, serah terima, garansi, dan klaim terhubung ke status tiket pada satu browser.
- Pesan estimasi/siap diambil disiapkan untuk salin-tempel ke tawk.to; tidak ada pengiriman otomatis.

## Batas prototype

Tidak ada API/database server, sinkronisasi multi-browser, OTP atau token QR aman, penyimpanan file cloud, payment gateway, atau integrasi tawk.to. Data lokal dapat diubah lewat browser dan tidak cocok untuk transaksi nyata. SQL dan LRS di paket rancangan merupakan schema target, bukan database aktif.
