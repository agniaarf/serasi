# UML SERASI End-to-End

**Versi 2.0 · 10 Desember 2026**

Diagram ini menjelaskan alur yang dituju untuk satu tiket SERASI. Prototype sudah menggambarkan sebagian alur di `site/`, tetapi masih berjalan di browser dengan `localStorage`; notifikasi tawk.to belum terkirim otomatis dan autentikasi QR/OTP aman memerlukan backend. Definisi tabel target ada di [LRS SERASI](LRS-SERASI.md) dan hubungan entitas di [ERD Mermaid SERASI](ERD-Mermaid-SERASI.md).

## 1. Use case menurut role

```mermaid
flowchart LR
  SA((Super Admin))
  A((Admin))
  T((Teknisi))
  Q((QC))
  O((Pemilik))
  C((Pelanggan eksternal))

  subgraph S[SERASI]
    U1([Kelola akun, hak akses, brand, dan konfigurasi])
    U2([Kelola master servis dan checklist QC])
    U3([Cari pelanggan/perangkat dan catat intake])
    U4([Buat dan tugaskan tiket])
    U5([Buat diagnosis dan pilih komponen persediaan])
    U6([Terbitkan estimasi dan target selesai])
    U7([Tinjau, setujui, atau tolak estimasi])
    U8([Terima, reservasi, pakai, dan retur stok])
    U9([Catat pekerjaan dan percobaan ulang])
    U10([Jalankan checklist dan putuskan QC])
    U11([Catat pembayaran dan serah terima])
    U12([Lihat paspor servis dan status pekerjaan])
    U13([Ajukan klaim melalui QR invoice])
    U14([Tinjau klaim dan buat tiket garansi])
    U15([Pantau analitik dan laporan])
    U16([Setujui pengecualian bisnis])
    U17([Tinjau audit dan override sistem])
  end

  SA --- U1
  SA --- U2
  SA --- U17
  A --- U3
  A --- U4
  A --- U6
  A --- U8
  A --- U11
  A --- U14
  T --- U5
  T --- U9
  Q --- U10
  O --- U15
  O --- U16
  C --- U7
  C --- U12
  C --- U13
  U3 -. membuat .-> U4
  U5 -. menjadi dasar .-> U6
  U6 -. memerlukan keputusan .-> U7
  U7 -. setuju membuka .-> U8
  U8 -. membuka pekerjaan .-> U9
  U9 -. dikirim ke .-> U10
  U10 -. lolos membuka .-> U11
  U11 -. mengaktifkan .-> U12
  U12 -. garansi memberi akses .-> U13
  U13 -. ditinjau .-> U14
```

## 2. Activity diagram satu siklus servis dan garansi

```mermaid
flowchart TD
  A([Mulai]) --> B[Admin konsultasi dan catat persetujuan lingkup awal]
  B --> C[Cari pelanggan/perangkat atau daftarkan data]
  C --> D[Catat kondisi, aksesori, keluhan, foto, prioritas, dan teknisi]
  D --> E[Buat tiket; menu Tiket Servis membuka detail tiket]
  E --> F[Teknisi mendiagnosis dan memilih layanan/komponen dari master]
  F --> G[Admin terbitkan estimasi berversi beserta biaya dan ETA]
  G --> H[Pelanggan verifikasi referensi dan nomor HP pada portal]
  H --> I{Pelanggan setuju?}
  I -- Tidak --> J[Catat alasan; Admin atur pengembalian perangkat]
  J --> Z([Selesai tanpa perbaikan])
  I -- Ya --> K{Komponen tersedia?}
  K -- Ya --> L[Reservasi komponen dan tetapkan target]
  K -- Tidak --> M[Tiket menunggu komponen; ETA memasukkan waktu tunggu]
  M --> N[Admin terima stok dan catat mutasi]
  N --> L
  L --> O[Teknisi mulai percobaan perbaikan]
  O --> P[Catat tindakan, durasi, hasil uji, dan part aktual]
  P --> Q[QC isi checklist master servis dan catatan akhir]
  Q --> R{Semua pemeriksaan lulus?}
  R -- Tidak --> S[Simpan kegagalan dan alasan QC]
  S --> O
  R -- Ya --> T[Admin catat pembayaran penuh atau sebagian]
  T --> U{Saldo lunas?}
  U -- Belum --> T
  U -- Ya --> V[Catat nama penerima dan serah terima]
  V --> W[Buat garansi sesuai master servis dan QR invoice]
  W --> X[Pelanggan ajukan klaim dan lampiran melalui portal]
  X --> Y[Admin meninjau; Pemilik memutus pengecualian goodwill]
  Y --> AA{Klaim diterima?}
  AA -- Tidak --> AB[Catat alasan dan beri status klaim]
  AA -- Ya --> AC[Buat tiket garansi yang tertaut ke klaim asal]
  AB --> Z
  AC --> Z
```

