# Logical Record Structure (LRS) SERASI

**Sumber acuan:** [Draf Final Sistem SERASI](Draf-Final-Sistem-SERASI.md), versi 2.0
**Status:** model logis target untuk validasi akademik; belum menjadi DDL produksi atau database yang terhubung ke prototype.

## 1. Konvensi

- Nama tabel dan kolom memakai bahasa Indonesia, huruf kecil, dan `snake_case`.
- Primary key selalu `id`. Foreign key dinamai `<tabel_yang_dirujuk>_id`.
- `UK` = unik; `NN` = wajib diisi; `NULL` = boleh kosong; `CHECK` = aturan nilai.
- Kardinalitas memakai hanya **1:1**, **1:N**, dan **N:M**. Pada FK, `NN` berarti referensi wajib diisi dan `NULL` berarti boleh kosong. Kardinalitas menjelaskan bentuk hubungan, bukan apakah sebuah baris sudah dibuat.
- Tipe data contoh: `BIGINT`, `VARCHAR(n)`, `TEXT`, `BOOLEAN`, `DATE`, `DATETIME`, `DECIMAL(14,2)`.
- Rupiah disimpan sebagai `DECIMAL(14,2)` agar presisi jelas; format `Rp` hanya untuk tampilan.
- Status domain berbeda disimpan terpisah. Label tampilan status menggunakan satu kata.
- Waktu disimpan konsisten dalam UTC pada aplikasi/server dan ditampilkan ke zona `Asia/Jakarta`.
- Penghapusan data transaksi dibatasi; gunakan penonaktifan atau pembatalan dengan alasan.

## 2. Relasi dan kardinalitas

| Relasi | Kardinalitas | Implementasi |
|---|---|---|
| Peran — Pengguna | 1:N | `pengguna.peran_id` |
| Peran — Hak Akses | N:M | Direalisasikan melalui tabel penghubung `peran_hak_akses` (dua relasi 1:N). |
| Pelanggan — Perangkat | 1:N | `perangkat.pelanggan_id` |
| Kategori — Master Servis | 1:N | `jenis_servis.kategori_perangkat_id` nullable untuk jenis umum |
| Pelanggan — Tiket | 1:N | `tiket_servis.pelanggan_id` |
| Perangkat — Tiket | 1:N | `tiket_servis.perangkat_id` |
| Master Servis — Tiket | 1:N | `tiket_servis.jenis_servis_id` nullable untuk kasus khusus |
| Master Servis — Suku Cadang saran | N:1 | `jenis_servis.item_saran_id` nullable; komponen saran tidak otomatis digunakan |
| Pengguna (Teknisi) — Tiket | 1:N | `tiket_servis.teknisi_id` nullable sebelum penugasan. |
| Tiket — Diagnosis | 1:N | Versi diagnosis tersimpan; versi unik per tiket |
| Diagnosis — Estimasi | 1:N | Estimasi merujuk diagnosis sumber |
| Estimasi — Detail Estimasi | 1:N | Setiap baris jasa/komponen tersimpan terpisah |
| Tiket — Aktivitas | 1:N | Kronologi dan perubahan status |
| Tiket — Pekerjaan Perbaikan | 1:N | Satu baris per percobaan |
| Pekerjaan — Pemakaian Suku Cadang | 1:N | Catatan jumlah aktual per komponen |
| Suku Cadang — Mutasi Stok | 1:N | Buku mutasi append-only |
| Tiket — Reservasi Stok | 1:N | Reservasi aktif dibuat setelah estimasi disetujui. |
| Estimasi — Keputusan Pelanggan | 1:0..1 per versi | Disimpan pada kolom keputusan di baris estimasi; tidak memakai tabel keputusan terpisah. |
| Tiket — Draf Notifikasi Pelanggan | 1:N | Jejak pesan; kanal tawk.to belum otomatis pada prototype. |
| Pemasok — Permintaan Pembelian | 1:N | `pemasok_id` nullable sampai pemasok dipilih. |
| Permintaan Pembelian — Detail Pembelian | 1:N | Baris komponen/kuantitas |
| Template QC — Item Template | 1:N | Versi checklist per kategori |
| Jenis Servis — Template QC | N:1 | `jenis_servis.template_qc_id` opsional |
| Pekerjaan — Pemeriksaan QC | 1:N | Setiap inspeksi terkait satu percobaan |
| Pemeriksaan QC — Hasil Item | 1:N | Hasil setiap butir checklist |
| Tiket — Tagihan | 1:1 | Maksimal satu tagihan final per tiket; dibuat setelah QC lolos. |
| Tagihan — Pembayaran | 1:N | Pembayaran dapat dicicil |
| Tiket — Serah Terima | 1:1 | Maksimal satu serah terima final per tiket. |
| Tiket — Garansi | 1:1 | Maksimal satu garansi per tiket; dibuat setelah handover. |
| Garansi — Klaim | 1:N | Riwayat klaim tetap disimpan |
| Klaim — Tiket Garansi Baru | 1:1 | Maksimal satu tiket lanjutan; bukan self-relation tiket |
| Objek Bisnis — Permintaan Approval | 1:N | Setiap approval menunjuk tepat satu tiket, pembelian, atau klaim. |
| Pengguna — Audit | 1:N | `log_audit.pengguna_id` nullable untuk tindakan otomatis sistem. |
## 3. Kamus data

Setiap tabel di bawah menampilkan kolom, tipe, kunci, kewajiban isi, dan aturan penting. `PK` adalah primary key; `FK` adalah foreign key; `UK` adalah nilai unik; `NN` wajib diisi; `NULL` boleh kosong.

