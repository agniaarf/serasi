# Draf Final Sistem SERASI

**Nama sistem:** SERASI — Sistem Informasi Servis dan Garansi Elektronik
**Status:** draf final untuk validasi akademik
**Versi rancangan:** 1.0 · 8 Desember 2026
**Cakupan:** proses bisnis, peran, aturan status, kebutuhan form/tabel, UML, ERD Mermaid, dan rancangan relasi data.
**Batas implementasi:** dokumen ini menjadi acuan sebelum perubahan Figma dan prototype.

## 1. Ringkasan

SERASI menghubungkan pekerjaan pusat servis elektronik dari penerimaan perangkat sampai perbaikan, pemeriksaan kualitas (QC), pembayaran, serah terima, dan klaim garansi. Data pelanggan dan perangkat dicatat sekali lalu dipakai bersama oleh Admin, Teknisi, QC, Pemilik, dan Super Admin.

Pelanggan tidak mempunyai akun atau dashboard staf. Konsultasi dan kesepakatan awal berlangsung lisan di luar aplikasi. Setelah pelanggan setuju servis, Admin mencari/mendaftarkan pelanggan dan perangkat lalu membuat tiket. Invoice menyediakan QR untuk membuka informasi servis yang dibatasi dan mengajukan klaim garansi.

Pembeda yang dirancang untuk SERASI ialah **paspor servis digital**: kondisi intake, diagnosis, penggunaan suku cadang, hasil QC, tagihan, serah terima, serta garansi terhubung pada satu nomor tiket. Ketersediaan stok ikut memberi konteks pada estimasi waktu. Ini adalah nilai produk yang akan dibuktikan lewat prototipe, bukan klaim bahwa sistem lain tidak memilikinya.

## 2. Tujuan dan ruang lingkup

### Tujuan

- Mengurangi pencatatan servis yang terpencar dan kehilangan riwayat.
- Memastikan tiket bergerak melalui pemeriksaan, pekerjaan, QC, pembayaran, dan handover dengan gerbang yang jelas.
- Menghubungkan kebutuhan komponen dengan stok, permintaan pembelian, dan target penyelesaian.
- Menyimpan bukti serta kronologi yang dapat ditinjau staf dan diringkas untuk pelanggan.
- Memudahkan pengelola memantau kinerja, keterlambatan, pendapatan, dan pengecualian.

### Termasuk dalam rancangan awal

Satu instalasi untuk satu pusat servis; lima role internal; pencatatan intake; diagnosis dan estimasi; persediaan dan pembelian; pekerjaan berulang; checklist QC per kategori; invoice dan pembayaran bertahap; serah terima; garansi; klaim berbasis QR; laporan; konfigurasi brand/checklist; approval pengecualian; audit.

### Di luar cakupan awal

Akun pelanggan, multi-tenant, multi-cabang, payment gateway, sinkronisasi antar perangkat tanpa backend, serta pengiriman email/WhatsApp otomatis. White-label awal berarti konfigurasi identitas satu instalasi, bukan pemisahan banyak bisnis dalam satu database.

## 3. Peran, pekerjaan, dan akses

