/* SERASI role boundaries and system administration layer. */
USERS.SuperAdmin='Ayu Maharani';
LOGIN_ACCOUNTS.SuperAdmin={email:'ayu@serasi.id',label:'Super Admin'};
delete LOGIN_ACCOUNTS.Customer;
let superAdminOverride=false;
if(role==='Customer'){role='Admin';page='Dashboard';logged=false;save()}
const serasiSuperAdminNav=[
 ['PUSAT SISTEM',[['Ringkasan Sistem','grid'],['Pengguna & Akses','users'],['Data Master','clipboard'],['Branding','settings'],['Audit Sistem','history']]],
 ...NAV.Admin, ...NAV.Technician, ...NAV.QC, ...NAV.Owner
];
NAV.SuperAdmin=serasiSuperAdminNav;NAV.SuperAdmin.push(['ALUR LAYANAN',[['Alur Layanan','activity']]]);
const serasiBaseDoLogin=doLogin;
doLogin=function(){serasiBaseDoLogin();if(logged&&role==='SuperAdmin'){page='Ringkasan Sistem';save();render()}};
function serasiAudit(action,detail=''){
 const auditRole=superAdminOverride?'SuperAdmin':role;S.auditLog=S.auditLog||[];S.auditLog.unshift({id:`AUD-${Date.now()}`,date:new Date().toISOString(),actor:USERS[auditRole]||'SERASI',role:auditRole,action,detail});
 S.auditLog=S.auditLog.slice(0,300);save();
}
function serasiEnsureSystemData(){
 S.systemUsers=S.systemUsers||Object.entries(LOGIN_ACCOUNTS).map(([r,a])=>({role:r,name:USERS[r],email:a.email,label:a.label,active:true}));
 for(const u of S.systemUsers){if(!LOGIN_ACCOUNTS[u.role])continue;const prior=USERS[u.role];USERS[u.role]=u.name;LOGIN_ACCOUNTS[u.role].email=u.email;LOGIN_ACCOUNTS[u.role].label=u.label;if(u.role==='Technician'){for(let i=0;i<TECHS.length;i++)if(TECHS[i]===prior)TECHS[i]=u.name;for(const t of S.tickets||[])if(t.tech===prior)t.tech=u.name}}
 if(logged){const signed=S.systemUsers.find(u=>u.role===role);if(signed&&!signed.active){logged=false;role='Admin';page='Dashboard';save()}}
 S.systemSettings=S.systemSettings||{brandName:'SERASI',primary:'#d81919',secondary:'#647d11',categories:['Laptop','Smartphone','Desktop PC','Printer','Monitor','Tablet','Lainnya'],qcChecks:{Laptop:['Daya dan pengisian','Layar dan keyboard','Jaringan dan audio','Keluhan utama','Kondisi fisik','Aksesori'],Smartphone:['Daya dan pengisian','Layar dan sentuh','Kamera dan audio','Jaringan','Keluhan utama','Kondisi fisik','Aksesori'],Printer:['Daya dan konektivitas','Hasil cetak','Mekanisme kertas','Keluhan utama','Kondisi fisik','Aksesori'],Umum:['Daya dan fungsi utama','Keluhan utama','Kondisi fisik','Aksesori']}};
}
serasiEnsureSystemData();
S.approvals=S.approvals||[
 {id:'APR-2026-001',type:'Pembelian darurat',subject:'Baterai ASUS VivoBook 14',amount:780000,requester:'Maya Putri',requesterRole:'Admin',reason:'Stok pemasok lokal kosong; komponen dibutuhkan untuk tiket SER-2026-001.',status:'Pending',created:D(-1)},
 {id:'APR-2026-002',type:'Koreksi stok',subject:'Modul layar Samsung Galaxy S22',amount:0,requester:'Rizky Saputra',requesterRole:'Technician',reason:'Satu unit tercatat rusak saat pemeriksaan fisik gudang.',status:'Pending',created:D(0)}
];
function sysTable(head,rows){return `<div class="table-wrap"><table class="table"><thead><tr>${head.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows||`<tr><td colspan="${head.length}" class="empty">Belum ada data.</td></tr>`}</tbody></table></div>`}
function systemOverview(){
 const pending=(S.auditLog||[]).length,accounts=(S.systemUsers||[]).filter(x=>x.active).length,open=S.tickets.filter(t=>!['Completed','Cancelled'].includes(t.status)).length;
 return `${heading('Ringkasan Sistem','Pengaturan akses, standar operasional, dan rekam audit SERASI.')}
 <div class="grid metrics">${metric('Pengguna aktif',accounts,'Akun internal terdaftar','users')}${metric('Tiket aktif',open,'Lintas tahap operasional','ticket')}${metric('Jejak audit',pending,'Perubahan sistem tercatat','history')}</div>
 <div class="grid two-col"><section class="card"><div class="card-head"><h2>Kontrol sistem</h2><span class="badge green">Terpusat</span></div><div class="card-body"><p>Super Admin mengelola akun, hak akses, data master, template QC, dan identitas visual. Perubahan operasional tetap tercatat menurut pelaksana dan tidak menghapus riwayat.</p><div class="actions"><button class="btn btn-primary" data-page="Pengguna & Akses">Kelola akses</button><button class="btn" data-page="Data Master">Atur data master</button><button class="btn" data-page="Branding">Atur branding</button></div></div></section><section class="card"><div class="card-head"><h2>Aktivitas sistem terbaru</h2><button data-page="Audit Sistem">Buka audit</button></div><div class="card-body">${(S.auditLog||[]).slice(0,5).map(a=>`<div class="mini-stat"><span>${esc(a.action)} · ${esc(a.actor)}</span><strong>${new Date(a.date).toLocaleString('id-ID')}</strong></div>`).join('')||'<div class="empty">Belum ada perubahan konfigurasi.</div>'}</div></section></div>
 <section class="card"><div class="card-head"><h2>Akses cepat operasional</h2><span class="badge gray">Tercatat atas akun Super Admin</span></div><div class="card-body actions"><button class="btn" data-page="Service Tickets">Tiket servis</button><button class="btn" data-page="Diagnosis">Diagnosis</button><button class="btn" data-page="Inspection Details">Pemeriksaan QC</button><button class="btn" data-page="Overview">Laporan pemilik</button></div></section>`;
}
function systemUsers(){
 const rows=(S.systemUsers||[]).map((u,i)=>`<tr><td>${i+1}</td><td><strong>${esc(u.name)}</strong><div class="sub-cell">${esc(u.email)}</div></td><td>${esc(u.label)}</td><td>${pill(u.active?'Aktif':'Nonaktif')}</td><td><button class="btn btn-sm ${u.active?'btn-danger':''}" data-action="sys-toggle-user" data-email="${esc(u.email)}">${u.active?'Nonaktifkan':'Aktifkan'}</button></td></tr>`).join('');
 return `${heading('Pengguna & Akses','Kelola akun internal dan status akses. Aktivitas perubahan masuk ke audit.')}
 <section class="card"><div class="card-head"><h2>Akun internal</h2><span class="badge gray">${S.systemUsers.length} akun</span></div>${sysTable(['No.','Nama dan email','Peran','Status','Aksi'],rows)}</section>
 <section class="card detail-card"><h2 class="section-title">Batas persetujuan</h2><p>Pemilik menyetujui pengecualian bisnis. Pemohon tidak dapat menyetujui permintaannya sendiri. Super Admin mengatur akses dan dapat melakukan override darurat dengan alasan wajib.</p></section>`;
}
function systemMaster(){
 const cats=S.systemSettings.categories||[],catRows=cats.map((x,i)=>`<tr><td>${i+1}</td><td>${esc(x)}</td><td>Aktif</td><td><button class="btn btn-sm" data-action="sys-remove-category" data-index="${i}">Arsipkan</button></td></tr>`).join('');
 const qc=S.systemSettings.qcChecks||{};
 return `${heading('Data Master','Atur kategori perangkat dan daftar checklist QC per kategori.')}
 <div class="grid two-col"><section class="card"><div class="card-head"><h2>Kategori perangkat</h2><span class="badge gray">${cats.length} kategori</span></div><form id="sys-category-form" class="card-body inline-form"><div class="field"><label>Kategori baru</label><input name="category" placeholder="Contoh: Konsol permainan" required></div><button class="btn btn-primary" type="submit">Tambah kategori</button></form>${sysTable(['No.','Nama kategori','Status','Aksi'],catRows)}</section>
 <section class="card"><div class="card-head"><h2>Checklist QC</h2><span class="badge blue">Dapat dikonfigurasi</span></div><div class="card-body">${Object.entries(qc).map(([cat,checks])=>`<details class="master-checks"><summary><strong>${esc(cat)}</strong><span>${checks.length} pemeriksaan</span></summary><ul>${checks.map(c=>`<li>${esc(c)}</li>`).join('')}</ul></details>`).join('')}</div></section></div>`;
}
function systemBrand(){const x=S.systemSettings;return `${heading('Branding','Sesuaikan identitas visual untuk satu instalasi SERASI.')}
 <form id="sys-brand-form" class="card form-card"><h2 class="section-title">Identitas layanan</h2><div class="form-grid"><div class="field"><label>Nama layanan</label><input name="brandName" value="${esc(x.brandName)}" required></div><div class="field"><label>Warna utama</label><div class="color-field"><input type="color" name="primary" value="${esc(x.primary)}"><input value="${esc(x.primary)}" aria-label="Kode warna utama" readonly></div></div><div class="field"><label>Warna sekunder</label><div class="color-field"><input type="color" name="secondary" value="${esc(x.secondary)}"><input value="${esc(x.secondary)}" aria-label="Kode warna sekunder" readonly></div></div></div><div class="actions" style="margin-top:16px"><button class="btn btn-primary" type="submit">Simpan branding</button></div></form>
 <section class="card detail-card"><h2 class="section-title">Pratinjau</h2><div class="brand-preview"><strong>${esc(x.brandName)}</strong><span>Servis · Garansi · Elektronik</span><i style="background:${esc(x.primary)}"></i><i style="background:${esc(x.secondary)}"></i></div><p>Konfigurasi ini berlaku pada tampilan peramban untuk prototipe ini.</p></section>`}
