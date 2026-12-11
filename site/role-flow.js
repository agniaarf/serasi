/* Workflow map aligned to the approved SERASI operating model. */
function roleFlowPage(){
  const tickets=S.tickets||[],claims=S.claims||[],assigned=tickets.filter(t=>t.tech===USERS.Technician);
  const count=(rows,p)=>rows.filter(p).length;
  const process=[
    {n:'Konsultasi',who:'Pelanggan + Admin',desc:'Lisan di loket; belum menjadi data sistem.'},
    {n:'Diterima',who:'Admin',desc:'Cari pelanggan, cek perangkat, lalu buat tiket.'},
    {n:'Diagnosis',who:'Teknisi',desc:'Temuan, tindakan, komponen, biaya, dan durasi.'},
    {n:'Estimasi',who:'Admin',desc:'Terbitkan rincian dan target berdasarkan diagnosis/stok.'},
    {n:'Komponen',who:'Admin + Teknisi',desc:'Catat stok, reservasi, atau pengadaan dan ETA.'},
    {n:'Servis',who:'Teknisi',desc:'Catat pekerjaan dan komponen yang benar-benar dipakai.'},
    {n:'QC',who:'QC',desc:'Checklist sesuai kategori; gagal kembali ke teknisi.'},
    {n:'Tagihan',who:'Admin',desc:'Catat pembayaran dan siapkan bukti transaksi.'},
    {n:'Selesai',who:'Admin + Pelanggan',desc:'Serah terima, bukti penerimaan, dan garansi aktif.'},
    {n:'Klaim',who:'Pelanggan + Admin',desc:'QR invoice membuka pengajuan tanpa akun pelanggan.'}
  ];
  const actions={
    SuperAdmin:[
      ['Kelola akses dan konfigurasi','Atur akun, hak akses, template QC, data master, branding, serta audit. Perubahan sistem dicatat.',0,'Pengguna & Akses','Kelola pengguna'],
      ['Pantau integritas sistem','Tinjau aktivitas penting dan perubahan konfigurasi tanpa menghapus jejak operasional.',(S.auditLog||[]).length,'Audit Sistem','Buka audit'],
      ['Buka ruang operasional','Super Admin dapat masuk ke modul operasional; perubahan tercatat atas akun yang sedang aktif.',tickets.length,'Dashboard','Buka dashboard']
    ],
    Admin:[
      ['Cari atau daftarkan pelanggan','Cari nomor HP/nama lebih dulu. Jika belum ada, buat data pelanggan saat penerimaan perangkat.',tickets.filter(t=>t.status==='Received').length,'New Intake','Terima perangkat'],
      ['Tinjau diagnosis dan catat estimasi','Terbitkan biaya dan target servis berdasarkan diagnosis, ketersediaan komponen, serta ETA pemasok.',count(tickets,t=>t.status==='Awaiting Estimate'),'Repair Estimates','Tinjau estimasi'],
      ['Catat pembayaran dan serah terima','Pembayaran harus sesuai nilai estimasi tercatat. Serah terima hanya setelah QC lolos dan lunas.',count(tickets,t=>t.status==='Ready for Collection'),'Device Handover','Buka serah terima'],
      ['Verifikasi klaim garansi','Cek tiket asal, tanggal kejadian, cakupan, dan bukti. Kelayakan sistem bukan keputusan final petugas.',count(claims,c=>['Submitted','Under Review'].includes(c.status)),'Warranty Claims','Tinjau klaim']
    ],
    Technician:[
      ['Periksa perangkat dan diagnosis','Gunakan checklist kategori, temuan, foto bukti, kebutuhan komponen, biaya, dan durasi.',count(assigned,t=>['Received','Under Inspection'].includes(t.status)),'Diagnosis','Buka diagnosis'],
      ['Kerjakan tiket yang ditugaskan','Mulai setelah estimasi dibuat dan rencana komponen jelas. Catat aktivitas, part aktual, dan catatan kerja.',count(assigned,t=>['Awaiting Parts','QC Failed','In Repair'].includes(t.status)),'My Repair Jobs','Buka pekerjaan saya'],
      ['Tindak lanjuti hasil QC','QC gagal mengembalikan pekerjaan dengan alasan; lakukan perbaikan ulang dan kirim QC kembali.',count(assigned,t=>t.status==='QC Failed'),'Repair Activities','Lihat pekerjaan ulang']
    ],
    QC:[
      ['Periksa hasil servis','Checklist menyesuaikan jenis perangkat; bukti dan catatan akhir wajib untuk keputusan yang bisa ditelusuri.',count(tickets,t=>t.status==='Awaiting QC'),'Inspection Details','Buka antrean QC'],
      ['Luluskan atau kembalikan','QC gagal wajib disertai alasan dan tiket kembali kepada teknisi. QC lolos membuka pembayaran/serah terima.',count(tickets,t=>!!t.qc),'QC History','Lihat riwayat QC']
    ],
    Owner:[
      ['Pantau kesehatan operasional','Lihat volume, keterlambatan, umur antrean, pendapatan berdasarkan tanggal transaksi, serta garansi.',tickets.length,'Overview','Buka ringkasan'],
      ['Setujui pengecualian bisnis','Tinjau diskon besar, refund, pembelian darurat, koreksi stok, atau goodwill. Pemohon tidak dapat menyetujui permintaannya sendiri.',count(S.approvals||[],a=>a.status==='Pending'),'Persetujuan Pemilik','Tinjau persetujuan'],
      ['Evaluasi kapasitas tim','Bandingkan beban, penyelesaian, QC ulang, dan durasi tiap teknisi dalam periode terpilih.',assigned.length,'Technician Performance','Lihat kinerja']
    ]
  };
  const roleLabels={SuperAdmin:'Super Admin',Admin:'Admin Operasional',Technician:'Teknisi',QC:'Quality Control',Owner:'Pemilik'};
  const mine=role==='Owner'?['Overview','Persetujuan Pemilik']:role==='SuperAdmin'?['Super Admin']:role==='Admin'?['Admin']:role==='Technician'?['Teknisi']:['QC'];
  const processHtml=process.map((p,i)=>`<article class="flow-node ${i===0?'is-external':''}"><span class="flow-node-index">${String(i+1).padStart(2,'0')}</span><strong>${p.n}</strong><small>${p.who}</small><span class="flow-node-count">${p.desc}</span></article>`).join('');
  const actionHtml=(actions[role]||[]).map((s,i)=>`<article class="flow-action"><div class="flow-action-top"><span class="flow-step-index">${String(i+1).padStart(2,'0')}</span><span class="badge ${s[2]?'blue':'gray'}">${s[2]} data</span></div><h2>${s[0]}</h2><p>${s[1]}</p><button class="btn btn-primary" data-page="${s[3]}">${s[4]}</button></article>`).join('');
  const note=role==='SuperAdmin'?'Akses sistem bersifat menyeluruh, tetapi keputusan bisnis tetap memakai alur persetujuan Pemilik dan seluruh override meninggalkan audit.':role==='Owner'?'Pemilik fokus pada pemantauan dan persetujuan pengecualian bisnis; bukan pelaksana servis sehari-hari.':'Konsultasi awal berlangsung lisan di luar sistem. Tiket baru dibuat Admin setelah pelanggan menyepakati layanan awal.';
  return `${heading('Alur Layanan',`Tanggung jawab ${roleLabels[role]||role} dalam layanan servis dan garansi.`)}
    <section class="card flow-overview"><div class="flow-overview-heading"><div><span class="eyebrow">SATU ALUR · LIMA PERAN INTERNAL</span><h2>Dari konsultasi sampai klaim garansi</h2><p>${note}</p></div><span class="badge blue">${roleLabels[role]||role}</span></div><div class="flow-chain">${processHtml}</div><div class="flow-footer"><span>${ic('activity')} Perubahan status, aktivitas, stok, pembayaran, dan klaim tersimpan pada rekam jejak.</span><span>Pelanggan mengakses ringkasan terbatas lewat QR invoice.</span></div></section>
    <div class="flow-section-heading"><div><h2>Tugas yang dapat dilakukan</h2><p>Pilih tindakan untuk masuk ke antrean atau ruang kerja terkait.</p></div></div><section class="flow-actions-grid">${actionHtml}</section>`;
}
const serasiOriginalRenderPage=renderPage;
renderPage=function(){return page==='Alur Layanan'?roleFlowPage():serasiOriginalRenderPage()};