### 3.1 Akun dan konfigurasi

#### `peran`

| Field | Tipe | Kunci | Isi | Aturan / referensi |
|---|---|---|---|---|
| `id` | `BIGINT` | PK | — | — |
| `kode` | `VARCHAR(40)` | UK | Wajib | — |
| `nama` | `VARCHAR(80)` | — | Wajib | — |
| `deskripsi` | `TEXT` | — | Opsional | — |
| `dilindungi_sistem` | `BOOLEAN` | — | Wajib | — |
| `aktif` | `BOOLEAN` | — | Wajib | — |

#### `hak_akses`

| Field | Tipe | Kunci | Isi | Aturan / referensi |
|---|---|---|---|---|
| `id` | `BIGINT` | PK | — | — |
| `kode` | `VARCHAR(80)` | UK | Wajib | — |
| `nama` | `VARCHAR(120)` | — | Wajib | — |
| `modul` | `VARCHAR(80)` | — | Wajib | — |
| `deskripsi` | `TEXT` | — | Opsional | — |

#### `peran_hak_akses`

| Field | Tipe | Kunci | Isi | Aturan / referensi |
|---|---|---|---|---|
| `id` | `BIGINT` | PK | — | — |
| `peran_id` | `BIGINT` | FK | Wajib | FK → `peran.id` |
| `hak_akses_id` | `BIGINT` | FK | Wajib | FK → `hak_akses.id` |
| `dibuat_pada` | `DATETIME` | — | Wajib | — |
| — | — | — | — | UK(peran_id, hak_akses_id) |

#### `pengguna`

| Field | Tipe | Kunci | Isi | Aturan / referensi |
|---|---|---|---|---|
| `id` | `BIGINT` | PK | — | — |
| `peran_id` | `BIGINT` | FK | Wajib | FK → `peran.id` |
| `nama` | `VARCHAR(120)` | — | Wajib | — |
| `email` | `VARCHAR(190)` | UK | Wajib | — |
| `kata_sandi_hash` | `VARCHAR(255)` | — | Wajib | — |
| `aktif` | `BOOLEAN` | — | Wajib | — |
| `terakhir_masuk_pada` | `DATETIME` | — | Opsional | — |
| `dibuat_pada` | `DATETIME` | — | Wajib | — |
| `diperbarui_pada` | `DATETIME` | — | Wajib | — |

#### `pengaturan_sistem`

| Field | Tipe | Kunci | Isi | Aturan / referensi |
|---|---|---|---|---|
| `id` | `BIGINT` | PK | — | — |
| `nama_bisnis` | `VARCHAR(160)` | — | Wajib | — |
| `logo_url` | `VARCHAR(500)` | — | Opsional | — |
| `warna_utama` | `CHAR(7)` | — | Opsional | — |
| `warna_aksen` | `CHAR(7)` | — | Opsional | — |
| `alamat` | `VARCHAR(255)` | — | Opsional | — |
| `telepon` | `VARCHAR(30)` | — | Opsional | — |
| `format_nomor_tiket` | `VARCHAR(80)` | — | Wajib | — |
| `ambang_pembelian` | `DECIMAL(14,2)` | — | Opsional | — |
| `ambang_diskon_persen` | `DECIMAL(5,2)` | — | Opsional | — |
| `diperbarui_oleh_id` | `BIGINT` | FK | Wajib | FK → `pengguna.id` |
| `diperbarui_pada` | `DATETIME` | — | Wajib | — |

### 3.2 Pelanggan, perangkat, dan tiket

#### `kategori_perangkat`

| Field | Tipe | Kunci | Isi | Aturan / referensi |
|---|---|---|---|---|
| `id` | `BIGINT` | PK | — | — |
| `kode` | `VARCHAR(40)` | UK | Wajib | — |
| `nama` | `VARCHAR(80)` | UK | Wajib | — |
| `aktif` | `BOOLEAN` | — | Wajib | — |

#### `jenis_servis`

| Field | Tipe | Kunci | Isi | Aturan / referensi |
|---|---|---|---|---|
| `id` | `BIGINT` | PK | — | — |
| `kode` | `VARCHAR(40)` | UK | Wajib | — |
| `nama` | `VARCHAR(140)` | — | Wajib | — |
| `kategori_perangkat_id` | `BIGINT` | FK | Opsional | FK → `kategori_perangkat.id`; NULL untuk jenis umum |
| `tarif_jasa_standar` | `DECIMAL(14,2)` | — | Wajib | CHECK: >= 0 |
| `durasi_standar_jam` | `DECIMAL(6,2)` | — | Wajib | CHECK: > 0 |
| `garansi_standar_hari` | `SMALLINT UNSIGNED` | — | Wajib | CHECK: >= 0 |
| `item_saran_id` | `BIGINT` | FK | Opsional | FK → `suku_cadang.id`; saran bukan pemakaian aktual |
| `template_qc_id` | `BIGINT` | FK | Opsional | FK → `template_qc.id` |
| `aktif` | `BOOLEAN` | — | Wajib | Arsipkan; jangan hapus jika sudah dipakai tiket |
| `dibuat_pada` | `DATETIME` | — | Wajib | — |

#### `pelanggan`