function systemAudit(){const rows=(S.auditLog||[]).map((a,i)=>`<tr><td>${i+1}</td><td>${new Date(a.date).toLocaleString('id-ID')}</td><td>${esc(a.actor)}<div class="sub-cell">${esc(a.role)}</div></td><td>${esc(a.action)}</td><td>${esc(a.detail||'—')}</td></tr>`).join('');return `${heading('Audit Sistem','Riwayat perubahan konfigurasi dan tindakan dengan hak khusus.')}
 <section class="card"><div class="card-head"><h2>Riwayat aktivitas</h2><span class="badge gray">${(S.auditLog||[]).length} catatan</span></div>${sysTable(['No.','Waktu','Pelaksana','Aktivitas','Detail'],rows)}</section>`}
function approvalPage(){
 const isOwner=role==='Owner',pending=S.approvals.filter(a=>a.status==='Pending');
 const rows=S.approvals.map((a,i)=>`<tr><td>${i+1}</td><td><strong>${esc(a.id)}</strong><div class="sub-cell">${date(a.created)}</div></td><td>${esc(a.type)}<div class="sub-cell">${esc(a.subject)}</div></td><td>${money(a.amount)}</td><td>${esc(a.requester)}<div class="sub-cell">${translateText(a.requesterRole)}</div></td><td>${pill(a.status==='Pending'?'Menunggu':a.status==='Approved'?'Disetujui':'Ditolak')}</td><td>${isOwner&&a.status==='Pending'&&a.requesterRole!=='Owner'?`<button class="btn btn-sm btn-primary" data-action="review-approval" data-id="${esc(a.id)}">Tinjau</button>`:'—'}</td></tr>`).join('');
 return `${heading('Persetujuan Pemilik',isOwner?'Tinjau pengecualian bisnis sebelum keputusan dijalankan.':'Ajukan pengecualian yang melewati batas operasional biasa.',!isOwner?btn('Ajukan pengecualian','request-approval','btn-primary'):'')}
 <div class="alert">Pemilik menyetujui diskon besar, pembelian darurat, refund, koreksi stok, atau goodwill. Pemohon tidak dapat menyetujui pengajuannya sendiri.</div>
 <section class="card"><div class="card-head"><h2>${isOwner?'Antrean keputusan':'Riwayat pengajuan'}</h2><span class="badge ${pending.length?'amber':'green'}">${pending.length} menunggu</span></div>${sysTable(['No.','Nomor / tanggal','Jenis / objek','Nilai','Pemohon','Status','Aksi'],rows)}</section>`;
}
NAV.Admin.push(['KONTROL OPERASIONAL',[['Persetujuan Pemilik','clipboard']]]);
NAV.Owner.push(['PENGAWASAN',[['Persetujuan Pemilik','clipboard']]]);NAV.SuperAdmin.push(['PENGAWASAN',[['Persetujuan Pemilik','clipboard']]]);
const serasiBaseRenderPage=renderPage;
renderPage=function(){
 if(page==='Persetujuan Pemilik'){if(role==='SuperAdmin'){const prev=role;role='Owner';try{return approvalPage()}finally{role=prev}}return approvalPage();}
 if(role==='SuperAdmin'){
  const systemPages={'Ringkasan Sistem':systemOverview,'Pengguna & Akses':systemUsers,'Data Master':systemMaster,'Branding':systemBrand,'Audit Sistem':systemAudit};
  if(systemPages[page])return systemPages[page]();
  const old=role;role=serasiRoleForPage(page);try{return serasiBaseRenderPage()}finally{role=old}
 }
 return serasiBaseRenderPage();
};
function serasiRoleForPage(p){
 if(['My Repair Jobs','Diagnosis','Repair Activities','Parts Used','Repair History'].includes(p))return'Technician';
 if(['QC Queue','Inspection Details','QC History'].includes(p))return'QC';
 if(p==='Alur Layanan'||p==='Ringkasan Sistem'||p==='Pengguna & Akses'||p==='Data Master'||p==='Branding'||p==='Audit Sistem')return'SuperAdmin';
 if(['Overview','Service Analytics','Revenue Reports','Technician Performance','Operational Reports','Persetujuan Pemilik'].includes(p))return'Owner';
 if(p==='Ticket Details'){if(['My Repair Jobs','Diagnosis','Repair Activities','Parts Used','Repair History'].includes(returnPage))return'Technician';if(['QC Queue','Inspection Details','QC History'].includes(returnPage))return'QC';return'Admin'}
 return'Admin';
}
function serasiSystemAction(action,el){
 if(action==='sys-toggle-user'){const u=S.systemUsers.find(x=>x.email===el.dataset.email);if(!u)return;u.active=!u.active;serasiAudit(u.active?'Aktifkan akun':'Nonaktifkan akun',u.email);notify(`Akses ${u.active?'diaktifkan':'dinonaktifkan'} untuk ${u.name}.`);render();return true}
 if(action==='sys-remove-category'){const i=Number(el.dataset.index),name=S.systemSettings.categories[i];if(name){S.systemSettings.categories.splice(i,1);serasiAudit('Arsipkan kategori',name);notify('Kategori diarsipkan dari pilihan baru.');render()}return true}
 return false;
}
document.addEventListener('click',e=>{
 if(role==='SuperAdmin'){
  const el=e.target.closest('[data-action]');if(el&&serasiSystemAction(el.dataset.action,el)){e.preventDefault();e.stopImmediatePropagation();return}
  const nav=e.target.closest('[data-page]');if(nav&& !['Ringkasan Sistem','Pengguna & Akses','Data Master','Branding','Audit Sistem'].includes(nav.dataset.page)){const prev=role;role=serasiRoleForPage(nav.dataset.page);setTimeout(()=>{role=prev;save();render()},0)}
  else if(el&&!['workspace-menu','profile-menu','notifications','logout'].includes(el.dataset.action)){const prev=role;role=serasiRoleForPage(page);superAdminOverride=true;setTimeout(()=>{role=prev;superAdminOverride=false;save();render()},0)}
 }
},true);
document.addEventListener('submit',e=>{
 const form=e.target;
 if(role==='SuperAdmin'&&form.id==='sys-category-form'){e.preventDefault();const name=String(new FormData(form).get('category')||'').trim();if(!name)return;const cats=S.systemSettings.categories;if(cats.some(x=>x.toLowerCase()===name.toLowerCase())){notify('Kategori tersebut sudah tersedia.');return}cats.push(name);serasiAudit('Tambah kategori perangkat',name);notify('Kategori perangkat ditambahkan.');render();return}
 if(role==='SuperAdmin'&&form.id==='sys-brand-form'){e.preventDefault();const v=Object.fromEntries(new FormData(form).entries());S.systemSettings.brandName=String(v.brandName||'SERASI').trim();S.systemSettings.primary=v.primary;S.systemSettings.secondary=v.secondary;document.documentElement.style.setProperty('--color-serasi-red',v.primary);document.documentElement.style.setProperty('--color-serasi-red-dark',v.primary);document.documentElement.style.setProperty('--color-serasi-forest',v.secondary);document.documentElement.style.setProperty('--color-serasi-olive',v.secondary);localStorage.setItem('serasi-branding',JSON.stringify(S.systemSettings));serasiAudit('Ubah identitas visual',`${v.brandName}; ${v.primary}; ${v.secondary}`);notify('Branding tersimpan untuk peramban ini.');render();return}
 if(logged&&role==='SuperAdmin'&&form.id!=='login-form'){const prev=role;role=serasiRoleForPage(page);superAdminOverride=true;setTimeout(()=>{role=prev;superAdminOverride=false;save();render()},0)}
},true);
document.documentElement.style.setProperty('--color-serasi-red',S.systemSettings.primary||'#d81919');document.documentElement.style.setProperty('--color-serasi-red-dark',S.systemSettings.primary||'#d81919');document.documentElement.style.setProperty('--color-serasi-forest',S.systemSettings.secondary||'#647d11');document.documentElement.style.setProperty('--color-serasi-olive',S.systemSettings.secondary||'#647d11');
const serasiAlignmentRender=render;
render=function(){serasiAlignmentRender();if(role==='SuperAdmin'){document.querySelectorAll('.nav-item').forEach(b=>{if(b.dataset.page===page)b.classList.add('active')})}};
render();


