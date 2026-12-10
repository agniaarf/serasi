# Dokumentasi Produk dan Alur SERASI

**Versi 2.0 · 10 Desember 2026**

SERASI adalah prototipe sistem informasi untuk pusat servis elektronik. Dokumen ini menjelaskan proposisi nilai, tanggung jawab per role, alur satu tiket sampai garansi, perubahan UI yang sudah masuk ke prototype, dan batas implementasi yang masih perlu dibangun.

## 1. Proposisi nilai SERASI

SERASI menyatukan riwayat servis dalam **paspor servis digital** yang memakai satu nomor tiket: kondisi perangkat saat diterima, diagnosis, estimasi dan keputusan pelanggan, status komponen, pekerjaan teknisi, checklist QC, pembayaran, serah terima, dan garansi.

Master jenis servis mengurangi input berulang dengan menyimpan tarif jasa, durasi acuan, garansi, saran komponen, dan checklist. Data persediaan memberi Admin dan pelanggan konteks apakah perbaikan dapat berjalan segera atau perlu menunggu komponen. Informasi ETA, bukti QC, dan histori garansi tetap tertaut ke servis yang sama.

### USP yang dapat dipresentasikan

> **“SERASI membuat perjalanan satu perangkat bisa ditelusuri dari konsultasi dan estimasi sampai QC, pengambilan, dan klaim garansi—dengan biaya serta waktu yang terhubung ke master servis dan stok.”**

Nilai pembeda yang diuji ialah konsistensi lintas role, ETA yang punya alasan stok, serta bukti layanan yang siap dipakai untuk komunikasi dan klaim. Ini proposisi nilai untuk diuji ke pemilik/pelanggan servis; bukan klaim eksklusivitas pasar.

## 2. Role dan tanggung jawab

| Role | Tanggung jawab utama | Hasil yang diteruskan |
|---|---|---|
| Super Admin | Mengatur akun, hak akses, brand, kategori, master servis, dan checklist | Sistem siap dipakai; tindakan khusus meninggalkan audit |
| Admin | Konsultasi/intake, tiket, estimasi, penerimaan komponen, pembayaran, serah terima, tinjau klaim | Data pelanggan/perangkat dan keputusan operasional tertata |
| Teknisi | Diagnosis, rekomendasi, pemilihan komponen, pekerjaan, dan catatan percobaan | Hasil perbaikan beserta komponen aktual dan uji fungsi |
| QC | Menjalankan checklist, memberi hasil tiap item, meluluskan atau mengembalikan | Keputusan QC dan alasan yang bisa ditinjau |
| Pemilik | Memantau analitik dan memutus pengecualian bisnis | Persetujuan/penolakan beralasan, tanpa menjadi pelaksana servis rutin |
| Pelanggan eksternal | Menyetujui lingkup awal, memutuskan estimasi setelah diagnosis, mengambil perangkat, mengajukan klaim | Persetujuan biaya yang tercatat serta informasi servis terbatas |

Lihat matriks lengkap RACI di [Draf Final Sistem](Draft-Final-SERASI/Draf-Final-Sistem-SERASI.md).

## 3. Alur satu tiket sampai klaim

```mermaid
flowchart TD
  A[Konsultasi lisan dan persetujuan lingkup awal] --> B[Admin catat pelanggan, perangkat, kondisi, aksesori, keluhan]
  B --> C[Tiket dan teknisi ditetapkan]
  C --> D[Teknisi diagnosis; pilih komponen dari katalog]
  D --> E[Admin terbitkan estimasi versi dan target]
  E --> F[Pelanggan verifikasi referensi/HP dan tinjau]
  F --> G{Setuju?}
  G -- Tidak --> H[Catat alasan; atur pengembalian perangkat]
  G -- Ya --> I{Komponen tersedia?}
  I -- Tidak --> J[Menunggu stok; ETA menampilkan waktu tunggu]
  J --> K[Admin catat penerimaan dan mutasi]
  K --> L[Reservasi komponen]
  I -- Ya --> L
  L --> M[Teknisi perbaiki; catat part aktual]
  M --> N[QC checklist]
  N --> O{Lulus?}
  O -- Tidak --> M
  O -- Ya --> P[Admin catat pembayaran]
  P --> Q{Lunas?}
  Q -- Belum --> P
  Q -- Ya --> R[Serah terima dan garansi]
  R --> S[QR invoice untuk klaim]
  S --> T[Admin tinjau; Pemilik putus pengecualian]
```

