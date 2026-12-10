# Draf Final Sistem SERASI

**Nama sistem:** SERASI — Sistem Informasi Servis dan Garansi Elektronik
**Status:** rancangan end-to-end untuk validasi akademik
**Versi rancangan:** 2.0 · 10 Desember 2026
**Cakupan:** proses bisnis, peran, aturan status, kebutuhan form/tabel, UML, ERD Mermaid, dan rancangan relasi data.
**Batas implementasi:** dokumen ini merekam alur yang sedang dibentuk; bagian database/integrasi adalah rancangan target, bukan fitur produksi yang sudah aktif.

## 1. Ringkasan

SERASI menghubungkan pekerjaan pusat servis elektronik dari penerimaan perangkat sampai perbaikan, pemeriksaan kualitas (QC), pembayaran, serah terima, dan klaim garansi. Data pelanggan dan perangkat dicatat sekali lalu dipakai bersama oleh Admin, Teknisi, QC, Pemilik, dan Super Admin.

Pelanggan tidak mempunyai akun staf. Konsultasi dan persetujuan lingkup awal berlangsung lisan di luar aplikasi. Setelah diagnosis teknisi menetapkan kondisi, kebutuhan komponen, biaya, dan durasi, Admin menerbitkan estimasi. Pelanggan meninjau dan menyetujui atau menolak estimasi lewat portal referensi tiket/invoice sebelum teknisi dapat mulai. QR pada invoice membuka alur garansi setelah serah terima.

Pembeda yang dirancang untuk SERASI ialah **paspor servis digital yang tersambung ke stok dan garansi**: kondisi intake, diagnosis, persetujuan estimasi, suku cadang aktual, hasil QC, pembayaran, serah terima, serta riwayat klaim terhubung pada satu nomor tiket. Master servis menyediakan paket kerja berulang (tarif jasa, komponen saran, durasi, garansi, dan checklist QC); ketersediaan komponen memberi konteks pada ETA. Ini hipotesis nilai produk untuk diuji pada pusat servis, bukan klaim bahwa produk lain tidak memiliki fitur serupa.

## 2. Tujuan dan ruang lingkup

### Tujuan

- Mengurangi pencatatan servis yang terpencar dan kehilangan riwayat.
- Memastikan tiket bergerak melalui pemeriksaan, pekerjaan, QC, pembayaran, dan handover dengan gerbang yang jelas.
- Menghubungkan kebutuhan komponen dengan stok, permintaan pembelian, dan target penyelesaian.
- Menyimpan bukti serta kronologi yang dapat ditinjau staf dan diringkas untuk pelanggan.
- Memudahkan pengelola memantau kinerja, keterlambatan, pendapatan, dan pengecualian.

### Termasuk dalam rancangan awal

Satu instalasi untuk satu pusat servis; lima role internal; intake setelah persetujuan lisan; master jenis servis; diagnosis dan estimasi berversi; keputusan estimasi pelanggan melalui portal; katalog komponen, reservasi/pemakaian/retur, serta mutasi stok; pekerjaan berulang; checklist QC; invoice dan pembayaran bertahap; serah terima; garansi; klaim berbasis QR; dashboard/laporan; konfigurasi brand/master; approval pengecualian; audit.

### Di luar cakupan awal

Akun pelanggan internal, multi-tenant, multi-cabang, payment gateway, backend produksi, sinkronisasi lintas perangkat, dan pengiriman otomatis melalui email/WhatsApp/tawk.to. Portal pelanggan pada prototype adalah simulasi lokal, bukan mekanisme autentikasi aman. White-label awal berarti konfigurasi identitas satu instalasi, bukan pemisahan banyak bisnis dalam satu database.

## 3. Peran, pekerjaan, dan akses