const serasiOriginalHeading=heading;
heading=function(title,sub,buttons=''){const h=serasiOriginalHeading(title,sub,buttons);return role==='SuperAdmin'?h.replace('AREA KERJA','ADMINISTRASI SISTEM'):h};
const serasiOriginalAddLog=addLog;
addLog=function(t,text,actor=USERS[role]){if(!superAdminOverride)return serasiOriginalAddLog(t,text,actor);const who=`${USERS.SuperAdmin} · Super Admin`;serasiOriginalAddLog(t,text,who);serasiAudit('Tindakan operasional khusus',`${t.id}: ${text}`)};
Object.assign(IDIOM,{
 'Awaiting Customer Approval':'Estimasi','Awaiting Estimate':'Estimasi','Estimate Rejected':'Ditolak','Awaiting Parts':'Komponen','Ready for Repair':'Siap','In Repair':'Servis','Awaiting QC':'QC','QC Failed':'Ulang','Ready for Collection':'Siap','Completed':'Selesai','Cancelled':'Batal','Received':'Diterima','Under Inspection':'Inspeksi',
 'Awaiting approval':'Estimasi','Customer estimates to review':'Estimasi dicatat setelah konsultasi lisan','Approved work underway':'Pekerjaan berjalan sesuai estimasi','Review approved charges, record payments, and open invoice previews.':'Tinjau estimasi pada tiket, catat pembayaran, dan buka pratinjau tagihan.','Needs your review':'Tiket perlu ditindaklanjuti','Estimate awaiting a decision':'Estimasi tercatat setelah konsultasi lisan','Awaiting quality control':'Antrean QC','Ready for inspection':'Siap diperiksa','OWNER WORKSPACE':'AREA PEMILIK','SuperAdmin':'Super Admin'
});
const serasiOriginalPill=pill;
pill=function(s){const labels={'Received':'Diterima','Under Inspection':'Inspeksi','Awaiting Estimate':'Estimasi','Awaiting Customer Approval':'Estimasi','Estimate Rejected':'Ditolak','Awaiting Parts':'Komponen','Ready for Repair':'Siap','In Repair':'Servis','Awaiting QC':'QC','QC Failed':'Ulang','Ready for Collection':'Siap','Completed':'Selesai','Cancelled':'Batal','Pending':'Menunggu','Approved':'Disetujui','Rejected':'Ditolak','Submitted':'Diajukan','Under Review':'Ditinjau','In Progress':'Proses','Resolved':'Tuntas'};return `<span class="badge ${s==='Ready for Repair'?'blue':statusClass(s)}">${esc(labels[s]||translateText(s))}</span>`};
for(const t of S.tickets||[]){
 if(t.status==='Awaiting Customer Approval')t.status=t.estimate?((t.parts||[]).length?'Awaiting Parts':'Ready for Repair'):'Awaiting Estimate';
 if(t.decision){delete t.decision;delete t.decisionDate;delete t.decisionReason}
 for(const a of t.activities||[])if(/estimate approved|customer approved|estimate rejected|customer rejected/i.test(a[1]||''))a[1]='Kesepakatan awal servis dicatat setelah konsultasi lisan';
}
const serasiOriginalIntake=intakePage;
intakePage=function(){
 const people=[...new Map((S.tickets||[]).map(t=>[t.customer,{name:t.customer,phone:t.phone,email:t.email}])).values()];
 const categories=S.systemSettings.categories||['Laptop','Smartphone','Desktop PC','Printer','Monitor','Tablet','Lainnya'];
 const ticket=page==='Edit Intake'?byId(selected):null;
 if(page==='Edit Intake'&&(!ticket||ticket.status!=='Received')){
  return heading('Tiket tidak dapat diedit','Edit tersedia untuk tiket yang baru diterima.','<button class="btn" data-page="Service Tickets">Kembali</button>');
 }
 const actions=`<button type="button" class="btn" data-action="cancel-intake">Kembali</button>
  <button type="submit" class="btn btn-primary" form="intake-form">Simpan</button>`;
 return `${heading(ticket?'Edit Penerimaan Servis':'Penerimaan Servis',ticket?ticket.id:'Catat pelanggan, perangkat, dan penugasan servis.',actions)}
 <form id="intake-form"><section class="card form-card"><h2 class="section-title">Pelanggan</h2><div class="form-grid"><div class="field full"><label for="intake-customer-search">Cari nama atau pilih pelanggan terdaftar</label><div class="form-search">${ic('search')}<input id="intake-customer-search" list="intake-customer-list" placeholder="Cari nama pelanggan"></div><datalist id="intake-customer-list">${people.map(p=>`<option value="${esc(p.name)}">${esc(p.phone||'')}</option>`).join('')}</datalist><input type="hidden" name="existing" id="intake-existing"></div><div class="field"><label>Nama pelanggan *</label><input required name="customer" id="intake-customer-name" placeholder="Nama lengkap"></div><div class="field"><label>Nomor HP *</label><input required name="phone" id="intake-customer-phone" inputmode="tel" placeholder="08xx-xxxx-xxxx"></div><div class="field"><label>Email</label><input name="email" id="intake-customer-email" type="email" placeholder="nama@email.id"></div><div class="field full"><label>Catatan konsultasi lisan</label><input name="notes" placeholder="Ringkasan kebutuhan awal, bila perlu"></div></div><label class="checkline intake-verbal"><input type="checkbox" name="verbalAgreement" required><span>Pelanggan telah menyepakati layanan awal secara lisan sebelum tiket dibuat.</span></label></section>
 <section class="card form-card"><h2 class="section-title">Perangkat</h2><div class="form-grid"><div class="field"><label>Kategori perangkat *</label><select required name="category"><option value="">Pilih kategori</option>${categories.map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('')}</select></div><div class="field"><label>Merek *</label><input required name="brand" placeholder="Contoh: ASUS"></div><div class="field"><label>Model *</label><input required name="model" placeholder="Nama model"></div><div class="field"><label>Nomor seri / IMEI</label><input name="serial" placeholder="Nomor seri"></div><div class="field"><label>Aksesori yang diterima</label><input name="accessories" placeholder="Adaptor, tas, kabel"></div><div class="field"><label>Kondisi fisik *</label><input required name="condition" placeholder="Goresan, retak, kondisi layar"></div><div class="field full"><label>Foto kondisi awal (opsional)</label><input id="intake-photo" type="file" accept="image/*" multiple><div id="intake-photo-preview" class="photo-preview" aria-live="polite"></div><small>Foto ditinjau bersama pelanggan saat perangkat diterima.</small></div></div></section>
 <section class="card form-card"><h2 class="section-title">Keluhan servis</h2><div class="form-grid"><div class="field full"><label>Keluhan pelanggan *</label><textarea required name="complaint" placeholder="Catat keluhan menggunakan kata-kata pelanggan"></textarea></div><div class="field full"><label>Checklist penerimaan</label><div class="check-grid"><label class="checkline"><input type="checkbox" name="power"> Daya perangkat dicek</label><label class="checkline"><input type="checkbox" name="screen"> Layar/kondisi fisik dicek</label><label class="checkline"><input type="checkbox" name="accessories-check"> Aksesori dicatat</label><label class="checkline"><input type="checkbox" name="data"> Risiko data disampaikan</label></div></div></div></section>
 <section class="card form-card"><h2 class="section-title">Penugasan dan target</h2><div class="form-grid"><div class="field"><label>Prioritas</label><select name="priority"><option>Normal</option><option>Low</option><option>High</option><option>Urgent</option></select></div><div class="field"><label>Tanggal diterima</label><input name="received" type="date" value="${D(0)}"></div><div class="field"><label>Target selesai</label><input name="due" type="date" value="${D(5)}"></div><div class="field"><label>Teknisi penanggung jawab *</label><select required name="tech">${TECHS.map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('')}</select></div></div></section></form>`;
};
document.addEventListener('input',e=>{if(e.target.id!=='intake-customer-search')return;const p=(S.tickets||[]).find(t=>t.customer.toLowerCase()===e.target.value.trim().toLowerCase());const hidden=document.getElementById('intake-existing');if(hidden)hidden.value=p?p.customer:'';const n=document.getElementById('intake-customer-name'),ph=document.getElementById('intake-customer-phone'),em=document.getElementById('intake-customer-email');if(p){if(n)n.value=p.customer;if(ph)ph.value=p.phone||'';if(em)em.value=p.email||''}else if(!e.target.value){if(n)n.value='';if(ph)ph.value='';if(em)em.value=''}});
document.addEventListener('submit',e=>{if(e.target.id==='intake-form'&&!e.target.elements.verbalAgreement.checked){e.preventDefault();e.stopImmediatePropagation();notify('Catat persetujuan lisan pelanggan sebelum membuat tiket.')}},true);
function approvalDialog(id){const a=S.approvals.find(x=>x.id===id);if(!a)return;openModal(`Tinjau ${a.id}`,`<div class="alert">${esc(a.type)} · ${esc(a.subject)} · ${money(a.amount)}</div><p><strong>Pemohon:</strong> ${esc(a.requester)} · ${translateText(a.requesterRole)}</p><p>${esc(a.reason)}</p><form id="approval-review-form" data-id="${esc(id)}"><div class="field"><label>Alasan keputusan *</label><textarea name="reason" required minlength="8" placeholder="Catat dasar keputusan agar dapat diaudit"></textarea></div></form>`,`<button class="btn btn-danger" data-action="decide-approval" data-result="Rejected" data-id="${esc(id)}">Tolak</button><button class="btn btn-primary" data-action="decide-approval" data-result="Approved" data-id="${esc(id)}">Setujui</button>`)}
function requestApprovalDialog(){openModal('Ajukan pengecualian bisnis',`<form id="exception-request-form"><div class="field"><label>Jenis pengecualian *</label><select required name="type"><option value="">Pilih jenis</option><option>Pembelian darurat</option><option>Diskon khusus</option><option>Refund</option><option>Koreksi stok</option><option>Klaim goodwill</option></select></div><div class="field"><label>Objek terkait *</label><input required name="subject" placeholder="Barang atau tiket terkait"></div><div class="field"><label>Nilai (Rp)</label><input name="amount" type="number" min="0" value="0"></div><div class="field"><label>Alasan *</label><textarea required minlength="12" name="reason" placeholder="Jelaskan urgensi dan dampak jika ditunda"></textarea></div></form>`,`<button class="btn" data-action="close-modal">Batal</button><button class="btn btn-primary" data-action="save-exception">Kirim ke Pemilik</button>`)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(!b)return;const a=b.dataset.action;if(a==='request-approval'){requestApprovalDialog();return}if(a==='review-approval'){approvalDialog(b.dataset.id);return}if(a==='decide-approval'){if(role!=='Owner')return;const f=document.getElementById('approval-review-form');if(!f||!f.reportValidity())return;const record=S.approvals.find(x=>x.id===b.dataset.id);if(!record||record.status!=='Pending'||record.requesterRole==='Owner'){notify('Pengaju tidak dapat menyetujui permintaannya sendiri.');return}record.status=b.dataset.result;record.decisionReason=String(new FormData(f).get('reason')).trim();record.decidedBy=USERS[superAdminOverride?'SuperAdmin':'Owner'];record.decidedAt=D(0);serasiAudit(`${record.status==='Approved'?'Setujui':'Tolak'} pengecualian`,`${record.id}: ${record.decisionReason}`);document.getElementById('modal-root')?.remove();notify(`Pengajuan ${record.status==='Approved'?'disetujui':'ditolak'} dan keputusan tercatat.`);render();return}if(a==='save-exception'){const f=document.getElementById('exception-request-form');if(!f||!f.reportValidity())return;const v=Object.fromEntries(new FormData(f).entries()),id=`APR-2026-${String(Math.max(0,...S.approvals.map(x=>Number(x.id.split('-').at(-1))||0))+1).padStart(3,'0')}`;S.approvals.unshift({id,type:v.type,subject:v.subject,amount:Number(v.amount)||0,reason:v.reason,requester:USERS[role],requesterRole:role,status:'Pending',created:D(0)});serasiAudit('Ajukan pengecualian bisnis',`${id}: ${v.type} · ${v.subject}`);document.getElementById('modal-root')?.remove();notify('Pengajuan dikirim ke antrean Pemilik.');render()}});
document.documentElement.style.setProperty('--color-serasi-red',S.systemSettings.primary||'#d81919');document.documentElement.style.setProperty('--color-serasi-red-dark',S.systemSettings.primary||'#d81919');document.documentElement.style.setProperty('--color-serasi-forest',S.systemSettings.secondary||'#647d11');document.documentElement.style.setProperty('--color-serasi-olive',S.systemSettings.secondary||'#647d11');
const serasiRoleLogin=doLogin;
doLogin=function(){const email=document.getElementById('login-email')?.value.trim().toLowerCase(),u=(S.systemUsers||[]).find(x=>x.email.toLowerCase()===email);if(u&&!u.active){notify('Akun ini dinonaktifkan oleh Super Admin.');return}serasiRoleLogin()};
render();
S.inventory=S.inventory||[];
if(!S.inventory.length){const parts=[...new Map((S.tickets||[]).flatMap(t=>t.parts||[]).map(p=>[p.name,p])).values()];S.inventory=parts.map((p,i)=>({id:`STK-${String(i+1).padStart(3,'0')}`,sku:`SR-${String(i+1).padStart(3,'0')}`,name:p.name,category:'Komponen servis',onHand:/thermal paste/i.test(p.name)?0:3,reserved:0,minStock:2,unitCost:Number(p.price)||0}));S.inventory.push({id:'STK-099',sku:'SR-099',name:'Baterai universal servis',category:'Smartphone',onHand:1,reserved:0,minStock:2,unitCost:350000});save()}
function estimateStockAvailable(t){return (t.parts||[]).every(p=>{const item=S.inventory.find(x=>x.name.toLowerCase()===String(p.name).toLowerCase());return item&&item.onHand>=Number(p.qty||1)})}
function reserveEstimateParts(t){if(t.stockReservation)return true;const requirements=t.parts||[];if(!requirements.length)return true;if(!estimateStockAvailable(t))return false;const reserved=[];for(const p of requirements){const item=S.inventory.find(x=>x.name.toLowerCase()===String(p.name).toLowerCase()),qty=Number(p.qty)||1;item.onHand-=qty;item.reserved=(Number(item.reserved)||0)+qty;reserved.push({inventoryId:item.id,name:item.name,qty})}t.stockReservation=reserved;return true}
NAV.Admin.push(['PERSEDIAAN',[['Persediaan Komponen','device']]]);NAV.SuperAdmin.push(['PERSEDIAAN',[['Persediaan Komponen','device']]]);
function inventoryPage(){const rows=S.inventory.map((x,i)=>`<tr><td>${i+1}</td><td><strong>${esc(x.name)}</strong><div class="sub-cell">${esc(x.sku)}</div></td><td>${esc(x.category)}</td><td>${money(x.unitCost)}</td><td>${x.onHand}</td><td>${x.reserved||0}</td><td>${x.minStock}</td><td>${pill(x.onHand<=x.minStock?'Rendah':'Tersedia')}</td><td>${btn('Terima stok','receive-stock','',`data-stock-id="${esc(x.id)}"`)}</td></tr>`).join('');return `${heading('Persediaan Komponen','Pantau stok suku cadang untuk membantu menentukan target penyelesaian servis.')}
 <section class="card"><div class="card-head"><h2>Stok komponen</h2><span class="badge amber">${S.inventory.filter(x=>x.onHand<=x.minStock).length} perlu dipantau</span></div>${sysTable(['No.','Komponen / SKU','Kategori','Biaya satuan','Tersedia','Dipesan','Batas minimum','Status','Aksi'],rows)}</section>
 <section class="card detail-card"><h2 class="section-title">Aturan pencatatan</h2><p>Estimasi teknisi memeriksa ketersediaan komponen. Stok cukup membuka status Siap; jika kurang, tiket menunggu komponen. Penerimaan stok memperbarui antrean yang sudah menunggu.</p></section>`}