| Field | Tipe | Kunci | Isi | Aturan / referensi |
|---|---|---|---|---|
| `id` | `BIGINT` | PK | — | — |
| `nama` | `VARCHAR(120)` | — | Wajib | — |
| `telepon` | `VARCHAR(30)` | — | Wajib | — |
| `email` | `VARCHAR(190)` | — | Opsional | — |
| `alamat` | `TEXT` | — | Opsional | — |
| `dibuat_pada` | `DATETIME` | — | Wajib | — |
| `diperbarui_pada` | `DATETIME` | — | Wajib | — |
| — | — | — | — | INDEX(telepon), INDEX(email), INDEX(nama) |

#### `perangkat`

| Field | Tipe | Kunci | Isi | Aturan / referensi |
|---|---|---|---|---|
| `id` | `BIGINT` | PK | — | — |
| `pelanggan_id` | `BIGINT` | FK | Wajib | FK → `pelanggan.id` |
| `kategori_perangkat_id` | `BIGINT` | FK | Wajib | FK → `kategori_perangkat.id` |
| `merek` | `VARCHAR(80)` | — | Wajib | — |
| `model` | `VARCHAR(120)` | — | Wajib | — |
| `nomor_seri` | `VARCHAR(120)` | — | Opsional | — |
| `tanggal_pembelian` | `DATE` | — | Opsional | — |
| `catatan` | `TEXT` | — | Opsional | — |
| `dibuat_pada` | `DATETIME` | — | Wajib | — |
| — | — | — | — | UK(kategori_perangkat_id, nomor_seri) bila nomor seri tersedia |

#### `tiket_servis`

| Field | Tipe | Kunci | Isi | Aturan / referensi |
|---|---|---|---|---|
| `id` | `BIGINT` | PK | — | — |
| `nomor_tiket` | `VARCHAR(32)` | UK | Wajib | — |
| `pelanggan_id` | `BIGINT` | FK | Wajib | FK → `pelanggan.id` |
| `perangkat_id` | `BIGINT` | FK | Wajib | FK → `perangkat.id` |
| `teknisi_id` | `BIGINT` | FK | Opsional | FK → `pengguna.id` |
| `jenis_servis_id` | `BIGINT` | FK | Opsional | FK → `jenis_servis.id`; NULL untuk kasus khusus |
| `diterima_oleh_id` | `BIGINT` | FK | Wajib | FK → `pengguna.id` |
| `klaim_garansi_id` | `BIGINT` | FK | Opsional | Unik; FK → `klaim_garansi.id` |
| `jenis_tiket` | `VARCHAR(20)` | — | Wajib | CHECK: Umum, Garansi |
| `status` | `VARCHAR(32)` | — | Wajib | Diterima, Diagnosis, MenungguPersetujuan, EstimasiDitolak, MenungguStok, Perbaikan, QC, Ulang, Siap, Selesai, Batal |
| `prioritas` | `VARCHAR(20)` | — | Wajib | CHECK: Rendah, Normal, Tinggi, Mendesak |
| `keluhan` | `TEXT` | — | Wajib | — |
| `catatan_konsultasi` | `TEXT` | — | Opsional | Catatan persetujuan lisan lingkup awal |
| `persetujuan_lisan` | `BOOLEAN` | — | Wajib | Harus TRUE sebelum intake dibuat |
| `tarif_jasa_snapshot` | `DECIMAL(14,2)` | — | Opsional | Snapshot master saat intake/estimasi |
| `durasi_snapshot_jam` | `DECIMAL(6,2)` | — | Opsional | Snapshot master; dapat diperbarui setelah diagnosis |
| `garansi_snapshot_hari` | `SMALLINT UNSIGNED` | — | Opsional | Snapshot jenis servis untuk handover |
| `kondisi_saat_diterima` | `TEXT` | — | Wajib | — |
| `aksesori_diterima` | `TEXT` | — | Opsional | — |
| `tanggal_diterima` | `DATETIME` | — | Wajib | — |
| `target_selesai` | `DATE` | — | Opsional | — |
| `dibuat_pada` | `DATETIME` | — | Wajib | — |
| `diperbarui_pada` | `DATETIME` | — | Wajib | — |
| — | — | — | — | CHECK(pelanggan_id cocok dengan pemilik perangkat_id) |
| — | — | — | — | CHECK(jenis_tiket = Garansi tepat bila klaim_garansi_id terisi) |

#### `lampiran_tiket`

| Field | Tipe | Kunci | Isi | Aturan / referensi |
|---|---|---|---|---|
| `id` | `BIGINT` | PK | — | — |
| `tiket_servis_id` | `BIGINT` | FK | Wajib | FK → `tiket_servis.id` |
| `tahap` | `VARCHAR(24)` | — | Wajib | CHECK: Intake, Diagnosis, Perbaikan, QC, Handover |
| `nama_file` | `VARCHAR(255)` | — | Wajib | — |
| `lokasi_file` | `VARCHAR(500)` | — | Wajib | — |
| `mime_type` | `VARCHAR(120)` | — | Wajib | — |
| `ukuran_byte` | `BIGINT` | — | Wajib | CHECK: ukuran_byte > 0 |
| `keterangan` | `VARCHAR(255)` | — | Opsional | — |
| `diunggah_oleh_id` | `BIGINT` | FK | Wajib | FK → `pengguna.id` |
| `diunggah_pada` | `DATETIME` | — | Wajib | — |

### 3.3 Diagnosis dan estimasi

#### `diagnosis`