| Peran | Pekerjaan di SERASI | Batas dan kontrol |
|---|---|---|
| **Super Admin** | Mengelola akun, peran/hak akses, identitas brand, kategori perangkat, metode pembayaran, template intake/QC, kebijakan ambang, serta audit. Dapat melakukan tindakan darurat. | Perubahan sensitif wajib menyimpan alasan dan jejak sebelum/sesudah. Tidak menyetujui permintaan berisiko tinggi yang diajukan sendiri; override darurat tetap diaudit. |
| **Admin** | Mencari pelanggan/perangkat, mendaftarkan yang baru, menerima perangkat, membuat dan menugaskan tiket, menerbitkan estimasi, mengelola pembelian, invoice, pembayaran, handover, dan meninjau klaim. | Tidak menghapus transaksi/riwayat. Mengajukan pengecualian kepada Pemilik. |
| **Teknisi** | Membuka tiket tugasnya, melakukan diagnosis, mengusulkan durasi/komponen/biaya, mencatat setiap percobaan perbaikan, pemakaian suku cadang, bukti kerja, dan mengirim perangkat ke QC. | Tidak dapat mengerjakan normal sebelum alur diagnosis/estimasi selesai dan ketersediaan komponen dibereskan. Tidak mengubah hasil QC, pembayaran, atau audit. |
| **QC** | Membuka antrean QC, memilih checklist sesuai kategori dan versi aktif, mencatat hasil serta bukti tiap pemeriksaan, lalu meloloskan atau mengembalikan pekerjaan. | QC merupakan pemeriksaan terpisah dari Teknisi. Kegagalan wajib disertai alasan dan pemeriksaan yang perlu diulang. |
| **Pemilik** | Melihat laporan operasional dan kotak **Persetujuan** untuk pengecualian bisnis, misalnya pembelian darurat di atas ambang, diskon khusus, refund, koreksi stok berisiko, atau klaim goodwill. | Laporan bersifat baca saja; tindakan hanya pada permintaan pengecualian. Tidak menyetujui permintaannya sendiri. |
| **Pelanggan (aktor eksternal)** | Berkonsultasi langsung; setelah serah terima, membuka QR invoice untuk melihat ringkasan yang boleh dibagikan dan mengajukan/melacak klaim. | Tidak memiliki akun/menu internal. Verifikasi kontak dan token QR membatasi data yang dapat dilihat. |

**Catatan:** lima role di atas adalah role sistem; Pelanggan merupakan aktor eksternal, bukan akun pengguna internal. Untuk presentasi empat anggota, simulasi Admin, Teknisi, QC, Pemilik; satu anggota dapat memainkan pelanggan pada adegan konsultasi dan klaim. Super Admin menjelaskan persiapan sistem sebelum operasional.

## 4. Aturan bisnis yang disepakati

1. Setiap pekerjaan servis dimulai dari tiket yang dibuat Admin setelah konsultasi dan kesepakatan lisan di luar sistem.
2. Admin selalu mencari pelanggan terlebih dahulu berdasarkan telepon, email, atau nama. Jika cocok, gunakan data tersebut; jika tidak, daftarkan pelanggan baru. Pelanggan bukan akun login.
3. Admin mencari perangkat, terutama melalui nomor seri, sebelum membuat catatan perangkat baru.
4. Tidak ada form, role, atau status **persetujuan pelanggan** untuk memulai tiket. Catatan konsultasi awal tidak disimpan sebagai alur approval.
5. Teknisi merekam diagnosis sebelum estimasi resmi diterbitkan. Estimasi merupakan rincian teknis/biaya; pelanggan tidak punya proses persetujuan digital pada rancangan ini.
6. Jika diagnosis mengubah lingkup atau biaya secara material, Admin menghubungi pelanggan secara lisan sebelum pekerjaan tambahan. Admin mencatat hasil komunikasi, waktu, dan revisi estimasi sebagai aktivitas tiket.
7. Ketersediaan komponen diperiksa sebelum jadwal perbaikan dikonfirmasi. Jika kurang, tiket masuk tahap `Stok`; pekerjaan menunggu barang atau keputusan operasional yang tercatat.
8. Pembelian rutin sesuai kebijakan dapat berjalan oleh Admin. Pengecualian yang melewati ambang masuk ke Pemilik untuk diputuskan.
9. Setiap pekerjaan/percobaan, pemakaian komponen, bukti, diagnosis, dan hasil QC tersimpan sebagai riwayat; transaksi historis tidak dihapus.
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