const serasiRoleRenderPage=renderPage;
renderPage=function(){if(page==='Persediaan Komponen'){if(role==='SuperAdmin'){const prev=role;role='Admin';try{return inventoryPage()}finally{role=prev}}return inventoryPage()}return serasiRoleRenderPage()};
const serasiOriginalClickAction=clickAction;
clickAction=function(action,el){
 if(action==='receive-stock'&&role==='Admin'){const item=S.inventory.find(x=>x.id===el.dataset.stockId);if(!item)return;openModal('Terima stok komponen',`<p>${esc(item.name)} · stok tersedia saat ini ${item.onHand} unit.</p><form id="restock-form" data-stock-id="${esc(item.id)}"><div class="field"><label>Jumlah diterima *</label><input type="number" min="1" name="quantity" required></div><div class="field"><label>Referensi penerimaan</label><input name="reference" placeholder="Nomor nota / pemasok"></div></form>`,`<button class="btn" data-action="close-modal">Batal</button><button class="btn btn-primary" data-action="save-restock">Simpan penerimaan</button>`);return}
 return serasiOriginalClickAction(action,el)
};
const serasiOriginalApprovalRender=renderPage;
renderPage=function(){if(page==='Persediaan Komponen'){if(role==='SuperAdmin'){const old=role;role='Admin';try{return inventoryPage()}finally{role=old}}return inventoryPage()}if(page==='Persetujuan Pemilik'){if(role==='SuperAdmin'){const prev=role;role='Owner';try{return approvalPage()}finally{role=prev}}return approvalPage();}return serasiOriginalApprovalRender()};
document.addEventListener('click',e=>{const b=e.target.closest('[data-action="save-restock"]');if(!b)return;const f=document.getElementById('restock-form');if(!f||!f.reportValidity())return;const n=Number(new FormData(f).get('quantity')),item=S.inventory.find(x=>x.id===f.dataset.stockId);if(!item||n<1)return;item.onHand+=n;const ref=String(new FormData(f).get('reference')||'').trim();serasiAudit('Penerimaan stok',`${item.name}: +${n} unit${ref?` · ${ref}`:''}`);for(const t of S.tickets.filter(t=>t.status==='Awaiting Parts'&&estimateStockAvailable(t))){reserveEstimateParts(t);t.status='Ready for Repair';addLog(t,'Komponen tersedia dan dialokasikan dari persediaan')}document.getElementById('modal-root')?.remove();notify('Penerimaan stok dicatat; antrean komponen diperbarui.');render()},true);
document.addEventListener('submit',e=>{if(e.target.id==='restock-form'){e.preventDefault();document.querySelector('[data-action="save-restock"]')?.click()}},true);
const serasiBaseStyle=render;
render=function(){serasiBaseStyle();if(role==='SuperAdmin')document.querySelectorAll('.nav-item').forEach(b=>{if(b.dataset.page===page)b.classList.add('active')})};
function dashboard(){return adminDashboard()}
function showIntakePhotos(form, photos){
 const preview=form.querySelector('#intake-photo-preview');
 preview.replaceChildren(...photos.map(photo=>{
  const figure=document.createElement('figure');
  const img=document.createElement('img');
  img.src=photo.dataUrl;
  img.alt='Kondisi perangkat saat diterima';
  const name=document.createElement('figcaption');
  name.textContent=photo.name;
  figure.append(img,name);
  return figure;
 }));
}