| Field | Tipe | Kunci | Isi | Aturan / referensi |
|---|---|---|---|---|
| `id` | `BIGINT` | PK | — | — |
| `tiket_servis_id` | `BIGINT` | FK | Wajib | FK → `tiket_servis.id` |
| `teknisi_id` | `BIGINT` | FK | Wajib | FK → `pengguna.id` |
| `versi` | `SMALLINT` | — | Wajib | CHECK: versi > 0 |
| `dugaan_penyebab` | `TEXT` | — | Wajib | — |
| `temuan_pemeriksaan` | `TEXT` | — | Wajib | — |
| `saran_perbaikan` | `TEXT` | — | Wajib | — |
| `estimasi_durasi_jam` | `DECIMAL(6,2)` | — | Opsional | — |
| `dibuat_pada` | `DATETIME` | — | Wajib | — |
| — | — | — | — | UK(tiket_servis_id, versi) |

#### `estimasi`

| Field | Tipe | Kunci | Isi | Aturan / referensi |
|---|---|---|---|---|
| `id` | `BIGINT` | PK | — | — |
| `tiket_servis_id` | `BIGINT` | FK | Wajib | FK → `tiket_servis.id` |
| `diagnosis_id` | `BIGINT` | FK | Wajib | FK → `diagnosis.id` |
| `versi` | `SMALLINT` | — | Wajib | CHECK: versi > 0 |
| `biaya_jasa` | `DECIMAL(14,2)` | — | Wajib | CHECK: biaya_jasa >= 0 |
| `biaya_lain` | `DECIMAL(14,2)` | — | Wajib | CHECK: biaya_lain >= 0 |
| `total` | `DECIMAL(14,2)` | — | Wajib | CHECK: total >= 0 |
| `durasi_estimasi_jam` | `DECIMAL(6,2)` | — | Opsional | — |
| `target_selesai` | `DATE` | — | Opsional | — |
| `syarat_ketentuan` | `TEXT` | — | Opsional | — |
| `status` | `VARCHAR(16)` | — | Wajib | CHECK: Draf, Terbit, Revisi, Batal |
| `keputusan_pelanggan` | `VARCHAR(16)` | — | Wajib | CHECK: Menunggu, Disetujui, Ditolak; terpisah dari status dokumen |
| `metode_keputusan` | `VARCHAR(24)` | — | Opsional | CHECK: Portal, Manual; manual perlu bukti/aktivitas |
| `diputuskan_pada` | `DATETIME` | — | Opsional | Waktu keputusan per versi |
| `alasan_keputusan` | `TEXT` | — | Opsional | Wajib jika estimasi ditolak |
| `diterbitkan_oleh_id` | `BIGINT` | FK | Wajib | FK → `pengguna.id` |
| `diterbitkan_pada` | `DATETIME` | — | Wajib | — |
| — | — | — | — | UK(tiket_servis_id, versi) |

#### `detail_estimasi`

| Field | Tipe | Kunci | Isi | Aturan / referensi |
|---|---|---|---|---|
| `id` | `BIGINT` | PK | — | — |
| `estimasi_id` | `BIGINT` | FK | Wajib | FK → `estimasi.id` |
| `suku_cadang_id` | `BIGINT` | FK | Opsional | FK → `suku_cadang.id` |
| `deskripsi` | `VARCHAR(180)` | — | Wajib | — |
| `jumlah` | `DECIMAL(10,2)` | — | Wajib | CHECK: jumlah > 0 |
| `harga_satuan` | `DECIMAL(14,2)` | — | Wajib | CHECK: harga_satuan >= 0 |
| `subtotal` | `DECIMAL(14,2)` | — | Wajib | CHECK: subtotal >= 0 |

#### `aktivitas_tiket`

| Field | Tipe | Kunci | Isi | Aturan / referensi |
|---|---|---|---|---|
| `id` | `BIGINT` | PK | — | — |
| `tiket_servis_id` | `BIGINT` | FK | Wajib | FK → `tiket_servis.id` |
| `pelaku_id` | `BIGINT` | FK | Opsional | FK → `pengguna.id` |
| `status_sebelum` | `VARCHAR(20)` | — | Opsional | — |
| `status_sesudah` | `VARCHAR(20)` | — | Opsional | — |
| `deskripsi` | `TEXT` | — | Wajib | — |
| `visibilitas` | `VARCHAR(16)` | — | Wajib | CHECK: Internal, Pelanggan |
| `terjadi_pada` | `DATETIME` | — | Wajib | — |

### 3.4 Suku cadang dan pekerjaan

#### `suku_cadang`

| Field | Tipe | Kunci | Isi | Aturan / referensi |
|---|---|---|---|---|
| `id` | `BIGINT` | PK | — | — |
| `kode_suku_cadang` | `VARCHAR(50)` | UK | Wajib | — |
| `nama` | `VARCHAR(140)` | — | Wajib | — |
| `kategori` | `VARCHAR(80)` | — | Opsional | — |
| `kompatibilitas` | `TEXT` | — | Opsional | — |
| `satuan` | `VARCHAR(24)` | — | Wajib | — |
| `harga_pokok` | `DECIMAL(14,2)` | — | Wajib | CHECK: harga_pokok >= 0 |
| `harga_estimasi` | `DECIMAL(14,2)` | — | Wajib | CHECK: harga_estimasi >= 0 |
| `stok_fisik` | `DECIMAL(10,2)` | — | Wajib | Saldo/cached value; mutasi menjadi sumber jejak |
| `stok_dipesan` | `DECIMAL(10,2)` | — | Wajib | Reservasi aktif; tidak melebihi saldo fisik |
| `stok_minimum` | `DECIMAL(10,2)` | — | Wajib | CHECK: stok_minimum >= 0 |
| `aktif` | `BOOLEAN` | — | Wajib | — |

#### `pemasok`

