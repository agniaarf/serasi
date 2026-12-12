/* SERASI v4 — 20-Table Data Model (3NF) + Real-Time Clock + Master Referensi Hierarkis + Shift Kasir + COA + Lampiran Bukti */
const DB_KEY = 'serasi_db_v5';
const SESSION_KEY = 'serasi_session';
const nextId = arr => Math.max(0, ...arr.map(x => Number(x.id) || 0)) + 1;

function iso(d = new Date()) {
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}
function nowDate() { return new Date(); }
function addDays(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
function addHours(d, n) { const x = new Date(d); x.setHours(x.getHours() + n); return x; }
function toDateOnlyMs(d) { const x = d instanceof Date ? d : new Date(d); return Date.UTC(x.getFullYear(), x.getMonth(), x.getDate()); }
function daysBetween(a, b) { return Math.round((toDateOnlyMs(b) - toDateOnlyMs(a)) / 86400000); }
const rp = n => 'Rp ' + Number(n || 0).toLocaleString('id-ID');
const fmtD = s => {
  if (!s) return '—';
  const dt = (typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s))
    ? (() => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); })()
    : new Date(s);
  return dt.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
};
const fmtDT = s => s ? new Date(s).toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—';

function samplePhotoSvg(label, bg = '#29351F', accent = '#647D11') {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="220" viewBox="0 0 320 220"><rect width="320" height="220" fill="${bg}"/><rect x="16" y="16" width="288" height="188" rx="12" fill="none" stroke="${accent}" stroke-width="3" stroke-dasharray="6 4"/><circle cx="160" cy="90" r="28" fill="${accent}" opacity="0.35"/><path d="M146 90l10 10 20-20" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><text x="160" y="150" fill="#fff" font-family="sans-serif" font-size="14" font-weight="bold" text-anchor="middle">${label}</text><text x="160" y="172" fill="#cdd6c0" font-family="sans-serif" font-size="11" text-anchor="middle">Lampiran Bukti SERASI</text></svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

function seed() {
  const now = new Date();
  const agoH = h => iso(addHours(now, -h));
  const agoD = d => iso(addDays(now, -d));
  const dateOnly = d => iso(addDays(now, d)).slice(0, 10);

  return {
    meta: { counter: 52, kpiTargets: { slaTeknisi: 85, passRateQc: 90, csatCs: 4.5 } },
    // 1. users
    users: [
      { id: 1, nama: 'Rina Wulandari', email: 'cs@serasi.id', password: 'cs123', role: 'CS', spesialisasi: 'Front Office', statusAktif: true, foto: '' },
      { id: 2, nama: 'Dimas Pratama', email: 'teknisi@serasi.id', password: 'teknisi123', role: 'Teknisi', spesialisasi: 'HP', statusAktif: true, foto: '' },
      { id: 3, nama: 'Sari Anindya', email: 'sari@serasi.id', password: 'sari123', role: 'Teknisi', spesialisasi: 'Laptop', statusAktif: true, foto: '' },
      { id: 4, nama: 'Agus Salim', email: 'agus@serasi.id', password: 'agus123', role: 'Teknisi', spesialisasi: 'PC', statusAktif: true, foto: '' },
      { id: 5, nama: 'Hendra Kusuma', email: 'manajer@serasi.id', password: 'manajer123', role: 'Manajer', spesialisasi: 'Eksekutif', statusAktif: true, foto: '' },
      { id: 6, nama: 'Nadia Rahma', email: 'admin@serasi.id', password: 'admin123', role: 'Admin', spesialisasi: 'Back-Office', statusAktif: true, foto: '' },
      { id: 7, nama: 'Fajar Nugroho', email: 'qc@serasi.id', password: 'qc123', role: 'QC', spesialisasi: 'Quality Control', statusAktif: true, foto: '' }
    ],
    // 2. master_grup & 3. master_item (hierarkis, menggantikan alasan_void statis)
    masterGrup: [
      { id: 1, kode: 'METODE_BAYAR', nama: 'Metode Pembayaran', indukId: null, statusAktif: true },
      { id: 2, kode: 'KATEGORI_PERANGKAT', nama: 'Kategori Perangkat', indukId: null, statusAktif: true },
      { id: 3, kode: 'JENIS_KERUSAKAN', nama: 'Jenis Kerusakan', indukId: 2, statusAktif: true },
      { id: 4, kode: 'ALASAN_VOID', nama: 'Alasan Void Garansi', indukId: null, statusAktif: true }
    ],
    masterItem: [
      { id: 1, grupId: 1, indukId: null, kode: 'CASH', nama: 'Cash (Tunai)', meta: {}, statusAktif: true },
      { id: 2, grupId: 1, indukId: null, kode: 'QRIS', nama: 'QRIS Statis/Dinamis', meta: { merchant: 'SERASI SERVICE CENTER', nmid: 'ID1026000889912' }, statusAktif: true },
      { id: 3, grupId: 2, indukId: null, kode: 'HP', nama: 'HP / Smartphone', meta: {}, statusAktif: true },
      { id: 4, grupId: 2, indukId: null, kode: 'LAPTOP', nama: 'Laptop', meta: {}, statusAktif: true },
      { id: 5, grupId: 2, indukId: null, kode: 'PC', nama: 'PC Desktop', meta: {}, statusAktif: true },
      { id: 6, grupId: 3, indukId: 3, kode: 'HP_LCD', nama: 'Layar Retak / Bergaris', meta: {}, statusAktif: true },
      { id: 7, grupId: 3, indukId: 3, kode: 'HP_BAT', nama: 'Baterai Kembung / Drop', meta: {}, statusAktif: true },
      { id: 8, grupId: 3, indukId: 4, kode: 'LP_MB', nama: 'Motherboard Mati Total', meta: {}, statusAktif: true },
      { id: 9, grupId: 3, indukId: 5, kode: 'PC_SSD', nama: 'Storage / SSD Rusak', meta: {}, statusAktif: true },
      { id: 10, grupId: 4, indukId: null, kode: 'VOID_AIR', nama: 'Kena cairan / korosi', meta: {}, statusAktif: true },
      { id: 11, grupId: 4, indukId: null, kode: 'VOID_FISIK', nama: 'Kerusakan fisik / jatuh', meta: {}, statusAktif: true },
      { id: 12, grupId: 4, indukId: null, kode: 'VOID_SEGEL', nama: 'Segel garansi rusak / dibuka pihak lain', meta: {}, statusAktif: true },
      { id: 13, grupId: 4, indukId: null, kode: 'VOID_BEDA', nama: 'Kerusakan berbeda dari servis asal', meta: {}, statusAktif: true }
    ],
    // 4. kategori_servis (Aturan Garansi & SLA)
    kategori: [
      { id: 1, nama: 'Ganti LCD', garansiHari: 60, slaJam: 48, jasa: 150000, diagnosa: 30000, cakupan: 'Panel LCD dan konektor fleksibel yang diganti', statusAktif: true },
      { id: 2, nama: 'Ganti Baterai', garansiHari: 90, slaJam: 24, jasa: 75000, diagnosa: 20000, cakupan: 'Baterai pengganti dan konektor daya', statusAktif: true },
      { id: 3, nama: 'Software / Flash OS', garansiHari: 14, slaJam: 24, jasa: 50000, diagnosa: 20000, cakupan: 'Instalasi ulang sistem & firmware', statusAktif: true },
      { id: 4, nama: 'Perbaikan Motherboard', garansiHari: 30, slaJam: 120, jasa: 250000, diagnosa: 50000, cakupan: 'IC dan jalur mainboard yang diperbaiki', statusAktif: true }
    ],
    // 5. sparepart
    sparepart: [
      { id: 1, kode: 'LCD-A54', nama: 'LCD Samsung A54', stok: 3, min: 2, lead: 7, beli: 700000, jual: 850000 },
      { id: 2, kode: 'BAT-A54', nama: 'Baterai Samsung A54', stok: 12, min: 4, lead: 5, beli: 150000, jual: 250000 },
      { id: 3, kode: 'LCD-RN12', nama: 'LCD Redmi Note 12', stok: 5, min: 2, lead: 7, beli: 400000, jual: 550000 },
      { id: 4, kode: 'SSD-512', nama: 'SSD 512GB SATA', stok: 8, min: 3, lead: 4, beli: 450000, jual: 600000 },
      { id: 5, kode: 'BAT-IP11', nama: 'Baterai iPhone 11 Ori', stok: 2, min: 3, lead: 6, beli: 260000, jual: 420000 }
    ],
    // 6. pelanggan & 7. perangkat
    pelanggan: [
      { id: 1, nama: 'Budi Santoso', hp: '0812-3456-7890', email: 'budi@mail.id', alamat: 'Jl. Merdeka No. 10' },
      { id: 2, nama: 'Ani Lestari', hp: '0813-1111-2222', email: 'ani@mail.id', alamat: 'Jl. Melati No. 12' },
      { id: 3, nama: 'Joko Susilo', hp: '0812-2222-3333', email: 'joko@mail.id', alamat: 'Jl. Kenanga No. 4' },
      { id: 4, nama: 'Maya Putri', hp: '0857-3333-4444', email: 'maya@mail.id', alamat: 'Jl. Anggrek No. 8' },
      { id: 5, nama: 'Tono Hartono', hp: '0821-4444-5555', email: 'tono@mail.id', alamat: 'Jl. Mawar No. 19' },
      { id: 6, nama: 'Siti Rahma', hp: '0815-5555-6666', email: 'siti@mail.id', alamat: 'Jl. Cempaka No. 7' },
      { id: 7, nama: 'Hendri Wijaya', hp: '0817-7777-8888', email: 'hendri@mail.id', alamat: 'Jl. Flamboyan No. 3' }
    ],
    perangkat: [
      { id: 1, pelangganId: 1, imei: '3568 2211 0045 987', merek: 'Samsung', model: 'Galaxy A54', kategori: 'HP' },
      { id: 2, pelangganId: 2, imei: '3590 1100 2233 445', merek: 'Apple', model: 'iPhone 11', kategori: 'HP' },
      { id: 3, pelangganId: 3, imei: 'PF2ABC123', merek: 'ASUS', model: 'VivoBook 14', kategori: 'Laptop' },
      { id: 4, pelangganId: 4, imei: '8650 4400 1122 330', merek: 'Xiaomi', model: 'Redmi Note 12', kategori: 'HP' },
      { id: 5, pelangganId: 5, imei: '8612 0099 8877 665', merek: 'Oppo', model: 'A57', kategori: 'HP' },
      { id: 6, pelangganId: 6, imei: '3541 8800 9911 220', merek: 'Samsung', model: 'Galaxy A54', kategori: 'HP' },
      { id: 7, pelangganId: 7, imei: 'LEN2026SSD01', merek: 'Lenovo', model: 'ThinkPad T490', kategori: 'Laptop' }
    ],
    // 8. tiket_servis (12 seeded tickets so DataTable 10/page & Kanban & QC all live!)
    tiket: [
      { id: 1, kode: 'SRS-2026-0041', token: 'tk41', pelangganId: 1, perangkatId: 1, csId: 1, teknisiId: 2, kategoriId: 1, jenis: 'Servis Baru', keluhan: 'Layar bergaris vertikal setelah jatuh', hasilDiagnosa: 'Panel LCD retak internal, perlu ganti LCD Samsung A54', status: 'Menunggu Persetujuan', masuk: agoH(6), sla: iso(addHours(now, 42)), estimasi: 1000000, persetujuan: 'Menunggu', waktuPersetujuan: null, sparepart: [{ id: 1, qty: 1 }], hasilCakupan: null, serah: null, selesai: null, garansiAsalId: null, returnQc: false },
      { id: 2, kode: 'SRS-2026-0042', token: 'tk42', pelangganId: 2, perangkatId: 2, csId: 1, teknisiId: 2, kategoriId: 2, jenis: 'Servis Baru', keluhan: 'Baterai kembung dan cepat drop', hasilDiagnosa: 'Ganti baterai baru + kalibrasi daya selesai', status: 'Siap QC', masuk: agoH(18), sla: iso(addHours(now, 6)), estimasi: 495000, persetujuan: 'Disetujui', waktuPersetujuan: agoH(15), sparepart: [{ id: 5, qty: 1 }], hasilCakupan: null, serah: null, selesai: null, garansiAsalId: null, returnQc: false },
      { id: 3, kode: 'SRS-2026-0043', token: 'tk43', pelangganId: 3, perangkatId: 3, csId: 1, teknisiId: 3, kategoriId: 4, jenis: 'Servis Baru', keluhan: 'Laptop mati total tidak bisa di-charge', hasilDiagnosa: 'IC power short, butuh penggantian kapasitor & IC', status: 'Pengerjaan', masuk: agoH(30), sla: iso(addHours(now, 90)), estimasi: 850000, persetujuan: 'Disetujui', waktuPersetujuan: agoH(24), sparepart: [], hasilCakupan: null, serah: null, selesai: null, garansiAsalId: null, returnQc: true },
      { id: 4, kode: 'SRS-2026-0044', token: 'tk44', pelangganId: 4, perangkatId: 4, csId: 1, teknisiId: 2, kategoriId: 3, jenis: 'Servis Baru', keluhan: 'HP bootloop di logo', hasilDiagnosa: 'Flash firmware stabil, lolos QC', status: 'Selesai', masuk: agoH(20), sla: iso(addHours(now, 4)), estimasi: 50000, persetujuan: 'Disetujui', waktuPersetujuan: agoH(18), sparepart: [], hasilCakupan: null, serah: null, selesai: agoH(2), garansiAsalId: null, returnQc: false },
      { id: 5, kode: 'SRS-2026-0045', token: 'tk45', pelangganId: 5, perangkatId: 5, csId: 1, teknisiId: 2, kategoriId: 1, jenis: 'Servis Baru', keluhan: 'Layar pecah tidak bisa disentuh', hasilDiagnosa: 'Butuh ganti LCD fullset', status: 'Dibatalkan', masuk: agoH(28), sla: agoH(4), estimasi: 700000, persetujuan: 'Ditolak', waktuPersetujuan: agoH(22), sparepart: [], hasilCakupan: null, serah: null, selesai: null, garansiAsalId: null, returnQc: false },
      { id: 6, kode: 'SRS-2026-0046', token: 'tk46', pelangganId: 6, perangkatId: 6, csId: 1, teknisiId: 2, kategoriId: 1, jenis: 'Klaim Garansi', keluhan: 'Layar kembali berkedip (klaim ke-3)', hasilDiagnosa: null, status: 'Antrean', masuk: agoH(4), sla: iso(addHours(now, 44)), estimasi: null, persetujuan: 'Tidak Perlu', waktuPersetujuan: null, sparepart: [], hasilCakupan: 'Menunggu Diagnosa', serah: null, selesai: null, garansiAsalId: 1, returnQc: false },
      { id: 7, kode: 'SRS-2026-0047', token: 'tk47', pelangganId: 7, perangkatId: 7, csId: 1, teknisiId: 3, kategoriId: 4, jenis: 'Servis Baru', keluhan: 'SSD tidak terdeteksi BIOS', hasilDiagnosa: null, status: 'Diagnosa', masuk: agoH(10), sla: iso(addHours(now, 110)), estimasi: null, persetujuan: 'Menunggu', waktuPersetujuan: null, sparepart: [], hasilCakupan: null, serah: null, selesai: null, garansiAsalId: null, returnQc: false },
      { id: 8, kode: 'SRS-2026-0048', token: 'tk48', pelangganId: 6, perangkatId: 6, csId: 1, teknisiId: 2, kategoriId: 1, jenis: 'Servis Baru', keluhan: 'Layar mati total', hasilDiagnosa: 'Ganti panel LCD Samsung A54', status: 'Diserahkan', masuk: agoD(25), sla: agoD(23), estimasi: 1000000, persetujuan: 'Disetujui', waktuPersetujuan: agoD(25), sparepart: [{ id: 1, qty: 1 }], hasilCakupan: null, serah: agoD(24), selesai: agoD(24), garansiAsalId: null, returnQc: false },
      { id: 9, kode: 'SRS-2026-0049', token: 'tk49', pelangganId: 6, perangkatId: 6, csId: 1, teknisiId: 2, kategoriId: 1, jenis: 'Klaim Garansi', keluhan: 'Konektor fleksibel longgar', hasilDiagnosa: 'Re-seating konektor', status: 'Diserahkan', masuk: agoD(16), sla: agoD(14), estimasi: 0, persetujuan: 'Tidak Perlu', waktuPersetujuan: null, sparepart: [], hasilCakupan: 'Masuk Cakupan', serah: agoD(15), selesai: agoD(15), garansiAsalId: 1, returnQc: false },
      { id: 10, kode: 'SRS-2026-0050', token: 'tk50', pelangganId: 6, perangkatId: 6, csId: 1, teknisiId: 2, kategoriId: 1, jenis: 'Klaim Garansi', keluhan: 'Muncul garis halus di tepi layar', hasilDiagnosa: 'Panel pengganti cacat, diganti garansi', status: 'Diserahkan', masuk: agoD(8), sla: agoD(6), estimasi: 0, persetujuan: 'Tidak Perlu', waktuPersetujuan: null, sparepart: [], hasilCakupan: 'Masuk Cakupan', serah: agoD(7), selesai: agoD(7), garansiAsalId: 1, returnQc: false },
      { id: 11, kode: 'SRS-2026-0051', token: 'tk51', pelangganId: 4, perangkatId: 4, csId: 1, teknisiId: 2, kategoriId: 1, jenis: 'Servis Baru', keluhan: 'Touchscreen macet', hasilDiagnosa: 'Ganti LCD Redmi Note 12', status: 'Diserahkan', masuk: agoD(59), sla: agoD(57), estimasi: 700000, persetujuan: 'Disetujui', waktuPersetujuan: agoD(59), sparepart: [{ id: 3, qty: 1 }], hasilCakupan: null, serah: agoD(58), selesai: agoD(58), garansiAsalId: null, returnQc: false },
      { id: 12, kode: 'SRS-2026-0052', token: 'tk52', pelangganId: 4, perangkatId: 4, csId: 1, teknisiId: 2, kategoriId: 1, jenis: 'Klaim Garansi', keluhan: 'Ghost touch di bagian bawah layar', hasilDiagnosa: null, status: 'Diagnosa', masuk: agoH(5), sla: iso(addHours(now, 43)), estimasi: null, persetujuan: 'Tidak Perlu', waktuPersetujuan: null, sparepart: [], hasilCakupan: 'Menunggu Diagnosa', serah: null, selesai: null, garansiAsalId: 2, returnQc: false }
    ],
    // 9. garansi_servis
    garansi: [
      { id: 1, tiketId: 8, mulai: dateOnly(-24), berakhir: dateOnly(36), cakupan: 'Panel LCD dan konektor fleksibel yang diganti', status: 'Aktif' },
      { id: 2, tiketId: 11, mulai: dateOnly(-58), berakhir: dateOnly(2), cakupan: 'Panel LCD dan konektor fleksibel yang diganti', status: 'Aktif' }
    ],
    // 10. klaim_garansi
    klaim: [
      { id: 1, garansiId: 1, tiketKlaimId: 9, urutan: 1, hasilCakupan: 'Masuk Cakupan', alasanVoidId: null, catatanTeknisi: 'Konektor dirapikan', isAlert: false, alasanAlert: '', statusReview: 'Tidak Perlu', manajerId: null, catatanManajer: '', tanggalReview: null },
      { id: 2, garansiId: 1, tiketKlaimId: 10, urutan: 2, hasilCakupan: 'Masuk Cakupan', alasanVoidId: null, catatanTeknisi: 'Panel diganti unit garansi', isAlert: false, alasanAlert: '', statusReview: 'Tidak Perlu', manajerId: null, catatanManajer: '', tanggalReview: null },
      { id: 3, garansiId: 1, tiketKlaimId: 6, urutan: 3, hasilCakupan: 'Menunggu Diagnosa', alasanVoidId: null, catatanTeknisi: '', isAlert: true, alasanAlert: 'Klaim ke-3 pada garansi yang sama', statusReview: 'Menunggu Review', manajerId: null, catatanManajer: '', tanggalReview: null },
      { id: 4, garansiId: 2, tiketKlaimId: 12, urutan: 1, hasilCakupan: 'Menunggu Diagnosa', alasanVoidId: null, catatanTeknisi: '', isAlert: true, alasanAlert: 'Klaim di 2 hari terakhir masa garansi', statusReview: 'Menunggu Review', manajerId: null, catatanManajer: '', tanggalReview: null }
    ],
    // 11. log_status_servis
    log: [
      { id: 1, tiketId: 1, userId: 1, status: 'Antrean', ket: 'Unit diterima di Front Office', waktu: agoH(6) },
      { id: 2, tiketId: 1, userId: 2, status: 'Menunggu Persetujuan', ket: 'Estimasi Rp 1.000.000 dikirim ke customer', waktu: agoH(4) },
      { id: 3, tiketId: 2, userId: 2, status: 'Siap QC', ket: 'Penggantian baterai selesai, menunggu inspeksi QC', waktu: agoH(3) },
      { id: 4, tiketId: 3, userId: 7, status: 'Pengerjaan', ket: 'Gagal QC (Internal Rework): Suhu pengisian masih panas, cek ulang jalur IC', waktu: agoH(5) }
    ],
    // 12. detail_sparepart (30-day usage for DSS prediction)
    detailSparepart: [
      { id: 1, tiketId: 8, sparepartId: 1, qty: 15, hargaSatuan: 850000, subtotal: 12750000, tanggal: dateOnly(-10) },
      { id: 2, tiketId: 2, sparepartId: 5, qty: 12, hargaSatuan: 420000, subtotal: 5040000, tanggal: dateOnly(-8) },
      { id: 3, tiketId: 11, sparepartId: 3, qty: 8, hargaSatuan: 550000, subtotal: 4400000, tanggal: dateOnly(-12) },
      { id: 4, tiketId: 8, sparepartId: 2, qty: 10, hargaSatuan: 250000, subtotal: 2500000, tanggal: dateOnly(-6) },
      { id: 5, tiketId: 8, sparepartId: 4, qty: 5, hargaSatuan: 600000, subtotal: 3000000, tanggal: dateOnly(-9) }
    ],
    // 13. invoice
    invoice: [
      { id: 1, tiketId: 8, no: 'INV-0048', jasa: 150000, sparepart: 850000, diagnosa: 0, potongan: 0, total: 1000000, status: 'Lunas', metode: 'QRIS', tanggalBayar: agoD(24) },
      { id: 2, tiketId: 9, no: 'INV-0049', jasa: 150000, sparepart: 0, diagnosa: 0, potongan: 150000, total: 0, status: 'Gratis Garansi', metode: 'Garansi', tanggalBayar: agoD(15) },
      { id: 3, tiketId: 11, no: 'INV-0051', jasa: 150000, sparepart: 550000, diagnosa: 0, potongan: 0, total: 700000, status: 'Lunas', metode: 'Cash', tanggalBayar: agoD(58) }
    ],
    // 14. coa_akun (6 akun ringkas)
    coaAkun: [
      { kode: '401', nama: 'Pendapatan Jasa Servis', tipe: 'Pendapatan' },
      { kode: '402', nama: 'Pendapatan Penjualan Sparepart', tipe: 'Pendapatan' },
      { kode: '403', nama: 'Pendapatan Biaya Diagnosa', tipe: 'Pendapatan' },
      { kode: '501', nama: 'HPP Pemakaian Sparepart', tipe: 'Beban' },
      { kode: '502', nama: 'Beban Klaim Garansi', tipe: 'Beban' },
      { kode: '503', nama: 'Kas Keluar Operasional', tipe: 'Beban' }
    ],
    // 15. shift_kasir
    shiftKasir: [
      { id: 1, csId: 1, waktuBuka: agoH(4), waktuTutup: null, modalAwal: 500000, cashMasuk: 700000, qrisMasuk: 1000000, kasKeluar: 75000, saldoAkhir: 2125000, status: 'Buka' }
    ],
    // 16. kas_transaksi
    kasTransaksi: [
      { id: 1, shiftId: 1, invoiceId: 1, kodeAkun: '401', jenisArus: 'Masuk', metode: 'QRIS', nominal: 150000, uangDiterima: 150000, kembalian: 0, ket: 'Jasa Ganti LCD SRS-2026-0048', waktu: agoH(3) },
      { id: 2, shiftId: 1, invoiceId: 1, kodeAkun: '402', jenisArus: 'Masuk', metode: 'QRIS', nominal: 850000, uangDiterima: 850000, kembalian: 0, ket: 'Sparepart LCD A54 SRS-2026-0048', waktu: agoH(3) },
      { id: 3, shiftId: 1, invoiceId: 3, kodeAkun: '401', jenisArus: 'Masuk', metode: 'Cash', nominal: 700000, uangDiterima: 750000, kembalian: 50000, ket: 'Pembayaran SRS-2026-0051', waktu: agoH(2) },
      { id: 4, shiftId: 1, invoiceId: null, kodeAkun: '503', jenisArus: 'Keluar', metode: 'Cash', nominal: 75000, uangDiterima: 0, kembalian: 0, ket: 'Beli alkohol pembersih PCB & thermal paste', waktu: agoH(1) },
      { id: 5, shiftId: 1, invoiceId: 2, kodeAkun: '502', jenisArus: 'Keluar', metode: 'Cash', nominal: 150000, uangDiterima: 0, kembalian: 0, ket: 'Beban klaim garansi SRS-2026-0049', waktu: agoH(1) }
    ],
    // 17. lampiran_bukti
    lampiranBukti: [
      { id: 1, tiketId: 1, userId: 1, tahap: 'Terima Unit', namaFile: 'kondisi-awal-a54.svg', url: samplePhotoSvg('Kondisi Terima: Galaxy A54', '#29351F', '#647D11'), ket: 'Layar bergaris vertikal, body mulus', waktu: agoH(6) },
      { id: 2, tiketId: 1, userId: 2, tahap: 'Diagnosa/Before', namaFile: 'diagnosa-lcd-a54.svg', url: samplePhotoSvg('Before: Panel LCD Retak', '#38492a', '#D81919'), ket: 'Retak internal sudut kanan bawah', waktu: agoH(4) },
      { id: 3, tiketId: 2, userId: 2, tahap: 'Perbaikan/After', namaFile: 'after-baterai-ip11.svg', url: samplePhotoSvg('After: Baterai Baru Terpasang', '#29351F', '#647D11'), ket: 'Baterai baru terpasang & segel rapi', waktu: agoH(3) }
    ],
    // 18. qc_inspeksi & standar checklist
    qcStandar: {
      HP: ['Layar bebas garis/dead pixel & sentuhan responsif', 'Kamera, speaker & mic berfungsi normal', 'Port pengisian, baterai & suhu stabil', 'Sinyal seluler, Wi-Fi & sensor normal', 'Segel garansi servis terpasang & fisik bersih'],
      Laptop: ['Layar, engsel & backlight normal', 'Keyboard, touchpad & seluruh port berfungsi', 'Pengisian daya, baterai & suhu kipas aman', 'OS booting normal & driver lengkap', 'Segel garansi servis & seluruh baut lengkap'],
      PC: ['POST & booting OS normal tanpa error', 'Suhu CPU/GPU & kipas dalam batas aman', 'Seluruh port motherboard, LAN & audio oke', 'Kabel rapi & segel garansi servis terpasang']
    },
    qcInspeksi: [
      { id: 1, tiketId: 4, qcUserId: 7, hasil: 'Lolos', checklist: ['Layar bebas garis/dead pixel & sentuhan responsif', 'OS booting stabil', 'Segel garansi servis terpasang & fisik bersih'], catatan: 'Flash firmware stabil, tidak bootloop.', waktu: agoH(2) },
      { id: 2, tiketId: 3, qcUserId: 7, hasil: 'Gagal', checklist: ['Layar, engsel & backlight normal'], catatan: 'Suhu pengisian masih panas, kembalikan ke teknisi.', waktu: agoH(5) }
    ],
    // 19. notifikasi
    notifikasi: [
      { id: 1, pelangganId: 1, tiketId: 1, tipe: 'Unit Diterima', kanal: 'WhatsApp', isi: 'Halo Budi Santoso, unit Galaxy A54 diterima dengan tiket SRS-2026-0041. Pantau: tracking.html?t=tk41', status: 'Terkirim', waktu: agoH(6) },
      { id: 2, pelangganId: 1, tiketId: 1, tipe: 'Estimasi Biaya', kanal: 'WhatsApp', isi: 'Halo Budi Santoso, estimasi servis SRS-2026-0041 sebesar Rp 1.000.000. Setujui atau bayar QRIS di link tracking.', status: 'Terkirim', waktu: agoH(4) },
      { id: 3, pelangganId: 4, tiketId: 4, tipe: 'Siap Diambil', kanal: 'WhatsApp', isi: 'Kabar baik Maya Putri! Redmi Note 12 (SRS-2026-0044) lolos QC dan siap diambil di SERASI.', status: 'Terkirim', waktu: agoH(2) }
    ],
    // 20. feedback_csat & audit_log
    feedback: [
      { id: 1, tiketId: 8, rating: 5, ulasan: 'Pelayanan cepat, ada foto bukti sebelum & sesudah perbaikan.', tanggalSubmit: agoD(23) },
      { id: 2, tiketId: 9, rating: 5, ulasan: 'Klaim garansi langsung diproses Rp 0 tanpa ribet.', tanggalSubmit: agoD(14) },
      { id: 3, tiketId: 11, rating: 4, ulasan: 'Transparan di estimasi biaya lewat WhatsApp.', tanggalSubmit: agoD(57) }
    ],
    auditLog: [
      { id: 1, userId: 6, aksi: 'UPDATE_MASTER', entitas: 'master_item', detail: 'Memperbarui payload QRIS pada Master Metode Pembayaran', waktu: agoH(7) },
      { id: 2, userId: 1, aksi: 'BUKA_SHIFT', entitas: 'shift_kasir', detail: 'Shift Kasir #1 dibuka dengan modal awal Rp 500.000', waktu: agoH(4) },
      { id: 3, userId: 7, aksi: 'QC_GAGAL', entitas: 'qc_inspeksi', detail: 'SRS-2026-0043 gagal QC → Internal Rework ke Sari Anindya', waktu: agoH(5) },
      { id: 4, userId: 7, aksi: 'QC_LOLOS', entitas: 'qc_inspeksi', detail: 'SRS-2026-0044 lolos QC independen → Siap Kasir', waktu: agoH(2) }
    ]
  };
}

const DB = {
  data: null,
  get() {
    if (!this.data) {
      const raw = localStorage.getItem(DB_KEY);
      this.data = raw ? JSON.parse(raw) : seed();
      let migrated = false;
      if (raw) {
        this.data.tiket.forEach(t => {
          // Older technician flow saved QC as a separate status the QC queue did not read.
          if (t.status === 'QC') {
            t.status = 'Siap QC';
            t.returnQc = false;
            this.data.log.push({
              id: nextId(this.data.log),
              tiketId: t.id,
              userId: null,
              status: 'Siap QC',
              ket: 'Status lama QC dipindahkan ke antrean inspeksi QC',
              waktu: iso()
            });
            migrated = true;
          }
        });
      }
      if (!raw || migrated) this.save();
    }
    return this.data;
  },
  save() { localStorage.setItem(DB_KEY, JSON.stringify(this.data)); },
  reset() { localStorage.removeItem(DB_KEY); this.data = null; this.get(); }
};
const T = () => DB.get();
const by = (list, id) => (list || []).find(x => x.id === id);

function tiketView(t) {
  if (!t) return null;
  const d = T();
  return Object.assign({}, t, {
    pelanggan: by(d.pelanggan, t.pelangganId) || { nama: '-', hp: '-' },
    perangkat: by(d.perangkat, t.perangkatId) || { merek: '-', model: '-', kategori: 'HP', imei: '-' },
    kategori: by(d.kategori, t.kategoriId) || { nama: '-', garansiHari: 0, slaJam: 24, jasa: 0, diagnosa: 0 },
    teknisi: t.teknisiId ? by(d.users, t.teknisiId) : null
  });
}

function statusBadge(s) {
  const map = { 'Antrean': 'gray', 'Diagnosa': 'amber', 'Menunggu Persetujuan': 'amber', 'Pengerjaan': 'dark', 'Siap QC': 'amber', 'Selesai': 'green', 'Diserahkan': 'green', 'Dibatalkan': 'red' };
  return `<span class="badge ${map[s] || 'gray'}">${s}</span>`;
}
function slaInfo(t) {
  if (['Diserahkan', 'Dibatalkan', 'Selesai'].includes(t.status)) return { cls: 'green', pct: 100, label: 'Tuntas' };
  const total = Math.max(1, new Date(t.sla) - new Date(t.masuk));
  const left = new Date(t.sla) - nowDate();
  const pct = Math.max(8, Math.min(100, Math.round((1 - left / total) * 100)));
  if (left < 0) return { cls: 'red', pct: 100, label: 'Overdue' };
  if (left / total < 0.25) return { cls: 'amber', pct, label: `${Math.ceil(left / 3600000)} jam lagi` };
  return { cls: 'green', pct, label: `${Math.ceil(left / 3600000)} jam lagi` };
}

function addAudit(userId, aksi, entitas, detail) {
  const d = T(); d.auditLog.push({ id: nextId(d.auditLog), userId, aksi, entitas, detail, waktu: iso() });
}
function addLog(tiketId, userId, status, ket) {
  const d = T(); d.log.push({ id: nextId(d.log), tiketId, userId, status, ket, waktu: iso() });
}
const NOTIF_TEMPLATE = {
  'Unit Diterima': t => `Halo ${t.pelanggan.nama}, unit ${t.perangkat.model} diterima dengan tiket ${t.kode}. Pantau progres: tracking.html?t=${t.token}`,
  'Estimasi Biaya': t => `Halo ${t.pelanggan.nama}, estimasi servis ${t.perangkat.model} (${t.kode}) sebesar ${rp(t.estimasi)}. Setujui atau bayar QRIS di tracking.html?t=${t.token}`,
  'Siap Diambil': t => `Kabar baik ${t.pelanggan.nama}! ${t.perangkat.model} (${t.kode}) sudah lolos QC dan siap diambil di SERASI.`,
  'Garansi H-7': t => `Halo ${t.pelanggan.nama}, garansi servis ${t.perangkat.model} (${t.kode}) akan berakhir dalam 7 hari.`,
  'Minta Rating': t => `Terima kasih ${t.pelanggan.nama}! Beri penilaian layanan kami di rating.html?t=${t.token}`
};
function notify(tiketId, tipe) {
  const d = T(); const t = tiketView(by(d.tiket, tiketId));
  if (!t) return;
  d.notifikasi.push({ id: nextId(d.notifikasi), pelangganId: t.pelangganId, tiketId, tipe, kanal: 'WhatsApp', isi: NOTIF_TEMPLATE[tipe](t), status: 'Terkirim', waktu: iso() });
}
function addLampiran(tiketId, userId, tahap, namaFile, url, ket = '') {
  const d = T();
  const rec = { id: nextId(d.lampiranBukti), tiketId, userId, tahap, namaFile, url, ket, waktu: iso() };
  d.lampiranBukti.push(rec);
  DB.save();
  return rec;
}
function garansiAktif(perangkatId) {
  const d = T(); const nowMs = toDateOnlyMs(nowDate());
  return d.garansi.filter(g => {
    const t = by(d.tiket, g.tiketId);
    return t && t.perangkatId === perangkatId && g.status === 'Aktif' && toDateOnlyMs(g.berakhir) >= nowMs;
  }).sort((a, b) => b.berakhir.localeCompare(a.berakhir))[0] || null;
}
function sisaHari(g) { return Math.max(0, daysBetween(nowDate(), g.berakhir)); }
function getInvoice(tiketId) { return T().invoice.find(i => i.tiketId === tiketId); }
function activeShift() { return T().shiftKasir.find(s => s.status === 'Buka') || null; }

function hitungInvoice(t) {
  const d = T(); const kat = by(d.kategori, t.kategoriId) || { jasa: 0, diagnosa: 0 };
  const spare = (t.sparepart || []).reduce((s, x) => s + x.qty * (by(d.sparepart, x.id)?.jual || 0), 0);
  if (t.status === 'Dibatalkan') return { jasa: 0, sparepart: 0, diagnosa: kat.diagnosa, potongan: 0, total: kat.diagnosa };
  if (t.jenis === 'Klaim Garansi' && t.hasilCakupan === 'Masuk Cakupan') {
    const gross = kat.jasa + spare;
    return { jasa: kat.jasa, sparepart: spare, diagnosa: 0, potongan: gross, total: 0 };
  }
  const jasa = (t.estimasi != null && !spare) ? t.estimasi : kat.jasa;
  return { jasa, sparepart: spare, diagnosa: 0, potongan: 0, total: jasa + spare };
}

function buatTiket({ nama, hp, merek, model, kategoriPerangkat, imei, kategoriId, jenis, keluhan, csId, fotoUrl, fotoName }) {
  const d = T();
  let perangkat = imei ? d.perangkat.find(p => p.imei === imei) : null;
  let pelanggan;
  if (perangkat) { pelanggan = by(d.pelanggan, perangkat.pelangganId); }
  else {
    pelanggan = d.pelanggan.find(p => p.hp === hp && p.nama.toLowerCase() === nama.toLowerCase());
    if (!pelanggan) { pelanggan = { id: nextId(d.pelanggan), nama, hp, email: '', alamat: '' }; d.pelanggan.push(pelanggan); }
    perangkat = { id: nextId(d.perangkat), pelangganId: pelanggan.id, imei: imei || null, merek, model, kategori: kategoriPerangkat };
    d.perangkat.push(perangkat);
  }
  const kat = by(d.kategori, kategoriId);
  const gAsal = jenis === 'Klaim Garansi' ? garansiAktif(perangkat.id) : null;
  d.meta.counter += 1;
  const now = nowDate();
  const tiket = {
    id: nextId(d.tiket), kode: `SRS-2026-${String(d.meta.counter).padStart(4, '0')}`, token: 'tk' + d.meta.counter,
    pelangganId: pelanggan.id, perangkatId: perangkat.id, csId, teknisiId: null, kategoriId, jenis, keluhan, hasilDiagnosa: null,
    status: 'Antrean', masuk: iso(now), sla: iso(addHours(now, kat.slaJam)), estimasi: null,
    persetujuan: jenis === 'Klaim Garansi' ? 'Tidak Perlu' : 'Menunggu', waktuPersetujuan: null,
    sparepart: [], hasilCakupan: jenis === 'Klaim Garansi' ? 'Menunggu Diagnosa' : null,
    serah: null, selesai: null, garansiAsalId: gAsal ? gAsal.id : null, returnQc: false
  };
  d.tiket.push(tiket);
  if (fotoUrl) addLampiran(tiket.id, csId, jenis === 'Klaim Garansi' ? 'Klaim Garansi' : 'Terima Unit', fotoName || 'foto-terima.png', fotoUrl, 'Bukti penerimaan unit');
  if (gAsal) {
    const urutan = d.klaim.filter(k => k.garansiId === gAsal.id).length + 1;
    const sisa = sisaHari(gAsal);
    const alasan = [];
    if (urutan >= 3) alasan.push(`Klaim ke-${urutan} pada garansi yang sama`);
    if (sisa <= 3) alasan.push(`Klaim di ${sisa} hari terakhir masa garansi`);
    d.klaim.push({ id: nextId(d.klaim), garansiId: gAsal.id, tiketKlaimId: tiket.id, urutan, hasilCakupan: 'Menunggu Diagnosa', alasanVoidId: null, catatanTeknisi: '', isAlert: alasan.length > 0, alasanAlert: alasan.join('; '), statusReview: alasan.length ? 'Menunggu Review' : 'Tidak Perlu', manajerId: null, catatanManajer: '', tanggalReview: null });
  }
  addLog(tiket.id, csId, 'Antrean', jenis === 'Klaim Garansi' ? 'Tiket klaim garansi dibuat' : 'Tiket servis dibuat');
  addAudit(csId, 'CREATE_TIKET', 'tiket_servis', `Membuat tiket ${tiket.kode} (${pelanggan.nama})`);
  notify(tiket.id, 'Unit Diterima');
  DB.save();
  return tiket;
}

function submitRating(token, rating, ulasan = '') {
  const d = T();
  const tk = d.tiket.find(t => t.token === String(token || '').trim());
  if (!tk) throw new Error('Tiket tidak ditemukan.');
  if (tk.status !== 'Diserahkan') throw new Error('Penilaian hanya tersedia setelah unit diserahkan.');

  const nilai = Number(rating);
  if (!Number.isInteger(nilai) || nilai < 1 || nilai > 5) throw new Error('Pilih rating antara 1 sampai 5 bintang.');

  let feedback = d.feedback.find(f => f.tiketId === tk.id);
  if (feedback) {
    feedback.rating = nilai;
    feedback.ulasan = String(ulasan || '').trim();
    feedback.tanggalSubmit = iso().slice(0, 10);
  } else {
    feedback = {
      id: nextId(d.feedback),
      tiketId: tk.id,
      rating: nilai,
      ulasan: String(ulasan || '').trim(),
      tanggalSubmit: iso().slice(0, 10)
    };
    d.feedback.push(feedback);
  }

  DB.save();
  return feedback;
}

function bayarTiket(tiketId, { metode, uangDiterima, userId }) {
  const d = T(); const tk = by(d.tiket, tiketId);
  const invCalc = hitungInvoice(tiketView(tk));
  const sh = activeShift();
  const total = invCalc.total;
  const bayar = metode === 'Cash' ? Number(uangDiterima || total) : total;
  const kembali = metode === 'Cash' ? Math.max(0, bayar - total) : 0;
  const inv = { id: nextId(d.invoice), tiketId: tk.id, no: `INV-${tk.kode.slice(-4)}`, ...invCalc, status: total === 0 ? 'Gratis Garansi' : 'Lunas', metode: total === 0 ? 'Garansi' : metode, tanggalBayar: iso() };
  d.invoice.push(inv);
  if (sh && total > 0) {
    if (metode === 'Cash') sh.cashMasuk += total; else sh.qrisMasuk += total;
    sh.saldoAkhir = sh.modalAwal + sh.cashMasuk + sh.qrisMasuk - sh.kasKeluar;
    const kodeAkun = tk.status === 'Dibatalkan' ? '403' : (invCalc.sparepart > 0 ? '402' : '401');
    d.kasTransaksi.push({ id: nextId(d.kasTransaksi), shiftId: sh.id, invoiceId: inv.id, kodeAkun, jenisArus: 'Masuk', metode, nominal: total, uangDiterima: bayar, kembalian: kembali, ket: `Pembayaran ${tk.kode} (${metode})`, waktu: iso() });
  }
  addAudit(userId, 'BAYAR_INVOICE', 'kas_transaksi', `${inv.no} lunas via ${inv.metode} (${rp(total)})`);
  DB.save();
  return { inv, kembali };
}

function serahTerimaUnit(tiketId, userId, fotoUrl, fotoName) {
  const d = T(); const tk = by(d.tiket, tiketId); const kat = by(d.kategori, tk.kategoriId);
  if (fotoUrl) addLampiran(tk.id, userId, 'Serah Terima', fotoName || 'serah-terima.png', fotoUrl, 'Foto bukti serah terima ke customer');
  tk.serah = iso();
  if (tk.status === 'Dibatalkan') {
    addLog(tk.id, userId, 'Dibatalkan', 'Unit dikembalikan ke customer');
    DB.save(); return null;
  }
  tk.status = 'Diserahkan';
  let g = null;
  const berbayar = !(tk.jenis === 'Klaim Garansi' && tk.hasilCakupan === 'Masuk Cakupan');
  if (berbayar && kat.garansiHari > 0) {
    const end = addDays(nowDate(), kat.garansiHari);
    g = { id: nextId(d.garansi), tiketId: tk.id, mulai: iso().slice(0, 10), berakhir: iso(end).slice(0, 10), cakupan: kat.cakupan, status: 'Aktif' };
    d.garansi.push(g);
  }
  addLog(tk.id, userId, 'Diserahkan', g ? `Diserahkan. Garansi servis ${kat.garansiHari} hari terbit s/d ${g.berakhir}` : 'Unit diserahkan');
  addAudit(userId, 'SERAH_TERIMA', 'tiket_servis', `Serah terima ${tk.kode}${g ? ' + terbit garansi' : ''}`);
  notify(tk.id, 'Minta Rating');
  DB.save();
  return g;
}

function simpanInspeksiQC(tiketId, qcUserId, hasil, checklist, catatan, fotoUrl, fotoName) {
  const d = T(); const tk = by(d.tiket, tiketId);
  const rec = { id: nextId(d.qcInspeksi), tiketId, qcUserId, hasil, checklist, catatan: (catatan || '').trim(), waktu: iso() };
  d.qcInspeksi.push(rec);
  if (fotoUrl) addLampiran(tk.id, qcUserId, 'Inspeksi QC', fotoName || 'bukti-qc.png', fotoUrl, `Hasil QC: ${hasil}`);
  if (hasil === 'Lolos') {
    tk.status = 'Selesai'; tk.selesai = iso(); tk.returnQc = false;
    addLog(tk.id, qcUserId, 'Selesai', 'Lolos QC Independen' + (rec.catatan ? ': ' + rec.catatan : ''));
    notify(tk.id, 'Siap Diambil');
    addAudit(qcUserId, 'QC_LOLOS', 'qc_inspeksi', `${tk.kode} lolos QC → Siap Kasir`);
  } else {
    tk.status = 'Pengerjaan'; tk.returnQc = true;
    addLog(tk.id, qcUserId, 'Pengerjaan', 'Gagal QC (Internal Rework): ' + rec.catatan);
    addAudit(qcUserId, 'QC_GAGAL', 'qc_inspeksi', `${tk.kode} gagal QC → dikembalikan ke Teknisi`);
  }
  DB.save();
  return rec;
}

function hitungPrediksiSparepart() {
  const d = T();
  return d.sparepart.map(sp => {
    const total30 = d.detailSparepart.filter(x => x.sparepartId === sp.id).reduce((s, x) => s + Number(x.qty || 0), 0);
    const avg = total30 / 30;
    const hariHabis = avg > 0 ? Math.floor(sp.stok / avg) : 999;
    const restock = hariHabis < sp.lead;
    const recQty = restock ? Math.max(1, Math.ceil(avg * (sp.lead + 14) - sp.stok)) : 0;
    return { ...sp, total30, avg: Number(avg.toFixed(2)), hariHabis, restock, recQty };
  });
}

function qrSvg(text, size = 150) {
  const n = 25; let h = 2166136261;
  for (const c of text) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  const rnd = () => { h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0; return h / 4294967296; };
  const inF = (x, y) => (x < 8 && y < 8) || (x >= n - 8 && y < 8) || (x < 8 && y >= n - 8);
  let cells = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!inF(x, y) && rnd() > 0.52) cells += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
  const f = (ox, oy) => `<rect x="${ox}" y="${oy}" width="7" height="7"/><rect x="${ox+1}" y="${oy+1}" width="5" height="5" fill="#fff"/><rect x="${ox+2}" y="${oy+2}" width="3" height="3"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="-1 -1 ${n+2} ${n+2}" fill="#29351F" shape-rendering="crispEdges"><rect x="-1" y="-1" width="${n+2}" height="${n+2}" fill="#fff"/>${cells}${f(0,0)}${f(n-7,0)}${f(0,n-7)}</svg>`;
}