const renderBeforeIntakeValues=render;
render=function(){
 renderBeforeIntakeValues();
 const form=document.getElementById('intake-form');
 const ticket=page==='Edit Intake'?byId(selected):null;
 if(!form||!ticket)return;
 const savedComplaint=String(ticket.complaint||'');
 const [complaint,legacyNote]=ticket.notes==null?savedComplaint.split(/ Intake note: (.*)/s):[savedComplaint];
 const values={...ticket,complaint,notes:ticket.notes??legacyNote??''};
 for(const name of ['customer','phone','email','category','brand','model','serial','accessories','condition','complaint','notes','priority','received','due','tech']){
  const control=form.elements[name];
  const value=values[name];
  if(value==null)continue;
  if(control instanceof HTMLSelectElement&&value&&!Array.from(control.options).some(option=>option.value===value)){
   control.add(new Option(value,value));
  }
  control.value=value;
 }
 form.elements.verbalAgreement.checked=ticket.verbalAgreement!==false;
 for(const name of intakeChecklistFields)form.elements[name].checked=!!ticket.intakeChecklist?.[name];
 showIntakePhotos(form,ticket.photos||[]);
};

document.addEventListener('change',event=>{
 const input=event.target;
 if(input.id!=='intake-photo')return;
 const form=input.form;
 const files=Array.from(input.files||[]);
 form.intakePhotos=undefined;
 form.intakePhotoRequest=null;
 const prior=page==='Edit Intake'?byId(selected)?.photos||[]:[];
 showIntakePhotos(form,prior);
 if(!files.length)return;
 if(files.length>3||files.some(file=>file.size>2*1024*1024)){
  input.value='';
  notify('Pilih maksimal tiga foto, masing-masing paling besar 2 MB.');
  return;
 }
 const request=Promise.all(files.map(file=>new Promise((resolve,reject)=>{
  const reader=new FileReader();
  reader.onload=()=>resolve({name:file.name,type:file.type,dataUrl:reader.result});
  reader.onerror=reject;
  reader.readAsDataURL(file);
 }))).then(photos=>{
  if(form.intakePhotoRequest!==request)return;
  form.intakePhotos=photos;
  showIntakePhotos(form,photos);
 }).catch(()=>{
  if(form.intakePhotoRequest!==request)return;
  input.value='';
  notify('Foto tidak dapat dibaca. Coba pilih berkas lain.');
 }).finally(()=>{
  if(form.intakePhotoRequest===request)form.intakePhotoRequest=null;
 });
 form.intakePhotoRequest=request;
});
document.addEventListener('submit',async event=>{
 const form=event.target;
 if(form.id!=='intake-form'||!form.intakePhotoRequest)return;
 event.preventDefault();
 event.stopImmediatePropagation();
 if(form.waitingForIntakePhotos)return;
 form.waitingForIntakePhotos=true;
 const request=form.intakePhotoRequest;
 await request;
 form.waitingForIntakePhotos=false;
 if(form.isConnected&&form.intakePhotos)form.requestSubmit();
},true);