| Field | Tipe | Kunci | Isi | Aturan / referensi |
|---|---|---|---|---|
| `id` | `BIGINT` | PK | — | — |
| `nama` | `VARCHAR(140)` | — | Wajib | — |
| `telepon` | `VARCHAR(30)` | — | Opsional | — |
| `email` | `VARCHAR(190)` | — | Opsional | — |
| `alamat` | `TEXT` | — | Opsional | — |
| `aktif` | `BOOLEAN` | — | Wajib | — |

#### `permintaan_pembelian`

| Field | Tipe | Kunci | Isi | Aturan / referensi |
|---|---|---|---|---|
| `id` | `BIGINT` | PK | — | — |
| `nomor_permintaan` | `VARCHAR(32)` | UK | Wajib | — |
| `pemasok_id` | `BIGINT` | FK | Opsional | FK → `pemasok.id` |
| `tiket_servis_id` | `BIGINT` | FK | Opsional | FK → `tiket_servis.id` |
| `peminta_id` | `BIGINT` | FK | Wajib | FK → `pengguna.id` |
| `status` | `VARCHAR(16)` | — | Wajib | CHECK: Diajukan, Disetujui, Ditolak, Dipesan, Diterima, Batal |
| `alasan` | `TEXT` | — | Wajib | — |
| `perkiraan_tiba` | `DATE` | — | Opsional | — |
| `diajukan_pada` | `DATETIME` | — | Wajib | — |
| `diterima_pada` | `DATETIME` | — | Opsional | — |

#### `detail_permintaan_pembelian`

| Field | Tipe | Kunci | Isi | Aturan / referensi |
|---|---|---|---|---|
| `id` | `BIGINT` | PK | — | — |
| `permintaan_pembelian_id` | `BIGINT` | FK | Wajib | FK → `permintaan_pembelian.id` |
| `suku_cadang_id` | `BIGINT` | FK | Wajib | FK → `suku_cadang.id` |
| `jumlah_diminta` | `DECIMAL(10,2)` | — | Wajib | CHECK: jumlah_diminta > 0 |
| `harga_perkiraan` | `DECIMAL(14,2)` | — | Wajib | CHECK: harga_perkiraan >= 0 |
| `jumlah_diterima` | `DECIMAL(10,2)` | — | Wajib | CHECK: jumlah_diterima >= 0 |

#### `pekerjaan_perbaikan`

| Field | Tipe | Kunci | Isi | Aturan / referensi |
|---|---|---|---|---|
| `id` | `BIGINT` | PK | — | — |
| `tiket_servis_id` | `BIGINT` | FK | Wajib | FK → `tiket_servis.id` |
| `diagnosis_id` | `BIGINT` | FK | Wajib | FK → `diagnosis.id` |
| `teknisi_id` | `BIGINT` | FK | Wajib | FK → `pengguna.id` |
| `percobaan_ke` | `SMALLINT` | — | Wajib | CHECK: percobaan_ke > 0 |
| `status` | `VARCHAR(16)` | — | Wajib | CHECK: Dikerjakan, DikirimQC, Selesai, Ulang |
| `catatan_internal` | `TEXT` | — | Opsional | — |
| `dimulai_pada` | `DATETIME` | — | Opsional | — |
| `selesai_pada` | `DATETIME` | — | Opsional | — |
| — | — | — | — | UK(tiket_servis_id, percobaan_ke) |

#### `pemakaian_suku_cadang`

| Field | Tipe | Kunci | Isi | Aturan / referensi |
|---|---|---|---|---|
| `id` | `BIGINT` | PK | — | — |
| `pekerjaan_perbaikan_id` | `BIGINT` | FK | Wajib | FK → `pekerjaan_perbaikan.id` |
| `suku_cadang_id` | `BIGINT` | FK | Wajib | FK → `suku_cadang.id` |
| `jumlah` | `DECIMAL(10,2)` | — | Wajib | CHECK: jumlah > 0 |
| `status` | `VARCHAR(16)` | — | Wajib | CHECK: Dialokasikan, Dipakai, Dilepas, Diretur |
| `dicatat_oleh_id` | `BIGINT` | FK | Wajib | FK → `pengguna.id` |
| `dicatat_pada` | `DATETIME` | — | Wajib | — |

#### `mutasi_stok`

| Field | Tipe | Kunci | Isi | Aturan / referensi |
|---|---|---|---|---|
| `id` | `BIGINT` | PK | — | — |
| `suku_cadang_id` | `BIGINT` | FK | Wajib | FK → `suku_cadang.id` |
| `permintaan_pembelian_id` | `BIGINT` | FK | Opsional | FK → `permintaan_pembelian.id` |
| `pekerjaan_perbaikan_id` | `BIGINT` | FK | Opsional | FK → `pekerjaan_perbaikan.id` |
| `tiket_servis_id` | `BIGINT` | FK | Opsional | FK → `tiket_servis.id`; reservasi/retur |
| `jenis_mutasi` | `VARCHAR(16)` | — | Wajib | CHECK: Masuk, Alokasi, Pakai, Lepas, Retur, Koreksi |
| `jumlah` | `DECIMAL(10,2)` | — | Wajib | CHECK: jumlah > 0 |
| `alasan` | `TEXT` | — | Wajib | — |
| `pelaku_id` | `BIGINT` | FK | Wajib | FK → `pengguna.id` |
| `terjadi_pada` | `DATETIME` | — | Wajib | — |

#### `reservasi_stok`