| Peran | Pekerjaan di SERASI | Batas dan kontrol |
|---|---|---|
| **Super Admin** | Mengelola akun, peran/hak akses, identitas brand, kategori perangkat, metode pembayaran, template intake/QC, kebijakan ambang, serta audit. Dapat melakukan tindakan darurat. | Perubahan sensitif wajib menyimpan alasan dan jejak sebelum/sesudah. Tidak menyetujui permintaan berisiko tinggi yang diajukan sendiri; override darurat tetap diaudit. |
| **Admin** | Mencari pelanggan/perangkat, menerima perangkat setelah persetujuan lisan, membuat tiket, menerbitkan estimasi, membagikan draf keputusan pelanggan, menerima stok, mencatat pembayaran/handover, dan meninjau klaim. | Tidak menghapus transaksi/riwayat. Mengajukan pengecualian kepada Pemilik. Pengiriman pesan masih manual. |
| **Teknisi** | Membuka tiket tugasnya, mendiagnosis, memilih komponen dari katalog, memakai tarif/durasi master sebagai acuan, mencatat percobaan dan pemakaian aktual, lalu mengirim hasil ke QC. | Tidak dapat mulai sebelum estimasi disetujui pelanggan dan stok dialokasikan. Tidak mengubah hasil QC, pembayaran, atau audit. |
| **QC** | Membuka antrean QC, memilih checklist sesuai kategori dan versi aktif, mencatat hasil serta bukti tiap pemeriksaan, lalu meloloskan atau mengembalikan pekerjaan. | QC merupakan pemeriksaan terpisah dari Teknisi. Kegagalan wajib disertai alasan dan pemeriksaan yang perlu diulang. |
| **Pemilik** | Melihat laporan operasional dan kotak **Persetujuan** untuk pengecualian bisnis, misalnya pembelian darurat di atas ambang, diskon khusus, refund, koreksi stok berisiko, atau klaim goodwill. | Laporan bersifat baca saja; tindakan hanya pada permintaan pengecualian. Tidak menyetujui permintaannya sendiri. |
| **Pelanggan (aktor eksternal)** | Menyetujui lingkup awal secara lisan; setelah diagnosis, meninjau estimasi lewat tautan; setelah serah terima, membuka QR invoice untuk mengajukan/melacak klaim. | Tidak memiliki akun/menu internal. Prototype meminta referensi dan nomor HP; OTP/token aman memerlukan backend. |

**Catatan:** lima role di atas adalah role sistem; Pelanggan merupakan aktor eksternal, bukan akun pengguna internal. Untuk presentasi empat anggota, simulasi Admin, Teknisi, QC, Pemilik; satu anggota dapat memainkan pelanggan pada adegan konsultasi dan klaim. Super Admin menjelaskan persiapan sistem sebelum operasional.

### Matriks RACI alur layanan

`R` = pelaksana, `A` = pemilik keputusan akhir, `C` = dikonsultasikan, `I` = diberi informasi. Pelanggan tetap aktor eksternal. Pada prototype, pergantian role dilakukan manual dalam browser yang sama.

| Aktivitas | Super Admin | Admin | Teknisi | QC | Pemilik | Pelanggan |
|---|---:|---:|---:|---:|---:|---:|
| Kelola role, master servis, stok minimum, dan checklist QC | A/R | I | C | C | I | — |
| Konsultasi dan persetujuan lingkup awal | I | R | C | — | — | A |
| Cari data, intake perangkat, dan buat tiket | I | A/R | I | — | — | C |
| Diagnosis, kebutuhan komponen, dan durasi | I | I | A/R | C | — | I |
| Terbitkan dan tinjau estimasi | I | R | C | — | — | A |
| Reservasi/terima komponen dan kelola ETA | I | A/R | C | — | C untuk pengecualian | I |
| Kerjakan perbaikan dan catat part aktual | I | I | A/R | C | — | I |
| Putuskan hasil QC | I | I | C | A/R | — | I |
| Pembayaran dan serah terima | I | A/R | I | C | — | C |
| Ajukan dan tinjau klaim garansi | I | A/R | C | C | A untuk goodwill | R untuk pengajuan |
| Pantau kinerja dan putuskan pengecualian bisnis | C | R untuk mengajukan | C | C | A/R | I |

Super Admin adalah pengelola teknis sistem, bukan pengganti kontrol bisnis Pemilik. Persetujuan pelanggan atas estimasi terpisah dari approval bisnis Pemilik.

## 4. Aturan bisnis yang disepakati