Alur ini membedakan tiga keputusan: persetujuan lingkup lisan saat intake, persetujuan estimasi setelah diagnosis, dan approval pengecualian bisnis oleh Pemilik. Ketiganya bukan status yang sama.

## 3. Sequence persetujuan estimasi

```mermaid
sequenceDiagram
  autonumber
  actor Admin
  actor Teknisi
  participant S as SERASI
  actor Pelanggan
  participant Stok as Persediaan

  Admin->>S: Buat tiket setelah konsultasi awal
  Teknisi->>S: Simpan diagnosis, rekomendasi, durasi, dan komponen
  S-->>Admin: Tarif master, harga komponen, stok, dan checklist terkait
  Admin->>S: Terbitkan estimasi versi N dan ETA
  S-->>Pelanggan: Sediakan halaman tinjau estimasi
  Pelanggan->>S: Masukkan referensi tiket/invoice dan nomor HP
  S-->>Pelanggan: Tampilkan diagnosis, rincian biaya, dan target
  alt Pelanggan menolak
    Pelanggan->>S: Simpan alasan/pertanyaan
    S->>S: Status menjadi Estimasi Ditolak; simpan kronologi
    Admin->>Pelanggan: Atur pengembalian melalui kanal layanan
  else Pelanggan setuju
    Pelanggan->>S: Setujui estimasi
    S->>Stok: Periksa ketersediaan dan reservasi komponen
    alt Stok tersedia
      Stok-->>S: Reservasi berhasil
      S-->>Teknisi: Pekerjaan siap dimulai
    else Stok kurang
      Stok-->>Admin: Komponen perlu diterima/dibeli
      S->>S: Simpan status Menunggu Komponen dan perbarui ETA
      Admin->>Stok: Catat penerimaan
      Stok-->>Teknisi: Komponen siap dialokasikan
    end
  end
```

Dalam prototype lokal, portal dan penyimpanan berada di browser yang sama. Produksi memerlukan API, penyimpanan bersama, verifikasi pelanggan, dan mekanisme tautan sekali pakai/token yang aman.

## 4. Sequence QR klaim garansi

```mermaid
sequenceDiagram
  autonumber
  actor P as Pelanggan
  participant QR as Portal QR
  participant D as SERASI dan data servis
  actor A as Admin
  actor O as Pemilik
  participant T as Tiket garansi

  P->>QR: Pindai QR pada invoice
  QR->>P: Minta referensi garansi/invoice dan verifikasi kontak
  P->>QR: Kirim referensi, nomor HP, keluhan, tanggal, bukti
  QR->>D: Cocokkan referensi dan simpan klaim
  D-->>P: Beri nomor klaim dan status penerimaan
  A->>D: Periksa tiket asal, masa/cakupan, bukti, dan riwayat
  alt Klaim dalam kebijakan
    A->>D: Catat keputusan beserta alasan
  else Meminta goodwill/pengecualian
    A->>O: Ajukan permintaan dengan alasan/bukti
    O->>D: Setujui atau tolak; simpan audit
  end
  alt Ditolak
    D-->>P: Tampilkan hasil dan alasan
  else Disetujui
    A->>T: Buat tiket servis garansi
    T->>D: Simpan tautan ke klaim asal
    D-->>P: Tampilkan tiket lanjutan
  end
```

Prototype menyiapkan draf pesan untuk dikirim manual melalui tawk.to atau kanal yang disepakati. Pesan tidak dikirim otomatis.