function serasiWarrantyClaimBlock(ticket) {
  if (!ticket.warranty || !ticket.handover || ticket.status !== 'Completed') {
    const message = ticket.status === 'Completed'
      ? 'Layanan ini tidak memiliki garansi servis.'
      : 'QR klaim tersedia setelah perangkat lolos QC, pembayaran lunas, dan serah terima dikonfirmasi.';
    return `<section class="invoice-claim invoice-claim-pending"><div class="invoice-claim-mark">${ic('shield')}</div><div><h3>Informasi garansi</h3><p>${message}</p></div></section>`;
  }

  const invoice = serasiInvoiceNumber(ticket);
  const claimUrl = new URL(window.location.protocol === 'file:' ? 'https://agniaarf.github.io/serasi/' : window.location.href);
  claimUrl.search = '';
  claimUrl.hash = '';
  claimUrl.searchParams.set('claim', '1');
  claimUrl.searchParams.set('reference', invoice);
  const qr = qrcode(0, 'M');
  qr.addData(claimUrl.href);
  qr.make();
  const qrImage = 'data:image/svg+xml,' + encodeURIComponent(qr.createSvgTag({scalable: true}));

  return `<section class="invoice-claim">
    <a class="invoice-claim-qr" href="${esc(claimUrl.href)}" aria-label="Buka portal klaim untuk ${esc(invoice)}">
      <img src="${qrImage}" alt="QR klaim garansi ${esc(invoice)}" width="144" height="144">
    </a>
    <div>
      <h3>Pindai untuk ajukan klaim garansi</h3>
      <p>Nomor invoice terisi saat portal dibuka. Masukkan nomor HP terdaftar untuk melanjutkan.</p>
      <strong>${esc(invoice)}</strong>
      <small>Garansi ${esc(ticket.warranty.id)} · berlaku sampai ${date(ticket.warranty.end)}</small>
      <a class="btn btn-primary" href="${esc(claimUrl.href)}">Buka portal klaim</a>
    </div>
  </section>`;
}