1. Setiap pekerjaan servis dimulai dari tiket yang dibuat Admin setelah konsultasi dan kesepakatan lisan di luar sistem.
2. Admin selalu mencari pelanggan terlebih dahulu berdasarkan telepon, email, atau nama. Jika cocok, gunakan data tersebut; jika tidak, daftarkan pelanggan baru. Pelanggan bukan akun login.
3. Admin mencari perangkat, terutama melalui nomor seri, sebelum membuat catatan perangkat baru.
4. Persetujuan lisan saat intake hanya mencakup lingkup awal. Diagnosis dapat menghasilkan biaya/komponen tambahan yang wajib ditinjau pelanggan.
5. Admin menerbitkan estimasi berversi. Pelanggan menyetujui atau menolak lewat portal yang meminta referensi tiket/invoice dan nomor HP. Tanpa persetujuan, pekerjaan dan reservasi stok terblokir.
6. Estimasi ditolak menghentikan perbaikan normal; Admin menghubungi pelanggan untuk konfirmasi pengembalian perangkat dan menyimpan alasan.
7. Setelah persetujuan, sistem membandingkan kebutuhan dengan katalog komponen. Jika cukup, stok direservasi untuk tiket; jika kurang, tiket menunggu penerimaan stok dan ETA diperbarui.
8. Pembelian rutin sesuai kebijakan dapat berjalan oleh Admin. Pengecualian yang melewati ambang masuk ke Pemilik untuk diputuskan.
9. Setiap pekerjaan/percobaan, mutasi/alokasi/pemakaian/retur komponen, bukti, diagnosis, dan hasil QC tersimpan sebagai riwayat; transaksi historis tidak dihapus.
10. Perbaikan yang selesai wajib melalui QC. QC gagal mengembalikan pekerjaan ke Teknisi sebagai percobaan baru.
11. QC lolos membuat tiket `Siap`; handover hanya dapat dilakukan setelah tagihan lunas. Pembayaran dapat dicicil dan dicatat terpisah dari status servis.
12. Garansi dibuat setelah handover berhasil. Klaim mengacu ke garansi/tiket asal. Masa berlaku adalah indikator kelayakan awal; keputusan akhir dibuat staf dan dicatat beserta alasannya.
13. Klaim yang disetujui dapat ditautkan ke tiket servis baru. Gunakan FK dari tiket lanjutan ke klaim, bukan relasi tiket ke dirinya sendiri.
14. Aktivitas penting menyimpan pelaku, waktu, tindakan, perubahan status, dan visibilitas. Catatan internal tidak ditampilkan pada portal QR.

## 5. Alur kerja end-to-end

### A. Persiapan sistem — Super Admin

1. Membuat akun dan menetapkan role/hak akses.
2. Mengatur nama/logo/warna dan format invoice untuk satu bisnis.
3. Mengaktifkan kategori perangkat, daftar metode pembayaran, pemasok, katalog suku cadang, batas stok, dan aturan approval.
4. Menyiapkan template intake dan checklist QC berversi untuk kategori/perangkat yang dilayani.

### B. Servis normal — Admin → Teknisi → QC → Admin

1. **Konsultasi awal (di luar aplikasi):** pelanggan menjelaskan keluhan; Admin menjelaskan lingkup/tarif awal dan mencatat persetujuan lisan pada intake.
2. **Pencarian:** Admin mencari profil pelanggan dan perangkat. Admin memilih data yang cocok atau mendaftarkan data baru untuk mencegah duplikasi.
3. **Intake:** Admin mencatat kategori, merek/model, nomor seri bila tersedia, keluhan, kondisi fisik, aksesori, foto, prioritas, target sementara, dan teknisi. Sistem membuat `nomor_tiket` unik.
4. **Diagnosis:** Teknisi memeriksa perangkat, melengkapi temuan/dugaan penyebab, rekomendasi, perkiraan durasi, kebutuhan komponen, dan bukti.
5. **Persetujuan estimasi:** Pelanggan membuka tautan, memverifikasi nomor tiket/invoice dan HP terdaftar, lalu menyetujui atau menolak rincian. Sistem menyimpan waktu, keputusan, dan alasan; Admin dapat menyalin pesan untuk dikirim lewat tawk.to secara manual.
6. **Stok dan ETA:** setelah disetujui, sistem membandingkan kebutuhan dengan stok. Stok cukup direservasi; stok kurang menahan pekerjaan dan ETA mencakup waktu tunggu. Pembelian rutin/approval pengecualian mengikuti kebijakan pusat servis.
7. **Perbaikan:** Teknisi mulai hanya setelah persetujuan dan alokasi tersedia. Setiap percobaan menyimpan catatan, waktu, suku cadang yang benar-benar dipakai, serta bukti sebelum/sesudah. Sisa reservasi diretur ke stok.
8. **QC:** QC menjalankan checklist versi aktif. Jika gagal, status tiket menjadi `Ulang`, alasan disimpan, dan Teknisi membuka percobaan berikutnya. Jika lolos, tiket menjadi `Siap`.
9. **Tagihan dan pembayaran:** Admin membuat tagihan dari estimasi final. Pembayaran penuh atau sebagian dicatat sebagai transaksi. Status pembayaran berasal dari jumlah pembayaran dibanding total tagihan.
10. **Handover:** setelah QC lolos dan tagihan lunas, Admin mencatat penerima, tanggal/waktu, pengakuan, ringkasan, dan menyerahkan perangkat. Tiket menjadi `Selesai`.
11. **Garansi:** sistem membuat satu garansi sesuai kebijakan layanan dan menampilkan QR/token pada invoice atau bukti serah terima.