| Field | Tipe | Kunci | Isi | Aturan / referensi |
|---|---|---|---|---|
| `id` | `BIGINT` | PK | — | — |
| `tiket_servis_id` | `BIGINT` | FK | Wajib | FK → `tiket_servis.id` |
| `suku_cadang_id` | `BIGINT` | FK | Wajib | FK → `suku_cadang.id` |
| `jumlah` | `DECIMAL(10,2)` | — | Wajib | CHECK: jumlah > 0 |
| `status` | `VARCHAR(16)` | — | Wajib | CHECK: Aktif, Dipakai, Dilepas, Diretur |
| `direservasi_oleh_id` | `BIGINT` | FK | Wajib | FK → `pengguna.id` |
| `direservasi_pada` | `DATETIME` | — | Wajib | Hanya sesudah estimasi disetujui |
| `ditutup_pada` | `DATETIME` | — | Opsional | — |

### 3.5 Pemeriksaan kualitas

#### `template_qc`

| Field | Tipe | Kunci | Isi | Aturan / referensi |
|---|---|---|---|---|
| `id` | `BIGINT` | PK | — | — |
| `kategori_perangkat_id` | `BIGINT` | FK | Wajib | FK → `kategori_perangkat.id` |
| `nama` | `VARCHAR(120)` | — | Wajib | — |
| `versi` | `SMALLINT` | — | Wajib | CHECK: versi > 0 |
| `aktif` | `BOOLEAN` | — | Wajib | — |
| `dibuat_oleh_id` | `BIGINT` | FK | Wajib | FK → `pengguna.id` |
| `dibuat_pada` | `DATETIME` | — | Wajib | — |
| — | — | — | — | UK(kategori_perangkat_id, nama, versi) |

#### `item_template_qc`

| Field | Tipe | Kunci | Isi | Aturan / referensi |
|---|---|---|---|---|
| `id` | `BIGINT` | PK | — | — |
| `template_qc_id` | `BIGINT` | FK | Wajib | FK → `template_qc.id` |
| `nama_pemeriksaan` | `VARCHAR(160)` | — | Wajib | — |
| `wajib` | `BOOLEAN` | — | Wajib | — |
| `perlu_bukti` | `BOOLEAN` | — | Wajib | — |
| `urutan` | `SMALLINT` | — | Wajib | — |
| `aktif` | `BOOLEAN` | — | Wajib | — |

#### `pemeriksaan_qc`

| Field | Tipe | Kunci | Isi | Aturan / referensi |
|---|---|---|---|---|
| `id` | `BIGINT` | PK | — | — |
| `pekerjaan_perbaikan_id` | `BIGINT` | FK | Wajib | FK → `pekerjaan_perbaikan.id` |
| `template_qc_id` | `BIGINT` | FK | Wajib | FK → `template_qc.id` |
| `pemeriksa_id` | `BIGINT` | FK | Wajib | FK → `pengguna.id` |
| `hasil` | `VARCHAR(12)` | — | Wajib | CHECK: Antre, Lolos, Gagal |
| `catatan` | `TEXT` | — | Opsional | — |
| `diperiksa_pada` | `DATETIME` | — | Wajib | — |

#### `hasil_pemeriksaan_qc`

| Field | Tipe | Kunci | Isi | Aturan / referensi |
|---|---|---|---|---|
| `id` | `BIGINT` | PK | — | — |
| `pemeriksaan_qc_id` | `BIGINT` | FK | Wajib | FK → `pemeriksaan_qc.id` |
| `item_template_qc_id` | `BIGINT` | FK | Wajib | FK → `item_template_qc.id` |
| `hasil` | `VARCHAR(12)` | — | Wajib | CHECK: Lolos, Gagal, Lewati |
| `catatan` | `TEXT` | — | Opsional | — |
| `lokasi_bukti` | `VARCHAR(500)` | — | Opsional | — |
| — | — | — | — | UK(pemeriksaan_qc_id, item_template_qc_id) |

### 3.6 Tagihan dan garansi

#### `tagihan`

| Field | Tipe | Kunci | Isi | Aturan / referensi |
|---|---|---|---|---|
| `id` | `BIGINT` | PK | — | — |
| `nomor_invoice` | `VARCHAR(32)` | UK | Wajib | — |
| `tiket_servis_id` | `BIGINT` | FK | Wajib | Unik; FK → `tiket_servis.id` |
| `estimasi_id` | `BIGINT` | FK | Wajib | Unik; FK → `estimasi.id` |
| `total` | `DECIMAL(14,2)` | — | Wajib | CHECK: total >= 0 |
| `status_pembayaran` | `VARCHAR(12)` | — | Wajib | CHECK: Belum, Sebagian, Lunas |
| `token_qr_hash` | `VARCHAR(255)` | UK | Wajib | — |
| `token_kedaluwarsa_pada` | `DATETIME` | — | Opsional | — |
| `dibuat_oleh_id` | `BIGINT` | FK | Wajib | FK → `pengguna.id` |
| `dibuat_pada` | `DATETIME` | — | Wajib | — |

#### `pembayaran`

| Field | Tipe | Kunci | Isi | Aturan / referensi |
|---|---|---|---|---|
| `id` | `BIGINT` | PK | — | — |
| `tagihan_id` | `BIGINT` | FK | Wajib | FK → `tagihan.id` |
| `dicatat_oleh_id` | `BIGINT` | FK | Wajib | FK → `pengguna.id` |
| `metode` | `VARCHAR(20)` | — | Wajib | CHECK: Tunai, Transfer, QRIS, Kartu, Lainnya |
| `jumlah` | `DECIMAL(14,2)` | — | Wajib | CHECK: jumlah > 0 |
| `nomor_referensi` | `VARCHAR(100)` | — | Opsional | — |
| `status` | `VARCHAR(12)` | — | Wajib | CHECK: Berhasil, Batal |
| `dibayar_pada` | `DATETIME` | — | Wajib | — |

