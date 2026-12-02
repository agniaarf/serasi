/* Role-specific SERASI workflow guide. Kept separate so each operational lane is easy to maintain. */
function roleFlowPage(){
  const tickets=S.tickets||[],claims=S.claims||[];
  const customerTickets=tickets.filter(t=>role!=='Customer'||t.customer==='Andi Pratama');
  const assigned=tickets.filter(t=>t.tech===USERS.Technician);
  const count=(rows,predicate)=>rows.filter(predicate).length;
  const c={
    intake:count(tickets,t=>t.status==='Received'),
    diagnosis:count(assigned,t=>['Received','Under Inspection','QC Failed'].includes(t.status)),
    estimate:count(tickets,t=>t.status==='Awaiting Estimate'),
    approval:count(customerTickets,t=>t.status==='Awaiting Customer Approval'),
    repair:count(assigned,t=>['Awaiting Parts','In Repair','QC Failed'].includes(t.status)),
    qc:count(tickets,t=>t.status==='Awaiting QC'),
    ready:count(customerTickets,t=>t.status==='Ready for Collection'),
    claims:count(claims,x=>role!=='Customer'||x.customer==='Andi Pratama'),
    warranty:count(customerTickets,t=>!!t.warranty)
  };
  const process=[
    {n:'Penerimaan',who:'Admin',role:'Admin',state:'Received',num:c.intake},
    {n:'Diagnosis',who:'Teknisi',role:'Technician',state:'Under Inspection',num:c.diagnosis},
    {n:'Estimasi',who:'Admin',role:'Admin',state:'Awaiting Estimate',num:c.estimate},
    {n:'Persetujuan',who:'Pelanggan',role:'Customer',state:'Awaiting Customer Approval',num:c.approval},
    {n:'Perbaikan',who:'Teknisi',role:'Technician',state:'In Repair',num:c.repair},
    {n:'Pemeriksaan QC',who:'QC',role:'QC',state:'Awaiting QC',num:c.qc},
    {n:'Pembayaran & serah terima',who:'Admin + Pelanggan',role:'Admin',state:'Ready for Collection',num:c.ready},
    {n:'Garansi',who:'Pelanggan + Admin',role:'Customer',state:'Klaim garansi',num:c.claims}
  ];
  const actions={
    Admin:[
      ['Terima perangkat dan buat tiket','Catat pelanggan, kondisi perangkat, keluhan, target, serta teknisi yang ditugaskan.',c.intake,'New Intake','Buka formulir penerimaan'],
      ['Tinjau diagnosis dan terbitkan estimasi','Pastikan temuan teknisi dan rincian biaya lengkap sebelum dikirim ke pelanggan.',c.estimate,'Repair Estimates','Tinjau estimasi'],
      ['Pantau keputusan estimasi pelanggan','Pastikan persetujuan tercatat sebelum pekerjaan normal dimulai; estimasi yang ditolak tidak boleh masuk antrean perbaikan.',c.approval,'Repair Estimates','Lihat keputusan estimasi'],
      ['Catat pembayaran dan serah terima','Pembayaran dicatat sesuai estimasi; serah terima aktif setelah QC lolos dan tagihan lunas.',c.ready,'Device Handover','Buka antrean serah terima'],
      ['Tinjau klaim garansi','Periksa bukti dan riwayat servis, lalu simpan keputusan beserta alasan.',count(claims,x=>['Submitted','Under Review'].includes(x.status)),'Warranty Claims','Tinjau klaim']
    ],
    Technician:[
      ['Periksa perangkat dan catat diagnosis','Dokumentasikan temuan, penyebab, rekomendasi, suku cadang, dan biaya sebelum estimasi dibuat.',c.diagnosis,'Diagnosis','Buka antrean diagnosis'],
      ['Mulai pekerjaan setelah disetujui','Perbaikan normal hanya dapat dimulai setelah pelanggan menyetujui estimasi.',count(assigned,t=>t.status==='Awaiting Parts'),'My Repair Jobs','Lihat pekerjaan saya'],
      ['Catat tindakan dan suku cadang','Simpan catatan kerja per siklus agar QC dan riwayat tiket dapat ditelusuri.',count(assigned,t=>t.status==='In Repair'),'Repair Activities','Buka ruang kerja perbaikan'],
      ['Kirim ke QC atau tindak lanjuti kegagalan','QC gagal mengembalikan tiket ke teknisi dengan alasan yang harus diperbaiki.',count(assigned,t=>t.status==='QC Failed'),'My Repair Jobs','Lihat tiket yang dikembalikan']
    ],
    QC:[
      ['Periksa hasil pekerjaan teknisi','Cocokkan keluhan awal, diagnosis, suku cadang, fungsi perangkat, kondisi fisik, dan aksesori.',c.qc,'Inspection Details','Periksa antrean QC'],
      ['Loloskan atau kembalikan perbaikan','QC lolos membuka tahap pembayaran; QC gagal wajib memiliki alasan dan mengembalikan tiket ke teknisi.',count(tickets,t=>!!t.qc),'QC History','Buka riwayat pemeriksaan']
    ],
    Owner:[
      ['Pantau kondisi operasional','Lihat tiket aktif, keterlambatan, antrean persetujuan, QC, dan perangkat siap diserahkan.',count(tickets,t=>!['Completed','Cancelled'].includes(t.status)),'Overview','Buka ringkasan bisnis'],
      ['Analisis volume dan jenis servis','Gunakan periode laporan yang sama untuk membandingkan tren tiket dan status.',tickets.length,'Service Analytics','Buka analitik servis'],
      ['Tinjau penerimaan dan sisa tagihan','Pembayaran dikelompokkan berdasarkan tanggal transaksi, bukan tanggal tiket dibuat.',count(tickets,t=>t.paymentStatus==='Paid'||t.paymentStatus==='Partially Paid'),'Revenue Reports','Buka laporan pendapatan'],
      ['Evaluasi beban dan durasi teknisi','Bandingkan tiket aktif, penyelesaian, dan rata-rata durasi per teknisi.',assigned.length,'Technician Performance','Buka kinerja teknisi']
    ],
    Customer:[
      ['Lacak tiket dan perkembangan servis','Pelanggan melihat status, target selesai, aktivitas terbaru, dan hasil QC yang boleh dibagikan.',customerTickets.length,'Track Repair','Lacak tiket saya'],
      ['Tinjau estimasi sebelum perbaikan','Setujui atau tolak rincian biaya; teknisi belum boleh memulai pekerjaan normal sebelum keputusan.',c.approval,'Track Repair','Tinjau estimasi'],
      ['Periksa tagihan dan kesiapan pengambilan','Lihat invoice, pembayaran tercatat, hasil QC, lalu konfirmasi penerimaan perangkat.',count(customerTickets,t=>t.decision==='Approved'),'Invoices','Buka tagihan saya'],
      ['Ajukan dan lacak klaim garansi','Masukkan nomor tiket/garansi dan nomor HP, jelaskan keluhan, lampirkan bukti, lalu pantau keputusan petugas.',c.warranty+c.claims,'Warranty','Buka layanan garansi']
    ]
  };
  const steps=actions[role]||[];
  const processHtml=process.map((p,i)=>`<article class="flow-node ${p.role===role||role==='Owner'?'is-mine':''}"><span class="flow-node-index">${String(i+1).padStart(2,'0')}</span><strong>${p.n}</strong><small>${p.who}</small><span class="flow-node-count">${p.num} kasus</span></article>`).join('');
  const actionHtml=steps.map((s,i)=>`<article class="flow-action"><div class="flow-action-top"><span class="flow-step-index">${String(i+1).padStart(2,'0')}</span><span class="badge ${s[2]?'blue':'gray'}">${s[2]} kasus</span></div><h2>${s[0]}</h2><p>${s[1]}</p><button class="btn btn-primary" data-page="${s[3]}">${s[4]} ${ic('arrow')}</button></article>`).join('');
  const note=role==='Owner'?'Pemilik memantau dan mengevaluasi; perubahan status operasional tetap dilakukan oleh Admin, Teknisi, QC, atau Pelanggan yang berwenang.':role==='Customer'?'Pelanggan hanya melihat data miliknya. Keputusan teknis dan keputusan akhir klaim tetap ditangani petugas.':'Setiap langkah mengalir ke role berikutnya. Status tiket, pembayaran, dan klaim garansi dicatat terpisah.';
  return `${heading('Alur Peran',`Tanggung jawab ${role} dalam proses servis dan garansi SERASI.`)}
    <section class="card flow-overview"><div class="flow-overview-heading"><div><span class="eyebrow">SATU PROSES · LIMA PERAN</span><h2>Dari perangkat diterima sampai layanan garansi</h2><p>${note}</p></div><span class="badge blue">Sudut pandang: ${role}</span></div><div class="flow-chain">${processHtml}</div><div class="flow-footer"><span>${ic('activity')} Pemilik memantau seluruh tahap melalui laporan operasional.</span><span>Pembayaran · progres servis · klaim garansi memiliki status masing-masing.</span></div></section>
    <div class="flow-section-heading"><div><h2>Yang dilakukan ${role}</h2><p>Pilih langkah untuk membuka antrean atau halaman kerja terkait.</p></div></div>
    <section class="flow-actions-grid">${actionHtml}</section>`;
}

for(const r of ['Admin','Technician','QC','Owner','Customer'])NAV[r].push(['ALUR LAYANAN',[['Alur Peran','activity']]]);
const serasiOriginalRenderPage=renderPage;
renderPage=function(){return page==='Alur Peran'?roleFlowPage():serasiOriginalRenderPage()};
if(logged)render();