### C. Klaim garansi — Pelanggan → Admin → Pemilik bila pengecualian

1. Pelanggan memindai QR atau membuka tautan klaim, kemudian memverifikasi referensi invoice/garansi dan kontak. Portal hanya menampilkan data servis milik referensi itu.
2. Pelanggan mengisi keluhan, tanggal masalah, kontak, serta lampiran bukti; sistem memberikan nomor klaim.
3. Sistem menampilkan pemeriksaan awal: garansi cocok/tidak, periode berlaku, dan cakupan terkait. Hasil ini **bukan** keputusan otomatis.
4. Admin memeriksa tiket asal, jenis servis, bukti, cakupan, serta riwayat klaim. Admin mencatat keputusan dan alasan.
5. Klaim di luar cakupan yang diminta sebagai goodwill memerlukan permintaan approval kepada Pemilik.
6. Bila disetujui, Admin membuat tiket servis baru berjenis garansi dan menautkannya ke klaim. Bila ditolak, alasan dan status tampil pada pelacakan pelanggan.

## 6. Status dan transisi

Label status dibuat ringkas. Domain status tidak digabung: tiket, keputusan estimasi, stok/pembelian, QC, pembayaran, garansi, klaim, dan approval masing-masing memiliki status sendiri. Kardinalitas data memakai 1:1, 1:N, atau N:M; sifat wajib/opsional ditunjukkan dengan `NN` atau `NULL` pada field FK.

| Domain | Nilai status | Makna |
|---|---|---|
| Tiket | `Diterima` → `Diagnosis` → `Estimasi` → `Perbaikan` atau `Stok` → `QC` → `Siap` → `Selesai` | Menunggu persetujuan pelanggan sesudah estimasi; `Ulang` kembali ke Teknisi setelah QC gagal; `Batal` untuk penutupan beralasan. |
| Estimasi | `Draf`, `Terbit`, `Disetujui`, `Ditolak`, `Revisi`, `Batal` | Versi lama dan keputusan pelanggan disimpan terpisah dari status tiket. |
| Pembayaran | `Belum`, `Sebagian`, `Lunas` | Dihitung dari jumlah pembayaran terhadap total tagihan. |
| QC | `Antre`, `Lolos`, `Gagal` | Hasil pemeriksaan per pekerjaan/percobaan. |
| Garansi | `Aktif`, `Kedaluwarsa`, `Dicabut` | Dicabut hanya melalui tindakan tercatat. |
| Klaim | `Diajukan`, `Ditinjau`, `Disetujui`, `Ditolak`, `Dikerjakan`, `Selesai` | Keputusan dan hasil penanganan klaim. |
| Pembelian | `Diajukan`, `Disetujui`, `Ditolak`, `Dipesan`, `Diterima`, `Batal` | Pembelian rutin dapat melewati approval sesuai kebijakan. |
| Approval | `Diajukan`, `Disetujui`, `Ditolak`, `Dijalankan`, `Dibatalkan` | Pengecualian bisnis oleh approver berwenang. |

**Transisi penting:**

- `Diterima` → `Diagnosis` saat Teknisi mulai pemeriksaan.
- `Diagnosis` → `Menunggu persetujuan` saat Admin menerbitkan estimasi.
- `Menunggu persetujuan` → `Estimasi ditolak` jika pelanggan menolak; atau → `Stok`/`Perbaikan` jika pelanggan menyetujui.
- `Estimasi ditolak` → pengembalian perangkat setelah Admin mencatat konfirmasi pelanggan.
- `Perbaikan` hanya dapat dimulai setelah estimasi disetujui dan komponen dialokasikan.
- `Stok` → `Perbaikan` setelah komponen diterima/dialokasikan.
- `Perbaikan` → `QC` setelah Teknisi mengirim hasil.
- `QC` → `Siap` jika lolos; `QC` → `Ulang` jika gagal.
- `Ulang` → `Perbaikan` pada percobaan berikutnya.
- `Siap` → `Selesai` hanya melalui handover yang memenuhi syarat lunas.
- Tahap aktif mana pun → `Batal` hanya untuk role berwenang dengan alasan dan aktivitas audit.