invoiceView=function(t){
  if (!t) return heading('Tagihan tidak ditemukan', 'Pilih tiket untuk melihat tagihan.');
  const warrantyBlock = serasiWarrantyClaimBlock(t);
  return `<div class="invoice"><div class="invoice-head"><div><div class="invoice-logo">SERASI</div><div class="sub-cell">Servis · Garansi · Elektronik</div></div><div style="text-align:right"><h2>TAGIHAN</h2><div class="sub-cell">${serasiInvoiceNumber(t)} · ${date(t.received)}</div></div></div><div class="kv-grid invoice-meta"><div><div class="kv-label">Ditagihkan kepada</div><div class="kv-value">${esc(t.customer)}<br>${esc(t.phone)}<br>${esc(t.email)}</div></div><div><div class="kv-label">Tiket servis</div><div class="kv-value">${t.id}<br>${esc(t.brand)} ${esc(t.model)} · ${esc(t.serial)}</div></div></div><div class="invoice-lines"><div class="mini-stat"><span>Biaya jasa · ${esc(t.recommendation||'Pekerjaan servis')}</span><strong>${money(t.labor)}</strong></div>${(t.parts||[]).map(p=>`<div class="mini-stat"><span>${esc(p.name)} × ${p.qty}</span><strong>${money(p.qty*p.price)}</strong></div>`).join('')}</div><div class="mini-stat invoice-total-line"><strong>Total estimasi</strong><strong>${money(t.estimate)}</strong></div><div class="invoice-total"><span>Sudah dibayar: <strong>${money(t.payment)}</strong></span><span>Sisa tagihan: <strong>${money(Math.max(0,t.estimate-t.payment))}</strong></span></div><div class="alert">Biaya akhir mengikuti rincian estimasi pada tiket servis. Status pembayaran: ${translateText(t.paymentStatus)}.</div>${warrantyBlock}<div class="actions invoice-actions"><button class="btn" data-action="print">Cetak tagihan</button>${role==='Admin'&&t.qc?.passed&&t.payment<t.estimate?btn('Catat pembayaran','go-payment','btn-primary',`data-ticket-id="${t.id}"`):''}</div></div>`;
};
const claimQuery = new URLSearchParams(window.location.search);
if (claimQuery.get('claim') === '1') {
  const reference = (claimQuery.get('reference') || '').trim().toUpperCase();
  if (/^INV-\d{4}-\d{3,}$/.test(reference)) publicClaimReference = reference;
  logged = false;
  publicClaimView = true;
  publicClaimStage = 'lookup';
}
if (logged || publicClaimView) render();
