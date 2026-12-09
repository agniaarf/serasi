# UML SERASI

Diagram ini mengikuti alur di [Draf Final Sistem SERASI](Draf-Final-Sistem-SERASI.md) dan struktur pada [LRS SERASI](LRS-SERASI.md). Pelanggan adalah aktor eksternal yang mengakses QR, bukan role login.

## 1. Use case per role

```mermaid
flowchart LR
  SA((Super Admin))
  A((Admin))
  T((Teknisi))
  Q((QC))
  O((Pemilik))
  C((Pelanggan - eksternal))

  subgraph S[ Sistem SERASI ]
    U1([Kelola akun dan hak akses])
    U2([Atur brand, kategori, checklist, dan ambang])
    U3([Tinjau audit dan override darurat])
    U4([Cari atau daftar pelanggan/perangkat])
    U5([Catat intake dan buat tiket])
    U6([Tugaskan tiket dan terbitkan estimasi])
    U7([Kelola pemasok, stok, dan pembelian])
    U8([Tinjau klaim garansi])
    U9([Diagnosis dan rekomendasi teknis])
    U10([Catat perbaikan dan suku cadang])
    U11([Lakukan inspeksi QC])
    U12([Catat tagihan, pembayaran, dan handover])
    U13([Pantau laporan operasional])
    U14([Setujui pengecualian bisnis])
    U15([Buka QR, lihat ringkasan, ajukan klaim])
  end

  SA --- U1
  SA --- U2
  SA --- U3
  SA --- U4
  SA --- U5
  SA --- U6
  SA --- U7
  SA --- U8
  SA --- U9
  SA --- U10
  SA --- U11
  SA --- U12
  SA --- U13
  SA --- U14
  A --- U4
  A --- U5
  A --- U6
  A --- U7
  A --- U8
  A --- U12
  T --- U9
  T --- U10
  Q --- U11
  O --- U13
  O --- U14
  C --- U15
```

Super Admin memiliki akses teknis penuh, tetapi tugas rutin tetap dilakukan role operasional. Approval bisnis memerlukan peminta dan approver berbeda.

## 2. Activity servis dan klaim

```mermaid
flowchart TD
  A([Mulai]) --> B[ konsultasi lisan dan kesepakatan di luar sistem ]
  B --> C[Admin mencari pelanggan dan perangkat]
  C --> D{Data sudah ada?}
  D -- Ya --> E[Pilih data yang cocok]
  D -- Tidak --> F[Daftarkan pelanggan/perangkat]
  E --> G[Catat kondisi, keluhan, aksesori, bukti]
  F --> G
  G --> H[Buat tiket dan tugaskan Teknisi]
  H --> I[Diagnosis dan estimasi durasi/komponen]
  I --> J[Admin terbitkan estimasi]
  J --> K{Lingkup/biaya berubah material?}
  K -- Ya --> L[Admin hubungi pelanggan; catat hasil lisan dan versi baru]
  K -- Tidak --> M[Periksa ketersediaan stok]
  L --> M
  M --> N{Komponen tersedia?}
  N -- Tidak --> O[Ajukan pembelian dan catat perkiraan tiba]
  O --> P{Melewati ambang?}
  P -- Ya --> R[Pemilik setujui/tolak pengecualian]
  P -- Tidak --> S[Admin proses pembelian rutin]
  R -- Setuju --> S
  R -- Tolak --> X([Tinjau ulang jadwal/lingkup])
  S --> T[Terima barang dan alokasikan stok]
  T --> U[Teknisi mulai percobaan perbaikan]
  N -- Ya --> U
  U --> V[Catat kerja, waktu, komponen, dan bukti]
  V --> W[QC isi checklist aktif]
  W --> Y{QC lolos?}
  Y -- Tidak --> Z[Catat alasan; tiket Ulang]
  Z --> U
  Y -- Ya --> AA[Admin terbitkan tagihan]
  AA --> AB[Catat pembayaran penuh/sebagian]
  AB --> AC{Tagihan lunas?}
  AC -- Tidak --> AB
  AC -- Ya --> AD[Admin serah terima]
  AD --> AE[Buat garansi dan QR]
  AE --> AF{Pelanggan mengajukan klaim?}
  AF -- Tidak --> AG([Selesai])
  AF -- Ya --> AH[QR: verifikasi referensi/kontak dan kirim bukti]
  AH --> AI[Admin periksa kelayakan, cakupan, dan riwayat]
  AI --> AJ{Pengecualian goodwill?}
  AJ -- Ya --> AK[Pemilik memberi keputusan]
  AJ -- Tidak --> AL[Admin memberi keputusan dan alasan]
  AK --> AM{Disetujui?}
  AL --> AM
  AM -- Tidak --> AN[Tampilkan alasan penolakan]
  AM -- Ya --> AO[Buat tiket Garansi yang merujuk klaim]
  AN --> AG
  AO --> AG
```

## 3. Sequence pengajuan klaim lewat QR