## 7. Form inti dan bukti

| Form | Bagian wajib | Validasi/jejak |
|---|---|---|
| Pencarian pelanggan | Telepon/email/nama, hasil cocok, pilihan profil atau buat baru | Tampilkan kandidat duplikat; jangan membuat pelanggan sebelum pencarian selesai. |
| Pencarian/perangkat | Nomor seri, kategori, merek, model, tanggal beli opsional | Nomor seri dapat kosong jika tidak tersedia; jangan membuat akun pelanggan. |
| Intake tiket | Pelanggan, perangkat, persetujuan awal lisan, jenis servis, keluhan, kondisi, aksesori, prioritas, target, teknisi | Persetujuan awal dicatat; tiket unik; menu tetap menunjukkan induk Tiket Servis saat detail dibuka. |
| Diagnosis | Temuan, dugaan penyebab, rekomendasi, komponen katalog, harga acuan, durasi | Dibuat Teknisi; komponen dipilih dari persediaan; diagnosis mendahului estimasi. |
| Estimasi | Jasa, komponen/qty/harga, total, ETA, versi, keputusan pelanggan | Ditinjau di portal setelah diagnosis; persetujuan/penolakan dicatat sebelum stok dipesan atau pekerjaan dimulai. |
| Pekerjaan | Percobaan, tindakan, waktu, suku cadang aktual, catatan internal, foto | Catatan internal tidak dibagikan melalui QR. |
| QC | Checklist aktif, hasil tiap item, catatan, bukti, keputusan, pemeriksa | Gagal memerlukan alasan; QC hanya dapat menyelesaikan pemeriksaan lengkap. |
| Pembelian/stok | SKU, jumlah, pemasok, harga perkiraan, ETA, nilai, alasan, bukti terima | Mutasi stok selalu beralasan dan bertaut ke sumber. |
| Pembayaran/handover | Total, pembayaran terdahulu, jumlah diterima, metode, penerima, waktu, pengakuan | Jumlah tidak boleh negatif/melebihi saldo; handover diblokir sebelum lunas/QC lolos. |
| Klaim | Referensi invoice/garansi, kontak, tanggal masalah, keluhan, lampiran | Lampiran bisa ditinjau Admin; hasil kelayakan awal dipisah dari keputusan staf. |

Template QC awal yang bisa diatur Super Admin:

- **Laptop/desktop:** daya/boot, layar, keyboard/touchpad, suhu/kipas, penyimpanan/boot, pengisian, konektivitas, audio/port yang relevan, keluhan utama.
- **Ponsel/tablet:** layar/sentuh, kamera, speaker/mikrofon, tombol, pengisian/data, konektivitas, sensor yang relevan, keluhan utama.
- **Printer:** self-test/nozzle, kualitas cetak, feed kertas, konektivitas, scanner bila ada, keluhan utama.
- **Kategori lain:** template dasar ditambah item sesuai perangkat dan jenis perbaikan.

Daftar tersebut adalah template awal untuk prototipe, bukan standar pabrikan universal. Checklist produksi harus disesuaikan dengan panduan servis dan perangkat yang ditangani.

## 8. Standar tabel dan UI korporat

- Setiap daftar memiliki judul, ringkasan jumlah data, tombol utama yang relevan, pencarian, filter, reset filter, pengurutan, serta ekspor bila diizinkan.
- Kolom konsisten: **No.**, nomor/identitas, informasi utama, status, tanggal relevan, dan **Aksi**.
- Pagination memperlihatkan jumlah data, ukuran halaman, halaman saat ini, dan tombol sebelumnya/berikutnya. Nomor baris berlanjut antarhalaman.
- Kolom **Aksi** berada konsisten di paling kanan. Tindakan nyata dan role/status-sensitive: Lihat, Edit terbatas, Tugaskan, Catat, Tinjau, Setujui/Tolak, Cetak, Arsipkan.
- Tidak ada tombol hapus umum untuk transaksi, QC, pembayaran, klaim, atau audit. Koreksi membutuhkan alasan dan jejak perubahan.
- Semua tabel memiliki keadaan memuat, kosong, error, filter tanpa hasil, dan konfirmasi untuk tindakan penting.
- Di layar kecil, tabel dapat digeser atau berubah menjadi kartu; aksi tetap terlihat dan dapat digunakan.
- Komponen berulang berbagi token dan varian: tipografi, warna, jarak, tinggi field, tombol, badge, navigasi, form, combobox, tabel, modal, toast, validasi, dan fokus keyboard.
- Pencarian pelanggan/perangkat/teknisi/komponen memakai combobox yang dapat dicari, bukan dropdown browser biasa.