#### `serah_terima`

| Field | Tipe | Kunci | Isi | Aturan / referensi |
|---|---|---|---|---|
| `id` | `BIGINT` | PK | — | — |
| `tiket_servis_id` | `BIGINT` | FK | Wajib | Unik; FK → `tiket_servis.id` |
| `diserahkan_oleh_id` | `BIGINT` | FK | Wajib | FK → `pengguna.id` |
| `nama_penerima` | `VARCHAR(120)` | — | Wajib | — |
| `pengakuan` | `TEXT` | — | Wajib | — |
| `diserahkan_pada` | `DATETIME` | — | Wajib | — |

#### `garansi`

| Field | Tipe | Kunci | Isi | Aturan / referensi |
|---|---|---|---|---|
| `id` | `BIGINT` | PK | — | — |
| `nomor_garansi` | `VARCHAR(32)` | UK | Wajib | — |
| `tiket_servis_id` | `BIGINT` | FK | Wajib | Unik; FK → `tiket_servis.id` |
| `tanggal_mulai` | `DATE` | — | Wajib | — |
| `tanggal_berakhir` | `DATE` | — | Wajib | — |
| `cakupan` | `TEXT` | — | Wajib | — |
| `status` | `VARCHAR(16)` | — | Wajib | CHECK: Aktif, Kedaluwarsa, Dicabut |
| `dibuat_pada` | `DATETIME` | — | Wajib | — |

#### `klaim_garansi`

| Field | Tipe | Kunci | Isi | Aturan / referensi |
|---|---|---|---|---|
| `id` | `BIGINT` | PK | — | — |
| `nomor_klaim` | `VARCHAR(32)` | UK | Wajib | — |
| `garansi_id` | `BIGINT` | FK | Wajib | FK → `garansi.id` |
| `nama_pelapor` | `VARCHAR(120)` | — | Wajib | — |
| `telepon_pelapor` | `VARCHAR(30)` | — | Wajib | — |
| `isu_yang_dilaporkan` | `TEXT` | — | Wajib | — |
| `tanggal_masalah` | `DATE` | — | Wajib | — |
| `hasil_kelayakan` | `VARCHAR(12)` | — | Wajib | CHECK: Layak, DiLuar, Tinjau |
| `status` | `VARCHAR(16)` | — | Wajib | CHECK: Diajukan, Ditinjau, Disetujui, Ditolak, Dikerjakan, Selesai |
| `peninjau_id` | `BIGINT` | FK | Opsional | FK → `pengguna.id` |
| `alasan_keputusan` | `TEXT` | — | Opsional | — |
| `diajukan_pada` | `DATETIME` | — | Wajib | — |
| `diputuskan_pada` | `DATETIME` | — | Opsional | — |

#### `lampiran_klaim`

| Field | Tipe | Kunci | Isi | Aturan / referensi |
|---|---|---|---|---|
| `id` | `BIGINT` | PK | — | — |
| `klaim_garansi_id` | `BIGINT` | FK | Wajib | FK → `klaim_garansi.id` |
| `nama_file` | `VARCHAR(255)` | — | Wajib | — |
| `lokasi_file` | `VARCHAR(500)` | — | Wajib | — |
| `mime_type` | `VARCHAR(120)` | — | Wajib | — |
| `ukuran_byte` | `BIGINT` | — | Wajib | CHECK: ukuran_byte > 0 |
| `diunggah_pada` | `DATETIME` | — | Wajib | — |

#### `notifikasi_pelanggan`

| Field | Tipe | Kunci | Isi | Aturan / referensi |
|---|---|---|---|---|
| `id` | `BIGINT` | PK | — | — |
| `dibuat_oleh_id` | `BIGINT` | FK | Opsional | FK → `pengguna.id`; NULL bila dibuat otomatis |
| `tiket_servis_id` | `BIGINT` | FK | Opsional | FK → `tiket_servis.id` |
| `klaim_garansi_id` | `BIGINT` | FK | Opsional | FK → `klaim_garansi.id` |
| `jenis_pesan` | `VARCHAR(32)` | — | Wajib | Estimasi, Status, SiapDiambil, Klaim |
| `kanal` | `VARCHAR(24)` | — | Wajib | ManualTawkTo, Email, WhatsApp |
| `isi_pesan` | `TEXT` | — | Wajib | — |
| `status` | `VARCHAR(16)` | — | Wajib | Draf, Disalin, Terkirim, Gagal |
| `dibuat_pada` | `DATETIME` | — | Wajib | — |
| `terkirim_pada` | `DATETIME` | — | Opsional | Hanya terisi saat integrasi kanal tersedia |

### 3.7 Persetujuan dan audit

#### `permintaan_approval`

