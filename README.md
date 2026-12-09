# SERASI — Sistem Informasi Servis dan Garansi Elektronik

Prototipe frontend untuk pengelolaan servis elektronik dari penerimaan perangkat hingga klaim garansi. Isi dan data contoh menggunakan Bahasa Indonesia, Rupiah, dan tanggal `DD/MM/YYYY`.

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

Pelanggan tidak memiliki akun internal. Mereka membuka ringkasan servis terbatas dan mengajukan klaim garansi melalui QR pada invoice. Data perubahan disimpan di local storage browser masing-masing, bukan disinkronkan antar pengguna.

## Alur layanan

1. Pelanggan konsultasi dan menyepakati layanan awal secara lisan.
2. Admin mencari pelanggan terlebih dahulu, lalu mencatat perangkat, kondisi, keluhan, foto, dan tiket.
3. Teknisi mendiagnosis perangkat serta mencatat rekomendasi, estimasi biaya, durasi, dan komponen.
4. Admin mencatat estimasi. Jika komponen tersedia, pekerjaan dapat dimulai; jika belum, tiket menunggu komponen dan Admin mencatat penerimaan stok.
5. Teknisi mencatat tindakan dan mengirim pekerjaan ke QC. QC dapat meluluskan atau mengembalikan pekerjaan dengan alasan.
6. Setelah QC lolos, Admin mencatat pembayaran dan melakukan serah terima setelah tagihan lunas. Garansi dibuat saat serah terima.
7. Pelanggan mengajukan klaim melalui QR invoice. Admin meninjau klaim; pengecualian bisnis masuk ke Pemilik untuk diputuskan.

Super Admin mengelola akun, konfigurasi, data master, checklist QC, branding, dan audit. Menu dan halaman dibatasi berdasarkan role; Super Admin memiliki akses ke seluruh modul.

## Dokumen rancangan

Lihat [Paket Draf Final SERASI](outputs/Draft-Final-SERASI/README.md) untuk tujuan, batas peran, alur, UML, ERD Mermaid relasional, dan LRS.

## Menjalankan secara lokal

Dari root repository, jalankan `npm install` satu kali lalu `npm run build`. Buka `site/index.html` di browser. Prototipe tidak membutuhkan backend atau payment gateway.

## Struktur

- `site/` berisi frontend statis yang diterbitkan melalui GitHub Pages.
- `outputs/Draft-Final-SERASI/` berisi dokumen rancangan final.
- `.github/workflows/deploy-pages.yml` membangun Tailwind dan menerbitkan folder `site/` saat perubahan masuk ke `main`.
