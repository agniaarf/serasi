# SERASI — Sistem Informasi Servis dan Garansi Elektronik

Prototipe frontend untuk pengelolaan servis elektronik dari penerimaan hingga klaim garansi. Rancangan alur SERASI mencakup master servis, persetujuan estimasi pelanggan, persediaan/ETA, perbaikan, QC, pembayaran, handover, dan klaim. UI menyimpan data simulasi pada `localStorage`; bukan sistem backend produksi.

## Buka prototipe

Versi GitHub Pages: <https://agniaarf.github.io/serasi/>

Akun internal memakai kata sandi `serasi2026`:

| Peran | Email |
|---|---|
| Super Admin | `ayu@serasi.id` |
| Admin | `maya@serasi.id` |
| Teknisi | `rizky@serasi.id` |
| QC | `nadia@serasi.id` |
| Pemilik | `bima@serasi.id` |

Pelanggan tidak memiliki akun internal. Prototype menampilkan portal estimasi dan klaim berbasis referensi tiket/invoice serta nomor HP. Portal ini hanya demonstrasi lokal dan belum memverifikasi identitas secara aman. Data perubahan tersimpan pada browser masing-masing, bukan disinkronkan.

## Coba klaim dari invoice Bian Christopher

1. Masuk sebagai Admin, buka **Pembayaran**, cari **Bian Christopher**, lalu pilih **Lihat tagihan**. Invoice contoh `INV-2026-015` untuk ASUS VivoBook 14 sudah lunas dan memiliki garansi 30 hari. Jika nomor itu sudah dipakai di data lama, SERASI memberi invoice contoh nomor berikutnya.
2. Pindai QR atau klik gambarnya. Portal mengisi nomor invoice, lalu meminta nomor HP demo `0812-0000-0015`.
3. Periksa garansi, isi keluhan dengan tanggal tujuh hari setelah serah terima, tinjau, lalu kirim. Gunakan nomor klaim yang muncul untuk melacak status. Untuk meninjau klaim sebagai Admin, masuk lagi di peramban yang sama.

Untuk mencoba alur dari awal, buat tiket servis baru untuk Bian. Pilih **Pembersihan pendingin & pasta termal** dengan tarif jasa Rp250.000 dan satu pasta termal Rp85.000. Invoice baru mendapat QR setelah QC lolos, pembayaran lunas, dan serah terima.

Jika QR dipindai dari perangkat lain, peramban tersebut memakai data demonya sendiri. Invoice contoh tersedia pada setiap peramban di versi yang sama. Tiket atau klaim baru yang dibuat pada perangkat pertama tidak ikut tersinkronisasi.

## Alur layanan

1. Pelanggan konsultasi dan menyepakati layanan awal secara lisan.
2. Admin mencari pelanggan terlebih dahulu, lalu mencatat perangkat, kondisi, keluhan, foto, dan tiket.
3. Teknisi mendiagnosis perangkat dan memilih layanan/komponen dari master.
4. Admin menerbitkan estimasi. Pelanggan meninjau dan menyetujui/menolak sebelum teknisi mulai; stok hanya direservasi setelah persetujuan. Jika kurang, tiket menunggu penerimaan komponen dan ETA berubah.
5. Teknisi mencatat tindakan dan mengirim pekerjaan ke QC. QC dapat meluluskan atau mengembalikan pekerjaan dengan alasan.
6. Setelah QC lolos, Admin mencatat pembayaran dan melakukan serah terima setelah tagihan lunas. Garansi dibuat saat serah terima.
7. Pelanggan mengajukan klaim lewat QR invoice. Admin meninjau klaim; pengecualian bisnis masuk ke Pemilik untuk diputuskan. Draf pesan dapat disalin, sedangkan pengiriman lewat tawk.to belum otomatis.

Super Admin mengelola akun, konfigurasi, data master, checklist QC, branding, dan audit. Menu dan halaman dibatasi berdasarkan role; Super Admin memiliki akses ke seluruh modul.

## Dokumen rancangan

Lihat [Rancangan End-to-End SERASI](outputs/Draft-Final-SERASI/README.md) untuk matriks RACI, aturan bisnis, UML, ERD relasional, dan LRS versi 2.0. Dokumen tersebut adalah target model; backend MySQL belum terhubung.

## Menjalankan secara lokal

Dari root repository, jalankan `npm install` satu kali lalu `npm run build`. Buka `site/index.html` di browser. Prototipe tidak membutuhkan backend atau payment gateway.

## Struktur

- `site/` berisi frontend statis yang diterbitkan melalui GitHub Pages.
- `outputs/Draft-Final-SERASI/` berisi dokumen rancangan final.
- `.github/workflows/deploy-pages.yml` membangun Tailwind dan menerbitkan folder `site/` saat perubahan masuk ke `main`.