Keputusan berbeda pada setiap gerbang: konsultasi awal secara lisan, persetujuan estimasi pelanggan, dan approval pengecualian oleh Pemilik. Pekerjaan tidak dimulai sebelum estimasi disetujui. Reservasi stok dibuat sesudah persetujuan; stok kurang menahan pekerjaan sampai barang diterima.

## 4. Perubahan yang sudah diterapkan pada prototype

| Area | Perubahan yang ada di `site/` | Batas sekarang |
|---|---|---|
| UI dan layout | Tema merah-hijau, pola form/kontrol lebih seragam, navigasi detail tiket mengikuti menu induk | Perlu uji konsistensi semua layar pada device sebenarnya |
| Dashboard | KPI dan grafik interaktif untuk volume servis dan pembayaran menurut periode | Nilainya berasal dari data browser lokal |
| Tabel | Nomor baris, pencarian/filter, sortir, ukuran 10/15/25/50/75/100/Semua, rentang data, tombol halaman, aksi icon | Akses/aksi lintas role masih simulasi frontend |
| Intake dan master servis | Persetujuan lisan, pilihan jenis servis, tarif/durasi/garansi, data layanan terkait | Master disimpan pada browser, belum tersinkron |
| Diagnosis dan estimasi | Pilih suku cadang dari persediaan, harga acuan, durasi dari master, total estimasi, portal keputusan | Verifikasi hanya referensi dan nomor HP; bukan OTP/token produksi |
| Persediaan | Biaya perolehan vs harga acuan, stok tersedia/dipesan/minimum, penerimaan, mutasi, alokasi, penggunaan dan retur | Belum ada gudang/pemasok atau purchase order terintegrasi |
| QC | Checklist terpilih dari master layanan, semua item wajib lulus untuk keputusan lulus, kegagalan kembali ke teknisi | Template masih demo dan perlu disahkan teknisi |
| Pembayaran/handover | Pembayaran bertahap, serah terima setelah QC dan lunas, garansi sesuai master servis | Pembayaran tidak memakai payment gateway |
| Klaim/pesan | QR invoice mengarahkan ke alur klaim; draf estimasi/siap diambil dapat disalin | tawk.to belum mengirim otomatis; kanal masih manual |

## 5. Diagram dan model data

Dokumen desain yang diselaraskan ke flow versi 2.0:

- [UML SERASI](Draft-Final-SERASI/UML-SERASI.md): use case lima role, activity end-to-end, sequence persetujuan estimasi, sequence klaim QR, dan class diagram.
- [ERD Mermaid SERASI](Draft-Final-SERASI/ERD-Mermaid-SERASI.md): entitas serta relasi master servis, estimasi/keputusan, stok, QC, pembayaran, handover, garansi, dan klaim.
- [LRS SERASI](Draft-Final-SERASI/LRS-SERASI.md): tabel, field, PK/FK, kardinalitas, dan aturan integritas target.
- [Draf final](Draft-Final-SERASI/Draf-Final-Sistem-SERASI.md): kebijakan, RACI, flow, status, dan form.

ERD/LRS merupakan model backend yang direncanakan. DDL MySQL lama di folder `outputs/` belum memuat seluruh model v2. Jangan menggunakannya untuk deployment sebelum dimigrasikan.

## 6. Batas dan kebutuhan berikutnya

Saat ini aplikasi berupa frontend statis dan menyimpan data di `localStorage`. Pengguna dapat melakukan demo berganti role pada browser yang sama, tetapi browser/perangkat berbeda tidak melihat perubahan bersama. Portal referensi+HP, QR invoice statis, dan draf pesan tidak cukup sebagai keamanan atau notifikasi produksi.

Agar alur benar-benar end-to-end untuk bisnis nyata, SERASI masih membutuhkan API dan database bersama, otorisasi server, OTP atau token portal yang aman, validasi transaksi stok/pembayaran, penyimpanan lampiran, integrasi tawk.to, serta uji kasus penuh pada seluruh role. Tarif master, cakupan garansi, ETA pemasok, dan aturan approval perlu disahkan pusat servis.