render();




for(const t of S.tickets.filter(x=>['Awaiting Parts','Ready for Repair'].includes(x.status)&&x.estimate>0)){if(estimateStockAvailable(t)){reserveEstimateParts(t);t.status='Ready for Repair'}}


render();

const serasiOriginalSystemUsers=systemUsers;
systemUsers=function(){const rows=S.systemUsers.map((u,i)=>`<tr><td>${i+1}</td><td><strong>${esc(u.name)}</strong><div class="sub-cell">${esc(u.email)}</div></td><td>${esc(u.label)}</td><td>${pill(u.active?'Aktif':'Nonaktif')}</td><td><div class="actions"><button class="btn btn-sm" data-action="sys-edit-user" data-email="${esc(u.email)}">Edit</button><button class="btn btn-sm ${u.active?'btn-danger':''}" data-action="sys-toggle-user" data-email="${esc(u.email)}">${u.active?'Nonaktifkan':'Aktifkan'}</button></div></td></tr>`).join('');return `${heading('Pengguna & Akses','Kelola akun internal. Peran sistem terpisah dari persetujuan bisnis.')}
 <section class="card"><div class="card-head"><h2>Akun internal</h2><span class="badge gray">${S.systemUsers.length} akun</span></div>${sysTable(['No.','Nama dan email','Peran','Status','Aksi'],rows)}</section>
 <section class="card detail-card"><h2 class="section-title">Kontrol akses</h2><p>Peran akun menetapkan modul yang dapat digunakan. Super Admin mengelola konfigurasi dan audit; Pemilik memutuskan pengecualian. Pelanggan tidak memiliki akun internal dan masuk lewat QR terbatas.</p></section>`};