1. **Konsultasi (di luar aplikasi):** pelanggan menjelaskan keluhan; petugas menjelaskan lingkup awal, pelanggan setuju servis.
2. **Pencarian:** Admin mencari profil pelanggan dan perangkat. Admin memilih data yang cocok atau mendaftarkan data baru untuk mencegah duplikasi.
3. **Intake:** Admin mencatat kategori, merek/model, nomor seri bila tersedia, keluhan, kondisi fisik, aksesori, foto, prioritas, target sementara, dan teknisi. Sistem membuat `nomor_tiket` unik.
4. **Diagnosis:** Teknisi memeriksa perangkat, melengkapi temuan/dugaan penyebab, rekomendasi, perkiraan durasi, kebutuhan komponen, dan bukti.
5. **Estimasi dan stok:** Admin menerbitkan rincian biaya dan perkiraan selesai. Sistem membandingkan kebutuhan komponen dengan stok tersedia. Admin membuat pembelian jika stok kurang; pengecualian melewati batas dikirim ke Pemilik.
6. **Perubahan lingkup (jika ada):** Admin menghubungi pelanggan melalui komunikasi langsung. Hasilnya dicatat pada aktivitas dan estimasi versi baru. Tidak ada tombol/status persetujuan digital pelanggan.
7. **Perbaikan:** Teknisi memulai pekerjaan saat komponen siap/diotorisasi. Tiap percobaan menyimpan catatan, waktu, suku cadang yang benar-benar dipakai, serta bukti sebelum/sesudah.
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

Badge status selalu satu kata. Domain status tidak digabung: tiket, estimasi, stok/pembelian, QC, pembayaran, garansi, klaim, dan approval masing-masing memiliki status sendiri. Kardinalitas data memakai 1:1, 1:N, atau N:M; sifat wajib/opsional ditunjukkan dengan `NN` atau `NULL` pada field FK.

| Domain | Nilai status | Makna |
|---|---|---|
| Tiket | `Diterima` → `Diagnosis` → `Stok` atau `Perbaikan` → `QC` → `Siap` → `Selesai` | `Ulang` kembali ke Teknisi setelah QC gagal; `Batal` untuk penutupan yang beralasan. |
| Estimasi | `Draf`, `Terbit`, `Revisi`, `Batal` | Versi lama disimpan; tidak menunjukkan keputusan digital pelanggan. |
| Pembayaran | `Belum`, `Sebagian`, `Lunas` | Dihitung dari jumlah pembayaran terhadap total tagihan. |
| QC | `Antre`, `Lolos`, `Gagal` | Hasil pemeriksaan per pekerjaan/percobaan. |
| Garansi | `Aktif`, `Kedaluwarsa`, `Dicabut` | Dicabut hanya melalui tindakan tercatat. |
| Klaim | `Diajukan`, `Ditinjau`, `Disetujui`, `Ditolak`, `Dikerjakan`, `Selesai` | Keputusan dan hasil penanganan klaim. |
| Pembelian | `Diajukan`, `Disetujui`, `Ditolak`, `Dipesan`, `Diterima`, `Batal` | Pembelian rutin dapat melewati approval sesuai kebijakan. |
| Approval | `Diajukan`, `Disetujui`, `Ditolak`, `Dijalankan`, `Dibatalkan` | Pengecualian bisnis oleh approver berwenang. |

**Transisi penting:**

- `Diterima` → `Diagnosis` saat Teknisi mulai pemeriksaan.
- `Diagnosis` → `Stok` bila komponen wajib belum tersedia; atau → `Perbaikan` bila siap.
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
| Intake tiket | Keluhan, kondisi, aksesori, foto, prioritas, target sementara, teknisi | Foto punya preview dan keterangan; nomor tiket unik; simpan siapa penerima. |
| Diagnosis | Temuan, dugaan penyebab, rekomendasi, durasi, kebutuhan komponen, bukti | Dibuat Teknisi; diagnosis mendahului estimasi. |
| Estimasi | Jasa, komponen/qty/harga, biaya lain, total, status stok, target, syarat, versi | Perubahan material membuat versi baru dan aktivitas komunikasi lisan. |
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

- [UML SERASI](UML-SERASI.md) — use case lima role, activity servis, sequence klaim QR, dan model kelas ringkas.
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

1. Tinjau draf dan sahkan asumsi pada bagian 11.
2. Cocokkan nama/status/field UML–ERD–LRS.
3. Gunakan model yang sama untuk merapikan Figma dan kemudian prototype.
4. Uji satu siklus penuh: intake, diagnosis, kekurangan stok, pembelian, perbaikan, QC gagal/lolos, pembayaran sebagian/lunas, handover, QR klaim, keputusan Admin/Pemilik, dan tiket garansi lanjutan.

Tidak ada perubahan Figma, prototype, repository jarak jauh, atau deployment yang dilakukan dalam tahap penyusunan dokumen ini.
