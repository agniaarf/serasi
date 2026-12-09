# SERASI — Sistem Informasi Servis dan Garansi Elektronik

SERASI adalah prototipe sistem informasi untuk mengelola penerimaan perangkat, diagnosis, estimasi, persediaan komponen, perbaikan, QC, pembayaran, serah terima, dan klaim garansi. Data menggunakan nama fiktif Indonesia, Rupiah, dan tanggal `DD/MM/YYYY`.

## Peran sistem

Ada lima akun internal: Super Admin, Admin, Teknisi, QC, dan Pemilik. Pelanggan tidak memiliki akun internal atau dashboard. Pelanggan mengakses ringkasan layanan dan formulir klaim melalui QR pada invoice.

| Peran | Email |
|---|---|
| Super Admin | `ayu@serasi.id` |
| Admin | `maya@serasi.id` |
| Teknisi | `rizky@serasi.id` |
| QC | `nadia@serasi.id` |
| Pemilik | `bima@serasi.id` |

Kata sandi prototipe untuk seluruh akun internal: `serasi2026`.

## Menjalankan aplikasi

Dari root repository, jalankan `npm install` sekali, lalu `npm run build`. Buka `site/index.html` untuk mencoba prototipe. Perubahan tersimpan di local storage peramban yang sedang digunakan; data tidak tersinkron antarorang.

## Siklus layanan

1. Pelanggan konsultasi dan menyepakati layanan awal secara lisan di luar sistem.
2. Admin mencari pelanggan berdasarkan nama atau nomor HP; jika belum terdaftar, Admin membuat data pelanggan dan tiket penerimaan.
3. Teknisi memeriksa perangkat, menyimpan diagnosis, rekomendasi, komponen, biaya, dan durasi.
4. Admin mencatat estimasi. Tidak ada tombol persetujuan digital pelanggan. Jika estimasi memerlukan komponen yang belum tersedia, tiket menunggu komponen dan target servis menyesuaikan penerimaan stok.
5. Teknisi mulai setelah estimasi tercatat dan komponen cukup; pekerjaan serta part yang digunakan dicatat.
6. QC mengisi checklist dan catatan. QC gagal mengembalikan tiket kepada teknisi dengan alasan.
7. Setelah QC lolos, Admin mencatat pembayaran dan menyerahkan perangkat setelah tagihan lunas.
8. Serah terima membuat garansi. Pelanggan memindai QR di invoice, memverifikasi nomor referensi dan nomor HP, lalu mengajukan klaim beserta bukti. Admin memeriksa kelayakan dan memutuskan klaim; pengecualian bisnis masuk antrean Pemilik.

Super Admin mengatur akun, hak akses, kategori perangkat, checklist QC, branding, dan audit. Pemilik memantau laporan serta memutuskan pengecualian bisnis; pemohon tidak dapat menyetujui pengajuannya sendiri.

## Dokumen rancangan

Folder [Draft Final SERASI](Draft-Final-SERASI/README.md) berisi draf final sistem, pembagian peran, alur, UML, ERD Mermaid relational, dan LRS. Diagram ERD/LRS memakai relasi `1:1`, `1:N`, dan `N:M`; diagram Mermaid memakai entitas, atribut, PK/FK, serta relasi crow’s foot.

## Berbagi preview

Untuk membagikan tautan, situs harus diterbitkan terlebih dahulu, misalnya melalui GitHub Pages. Data yang diubah tersimpan pada peramban masing-masing dan tidak dibagikan antarorang karena prototype belum memakai backend.
