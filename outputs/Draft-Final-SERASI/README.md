# Paket Draf Final SERASI

Paket ini menyatukan rancangan operasional SERASI. Baca urutannya:

1. [Draf Final Sistem](Draf-Final-Sistem-SERASI.md) — tujuan, ruang lingkup, role, alur bisnis, status, form, tabel, keamanan, asumsi, dan urutan lanjutan.
2. [UML](UML-SERASI.md) — use case, activity, sequence klaim QR, dan class diagram.
3. [LRS](LRS-SERASI.md) — struktur logis tabel, field, tipe data, PK/FK, kardinalitas, dan aturan integritas.
4. [ERD Mermaid](ERD-Mermaid-SERASI.md) — diagram relasional Mermaid `erDiagram` yang lebih mudah dirender pada preview Markdown.

## Arah yang sudah diselaraskan

- Ada lima role sistem internal: Super Admin, Admin, Teknisi, QC, dan Pemilik. Pelanggan adalah aktor eksternal melalui QR, tanpa akun staf.
- Konsultasi dan kesepakatan awal dilakukan lisan. Tiket dibuat Admin setelah pelanggan setuju; tidak ada status/form persetujuan pelanggan untuk intake atau estimasi.
- Jika diagnosis mengubah pekerjaan/biaya secara material, Admin menghubungi pelanggan dan mencatat hasilnya pada aktivitas serta versi estimasi.
- Pemilik memantau laporan dan menyetujui pengecualian bisnis. Super Admin mengelola sistem/akses dan perubahan darurat; semua tindakan sensitif diaudit.
- Stok, pembelian, perbaikan berulang, QC, pembayaran terpisah, handover, garansi, dan klaim menjadi satu siklus data.
- Tiket garansi baru menautkan `klaim_garansi_id`; tidak ada relasi tabel `tiket_servis` ke dirinya sendiri.
- Status badge satu kata dan domain status tidak dicampur.
- Kardinalitas relasi memakai notasi yang umum di kelas: 1:1, 1:N, dan N:M. FK `NULL` atau `NN` menjelaskan apakah pengisian relasinya wajib.
- Hubungan konseptual Peran–Hak Akses adalah N:M; pada tabel LRS hubungan ini menjadi dua relasi 1:N lewat tabel penghubung.

## Batas dokumen

Ini rancangan akademik untuk ditinjau; bukan implementasi backend atau kebijakan servis yang telah disahkan bisnis. Asumsi pembelian/discount, cakupan garansi, biaya diagnosis, dan retensi bukti perlu ditetapkan oleh service center. Figma dan prototype belum disentuh dalam paket dokumen ini.