function editSystemUser(email){const u=S.systemUsers.find(x=>x.email===email);if(!u)return;openModal('Ubah akun internal',`<form id="sys-user-form" data-role="${esc(u.role)}"><div class="field"><label>Nama pengguna *</label><input name="name" value="${esc(u.name)}" required></div><div class="field"><label>Email masuk *</label><input type="email" name="email" value="${esc(u.email)}" required></div><div class="field"><label>Peran</label><input value="${esc(u.label)}" disabled><small>Peran inti tidak diubah dari formulir ini agar penugasan tiket dan rekam audit tetap konsisten.</small></div></form>`,`<button class="btn" data-action="close-modal">Batal</button><button class="btn btn-primary" data-action="save-system-user">Simpan perubahan</button>`)}
const serasiSystemActionOriginal=serasiSystemAction;
serasiSystemAction=function(action,el){if(action==='sys-edit-user'){editSystemUser(el.dataset.email);return true}if(action==='sys-toggle-user'){const u=S.systemUsers.find(x=>x.email===el.dataset.email);if(u?.role==='SuperAdmin'&&u.active){notify('Akun Super Admin aktif tidak dapat menonaktifkan dirinya sendiri.');return true}}return serasiSystemActionOriginal(action,el)};
document.addEventListener('click',e=>{const b=e.target.closest('[data-action="save-system-user"]');if(!b)return;const f=document.getElementById('sys-user-form');if(!f||!f.reportValidity())return;const v=Object.fromEntries(new FormData(f).entries()),u=S.systemUsers.find(x=>x.role===f.dataset.role);if(!u)return;const oldName=u.name,oldEmail=u.email,newEmail=String(v.email).trim().toLowerCase();if(S.systemUsers.some(x=>x!==u&&x.email.toLowerCase()===newEmail)){notify('Email sudah digunakan akun internal lain.');return}u.name=String(v.name).trim();u.email=newEmail;USERS[u.role]=u.name;LOGIN_ACCOUNTS[u.role].email=u.email;if(u.role==='Technician'){for(let i=0;i<TECHS.length;i++)if(TECHS[i]===oldName)TECHS[i]=u.name;for(const t of S.tickets)if(t.tech===oldName)t.tech=u.name}serasiAudit('Ubah akun internal',`${oldName} (${oldEmail}) → ${u.name} (${u.email})`);document.getElementById('modal-root')?.remove();notify('Perubahan akun internal tersimpan.');render()});
const serasiOriginalTicketDetail=ticketDetail;
ticketDetail=function(){const t=byId(),html=serasiOriginalTicketDetail();if(!t?.photos?.length)return html;const photos=`<section class="card detail-card intake-photo-card"><h2 class="section-title">Foto kondisi saat diterima</h2><div class="photo-preview">${t.photos.map(x=>`<figure><img src="${x.dataUrl}" alt="${esc(t.id)} · ${esc(x.name)}"><figcaption>${esc(x.name)}</figcaption></figure>`).join('')}</div></section>`;return html.replace('<div class="detail-layout">',`${photos}<div class="detail-layout">`)};


S.systemSettings.archivedCategories=S.systemSettings.archivedCategories||[];
const serasiMasterPage=systemMaster;
systemMaster=function(){const cats=S.systemSettings.categories||[],qc=S.systemSettings.qcChecks||{},catRows=cats.map((x,i)=>`<tr><td>${i+1}</td><td>${esc(x)}</td><td>${pill('Aktif')}</td><td><button class="btn btn-sm" data-action="sys-remove-category" data-index="${i}">Arsipkan</button></td></tr>`).join(''),checkRows=Object.entries(qc).flatMap(([cat,checks])=>checks.map((c,i)=>`<tr><td>${esc(cat)}</td><td>${esc(c)}</td><td><button class="btn btn-sm" data-action="sys-remove-check" data-category="${esc(cat)}" data-index="${i}">Hapus dari template</button></td></tr>`)).join('');return `${heading('Data Master','Atur kategori perangkat aktif dan checklist QC per kategori.')}
 <div class="grid two-col"><section class="card"><div class="card-head"><h2>Kategori perangkat</h2><span class="badge gray">${cats.length} aktif</span></div><form id="sys-category-form" class="card-body inline-form"><div class="field"><label>Kategori baru</label><input name="category" placeholder="Contoh: Konsol permainan" required></div><button class="btn btn-primary" type="submit">Tambah kategori</button></form>${sysTable(['No.','Nama kategori','Status','Aksi'],catRows)}<div class="card-body"><strong>Kategori diarsipkan</strong><p>${(S.systemSettings.archivedCategories||[]).map(esc).join(' · ')||'Belum ada kategori diarsipkan.'}</p></div></section>
 <section class="card"><div class="card-head"><h2>Template checklist QC</h2><span class="badge blue">${Object.values(qc).reduce((n,x)=>n+x.length,0)} pemeriksaan</span></div><form id="sys-qc-form" class="card-body"><div class="field"><label>Kategori</label><select name="category" required>${Object.keys(qc).map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join('')}</select></div><div class="field"><label>Pemeriksaan baru</label><input name="check" required placeholder="Contoh: Port USB berfungsi"></div><button class="btn btn-primary" type="submit">Tambah pemeriksaan</button></form>${sysTable(['Kategori','Pemeriksaan','Aksi'],checkRows)}</section></div>`};