| Field | Tipe | Kunci | Isi | Aturan / referensi |
|---|---|---|---|---|
| `id` | `BIGINT` | PK | — | — |
| `jenis` | `VARCHAR(24)` | — | Wajib | CHECK: Pembelian, Diskon, Refund, KoreksiStok, KlaimGoodwill, Lainnya |
| `tiket_servis_id` | `BIGINT` | FK | Opsional | FK → `tiket_servis.id` |
| `permintaan_pembelian_id` | `BIGINT` | FK | Opsional | FK → `permintaan_pembelian.id` |
| `klaim_garansi_id` | `BIGINT` | FK | Opsional | FK → `klaim_garansi.id` |
| `peminta_id` | `BIGINT` | FK | Wajib | FK → `pengguna.id` |
| `approver_id` | `BIGINT` | FK | Opsional | FK → `pengguna.id` |
| `nilai_dampak` | `DECIMAL(14,2)` | — | Opsional | — |
| `alasan` | `TEXT` | — | Wajib | — |
| `bukti_url` | `VARCHAR(500)` | — | Opsional | — |
| `status` | `VARCHAR(16)` | — | Wajib | CHECK: Diajukan, Disetujui, Ditolak, Dijalankan, Dibatalkan |
| `diajukan_pada` | `DATETIME` | — | Wajib | — |
| `diputuskan_pada` | `DATETIME` | — | Opsional | — |
| `alasan_keputusan` | `TEXT` | — | Opsional | — |
| — | — | — | — | CHECK(tepat satu dari tiket_servis_id, permintaan_pembelian_id, klaim_garansi_id terisi) |
| — | — | — | — | CHECK(approver_id IS NULL OR approver_id <> peminta_id) |

#### `log_audit`

| Field | Tipe | Kunci | Isi | Aturan / referensi |
|---|---|---|---|---|
| `id` | `BIGINT` | PK | — | — |
| `pengguna_id` | `BIGINT` | FK | Opsional | FK → `pengguna.id` |
| `aksi` | `VARCHAR(80)` | — | Wajib | — |
| `modul` | `VARCHAR(80)` | — | Wajib | — |
| `nama_entitas` | `VARCHAR(80)` | — | Wajib | — |
| `entitas_id` | `BIGINT` | — | Wajib | — |
| `nilai_sebelum` | `TEXT` | — | Opsional | — |
| `nilai_sesudah` | `TEXT` | — | Opsional | — |
| `alasan` | `TEXT` | — | Opsional | — |
| `terjadi_pada` | `DATETIME` | — | Wajib | — |

### Catatan implementasi

- `pengaturan_sistem` berisi satu konfigurasi untuk satu instalasi bisnis; bukan tabel tenant multi-bisnis.
- Pencarian pelanggan memakai indeks. Admin meninjau kandidat sebelum membuat pelanggan baru; nama/telepon tidak dipaksa unik.
- Keputusan pelanggan disimpan per versi estimasi. Persetujuan lisan saat intake tidak menggantikan keputusan atas harga/komponen hasil diagnosis.
- Perbaikan dan reservasi komponen hanya dibuka setelah estimasi disetujui.
- Stok tersedia dihitung dari saldo fisik dikurangi reservasi aktif; setiap perubahan kuantitas menghasilkan mutasi beralasan.
- Tarif, durasi, cakupan, dan garansi master disalin menjadi snapshot pada estimasi/tiket agar perubahan master tidak mengubah riwayat.
- Prototype menyimpan reservasi dan pesan di browser lokal; LRS menjabarkan tabel target backend yang ternormalisasi.
- Template QC berversi agar hasil lama tetap dapat ditafsirkan saat checklist diperbarui.
- Tiket garansi baru mengisi `tiket_servis.klaim_garansi_id`; tabel tiket tidak memiliki FK ke tiket lain.

## 4. Catatan normalisasi dan aturan integritas

1. Data pelanggan, perangkat, kategori, pengguna, dan role berdiri sendiri agar tidak berulang pada setiap tiket.
2. Satu perangkat dapat memiliki banyak tiket sepanjang riwayat servis.
3. `tiket_servis.pelanggan_id` wajib cocok dengan pemilik `perangkat_id`; validasi ini dilakukan sebagai constraint komposit atau transaksi aplikasi agar dua FK tidak menunjuk pelanggan berbeda.
4. Jika `jenis_servis = Garansi`, `klaim_garansi_id` wajib terisi; jika `jenis_servis = Umum`, kolom itu harus NULL.
5. Diagnosis dan estimasi berversi; nilai lama tidak ditimpa saat lingkup berubah.
6. Baris rincian estimasi, pembelian, pemakaian suku cadang, hasil QC, pembayaran, mutasi stok, lampiran, aktivitas, dan approval dipisahkan karena masing-masing dapat berulang.
7. Hubungan many-to-many Peran–Hak Akses diselesaikan oleh `peran_hak_akses`.
8. Hasil kelayakan garansi tidak otomatis menjadi keputusan klaim. Keduanya dipisahkan menjadi `hasil_kelayakan` dan `status`.
9. `status_pembayaran` harus konsisten dengan total pembayaran berstatus `Berhasil`; perubahan pembayaran memicu penghitungan ulang.
10. Handover memerlukan hasil QC terbaru `Lolos`, `status_pembayaran = Lunas`, dan belum ada serah terima untuk tiket itu.
11. Garansi hanya dibuat pada transaksi serah terima berhasil. Nomor invoice, tiket, dan garansi unik.
12. Jangan membuat relasi `tiket_servis` ke `tiket_servis` hanya untuk menandai servis lanjutan. Hubungkan tiket garansi ke `klaim_garansi`.
13. Penghapusan pengguna/kategori/suku cadang yang pernah dipakai diganti dengan `aktif = false`; transaksi historis tetap dapat dibaca.

## 5. Asumsi akademik

Nomor bisnis dapat berbentuk `SER-YYYY-NNN`. Semua timestamp disimpan konsisten; tarif pajak belum dimodelkan karena belum menjadi kebutuhan yang disepakati. Satu tiket memiliki satu invoice final; jika kelak perlu invoice revisi atau refund parsial, tambahkan versi dokumen/nota kredit tanpa mengubah riwayat pembayaran.
