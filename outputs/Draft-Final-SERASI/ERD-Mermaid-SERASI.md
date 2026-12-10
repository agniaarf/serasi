# ERD Relasional SERASI End-to-End (Mermaid)

Versi 2.0 menyelaraskan master servis, persetujuan estimasi pelanggan, reservasi/mutasi stok, QC, pembayaran, serah terima, dan garansi. Ini model target backend, bukan skema yang saat ini dipakai aplikasi: prototype masih menyimpan data di `localStorage`. Relasi konseptual Peran–Hak Akses adalah N:M dan direalisasikan tabel penghubung.

```mermaid
erDiagram
peran ||--o{ peran_hak_akses : "1:N menghubungkan hak akses"
hak_akses ||--o{ peran_hak_akses : "1:N dicatat pada pemetaan"
peran ||--o{ pengguna : "1:N menetapkan role"
pengguna ||--o{ pengaturan_sistem : "1:N memperbarui konfigurasi"
pelanggan ||--o{ perangkat : "1:N memiliki perangkat"
kategori_perangkat ||--o{ perangkat : "1:N mengategorikan"
kategori_perangkat o|--o{ jenis_servis : "1:N menjadi kategori acuan"
template_qc o|--o{ jenis_servis : "1:N menjadi checklist default"
suku_cadang o|--o{ jenis_servis : "1:N menjadi komponen saran"
pelanggan ||--o{ tiket_servis : "1:N memiliki tiket"
perangkat ||--o{ tiket_servis : "1:N diservis melalui tiket"
jenis_servis o|--o{ tiket_servis : "1:N dipilih pada intake"
pengguna o|--o{ tiket_servis : "1:N ditugaskan sebagai teknisi"
pengguna ||--o{ tiket_servis : "1:N menerima perangkat"
klaim_garansi o|--o| tiket_servis : "1:1 menghasilkan tiket garansi"
tiket_servis ||--o{ lampiran_tiket : "1:N memiliki lampiran"
pengguna ||--o{ lampiran_tiket : "1:N mengunggah lampiran"
tiket_servis ||--o{ diagnosis : "1:N memiliki diagnosis"
pengguna ||--o{ diagnosis : "1:N mencatat diagnosis"
tiket_servis ||--o{ estimasi : "1:N memiliki estimasi"
diagnosis ||--o{ estimasi : "1:N menjadi dasar estimasi"
pengguna ||--o{ estimasi : "1:N menerbitkan estimasi"
estimasi ||--o{ detail_estimasi : "1:N memiliki rincian"
suku_cadang o|--o{ detail_estimasi : "1:N menjadi item estimasi"
tiket_servis ||--o{ aktivitas_tiket : "1:N memiliki kronologi"
pengguna o|--o{ aktivitas_tiket : "1:N melakukan aktivitas"
pemasok o|--o{ permintaan_pembelian : "1:N memasok pesanan"
tiket_servis o|--o{ permintaan_pembelian : "1:N membutuhkan komponen"
pengguna ||--o{ permintaan_pembelian : "1:N mengajukan pembelian"
permintaan_pembelian ||--o{ detail_permintaan_pembelian : "1:N memiliki rincian"
suku_cadang ||--o{ detail_permintaan_pembelian : "1:N dipesan pada rincian"
tiket_servis ||--o{ pekerjaan_perbaikan : "1:N memiliki percobaan"
diagnosis ||--o{ pekerjaan_perbaikan : "1:N menjadi acuan pekerjaan"
pengguna ||--o{ pekerjaan_perbaikan : "1:N mengerjakan perbaikan"
pekerjaan_perbaikan ||--o{ pemakaian_suku_cadang : "1:N mencatat pemakaian"
suku_cadang ||--o{ pemakaian_suku_cadang : "1:N digunakan pada pekerjaan"
pengguna ||--o{ pemakaian_suku_cadang : "1:N mencatat pemakaian"
suku_cadang ||--o{ mutasi_stok : "1:N memiliki mutasi"
tiket_servis o|--o{ mutasi_stok : "1:N memiliki reservasi/retur"
tiket_servis o|--o{ reservasi_stok : "1:N memesan stok setelah setuju"
suku_cadang ||--o{ reservasi_stok : "1:N dicadangkan"
permintaan_pembelian o|--o{ mutasi_stok : "1:N mencatat barang masuk"
pekerjaan_perbaikan o|--o{ mutasi_stok : "1:N mencatat perubahan stok"
pengguna ||--o{ mutasi_stok : "1:N mencatat mutasi"
kategori_perangkat ||--o{ template_qc : "1:N memiliki checklist"
pengguna ||--o{ template_qc : "1:N menyusun checklist"
template_qc ||--o{ item_template_qc : "1:N memuat butir uji"
pekerjaan_perbaikan ||--o{ pemeriksaan_qc : "1:N menjalani pemeriksaan"
template_qc ||--o{ pemeriksaan_qc : "1:N menjadi acuan QC"
pengguna ||--o{ pemeriksaan_qc : "1:N memeriksa perangkat"
pemeriksaan_qc ||--o{ hasil_pemeriksaan_qc : "1:N memiliki hasil uji"
item_template_qc ||--o{ hasil_pemeriksaan_qc : "1:N mendapat hasil"
tiket_servis ||--o| tagihan : "1:1 memiliki tagihan"
estimasi ||--o| tagihan : "1:1 menjadi dasar tagihan"
pengguna ||--o{ tagihan : "1:N menerbitkan tagihan"
tagihan ||--o{ pembayaran : "1:N menerima pembayaran"
pengguna ||--o{ pembayaran : "1:N mencatat pembayaran"
tiket_servis ||--o| serah_terima : "1:1 memiliki serah terima"
pengguna ||--o{ serah_terima : "1:N melakukan serah terima"
tiket_servis ||--o| garansi : "1:1 menghasilkan garansi"
garansi ||--o{ klaim_garansi : "1:N menjadi dasar klaim"
pengguna o|--o{ notifikasi_pelanggan : "1:N menyusun draf pesan"
tiket_servis o|--o{ notifikasi_pelanggan : "1:N memiliki pesan status"
klaim_garansi o|--o{ notifikasi_pelanggan : "1:N memiliki pesan klaim"
pengguna o|--o{ klaim_garansi : "1:N meninjau klaim"
klaim_garansi ||--o{ lampiran_klaim : "1:N memiliki bukti klaim"
tiket_servis o|--o{ permintaan_approval : "1:N memerlukan pengecualian"
permintaan_pembelian o|--o{ permintaan_approval : "1:N memerlukan keputusan"
klaim_garansi o|--o{ permintaan_approval : "1:N memerlukan keputusan"
pengguna ||--o{ permintaan_approval : "1:N mengajukan permintaan"
pengguna o|--o{ permintaan_approval : "1:N memutuskan permintaan"
pengguna o|--o{ log_audit : "1:N tercatat pada audit"

    PERAN {
        BIGINT id PK
        VARCHAR kode UK
        VARCHAR nama
        TEXT deskripsi "boleh kosong"
        BOOLEAN dilindungi_sistem
        BOOLEAN aktif
    }
    HAK_AKSES {
        BIGINT id PK
        VARCHAR kode UK
        VARCHAR nama
        VARCHAR modul
        TEXT deskripsi "boleh kosong"
    }
    PERAN_HAK_AKSES {
        BIGINT id PK
        BIGINT peran_id FK "referensi peran.id"
        BIGINT hak_akses_id FK "referensi hak_akses.id"
        DATETIME dibuat_pada
    }
    PENGGUNA {
        BIGINT id PK
        BIGINT peran_id FK "referensi peran.id"
        VARCHAR nama
        VARCHAR email UK
        VARCHAR kata_sandi_hash
        BOOLEAN aktif
        DATETIME terakhir_masuk_pada "boleh kosong"
        DATETIME dibuat_pada
        DATETIME diperbarui_pada
    }
    PENGATURAN_SISTEM {
        BIGINT id PK
        VARCHAR nama_bisnis
        VARCHAR logo_url "boleh kosong"
        CHAR warna_utama "boleh kosong"
        CHAR warna_aksen "boleh kosong"
        VARCHAR alamat "boleh kosong"
        VARCHAR telepon "boleh kosong"
        VARCHAR format_nomor_tiket
        DECIMAL ambang_pembelian "boleh kosong"
        DECIMAL ambang_diskon_persen "boleh kosong"
        BIGINT diperbarui_oleh_id FK "referensi pengguna.id"
        DATETIME diperbarui_pada
    }
    KATEGORI_PERANGKAT {
        BIGINT id PK
        VARCHAR kode UK
        VARCHAR nama UK
        BOOLEAN aktif
    }
    JENIS_SERVIS {
        BIGINT id PK
        VARCHAR kode UK
        VARCHAR nama
        BIGINT kategori_perangkat_id FK
        DECIMAL tarif_jasa_standar
        DECIMAL durasi_standar_jam
        SMALLINT garansi_standar_hari
        BIGINT item_saran_id FK
        BIGINT template_qc_id FK
        BOOLEAN aktif
    }
    PELANGGAN {
        BIGINT id PK
        VARCHAR nama
        VARCHAR telepon
        VARCHAR email "boleh kosong"
        TEXT alamat "boleh kosong"
        DATETIME dibuat_pada
        DATETIME diperbarui_pada
    }
    PERANGKAT {
        BIGINT id PK
        BIGINT pelanggan_id FK "referensi pelanggan.id"
        BIGINT kategori_perangkat_id FK "referensi kategori_perangkat.id"
        VARCHAR merek
        VARCHAR model
        VARCHAR nomor_seri "boleh kosong"
        DATE tanggal_pembelian "boleh kosong"
        TEXT catatan "boleh kosong"
        DATETIME dibuat_pada
    }
    TIKET_SERVIS {
        BIGINT id PK
        VARCHAR nomor_tiket UK
        BIGINT pelanggan_id FK "referensi pelanggan.id"
        BIGINT perangkat_id FK "referensi perangkat.id"
        BIGINT teknisi_id FK "boleh kosong; referensi pengguna.id"
        BIGINT diterima_oleh_id FK "referensi pengguna.id"
        BIGINT klaim_garansi_id FK "boleh kosong; referensi klaim_garansi.id"
        BIGINT jenis_servis_id FK "boleh kosong; referensi jenis_servis.id"
        VARCHAR jenis_tiket "nilai: Umum, Garansi"
        VARCHAR status "mencakup MenungguPersetujuan dan EstimasiDitolak"
        VARCHAR prioritas "nilai: Rendah, Normal, Tinggi, Mendesak"
        TEXT keluhan
        TEXT catatan_konsultasi "boleh kosong"
        BOOLEAN persetujuan_lisan
        DECIMAL tarif_jasa_snapshot
        DECIMAL durasi_snapshot_jam
        SMALLINT garansi_snapshot_hari
        TEXT kondisi_saat_diterima
        TEXT aksesori_diterima "boleh kosong"
        DATETIME tanggal_diterima
        DATE target_selesai "boleh kosong"
        DATETIME dibuat_pada
        DATETIME diperbarui_pada
    }
    LAMPIRAN_TIKET {
        BIGINT id PK
        BIGINT tiket_servis_id FK "referensi tiket_servis.id"
        VARCHAR tahap "nilai: Intake, Diagnosis, Perbaikan, QC, Handover"
        VARCHAR nama_file
        VARCHAR lokasi_file
        VARCHAR mime_type
        BIGINT ukuran_byte "nilai: ukuran_byte > 0"
        VARCHAR keterangan "boleh kosong"
        BIGINT diunggah_oleh_id FK "referensi pengguna.id"
        DATETIME diunggah_pada
    }
    DIAGNOSIS {
        BIGINT id PK
        BIGINT tiket_servis_id FK "referensi tiket_servis.id"
        BIGINT teknisi_id FK "referensi pengguna.id"
        SMALLINT versi "nilai: versi > 0"
        TEXT dugaan_penyebab
        TEXT temuan_pemeriksaan
        TEXT saran_perbaikan
        DECIMAL estimasi_durasi_jam "boleh kosong"
        DATETIME dibuat_pada
    }
    ESTIMASI {
        BIGINT id PK
        BIGINT tiket_servis_id FK "referensi tiket_servis.id"
        BIGINT diagnosis_id FK "referensi diagnosis.id"
        SMALLINT versi "nilai: versi > 0"
        DECIMAL biaya_jasa "nilai: biaya_jasa >= 0"
        DECIMAL biaya_lain "nilai: biaya_lain >= 0"
        DECIMAL total "nilai: total >= 0"
        DECIMAL durasi_estimasi_jam "boleh kosong"
        DATE target_selesai "boleh kosong"
        TEXT syarat_ketentuan "boleh kosong"
        VARCHAR status "nilai: Draf, Terbit, Revisi, Batal"
        VARCHAR keputusan_pelanggan "nilai: Menunggu, Disetujui, Ditolak"
        VARCHAR metode_keputusan "boleh kosong; Portal atau Manual"
        DATETIME diputuskan_pada "boleh kosong"
        TEXT alasan_keputusan "boleh kosong"
        BIGINT diterbitkan_oleh_id FK "referensi pengguna.id"
        DATETIME diterbitkan_pada
    }
    DETAIL_ESTIMASI {
        BIGINT id PK
        BIGINT estimasi_id FK "referensi estimasi.id"
        BIGINT suku_cadang_id FK "boleh kosong; referensi suku_cadang.id"
        VARCHAR deskripsi
        DECIMAL jumlah "nilai: jumlah > 0"
        DECIMAL harga_satuan "nilai: harga_satuan >= 0"
        DECIMAL subtotal "nilai: subtotal >= 0"
    }
    AKTIVITAS_TIKET {
        BIGINT id PK
        BIGINT tiket_servis_id FK "referensi tiket_servis.id"
        BIGINT pelaku_id FK "boleh kosong; referensi pengguna.id"
        VARCHAR status_sebelum "boleh kosong"
        VARCHAR status_sesudah "boleh kosong"
        TEXT deskripsi
        VARCHAR visibilitas "nilai: Internal, Pelanggan"
        DATETIME terjadi_pada
    }
    SUKU_CADANG {
        BIGINT id PK
        VARCHAR kode_suku_cadang UK
        VARCHAR nama
        VARCHAR kategori "boleh kosong"
        TEXT kompatibilitas "boleh kosong"
        VARCHAR satuan
        DECIMAL harga_pokok "nilai: harga_pokok >= 0"
        DECIMAL harga_estimasi "nilai: harga_estimasi >= 0"
        DECIMAL stok_fisik
        DECIMAL stok_dipesan
        DECIMAL stok_minimum "nilai: stok_minimum >= 0"
        BOOLEAN aktif
    }
    PEMASOK {
        BIGINT id PK
        VARCHAR nama
        VARCHAR telepon "boleh kosong"
        VARCHAR email "boleh kosong"
        TEXT alamat "boleh kosong"
        BOOLEAN aktif
    }
    PERMINTAAN_PEMBELIAN {
        BIGINT id PK
        VARCHAR nomor_permintaan UK
        BIGINT pemasok_id FK "boleh kosong; referensi pemasok.id"
        BIGINT tiket_servis_id FK "boleh kosong; referensi tiket_servis.id"
        BIGINT peminta_id FK "referensi pengguna.id"
        VARCHAR status "nilai: Diajukan, Disetujui, Ditolak, Dipesan, Diterima, Batal"
        TEXT alasan
        DATE perkiraan_tiba "boleh kosong"
        DATETIME diajukan_pada
        DATETIME diterima_pada "boleh kosong"
    }
    DETAIL_PERMINTAAN_PEMBELIAN {
        BIGINT id PK
        BIGINT permintaan_pembelian_id FK "referensi permintaan_pembelian.id"
        BIGINT suku_cadang_id FK "referensi suku_cadang.id"
        DECIMAL jumlah_diminta "nilai: jumlah_diminta > 0"
        DECIMAL harga_perkiraan "nilai: harga_perkiraan >= 0"
        DECIMAL jumlah_diterima "nilai: jumlah_diterima >= 0"
    }
    PEKERJAAN_PERBAIKAN {
        BIGINT id PK
        BIGINT tiket_servis_id FK "referensi tiket_servis.id"
        BIGINT diagnosis_id FK "referensi diagnosis.id"
        BIGINT teknisi_id FK "referensi pengguna.id"
        SMALLINT percobaan_ke "nilai: percobaan_ke > 0"
        VARCHAR status "nilai: Dikerjakan, DikirimQC, Selesai, Ulang"
        TEXT catatan_internal "boleh kosong"
        DATETIME dimulai_pada "boleh kosong"
        DATETIME selesai_pada "boleh kosong"
    }
    PEMAKAIAN_SUKU_CADANG {
        BIGINT id PK
        BIGINT pekerjaan_perbaikan_id FK "referensi pekerjaan_perbaikan.id"
        BIGINT suku_cadang_id FK "referensi suku_cadang.id"
        DECIMAL jumlah "nilai: jumlah > 0"
        VARCHAR status "nilai: Dialokasikan, Dipakai, Dilepas, Diretur"
        BIGINT dicatat_oleh_id FK "referensi pengguna.id"
        DATETIME dicatat_pada
    }
    MUTASI_STOK {
        BIGINT id PK
        BIGINT suku_cadang_id FK "referensi suku_cadang.id"
        BIGINT permintaan_pembelian_id FK "boleh kosong; referensi permintaan_pembelian.id"
        BIGINT pekerjaan_perbaikan_id FK "boleh kosong; referensi pekerjaan_perbaikan.id"
        BIGINT tiket_servis_id FK "boleh kosong; reservasi/retur"
        VARCHAR jenis_mutasi "nilai: Masuk, Alokasi, Pakai, Lepas, Retur, Koreksi"
        DECIMAL jumlah "nilai: jumlah > 0"
        TEXT alasan
        BIGINT pelaku_id FK "referensi pengguna.id"
        DATETIME terjadi_pada
    }
    RESERVASI_STOK {
        BIGINT id PK
        BIGINT tiket_servis_id FK
        BIGINT suku_cadang_id FK
        DECIMAL jumlah
        VARCHAR status "nilai: Aktif, Dipakai, Dilepas, Diretur"
        BIGINT direservasi_oleh_id FK
        DATETIME direservasi_pada
        DATETIME ditutup_pada "boleh kosong"
    }
    TEMPLATE_QC {
        BIGINT id PK
        BIGINT kategori_perangkat_id FK "referensi kategori_perangkat.id"
        VARCHAR nama
        SMALLINT versi "nilai: versi > 0"
        BOOLEAN aktif
        BIGINT dibuat_oleh_id FK "referensi pengguna.id"
        DATETIME dibuat_pada
    }
    ITEM_TEMPLATE_QC {
        BIGINT id PK
        BIGINT template_qc_id FK "referensi template_qc.id"
        VARCHAR nama_pemeriksaan
        BOOLEAN wajib
        BOOLEAN perlu_bukti
        SMALLINT urutan
        BOOLEAN aktif
    }
    PEMERIKSAAN_QC {
        BIGINT id PK
        BIGINT pekerjaan_perbaikan_id FK "referensi pekerjaan_perbaikan.id"
        BIGINT template_qc_id FK "referensi template_qc.id"
        BIGINT pemeriksa_id FK "referensi pengguna.id"
        VARCHAR hasil "nilai: Antre, Lolos, Gagal"
        TEXT catatan "boleh kosong"
        DATETIME diperiksa_pada
    }
    HASIL_PEMERIKSAAN_QC {
        BIGINT id PK
        BIGINT pemeriksaan_qc_id FK "referensi pemeriksaan_qc.id"
        BIGINT item_template_qc_id FK "referensi item_template_qc.id"
        VARCHAR hasil "nilai: Lolos, Gagal, Lewati"
        TEXT catatan "boleh kosong"
        VARCHAR lokasi_bukti "boleh kosong"
    }
    TAGIHAN {
        BIGINT id PK
        VARCHAR nomor_invoice UK
        BIGINT tiket_servis_id FK "referensi tiket_servis.id"
        BIGINT estimasi_id FK "referensi estimasi.id"
        DECIMAL total "nilai: total >= 0"
        VARCHAR status_pembayaran "nilai: Belum, Sebagian, Lunas"
        VARCHAR token_qr_hash UK
        DATETIME token_kedaluwarsa_pada "boleh kosong"
        BIGINT dibuat_oleh_id FK "referensi pengguna.id"
        DATETIME dibuat_pada
    }
    PEMBAYARAN {
        BIGINT id PK
        BIGINT tagihan_id FK "referensi tagihan.id"
        BIGINT dicatat_oleh_id FK "referensi pengguna.id"
        VARCHAR metode "nilai: Tunai, Transfer, QRIS, Kartu, Lainnya"
        DECIMAL jumlah "nilai: jumlah > 0"
        VARCHAR nomor_referensi "boleh kosong"
        VARCHAR status "nilai: Berhasil, Batal"
        DATETIME dibayar_pada
    }
    SERAH_TERIMA {
        BIGINT id PK
        BIGINT tiket_servis_id FK "referensi tiket_servis.id"
        BIGINT diserahkan_oleh_id FK "referensi pengguna.id"
        VARCHAR nama_penerima
        TEXT pengakuan
        DATETIME diserahkan_pada
    }
    GARANSI {
        BIGINT id PK
        VARCHAR nomor_garansi UK
        BIGINT tiket_servis_id FK "referensi tiket_servis.id"
        DATE tanggal_mulai
        DATE tanggal_berakhir
        TEXT cakupan
        VARCHAR status "nilai: Aktif, Kedaluwarsa, Dicabut"
        DATETIME dibuat_pada
    }
    KLAIM_GARANSI {
        BIGINT id PK
        VARCHAR nomor_klaim UK
        BIGINT garansi_id FK "referensi garansi.id"
        VARCHAR nama_pelapor
        VARCHAR telepon_pelapor
        TEXT isu_yang_dilaporkan
        DATE tanggal_masalah
        VARCHAR hasil_kelayakan "nilai: Layak, DiLuar, Tinjau"
        VARCHAR status "nilai: Diajukan, Ditinjau, Disetujui, Ditolak, Dikerjakan, Selesai"
        BIGINT peninjau_id FK "boleh kosong; referensi pengguna.id"
        TEXT alasan_keputusan "boleh kosong"
        DATETIME diajukan_pada
        DATETIME diputuskan_pada "boleh kosong"
    }
    LAMPIRAN_KLAIM {
        BIGINT id PK
        BIGINT klaim_garansi_id FK "referensi klaim_garansi.id"
        VARCHAR nama_file
        VARCHAR lokasi_file
        VARCHAR mime_type
        BIGINT ukuran_byte "nilai: ukuran_byte > 0"
        DATETIME diunggah_pada
    }
    NOTIFIKASI_PELANGGAN {
        BIGINT id PK
        BIGINT dibuat_oleh_id FK
        BIGINT tiket_servis_id FK "boleh kosong"
        BIGINT klaim_garansi_id FK "boleh kosong"
        VARCHAR jenis_pesan
        VARCHAR kanal "ManualTawkTo, Email, WhatsApp"
        TEXT isi_pesan
        VARCHAR status "Draf, Disalin, Terkirim, Gagal"
        DATETIME dibuat_pada
        DATETIME terkirim_pada "boleh kosong"
    }
    PERMINTAAN_APPROVAL {
        BIGINT id PK
        VARCHAR jenis "nilai: Pembelian, Diskon, Refund, KoreksiStok, KlaimGoodwill, Lainnya"
        BIGINT tiket_servis_id FK "boleh kosong; referensi tiket_servis.id"
        BIGINT permintaan_pembelian_id FK "boleh kosong; referensi permintaan_pembelian.id"
        BIGINT klaim_garansi_id FK "boleh kosong; referensi klaim_garansi.id"
        BIGINT peminta_id FK "referensi pengguna.id"
        BIGINT approver_id FK "boleh kosong; referensi pengguna.id"
        DECIMAL nilai_dampak "boleh kosong"
        TEXT alasan
        VARCHAR bukti_url "boleh kosong"
        VARCHAR status "nilai: Diajukan, Disetujui, Ditolak, Dijalankan, Dibatalkan"
        DATETIME diajukan_pada
        DATETIME diputuskan_pada "boleh kosong"
        TEXT alasan_keputusan "boleh kosong"
    }
    LOG_AUDIT {
        BIGINT id PK
        BIGINT pengguna_id FK "boleh kosong; referensi pengguna.id"
        VARCHAR aksi
        VARCHAR modul
        VARCHAR nama_entitas
        BIGINT entitas_id
        TEXT nilai_sebelum "boleh kosong"
        TEXT nilai_sesudah "boleh kosong"
        TEXT alasan "boleh kosong"
        DATETIME terjadi_pada
    }
```

Daftar atribut lengkap beserta constraint dan penjelasan keterkaitan tersedia pada [LRS-SERASI.md](LRS-SERASI.md). Tiket garansi memakai `tiket_servis.klaim_garansi_id`; tidak ada relasi tabel tiket ke dirinya sendiri.