const serasiSystemActionExtended=serasiSystemAction;
serasiSystemAction=function(action,el){
 const destructive=['sys-remove-category','sys-remove-check'];
 if(destructive.includes(action)&&el.dataset.confirmed!=='true'){
  const isCategory=action==='sys-remove-category';
  const index=Number(el.dataset.index);
  const category=el.dataset.category||'';
  const name=isCategory?S.systemSettings.categories[index]:S.systemSettings.qcChecks[category]?.[index];
  if(!name)return true;
  openModal(isCategory?'Arsipkan kategori?':'Hapus pemeriksaan?',
   `<p><strong>${esc(name)}</strong></p><p>${isCategory?'Kategori tidak lagi tersedia untuk penerimaan baru.':'Pemeriksaan dihapus dari template QC untuk pemeriksaan berikutnya.'}</p>`,
   `<button type="button" class="btn btn-destructive" data-action="${action}" data-index="${index}" data-category="${esc(category)}" data-confirmed="true">${isCategory?'Arsipkan':'Hapus pemeriksaan'}</button>`);
  return true;
 }
 if(destructive.includes(action))document.getElementById('modal-root')?.remove();
 if(action==='sys-remove-category'){const index=Number(el.dataset.index),name=S.systemSettings.categories[index];if(name){S.systemSettings.categories.splice(index,1);S.systemSettings.archivedCategories.push(name);serasiAudit('Arsipkan kategori perangkat',name);notify('Kategori diarsipkan. Data tiket lama tetap tersimpan.');render()}return true}if(action==='sys-remove-check'){const cat=el.dataset.category,index=Number(el.dataset.index),check=S.systemSettings.qcChecks[cat]?.[index];if(check){S.systemSettings.qcChecks[cat].splice(index,1);serasiAudit('Ubah checklist QC',`${cat}: hapus ${check}`);notify('Pemeriksaan dihapus dari template baru.');render()}return true}return serasiSystemActionExtended(action,el)};
document.addEventListener('submit',e=>{const f=e.target;if(role!=='SuperAdmin'||f.id!=='sys-qc-form')return;e.preventDefault();const v=Object.fromEntries(new FormData(f).entries()),list=S.systemSettings.qcChecks[v.category];if(!list||list.some(x=>x.toLowerCase()===v.check.trim().toLowerCase())){notify('Pemeriksaan sudah ada pada template.');return}list.push(v.check.trim());serasiAudit('Ubah checklist QC',`${v.category}: tambah ${v.check.trim()}`);notify('Template QC diperbarui.');render()},true);
/* Enforce each role's navigation and page allowlist independently. */
const SERASI_ROLE_PAGES={
 SuperAdmin:['Ringkasan Sistem','Pengguna & Akses','Data Master','Branding','Audit Sistem','Dashboard','Service Tickets','Customers','New Intake','Edit Intake','Ticket Details','Repair Estimates','Payments','Device Handover','Jadwal Servis','Warranty Claims','Reports','Settings','My Repair Jobs','Diagnosis','Repair Activities','Parts Used','Repair History','QC Queue','Inspection Details','QC History','Overview','Service Analytics','Revenue Reports','Technician Performance','Operational Reports','Persetujuan Pemilik','Persediaan Komponen','Alur Layanan','Invoice Preview'],
 Admin:['Dashboard','Service Tickets','Customers','New Intake','Edit Intake','Ticket Details','Repair Estimates','Payments','Device Handover','Jadwal Servis','Warranty Claims','Reports','Settings','Persetujuan Pemilik','Persediaan Komponen','Alur Layanan','Invoice Preview'],
 Technician:['My Repair Jobs','Diagnosis','Repair Activities','Parts Used','Repair History','Ticket Details','Alur Layanan'],
 QC:['QC Queue','Inspection Details','QC History','Ticket Details','Alur Layanan'],
 Owner:['Overview','Service Analytics','Revenue Reports','Technician Performance','Operational Reports','Persetujuan Pemilik','Alur Layanan']
};
const SERASI_ROLE_HOME={SuperAdmin:'Ringkasan Sistem',Admin:'Dashboard',Technician:'My Repair Jobs',QC:'QC Queue',Owner:'Overview'};
for(const r of Object.keys(SERASI_ROLE_PAGES)){
 const allowed=new Set(SERASI_ROLE_PAGES[r]),seen=new Set();
 NAV[r]=(NAV[r]||[]).map(([group,items])=>[group,items.filter(([name])=>allowed.has(name)&&!seen.has(name)&&seen.add(name))]).filter(([,items])=>items.length);
}
const serasiAccessRenderPage=renderPage;
renderPage=function(){
 if(role!=='SuperAdmin'&&SERASI_ROLE_PAGES[role]&&!SERASI_ROLE_PAGES[role].includes(page)){page=SERASI_ROLE_HOME[role];save()}
 return serasiAccessRenderPage();
};
render();
/* Resolve login role from the submitted account every time; never inherit the saved role. */
doLogin=function(){
 const email=String(document.getElementById('login-email')?.value||'').trim().toLowerCase();
 const password=String(document.getElementById('login-password')?.value||'');
 const account=Object.entries(LOGIN_ACCOUNTS).find(([,item])=>String(item.email||'').trim().toLowerCase()===email);
 const access=(S.systemUsers||[]).find(item=>String(item.email||'').trim().toLowerCase()===email);
 if(!account||password!=='serasi2026'){notify('Email atau kata sandi tidak sesuai.');return}
 if(access&&!access.active){notify('Akun ini dinonaktifkan oleh Super Admin.');return}
 role=account[0];
 logged=true;
 profileOpen=false;
 page=({SuperAdmin:'Ringkasan Sistem',Admin:'Dashboard',Technician:'My Repair Jobs',QC:'QC Queue',Owner:'Overview'})[role]||'Dashboard';
 save();
 render();
};