## 5. Class diagram domain inti

```mermaid
classDiagram
  direction LR
  class Pengguna { +id; +nama; +email; +peran; +aktif }
  class Pelanggan { +id; +nama; +telepon; +email }
  class Perangkat { +id; +pelanggan_id; +kategori; +merek; +model; +nomor_seri }
  class MasterServis { +id; +nama; +kategori; +tarif_jasa; +durasi_jam; +garansi_hari; +aktif }
  class TemplateQC { +id; +kategori; +versi; +aktif }
  class ItemChecklistQC { +id; +template_qc_id; +nama; +wajib }
  class Teknisi { +id; +nama; +spesialisasi }
  class TiketServis { +id; +nomor_tiket; +service_id; +status; +prioritas; +eta }
  class Diagnosis { +id; +tiket_id; +teknisi_id; +temuan; +rekomendasi; +durasi }
  class Estimasi { +id; +tiket_id; +versi; +total; +keputusan; +diputuskan_pada; +alasan }
  class DetailEstimasi { +id; +estimasi_id; +item_id; +jumlah; +harga_satuan }
  class ItemPersediaan { +id; +sku; +nama; +harga_pokok; +harga_jual; +stok; +minimum }
  class MutasiStok { +id; +item_id; +ticket_id; +jenis; +jumlah; +referensi }
  class Pekerjaan { +id; +tiket_id; +percobaan; +teknisi_id; +catatan; +status }
  class PemakaianKomponen { +id; +pekerjaan_id; +item_id; +jumlah; +status }
  class PemeriksaanQC { +id; +pekerjaan_id; +checklist; +hasil; +catatan }
  class Pembayaran { +id; +tiket_id; +jumlah; +metode; +tanggal }
  class SerahTerima { +id; +tiket_id; +penerima; +tanggal }
  class Garansi { +id; +tiket_id; +mulai; +berakhir; +cakupan }
  class Klaim { +id; +garansi_id; +status; +keluhan; +alasan_keputusan }

  Teknisi --|> Pengguna
  Pelanggan "1" --> "0..*" Perangkat : memiliki
  Pelanggan "1" --> "0..*" TiketServis : mengajukan
  Perangkat "1" --> "0..*" TiketServis : riwayat
  TiketServis "0..*" --> "0..1" MasterServis : memilih jenis servis
  MasterServis "0..*" --> "0..1" TemplateQC : memakai checklist default
  TemplateQC "1" --> "1..*" ItemChecklistQC : memuat item
  TiketServis "1" --> "0..*" Diagnosis : diperiksa
  Teknisi "1" --> "0..*" Diagnosis : mencatat
  TiketServis "1" --> "0..*" Estimasi : memiliki versi
  Estimasi "1" --> "1..*" DetailEstimasi : merinci
  ItemPersediaan "0..1" --> "0..*" DetailEstimasi : komponen
  ItemPersediaan "1" --> "0..*" MutasiStok : berubah oleh
  TiketServis "1" --> "0..*" MutasiStok : reservasi/pakai
  TiketServis "1" --> "0..*" Pekerjaan : percobaan
  Pekerjaan "1" --> "0..*" PemakaianKomponen : mencatat
  ItemPersediaan "1" --> "0..*" PemakaianKomponen : digunakan
  Pekerjaan "1" --> "0..*" PemeriksaanQC : diperiksa
  TiketServis "1" --> "0..*" Pembayaran : dibayar
  TiketServis "1" --> "0..1" SerahTerima : diserahkan
  TiketServis "1" --> "0..1" Garansi : menghasilkan
  Garansi "1" --> "0..*" Klaim : menjadi dasar
  Klaim "0..1" --> "0..1" TiketServis : membuat tiket garansi
```

Class diagram ini menunjukkan model target backend. `Estimasi.keputusan` menyimpan hasil persetujuan pelanggan per versi; `MasterServis` dan `ItemPersediaan` menjadi sumber rekomendasi dan nilai acuan. Detail kolom lengkap dan aturan constraint dijabarkan pada LRS. Tidak ada relasi tiket ke dirinya sendiri.