```mermaid
sequenceDiagram
  autonumber
  actor P as Pelanggan
  participant QR as Portal QR
  participant D as Data Garansi
  actor A as Admin
  actor O as Pemilik
  participant T as Alur Tiket

  P->>QR: Pindai QR invoice
  QR->>P: Minta verifikasi kontak dan referensi
  P->>QR: Kirim kode verifikasi, nomor invoice/garansi
  QR->>D: Cocokkan token, kontak, dan hak akses
  D-->>QR: Ringkasan aman, periode, cakupan
  QR-->>P: Tampilkan ringkasan servis dan status garansi
  P->>QR: Isi tanggal masalah, keluhan, dan bukti
  QR->>D: Simpan klaim berstatus Diajukan
  QR-->>P: Tampilkan nomor klaim
  A->>D: Buka klaim dan periksa tiket/bukti/cakupan
  D-->>A: Tampilkan kelayakan awal dan riwayat
  alt Klaim rutin
    A->>D: Catat keputusan dan alasan
  else Klaim goodwill
    A->>O: Ajukan pengecualian beserta alasan/bukti
    O->>D: Setujui atau tolak; tersimpan di audit
  end
  alt Klaim ditolak
    D-->>QR: Simpan alasan penolakan
    QR-->>P: Tampilkan hasil peninjauan
  else Klaim disetujui
    A->>T: Buat tiket jenis Garansi dengan klaim_garansi_id
    T->>D: Kaitkan tiket baru ke klaim
    D-->>QR: Perbarui status dan nomor tiket lanjutan
    QR-->>P: Tampilkan progres klaim
  end
```

Pemeriksaan masa berlaku hanya bahan tinjauan awal. Keputusan akhir dicatat petugas, tidak disimpulkan otomatis oleh QR.

## 4. Class diagram domain inti

```mermaid
classDiagram
  direction LR
  class Peran { +id; +kode; +nama; +aktif }
  class HakAkses { +id; +kode; +nama; +modul }
  class PeranHakAkses { +id; +peran_id; +hak_akses_id }
  class Pengguna { +id; +peran_id; +nama; +email; +kata_sandi_hash; +aktif }
  class Pelanggan { +id; +nama; +telepon; +email }
  class Perangkat { +id; +pelanggan_id; +kategori_perangkat_id; +merek; +model; +nomor_seri }
  class TiketServis { +id; +nomor_tiket; +pelanggan_id; +perangkat_id; +teknisi_id; +klaim_garansi_id; +status; +prioritas }
  class Diagnosis { +id; +tiket_servis_id; +teknisi_id; +versi; +temuan_pemeriksaan }
  class Estimasi { +id; +tiket_servis_id; +diagnosis_id; +versi; +total; +status }
  class PekerjaanPerbaikan { +id; +tiket_servis_id; +diagnosis_id; +percobaan_ke; +status }
  class PemeriksaanQC { +id; +pekerjaan_perbaikan_id; +template_qc_id; +pemeriksa_id; +hasil }
  class Tagihan { +id; +nomor_invoice; +tiket_servis_id; +estimasi_id; +total; +status_pembayaran }
  class Pembayaran { +id; +tagihan_id; +jumlah; +metode; +status; +dibayar_pada }
  class Garansi { +id; +nomor_garansi; +tiket_servis_id; +tanggal_mulai; +tanggal_berakhir; +status }
  class KlaimGaransi { +id; +nomor_klaim; +garansi_id; +status; +hasil_kelayakan; +alasan_keputusan }
  class PermintaanApproval { +id; +jenis; +peminta_id; +approver_id; +status; +alasan }
  class MutasiStok { +id; +suku_cadang_id; +jenis_mutasi; +jumlah; +terjadi_pada }

  Peran "1" --> "0..*" Pengguna : memberi role
  Peran "1" --> "0..*" PeranHakAkses
  HakAkses "1" --> "0..*" PeranHakAkses
  Pelanggan "1" --> "0..*" Perangkat : memiliki
  Pelanggan "1" --> "0..*" TiketServis : terdaftar pada
  Perangkat "1" --> "0..*" TiketServis : memiliki riwayat
  Pengguna "0..1" --> "0..*" TiketServis : teknisi aktif
  TiketServis "1" --> "0..*" Diagnosis : versi
  Diagnosis "1" --> "0..*" Estimasi : menjadi dasar
  TiketServis "1" --> "0..*" Estimasi : memiliki
  TiketServis "1" --> "0..*" PekerjaanPerbaikan : percobaan
  PekerjaanPerbaikan "1" --> "0..*" PemeriksaanQC : diperiksa
  TiketServis "1" --> "0..1" Tagihan : ditagihkan
  Tagihan "1" --> "0..*" Pembayaran : menerima
  TiketServis "1" --> "0..1" Garansi : menghasilkan setelah handover
  Garansi "1" --> "0..*" KlaimGaransi : menjadi dasar
  KlaimGaransi "0..1" --> "0..1" TiketServis : membuat tiket garansi
  Pengguna "1" --> "0..*" PermintaanApproval : mengajukan
  Pengguna "0..1" --> "0..*" PermintaanApproval : memutuskan
```

Class diagram menunjukkan objek inti, bukan seluruh kolom. Definisi field lengkap ada di LRS. Tidak ada proses persetujuan estimasi pelanggan maupun relasi langsung tiket ke tiket.