## 9. Diagram UML dan ERD

Diagram serta model data dipisah sebagai artefak terhubung dalam folder ini:

- [UML SERASI](UML-SERASI.md) — use case lima role, activity lengkap, sequence persetujuan estimasi dan klaim QR, serta class diagram.
- [LRS SERASI](LRS-SERASI.md) — nama tabel/atribut, tipe data, PK/FK, kardinalitas, dan constraint.
- [ERD relasional Mermaid](ERD-Mermaid-SERASI.md) — satu diagram `erDiagram` dengan nama tabel, seluruh atribut, penanda PK/FK/UK, dan relasi 1:1/1:N. Relasi konseptual N:M Peran–Hak Akses diwujudkan lewat tabel penghubung pada LRS.

Ketiga artefak memakai satu sumber aturan: LRS adalah kamus data relasional; ERD Mermaid menunjukkan tabel, kolom, dan kardinalitas relasional; UML menunjukkan perilaku dan aktor. Tidak ada entitas `TIKET_SERVIS_LANJUTAN` atau relasi tiket ke dirinya sendiri. Tiket garansi baru merujuk klaim yang menghasilkan tiket tersebut.

## 10. Keamanan dan privasi pada rancangan

- QR menggunakan token acak yang sulit ditebak dan dapat dicabut; server menyimpan hash token, bukan token mentah.
- Akses portal meminta verifikasi kontak (misalnya kode OTP pada implementasi backend). Prototype tidak mengklaim mekanisme QR-nya aman untuk penggunaan nyata.
- Portal hanya menampilkan ringkasan pelanggan yang cocok dengan token, tidak pernah menampilkan catatan internal, data pengguna lain, atau lampiran privat.
- File bukti disimpan sebagai lampiran dengan tipe, ukuran, nama, lokasi, pengunggah, waktu, dan tahap. Sistem produksi perlu kontrol akses unduh, batas ukuran/tipe, pemindaian berkas, dan masa retensi.
- Audit dan riwayat transaksi tidak dihapus; perubahan sensitif mencatat nilai sebelum/sesudah dan alasan.
- Jangan menyimpan kata sandi perangkat sebagai teks biasa.

## 11. Asumsi yang masih perlu disahkan bisnis

Nilai batas pembelian/diskon/refund; durasi dan cakupan garansi per jenis servis; syarat handover (draf menetapkan lunas); daftar kategori/model yang dilayani; kebijakan biaya diagnosis; lama retensi foto dan lampiran; serta apakah Super Admin darurat dapat melakukan override setelah persetujuan susulan.

Nilai ambang jangan di-hard-code sebelum disepakati. Untuk tugas akademik, tandai sebagai konfigurasi dan nyatakan asumsi yang dipilih dalam laporan.

## 12. Urutan lanjutan

1. Sahkan tarif, masa/cakupan garansi, biaya diagnosis, dan aturan ETA pada master servis.
2. Implementasikan LRS/ERD target ke backend; database target belum dihubungkan ke prototype browser.
3. Integrasikan portal pelanggan dengan autentikasi referensi yang aman serta kanal tawk.to setelah akun/widget tersedia.
4. Uji satu siklus penuh: intake, estimasi ditolak/disetujui, kekurangan stok, perbaikan, QC gagal/lolos, pembayaran sebagian/lunas, handover, QR klaim, keputusan Admin/Pemilik, dan tiket garansi lanjutan.

Prototype web di repository sudah memuat sejumlah perubahan UI dan alur: dashboard analitik, tabel berpagination/aksi konsisten, form intake/edit yang diseragamkan, master servis, katalog dan mutasi stok, diagnosis dari persediaan, gerbang persetujuan estimasi, checklist QC per master, draf pesan pelanggan, handover bergaransi, dan portal klaim. Batasnya tetap frontend lokal `localStorage`; model LRS/ERD adalah rancangan backend, bukan database yang sudah berjalan. Figma, pengiriman tawk.to otomatis, backend, sinkronisasi lintas perangkat, dan deployment belum diubah/dihubungkan pada pembaruan ini.
