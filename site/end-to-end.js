/* Connected service catalog, inventory, repair, QC and warranty workflow. */
function serasiEnsureWorkflowData(){
 S.systemSettings=S.systemSettings||{};
 S.systemSettings.services=S.systemSettings.services||[
  {id:'SRV-LPT-COOL',name:'Pembersihan pendingin & pasta termal',category:'Laptop',laborPrice:250000,durationHours:24,warrantyDays:30,checks:['Suhu prosesor setelah servis','Kipas berputar normal','Keluhan panas sudah tertangani'],partHint:'thermal',active:true},
  {id:'SRV-PHN-BATT',name:'Penggantian baterai',category:'Smartphone',laborPrice:170000,durationHours:24,warrantyDays:90,checks:['Pengisian daya berfungsi','Kesehatan baterai terbaca normal','Perangkat tidak panas berlebih'],partHint:'battery',active:true},
  {id:'SRV-PRN-CLEAN',name:'Pembersihan printhead & kalibrasi',category:'Printer',laborPrice:275000,durationHours:24,warrantyDays:14,checks:['Pola nozzle lengkap','Hasil cetak merata','Mekanisme kertas berjalan normal'],partHint:'cleaning',active:true},
  {id:'SRV-GEN-DIAG',name:'Pemeriksaan dan servis umum',category:'Umum',laborPrice:150000,durationHours:48,warrantyDays:30,checks:['Daya dan fungsi utama','Keluhan utama sudah tertangani','Kondisi fisik dan aksesori diperiksa'],active:true}
 ];
 S.inventory=S.inventory||[];
 for(const item of S.inventory){if(item.unitPrice==null)item.unitPrice=Number(item.unitCost)||0;item.reserved=Number(item.reserved)||0}
 S.stockMovements=S.stockMovements||[];
 S.customerNotifications=S.customerNotifications||[];
 for(const svc of S.systemSettings.services){
  if(svc.inventoryId||!svc.partHint)continue;
  const item=S.inventory.find(x=>new RegExp(svc.partHint,'i').test(x.name));
  if(item)svc.inventoryId=item.id;
 }
}
serasiEnsureWorkflowData();

function serasiService(id){return (S.systemSettings.services||[]).find(x=>x.id===id)}
function serasiInventoryItem(part){return S.inventory.find(x=>x.id===part.inventoryId)||S.inventory.find(x=>x.name.toLowerCase()===String(part.name||'').toLowerCase())}
function serasiStockMove(type,item,qty,reference='',ticketId=''){
 if(!item||!Number(qty))return;
 S.stockMovements.unshift({id:`MOV-${Date.now()}-${Math.random().toString(36).slice(2,6)}`,date:D(0),type,itemId:item.id,sku:item.sku,name:item.name,qty:Number(qty),reference,ticketId,actor:USERS[superAdminOverride?'SuperAdmin':role]||'SERASI'});
 S.stockMovements=S.stockMovements.slice(0,500);
}
function serasiServiceMasterSection(){
 const categories=(S.systemSettings.categories||[]).filter(x=>x!=='Lainnya');
 const rows=(S.systemSettings.services||[]).map((x,i)=>`<tr><td>${i+1}</td><td><strong>${esc(x.name)}</strong><div class="sub-cell">${esc(x.id)}</div></td><td>${esc(x.category)}</td><td>${money(x.laborPrice)}</td><td>${Number(x.durationHours)||0} jam</td><td>${Number(x.warrantyDays)||0} hari</td><td>${pill(x.active?'Aktif':'Diarsipkan')}</td><td>${x.active?`<button class="btn btn-sm" data-action="archive-service" data-service-id="${esc(x.id)}">Arsipkan</button>`:'—'}</td></tr>`).join('');
 const itemOptions=S.inventory.map(x=>`<option value="${esc(x.id)}">${esc(x.name)} · ${esc(x.sku)}</option>`).join('');
 return `<section class="card detail-card"><div class="card-head"><div><h2>Master jenis servis</h2><p class="sub-cell">Tarif jasa, durasi acuan, garansi, komponen saran, dan checklist QC untuk pekerjaan berulang.</p></div><span class="badge blue">${S.systemSettings.services.filter(x=>x.active).length} aktif</span></div>
 <form id="service-master-form" class="card-body"><div class="form-grid"><div class="field"><label>Nama jenis servis *</label><input name="name" required placeholder="Contoh: Penggantian layar"></div><div class="field"><label>Kategori perangkat *</label><select name="category" required>${categories.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join('')}<option value="Umum">Umum</option></select></div><div class="field"><label>Tarif jasa standar (Rp) *</label><input name="laborPrice" type="number" min="0" required value="0"></div><div class="field"><label>Durasi acuan (jam) *</label><input name="durationHours" type="number" min="1" required value="24"></div><div class="field"><label>Garansi (hari) *</label><input name="warrantyDays" type="number" min="0" required value="30"></div><div class="field"><label>Komponen saran</label><select name="inventoryId"><option value="">Teknisi pilih saat diagnosis</option>${itemOptions}</select></div><div class="field full"><label>Checklist QC per baris *</label><textarea name="checks" required rows="3" placeholder="Keluhan utama sudah tertangani&#10;Fungsi komponen pengganti&#10;Kondisi fisik dan aksesori diperiksa"></textarea></div></div><div class="actions" style="margin-top:14px"><button class="btn btn-primary" type="submit">Tambah ke master servis</button></div></form>
 ${sysTable(['No.','Jenis servis','Kategori','Tarif jasa','Durasi','Garansi','Status','Aksi'],rows)}</section>`;
}
const serasiMasterBeforeServices=systemMaster;
systemMaster=function(){return serasiMasterBeforeServices()+serasiServiceMasterSection()};

function serasiInventoryPage(){
 const rows=S.inventory.map((x,i)=>`<tr><td>${i+1}</td><td><strong>${esc(x.name)}</strong><div class="sub-cell">${esc(x.sku)}</div></td><td>${esc(x.category)}</td><td>${money(x.unitCost)}</td><td>${money(x.unitPrice)}</td><td>${Number(x.onHand)||0}</td><td>${Number(x.reserved)||0}</td><td>${Number(x.minStock)||0}</td><td>${pill(Number(x.onHand)<=Number(x.minStock)?'Rendah':'Tersedia')}</td><td><div class="row-actions"><button class="btn btn-sm" data-action="edit-inventory" data-stock-id="${esc(x.id)}">Edit</button><button class="btn btn-sm" data-action="receive-stock" data-stock-id="${esc(x.id)}">Terima stok</button></div></td></tr>`).join('');
 const moves=S.stockMovements.slice(0,30).map((m,i)=>`<tr><td>${i+1}</td><td>${date(m.date)}</td><td><strong>${esc(m.name)}</strong><div class="sub-cell">${esc(m.sku)}</div></td><td>${esc(m.type)}</td><td>${m.qty}</td><td>${esc(m.ticketId||m.reference||'—')}</td><td>${esc(m.actor)}</td></tr>`).join('');
 return `${heading('Persediaan Komponen','Kelola harga acuan, jumlah tersedia, reservasi tiket, dan riwayat pergerakan barang.')}
 <section class="card"><div class="card-head"><h2>Stok komponen</h2><span class="badge amber">${S.inventory.filter(x=>x.onHand<=x.minStock).length} perlu dipantau</span></div>${sysTable(['No.','Komponen / SKU','Kategori','Biaya perolehan','Harga acuan','Tersedia','Dipesan','Batas minimum','Status','Aksi'],rows)}</section>
 <section class="card detail-card"><div class="card-head"><h2>Tambah komponen</h2><span class="badge gray">Harga dan stok terpisah</span></div><form id="inventory-master-form" class="card-body"><div class="form-grid"><div class="field"><label>Nama komponen *</label><input name="name" required></div><div class="field"><label>SKU *</label><input name="sku" required></div><div class="field"><label>Kategori *</label><input name="category" required placeholder="Laptop, Ponsel, Printer"></div><div class="field"><label>Biaya perolehan (Rp)</label><input name="unitCost" type="number" min="0" value="0"></div><div class="field"><label>Harga acuan pelanggan (Rp)</label><input name="unitPrice" type="number" min="0" value="0" required></div><div class="field"><label>Stok awal *</label><input name="onHand" type="number" min="0" value="0" required></div><div class="field"><label>Batas minimum *</label><input name="minStock" type="number" min="0" value="1" required></div></div><div class="actions" style="margin-top:14px"><button class="btn btn-primary" type="submit">Tambah komponen</button></div></form></section>
 <section class="card detail-card"><div class="card-head"><h2>Riwayat mutasi stok</h2><span class="badge gray">${S.stockMovements.length} catatan</span></div>${sysTable(['No.','Tanggal','Komponen','Jenis mutasi','Jumlah','Referensi','Pelaksana'],moves)}</section>`;
}
inventoryPage=serasiInventoryPage;

function serasiEditInventory(item){
 openModal('Edit data komponen',`<form id="inventory-edit-form" data-stock-id="${esc(item.id)}"><div class="form-grid"><div class="field full"><label>Nama komponen *</label><input name="name" required value="${esc(item.name)}"></div><div class="field"><label>SKU *</label><input name="sku" required value="${esc(item.sku)}"></div><div class="field"><label>Kategori *</label><input name="category" required value="${esc(item.category)}"></div><div class="field"><label>Biaya perolehan (Rp)</label><input name="unitCost" type="number" min="0" value="${Number(item.unitCost)||0}"></div><div class="field"><label>Harga acuan pelanggan (Rp)</label><input name="unitPrice" type="number" min="0" required value="${Number(item.unitPrice)||0}"></div><div class="field"><label>Stok tersedia</label><input value="${Number(item.onHand)||0}" disabled><small>Jumlah stok hanya berubah melalui penerimaan, reservasi, pemakaian, atau retur.</small></div><div class="field"><label>Batas minimum *</label><input name="minStock" type="number" min="0" required value="${Number(item.minStock)||0}"></div></div></form>`,`<button class="btn" data-action="close-modal">Batal</button><button class="btn btn-primary" data-action="save-inventory-edit">Simpan perubahan</button>`);
}
function serasiAddService(form){
 const v=Object.fromEntries(new FormData(form).entries()),name=String(v.name||'').trim(),checks=String(v.checks||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
 if(!name||!checks.length||Number(v.durationHours)<1||Number(v.warrantyDays)<0)return;
 const category=String(v.category||''),dupe=S.systemSettings.services.some(x=>x.active&&x.category===category&&x.name.toLowerCase()===name.toLowerCase());
 if(dupe){notify('Jenis servis tersebut sudah ada pada master.');return}
 const id=`SRV-${Date.now().toString().slice(-8)}`;
 S.systemSettings.services.push({id,name,category,laborPrice:Number(v.laborPrice)||0,durationHours:Number(v.durationHours),warrantyDays:Number(v.warrantyDays),inventoryId:v.inventoryId||'',checks,active:true});
 serasiAudit('Tambah master servis',`${name} · ${category}`);notify('Master jenis servis ditambahkan.');render();
}

document.addEventListener('submit',event=>{
 const form=event.target;
 if(form.id==='service-master-form'){event.preventDefault();if(role!=='SuperAdmin'){notify('Hanya Super Admin yang dapat mengubah master servis.');return}if(!form.reportValidity())return;serasiAddService(form)}
 if(form.id==='inventory-master-form'){event.preventDefault();if(role!=='Admin'&&role!=='SuperAdmin')return;if(!form.reportValidity())return;const v=Object.fromEntries(new FormData(form).entries()),sku=String(v.sku).trim().toUpperCase();if(S.inventory.some(x=>x.sku.toUpperCase()===sku)){notify('SKU sudah digunakan.');return}const item={id:`STK-${Date.now().toString().slice(-6)}`,sku,name:String(v.name).trim(),category:String(v.category).trim(),unitCost:Number(v.unitCost)||0,unitPrice:Number(v.unitPrice)||0,onHand:Number(v.onHand)||0,reserved:0,minStock:Number(v.minStock)||0};S.inventory.push(item);if(item.onHand)serasiStockMove('Penerimaan awal',item,item.onHand,'Stok awal');serasiAudit('Tambah komponen persediaan',`${item.name} · ${item.sku}`);save();notify('Komponen ditambahkan ke persediaan.');render()}
 if(form.id==='inventory-edit-form'){event.preventDefault();if(!form.reportValidity())return;const item=S.inventory.find(x=>x.id===form.dataset.stockId);if(!item)return;const v=Object.fromEntries(new FormData(form).entries()),sku=String(v.sku).trim().toUpperCase();if(S.inventory.some(x=>x!==item&&x.sku.toUpperCase()===sku)){notify('SKU sudah digunakan komponen lain.');return}const before=`${item.name} · ${item.sku} · ${money(item.unitPrice)}`;Object.assign(item,{name:String(v.name).trim(),sku,category:String(v.category).trim(),unitCost:Number(v.unitCost)||0,unitPrice:Number(v.unitPrice)||0,minStock:Number(v.minStock)||0});serasiAudit('Ubah master komponen',`${before} → ${item.name} · ${item.sku} · ${money(item.unitPrice)}`);document.getElementById('modal-root')?.remove();save();notify('Data komponen tersimpan.');render()}
},true);
document.addEventListener('click',event=>{
 const button=event.target.closest('[data-action]');if(!button)return;
 if(button.dataset.action==='archive-service'){if(role!=='SuperAdmin')return;const svc=serasiService(button.dataset.serviceId);if(!svc)return;svc.active=false;serasiAudit('Arsipkan master servis',`${svc.name} · ${svc.id}`);save();notify('Jenis servis diarsipkan; riwayat tiket tidak berubah.');render()}
 if(button.dataset.action==='edit-inventory'){if(role!=='Admin'&&role!=='SuperAdmin')return;const item=S.inventory.find(x=>x.id===button.dataset.stockId);if(item)serasiEditInventory(item)}
 if(button.dataset.action==='save-inventory-edit'){const form=document.getElementById('inventory-edit-form');if(!form||!form.reportValidity())return;form.requestSubmit()}
},true);

const serasiAuditBeforeMovement=serasiAudit;
serasiAudit=function(action,detail=''){
 if(action==='Penerimaan stok'){
  const match=/^(.+): \+(\d+) unit/.exec(String(detail));
  const item=match&&S.inventory.find(x=>x.name===match[1]);
  if(item)serasiStockMove('Penerimaan',item,Number(match[2]),String(detail).split('·')[1]?.trim()||'');
 }
 return serasiAuditBeforeMovement(action,detail)
};
estimateStockAvailable=function(ticket){return (ticket.parts||[]).every(part=>{const item=serasiInventoryItem(part);return item&&Number(item.onHand)>=Number(part.qty||1)})};
reserveEstimateParts=function(ticket){
 if(ticket.stockReservation?.length)return true;
 const needs=ticket.parts||[];if(!needs.length)return true;if(!estimateStockAvailable(ticket))return false;
 const reserved=[];for(const part of needs){const item=serasiInventoryItem(part),qty=Number(part.qty)||1;item.onHand-=qty;item.reserved=(Number(item.reserved)||0)+qty;reserved.push({inventoryId:item.id,name:item.name,qty});serasiStockMove('Reservasi tiket',item,qty,ticket.id,ticket.id)}ticket.stockReservation=reserved;
 if(ticket.status==='Awaiting Parts'){const service=serasiService(ticket.serviceId),days=Math.max(1,Math.ceil((Number(ticket.serviceDurationHours)||Number(service?.durationHours)||24)/24));ticket.etaDays=days;ticket.etaReason='Komponen diterima; mengikuti durasi master servis';ticket.due=D(days)}
 return true;
};

function serasiIntakeServices(){
 const original=serasiIntakePageBase();
 return original
  .replace('<select required name="category">','<select required name="category" id="intake-category">')
  .replace('<section class="card form-card"><h2 class="section-title">Keluhan servis</h2><div class="form-grid">',`<section class="card form-card"><h2 class="section-title">Keluhan servis</h2><div class="form-grid"><div class="field full"><label>Jenis servis yang dikonsultasikan</label><select name="serviceId" id="intake-service"><option value="">Pilih setelah memilih kategori perangkat</option>${(S.systemSettings.services||[]).filter(x=>x.active).map(x=>`<option value="${esc(x.id)}">${esc(x.name)} · ${esc(x.category)}</option>`).join('')}</select><small id="intake-service-summary" class="sub-cell">Jenis servis awal membantu menyiapkan tarif, durasi, komponen saran, dan checklist QC.</small></div>`);
}
const serasiIntakePageBase=intakePage;
intakePage=serasiIntakeServices;

document.addEventListener('change',event=>{
 if(event.target.id==='intake-category'){
  const category=event.target.value,select=document.getElementById('intake-service');if(!select)return;
  const previous=select.value,services=(S.systemSettings.services||[]).filter(x=>x.active&&(!category||x.category===category||x.category==='Umum'));
  select.replaceChildren(new Option(category?'Pilih jenis servis':'Pilih kategori perangkat dulu',''),...services.map(x=>new Option(`${x.name} · ${x.category}`,x.id)));
  if(services.some(x=>x.id===previous))select.value=previous;
  const service=serasiService(select.value),note=document.getElementById('intake-service-summary');if(note)note.textContent=service?`Tarif jasa ${money(service.laborPrice)} · durasi acuan ${service.durationHours} jam · garansi ${service.warrantyDays} hari.`:'Pilih jenis servis atau biarkan kosong untuk kasus khusus.';
 }
 if(event.target.id==='intake-service'){
  const service=serasiService(event.target.value),note=document.getElementById('intake-service-summary');if(note)note.textContent=service?`Tarif jasa ${money(service.laborPrice)} · durasi acuan ${service.durationHours} jam · garansi ${service.warrantyDays} hari.`:'Pilih jenis servis atau biarkan kosong untuk kasus khusus.';
 }
 if(event.target.id==='diagnosis-inventory')serasiUpdateDiagnosisPart();
 if(event.target.id==='repair-inventory')serasiUpdateRepairPart();
},true);

const serasiSubmitIntakeBase=submitIntake;
submitIntake=function(form){
 const serviceId=form.elements.serviceId?.value||'',editing=page==='Edit Intake';
 serasiSubmitIntakeBase(form);
 if(page!=='Ticket Details')return;
 const ticket=byId(selected),service=serasiService(serviceId);if(!ticket)return;
 ticket.serviceId=service?.id||'';ticket.serviceName=service?.name||'';ticket.serviceWarrantyDays=service?Number(service.warrantyDays):null;ticket.serviceDurationHours=service?Number(service.durationHours):null;
 if(!editing&&service){ticket.labor=Number(service.laborPrice)||0;ticket.recommendedInventoryId=service.inventoryId||''}
 save();render();
};
const serasiRenderBeforeServiceSelection=render;
render=function(){
 serasiRenderBeforeServiceSelection();
 const form=document.getElementById('intake-form'),ticket=page==='Edit Intake'?byId(selected):null;if(!form)return;
 const category=form.elements.category,serviceSelect=form.elements.serviceId;if(!serviceSelect)return;
 if(ticket?.category&&category){category.value=ticket.category;category.dispatchEvent(new Event('change',{bubbles:true}))}
 const serviceId=ticket?.serviceId||'';if(serviceId&&Array.from(serviceSelect.options).some(o=>o.value===serviceId))serviceSelect.value=serviceId;
 const service=serasiService(serviceSelect.value),note=document.getElementById('intake-service-summary');if(note)note.textContent=service?`Tarif jasa ${money(service.laborPrice)} · durasi acuan ${service.durationHours} jam · garansi ${service.warrantyDays} hari.`:'Pilih jenis servis atau biarkan kosong untuk kasus khusus.';
};

function serasiUpdateDiagnosisPart(){
 const select=document.getElementById('diagnosis-inventory'),item=select&&S.inventory.find(x=>x.id===select.value),price=document.getElementById('diagnosis-part-price'),qty=document.getElementById('diagnosis-part-qty'),note=document.getElementById('diagnosis-stock-note');
 if(price)price.value=item?money(item.unitPrice):'—';
 if(qty)qty.disabled=!item;
 if(note){
  const available=Number(item?.onHand)||0;
  const needed=Number(qty?.value)||1;
  const stockNote=available<needed?' · Jika estimasi disetujui, tiket menunggu stok masuk.':'';
  note.textContent=item?`Stok tersedia ${available} unit · harga acuan ${money(item.unitPrice)}${stockNote}`:'Pilih komponen dari master persediaan.';
 }
}
showDiagnosis=function(ticket){
 const service=serasiService(ticket.serviceId),parts=S.inventory||[];
 const current=ticket.parts?.[0],preferred=current?.inventoryId||ticket.recommendedInventoryId||service?.inventoryId||'';
 const selected=parts.find(x=>x.id===preferred)||parts.find(x=>x.name.toLowerCase()===String(current?.name||'').toLowerCase());
 const qcChecks=service?.checks?.length?service.checks:(S.systemSettings.qcChecks?.[ticket.category]||S.systemSettings.qcChecks?.Umum||[]);
 openModal('Diagnosis teknisi',`<div class="alert">${esc(ticket.id)} · ${esc(ticket.brand)} ${esc(ticket.model)}<br><strong>Keluhan:</strong> ${esc(ticket.complaint)}${service?`<br><strong>Jenis servis awal:</strong> ${esc(service.name)} · ${service.durationHours} jam · garansi ${service.warrantyDays} hari`:''}</div><form id="diagnosis-form" data-ticket-id="${esc(ticket.id)}"><div class="form-grid"><div class="field full"><label>Penyebab yang dicurigai *</label><textarea name="diagnosis" required>${esc(ticket.diagnosis||'')}</textarea></div><div class="field full"><label>Temuan pemeriksaan *</label><textarea name="findings" required>${esc(ticket.findings||'')}</textarea></div><div class="field full"><label>Rekomendasi perbaikan *</label><textarea name="recommendation" required>${esc(ticket.recommendation||service?.name||'')}</textarea></div><div class="field"><label>Suku cadang dari persediaan</label><select class="serasi-select" name="inventoryId" id="diagnosis-inventory"><option value="">Tidak perlu komponen</option>${parts.map(x=>`<option value="${esc(x.id)}" ${selected?.id===x.id?'selected':''}>${esc(x.name)} · ${esc(x.sku)} · stok ${Number(x.onHand)||0}</option>`).join('')}</select><small class="sub-cell" id="diagnosis-stock-note">${selected?`Stok tersedia ${Number(selected.onHand)||0} unit`: 'Pilih komponen dari master persediaan.'}</small></div><div class="field"><label>Harga acuan komponen</label><input id="diagnosis-part-price" value="${selected?money(selected.unitPrice):'—'}" readonly aria-readonly="true"></div><div class="field"><label>Jumlah komponen</label><input name="partQty" id="diagnosis-part-qty" type="number" min="1" step="1" required value="${selected?Number(current?.qty)||1:1}" ${selected?'':'disabled'}></div><div class="field"><label>Tarif jasa standar (Rp) *</label><input name="labor" type="number" min="0" required value="${Number(ticket.labor)||Number(service?.laborPrice)||0}"></div><div class="field"><label>Durasi (jam) *</label><input name="durationHours" type="number" min="1" required value="${Number(ticket.serviceDurationHours)||Number(service?.durationHours)||24}"></div><div class="field full"><small class="sub-cell">Checklist QC yang akan dipakai: ${qcChecks.map(esc).join(' · ')||'template kategori umum'}</small></div></div></form>`,`<button class="btn btn-primary" data-action="save-diagnosis">Simpan diagnosis untuk estimasi</button>`);
 serasiUpdateDiagnosisPart();
};
document.addEventListener('input',event=>{if(event.target.id==='diagnosis-part-qty')serasiUpdateDiagnosisPart()});
function serasiSaveDiagnosis(element){
 const form=document.getElementById('diagnosis-form');if(role!=='Technician'||!form||!form.reportValidity())return;
 const ticket=byId(form.dataset.ticketId);if(ticket?.tech!==USERS.Technician||!['Received','Under Inspection'].includes(ticket.status)){notify('Tiket ini tidak tersedia untuk diagnosis.');return}
 const values=Object.fromEntries(new FormData(form).entries());
 const item=values.inventoryId?S.inventory.find(x=>x.id===values.inventoryId):null;
 const qty=item?Number(values.partQty):0;
 if(values.inventoryId&&(!item||!Number.isSafeInteger(qty)||qty<1)){
  notify('Pilih komponen dan isi jumlah dalam satuan utuh.');
  return;
 }
 const service=serasiService(ticket.serviceId);ticket.diagnosis=String(values.diagnosis).trim();ticket.findings=String(values.findings).trim();ticket.recommendation=String(values.recommendation).trim();ticket.labor=Number(values.labor)||0;ticket.serviceDurationHours=Number(values.durationHours)||24;ticket.diagnosisDuration=Math.ceil(ticket.serviceDurationHours/24);ticket.parts=item?[{inventoryId:item.id,name:item.name,qty,price:Number(item.unitPrice)||0}]:[];ticket.estimate=ticket.labor+ticket.parts.reduce((sum,p)=>sum+p.qty*p.price,0);ticket.stockRequirement=ticket.parts.map(p=>({inventoryId:p.inventoryId,name:p.name,qty:p.qty}));ticket.serviceWarrantyDays=service?Number(service.warrantyDays):Number(ticket.serviceWarrantyDays)||30;ticket.status='Awaiting Estimate';addLog(ticket,'Diagnosis tersimpan; tarif dan komponen dicocokkan dengan master');document.getElementById('modal-root')?.remove();save();notify(`Diagnosis tersimpan. Estimasi ${money(ticket.estimate)} menunggu pencatatan Admin.`);render();
}
function serasiUpdateRepairPart(){
 const select=document.getElementById('repair-inventory'),item=select&&S.inventory.find(x=>x.id===select.value),cost=document.getElementById('repair-part-price'),qty=document.getElementById('repair-part-qty');if(cost)cost.value=item?money(item.unitPrice):'—';if(qty){qty.disabled=!item;if(item)qty.max=String(Number(item.reserved)||Number(item.onHand)||1)}
}
showRepair=function(ticket){
 const reservations=ticket.stockReservation||[],items=reservations.map(r=>S.inventory.find(x=>x.id===r.inventoryId)).filter(Boolean),used=ticket.parts?.[0],selected=items.find(x=>x.id===used?.inventoryId)||items[0];
 openModal('Ruang kerja perbaikan',`<div class="alert">${esc(ticket.id)} · percobaan ${(ticket.repairJobs||[]).length+1} · estimasi ${money(ticket.estimate)} · target ${date(ticket.due)}</div><div class="kv-grid"><div><div class="kv-label">Perangkat</div><div class="kv-value">${esc(ticket.brand)} ${esc(ticket.model)}</div></div><div><div class="kv-label">Diagnosis</div><div class="kv-value">${esc(ticket.diagnosis)}</div></div><div><div class="kv-label">Pekerjaan</div><div class="kv-value">${esc(ticket.recommendation)}</div></div></div><form id="repair-form" data-ticket-id="${esc(ticket.id)}" style="margin-top:14px"><div class="field"><label>Pekerjaan dan hasil pengujian *</label><textarea name="notes" required placeholder="Tindakan, hasil uji, dan catatan perbaikan"></textarea></div><div class="form-grid" style="margin-top:12px"><div class="field"><label>Komponen yang digunakan</label><select name="inventoryId" id="repair-inventory"><option value="">Tidak ada komponen tambahan</option>${items.map(x=>`<option value="${esc(x.id)}" ${selected?.id===x.id?'selected':''}>${esc(x.name)} · ${Number(x.reserved)||0} unit dipesan</option>`).join('')}</select><small class="sub-cell">Hanya komponen yang dialokasikan untuk tiket ini.</small></div><div class="field"><label>Jumlah digunakan</label><input id="repair-part-qty" name="qty" type="number" min="1" max="${selected?Number(selected.reserved)||1:''}" value="${selected?Math.min(Number(used?.qty)||Number(selected.reserved)||1,Number(selected.reserved)||1):1}" ${selected?'':'disabled'}></div><div class="field"><label>Harga acuan per unit</label><input id="repair-part-price" value="${selected?money(selected.unitPrice):'—'}" readonly></div></div></form>`,`<button class="btn btn-primary" data-action="complete-repair">Kirim ke QC</button>`);
};

showQC=function(ticket){
 const service=serasiService(ticket.serviceId),checks=service?.checks?.length?service.checks:(S.systemSettings.qcChecks?.[ticket.category]||S.systemSettings.qcChecks?.Umum||[]);
 const fields=checks.map((check,index)=>`<div class="qc-template-row"><strong>${esc(check)}</strong><select name="check-${index}" required><option value="">Pilih hasil</option><option value="passed">Lulus</option><option value="failed">Gagal</option></select></div>`).join('');
 openModal('Pemeriksaan kualitas',`<div class="alert">${esc(ticket.id)} · ${esc(ticket.brand)} ${esc(ticket.model)}<br>Pekerjaan: ${esc(ticket.repairJobs?.at(-1)?.notes||ticket.repairNotes||ticket.recommendation)}${service?`<br>Template: ${esc(service.name)}`:''}</div><form id="qc-form" data-ticket-id="${esc(ticket.id)}"><div class="qc-template-list">${fields||'<p class="empty">Belum ada template QC untuk kategori ini. Minta Super Admin menambahkan checklist.</p>'}</div><div class="field"><label>Catatan pemeriksaan akhir *</label><textarea name="notes" required placeholder="Catat hasil uji fungsi dan pemeriksaan fisik"></textarea></div></form>`,`<button class="btn btn-danger" data-action="fail-qc">Kembalikan ke teknisi</button><button class="btn btn-primary" data-action="pass-qc">Lulus QC</button>`);
};
function serasiReadyMessage(ticket){return `Halo ${ticket.customer}, servis ${ticket.id} untuk ${ticket.brand} ${ticket.model} sudah selesai dan lolos QC. Perangkat siap diambil. Silakan balas pesan ini untuk mengatur waktu pengambilan. — SERASI`}
function serasiPrepareReadyNotice(ticket){
 const message=serasiReadyMessage(ticket);ticket.readyNotice={status:'Draft',message,created:D(0),channel:'Tawk.to / kanal layanan'};
 S.customerNotifications.unshift({id:`MSG-${ticket.id}`,ticketId:ticket.id,customer:ticket.customer,phone:ticket.phone,message,status:'Draft',created:D(0),channel:'Tawk.to / kanal layanan'});
}
function serasiHandover(ticket){
 if(ticket.status!=='Ready for Collection'||ticket.qc?.passed!==true||ticket.paymentStatus!=='Paid'){notify('Serah terima memerlukan QC lolos dan pembayaran lunas.');return}
 const service=serasiService(ticket.serviceId),days=Number(ticket.serviceWarrantyDays??service?.warrantyDays??90);
 openModal('Konfirmasi serah terima',`<div class="alert">QC lolos · pembayaran lunas. Garansi mengikuti master servis: ${days} hari.</div><div class="kv-grid"><div><div class="kv-label">Pelanggan</div><div class="kv-value">${esc(ticket.customer)}</div></div><div><div class="kv-label">Perangkat</div><div class="kv-value">${esc(ticket.brand)} ${esc(ticket.model)}</div></div><div style="grid-column:1/-1"><div class="kv-label">Ringkasan servis</div><div class="kv-value">${esc(ticket.repairNotes||ticket.recommendation)}</div></div></div><form id="handover-form" data-ticket-id="${esc(ticket.id)}" style="margin-top:14px"><div class="field"><label>Konfirmasi penerima *</label><input name="ack" required placeholder="Nama penerima perangkat"></div><label class="checkline" style="margin-top:12px"><input type="checkbox" name="confirmed" required><span>Pelanggan telah menerima perangkat dan aksesori.</span></label></form>`,`<button class="btn btn-primary" data-action="confirm-handover">Simpan serah terima</button>`);
}

function serasiSaveQc(action){
 const form=document.getElementById('qc-form');if(role!=='QC'||!form||!form.reportValidity())return;
 const values=Object.fromEntries(new FormData(form).entries()),ticket=byId(form.dataset.ticketId);if(ticket?.status!=='Awaiting QC'){notify('Tiket tidak sedang menunggu pemeriksaan QC.');return}
 const checks=Object.entries(values).filter(([key])=>key.startsWith('check-')).map(([key,result])=>({item:(S.systemSettings.services.find(s=>s.id===ticket.serviceId)?.checks||S.systemSettings.qcChecks?.[ticket.category]||S.systemSettings.qcChecks?.Umum||[])[Number(key.slice(6))]||key,result}));
 if(!checks.length){notify('Template checklist QC belum tersedia.');return}
 const failed=checks.filter(x=>x.result==='failed');
 if(action==='pass-qc'&&(failed.length||checks.some(x=>x.result!=='passed'))){notify('Untuk meluluskan QC, semua pemeriksaan harus berstatus Lulus.');return}
 if(action==='fail-qc'&&!failed.length){notify('Pilih minimal satu pemeriksaan Gagal sebelum mengembalikan tiket.');return}
 if(action==='fail-qc'&&!String(values.notes||'').trim()){notify('Isi alasan pengembalian tiket ke teknisi.');return}
 const passed=action==='pass-qc';ticket.qc={passed,date:D(0),by:USERS[role],notes:String(values.notes||'').trim(),checks};
 const job=ticket.repairJobs?.at(-1);if(job){job.status=passed?'passed_qc':'returned_to_technician';job.qcNotes=ticket.qc.notes;job.qcChecks=structuredClone(checks);job.completed=D(0)}
 ticket.status=passed?'Ready for Collection':'QC Failed';
 if(passed){serasiPrepareReadyNotice(ticket);if(ticket.warrantyOrigin){const claim=S.claims.find(x=>x.id===ticket.warrantyOrigin);if(claim)claim.status='Ready for Handover'}addLog(ticket,'QC lolos; perangkat siap diambil dan draf pesan pelanggan dibuat')}
 else addLog(ticket,`QC gagal; dikembalikan ke teknisi: ${failed.map(x=>x.item).join(', ')}. ${String(values.notes||'').trim()}`);
 document.getElementById('modal-root')?.remove();save();notify(passed?'QC lolos. Admin dapat mengirim kabar siap diambil.':'QC gagal; tiket kembali ke teknisi.');render();
}

function serasiCompleteHandover(){
 const form=document.getElementById('handover-form');if(role!=='Admin'||!form||!form.reportValidity())return;
 const values=Object.fromEntries(new FormData(form).entries()),ticket=byId(form.dataset.ticketId);if(ticket?.status!=='Ready for Collection'||ticket.qc?.passed!==true||ticket.paymentStatus!=='Paid'){notify('Serah terima memerlukan QC lolos dan pembayaran lunas.');return}
 if(values.confirmed!=='on'){notify('Konfirmasi penerimaan perangkat wajib dicatat.');return}
 ticket.status='Completed';ticket.handover=D(0);ticket.ack=String(values.ack||'').trim();
 const service=serasiService(ticket.serviceId),days=Number(ticket.serviceWarrantyDays??service?.warrantyDays??90);
 if(days>0){ticket.warranty={id:nextSerasiWarrantyId(),start:D(0),end:D(days),coverage:service?.name||'Garansi pengerjaan pada komponen dan jasa yang diperbaiki'};}
 else ticket.warranty=null;
 if(ticket.warrantyOrigin){const claim=S.claims.find(x=>x.id===ticket.warrantyOrigin);if(claim){claim.status='Resolved';claim.resolved=D(0)}}
 addLog(ticket,`Serah terima dikonfirmasi${ticket.warranty?`; garansi ${ticket.warranty.id} aktif ${days} hari`: '; tanpa garansi sesuai master servis'}`);
 document.getElementById('modal-root')?.remove();save();
 const warrantyHtml=serasiWarrantyClaimBlock(ticket);
 openModal('Serah terima tersimpan',`<div class="invoice-head"><div><div class="invoice-logo">SERASI</div><div class="sub-cell">Bukti serah terima perangkat</div></div><div style="text-align:right"><strong>${esc(ticket.id)}</strong><div class="sub-cell">${date(ticket.handover)}</div></div></div><p><strong>${esc(ticket.customer)}</strong> menerima ${esc(ticket.brand)} ${esc(ticket.model)} atas nama ${esc(ticket.ack)}.</p><div class="mini-stat"><span>Ringkasan servis</span><strong>${esc(ticket.repairNotes||ticket.recommendation)}</strong></div><div class="mini-stat"><span>Pembayaran</span><strong>Lunas · ${money(ticket.payment)}</strong></div>${warrantyHtml}`,'<button class="btn btn-primary" data-action="close-modal">Selesai</button>');render();
}

const serasiE2EOriginalClickAction=clickAction;
clickAction=function(action,element){
 if(action==='save-diagnosis'){serasiSaveDiagnosis(element);return}
 if(action==='pass-qc'||action==='fail-qc'){serasiSaveQc(action);return}
 if(action==='go-handover'){const ticket=ticketFromEvent(element);if(role==='Admin'&&ticket)serasiHandover(ticket);return}
 if(action==='confirm-handover'){serasiCompleteHandover();return}
 if(action==='open-ready-message'){
  const ticket=S.tickets.find(x=>x.id===element.dataset.ticketId);if(!ticket?.readyNotice){notify('Draf pesan belum tersedia.');return}
  openModal('Draf pesan pelanggan',`<div class="alert">Salin pesan ini ke percakapan pelanggan di tawk.to atau kanal yang disepakati. SERASI belum mengirim pesan otomatis.</div><form id="ready-message-form" data-ticket-id="${esc(ticket.id)}"><div class="field"><label>Pesan siap diambil</label><textarea name="message" readonly rows="4">${esc(ticket.readyNotice.message)}</textarea></div><div class="sub-cell">Pelanggan: ${esc(ticket.customer)} · ${esc(ticket.phone)}</div></form>`,`<button class="btn btn-primary" data-action="copy-ready-message" data-ticket-id="${esc(ticket.id)}">Salin pesan</button>`);return;
 }
 if(action==='copy-ready-message'){
  const ticket=S.tickets.find(x=>x.id===element.dataset.ticketId);if(!ticket?.readyNotice)return;
  const text=ticket.readyNotice.message;
  navigator.clipboard?.writeText(text).then(()=>{ticket.readyNotice.status='Disalin';ticket.readyNotice.copiedAt=D(0);const message=S.customerNotifications.find(x=>x.ticketId===ticket.id);if(message)message.status='Disalin';addLog(ticket,'Draf kabar siap diambil disalin untuk dikirim melalui kanal layanan');save();notify('Pesan disalin. Tempelkan ke percakapan pelanggan di tawk.to.');render()}).catch(()=>notify('Clipboard tidak tersedia; pilih teks pesan lalu salin secara manual.'));
  return;
 }
 if(action==='complete-repair'){
  const form=document.getElementById('repair-form');if(role!=='Technician'||!form||!form.reportValidity())return;
  const ticket=byId(form.dataset.ticketId),values=Object.fromEntries(new FormData(form).entries()),allocated=ticket?.stockReservation||[],selected=values.inventoryId?allocated.find(x=>x.inventoryId===values.inventoryId):null,qty=selected?Number(values.qty)||1:0;
  if(!ticket||ticket.tech!==USERS.Technician||ticket.status!=='In Repair'){notify('Pekerjaan ini tidak tersedia untuk teknisi.');return}
  if(selected&&qty>Number(selected.qty)){notify('Jumlah pemakaian melebihi jumlah komponen yang dialokasikan.');return}
  if(values.inventoryId&&!selected){notify('Komponen tersebut tidak dialokasikan untuk tiket ini.');return}
  serasiE2EOriginalClickAction(action,element);
  if(ticket.status!=='Awaiting QC')return;
  const actual=[];
  for(const reservation of allocated){const item=S.inventory.find(x=>x.id===reservation.inventoryId);if(!item)continue;const used=selected?.inventoryId===reservation.inventoryId?qty:0,returned=Math.max(0,Number(reservation.qty)-used);item.reserved=Math.max(0,Number(item.reserved)-Number(reservation.qty));if(used){actual.push({inventoryId:item.id,name:item.name,qty:used,price:Number(item.unitPrice)||0});serasiStockMove('Pemakaian servis',item,used,ticket.id,ticket.id)}if(returned){item.onHand+=returned;serasiStockMove('Retur reservasi',item,returned,ticket.id,ticket.id)}}
  const job=ticket.repairJobs?.at(-1);if(job)job.parts=structuredClone(actual);ticket.stockReservation=[];ticket.actualParts=structuredClone(actual);save();render();return;
 }
 if(action==='issue-estimate'){
  const ticket=ticketFromEvent(element);serasiE2EOriginalClickAction(action,element);
  if(ticket&&['Ready for Repair','Awaiting Parts'].includes(ticket.status)){
   const service=serasiService(ticket.serviceId),duration=Number(ticket.serviceDurationHours)||Number(service?.durationHours)||24,days=Math.max(1,Math.ceil(duration/24)),waiting=ticket.status==='Awaiting Parts';
   ticket.etaDays=days+(waiting?3:0);ticket.etaReason=waiting?'Menunggu komponen dan antrean servis':'Komponen tersedia dan mengikuti durasi master servis';ticket.due=D(ticket.etaDays);ticket.estimateStockCheckedAt=D(0);addLog(ticket,`Target selesai diperbarui: ${date(ticket.due)} (${ticket.etaReason})`);save();render();
  }
  return;
 }
 return serasiE2EOriginalClickAction(action,element);
};

function serasiReleasePartsOnCancel(ticket){
 for(const reservation of ticket.stockReservation||[]){const item=S.inventory.find(x=>x.id===reservation.inventoryId);if(!item)continue;item.reserved=Math.max(0,Number(item.reserved)-Number(reservation.qty));item.onHand+=Number(reservation.qty);serasiStockMove('Lepas reservasi',item,reservation.qty,ticket.id,ticket.id)}ticket.stockReservation=[];
}
const serasiOriginalReceiveStockClick=clickAction;
clickAction=function(action,element){
 if(action==='receive-stock'&&(role==='Admin'||role==='SuperAdmin')){
  const item=S.inventory.find(x=>x.id===element.dataset.stockId);if(!item)return;
  openModal('Terima stok komponen',`<div class="alert">${esc(item.name)} · tersedia ${Number(item.onHand)||0} · dipesan ${Number(item.reserved)||0}.</div><form id="restock-form" data-stock-id="${esc(item.id)}"><div class="field"><label>Jumlah diterima *</label><input type="number" min="1" name="quantity" required></div><div class="field"><label>Referensi nota / pemasok</label><input name="reference" placeholder="Nomor penerimaan atau pemasok"></div></form>`,`<button class="btn" data-action="close-modal">Batal</button><button class="btn btn-primary" data-action="save-restock">Simpan penerimaan</button>`);return;
 }
 return serasiOriginalReceiveStockClick(action,element);
};

document.addEventListener('click',event=>{
 const button=event.target.closest('[data-action="save-restock"]');if(!button)return;
 const form=document.getElementById('restock-form');if(!form||!form.reportValidity())return;
 const quantity=Number(new FormData(form).get('quantity')),item=S.inventory.find(x=>x.id===form.dataset.stockId);if(!item||quantity<1)return;
 item.onHand=Number(item.onHand)+quantity;const reference=String(new FormData(form).get('reference')||'').trim();serasiStockMove('Penerimaan',item,quantity,reference);serasiAudit('Penerimaan stok',`${item.name}: +${quantity} unit${reference?` · ${reference}`:''}`);
 let released=0;for(const ticket of S.tickets.filter(x=>x.status==='Awaiting Parts'&&estimateStockAvailable(x))){if(reserveEstimateParts(ticket)){ticket.status='Ready for Repair';const service=serasiService(ticket.serviceId),days=Math.max(1,Math.ceil((Number(ticket.serviceDurationHours)||Number(service?.durationHours)||24)/24));ticket.etaDays=days;ticket.etaReason='Komponen diterima; mengikuti durasi master servis';ticket.due=D(days);addLog(ticket,'Komponen diterima dan dialokasikan; pekerjaan siap dijadwalkan');released++}}
 document.getElementById('modal-root')?.remove();save();notify(`Penerimaan stok dicatat.${released?` ${released} tiket kini siap dikerjakan.`:''}`);render();
},true);

const serasiE2EOriginalRenderPage=renderPage;
renderPage=function(){if(page==='Persediaan Komponen')return serasiInventoryPage();return serasiE2EOriginalRenderPage()};

document.addEventListener('submit',event=>{
 if(event.target.id!=='restock-form')return;
 queueMicrotask(()=>{save();render()});
},true);

const serasiTicketDetailPageBase=ticketDetail;
ticketDetail=function(){
 const html=serasiTicketDetailPageBase(),ticket=byId();if(!ticket)return html;
 const service=serasiService(ticket.serviceId),info=service?`<section class="card detail-card"><h2 class="section-title">Master servis</h2><div class="kv-grid"><div><div class="kv-label">Jenis servis</div><div class="kv-value">${esc(service.name)}</div></div><div><div class="kv-label">Durasi standar</div><div class="kv-value">${Number(ticket.serviceDurationHours)||service.durationHours} jam${ticket.due?` · target ${date(ticket.due)}`:''}</div></div><div><div class="kv-label">Tarif jasa standar</div><div class="kv-value">${money(service.laborPrice)}</div></div><div><div class="kv-label">Garansi</div><div class="kv-value">${Number(ticket.serviceWarrantyDays??service.warrantyDays)} hari</div></div></div></section>`:'';
 const notifyCard=ticket.readyNotice&&['Ready for Collection','Completed'].includes(ticket.status)?`<section class="card detail-card"><div class="card-head"><h2>Pesan pelanggan siap diambil</h2><span class="badge ${ticket.readyNotice.status==='Disalin'?'green':'amber'}">${esc(ticket.readyNotice.status)}</span></div><div class="card-body"><p>${esc(ticket.readyNotice.message)}</p><button class="btn btn-primary" data-action="open-ready-message" data-ticket-id="${esc(ticket.id)}">Siapkan pesan di tawk.to</button><small class="sub-cell">Pesan disiapkan untuk dikirim manual; belum ada integrasi pengiriman otomatis.</small></div></section>`:'';
 const estimateCard=role==='Admin'&&ticket.status==='Awaiting Customer Approval'?`<section class="card detail-card"><div class="card-head"><h2>Konfirmasi estimasi pelanggan</h2><span class="badge amber">Menunggu persetujuan</span></div><div class="card-body"><p>Jangan mulai pekerjaan sebelum pelanggan menyetujui rincian diagnosis. Bagikan tautan persetujuan lewat tawk.to atau kanal yang disepakati.</p><button class="btn btn-primary" data-action="open-estimate-message" data-ticket-id="${esc(ticket.id)}">Siapkan pesan persetujuan</button><small class="sub-cell">Prototipe: tautan dan pesan dapat disalin; pengiriman tawk.to belum terhubung.</small></div></section>`:'';
 return html.replace('<div class="detail-layout">',info+estimateCard+notifyCard+'<div class="detail-layout">');
};

/* Customer decision is a real gate: the shop may issue an estimate, but cannot reserve stock or start work until approval. */
let serasiPublicEstimateView=false,serasiEstimateTarget='';
const serasiEstimateUrl=()=>`${location.origin}${location.pathname}?estimate=1`;
function serasiEstimatePortal(){
 const ticket=serasiEstimateTarget&&S.tickets.find(x=>x.id===serasiEstimateTarget);
 if(!ticket)return `<main class="public-claim-shell"><section class="public-claim-card"><span class="eyebrow">PORTAL PELANGGAN</span><h1>Tinjau estimasi servis</h1><p>Masukkan nomor tiket atau invoice dan nomor HP yang tercatat untuk melihat diagnosis serta rincian biaya.</p><form id="estimate-lookup-form" onsubmit="return serasiSubmitEstimateLookup(event)"><div class="field"><label>Nomor tiket / invoice *</label><input name="reference" required placeholder="SER-2026-015 atau INV-2026-015"></div><div class="field"><label>Nomor HP terdaftar *</label><input name="phone" type="tel" required placeholder="08xx-xxxx-xxxx"></div><button class="btn btn-primary" type="submit">Lihat estimasi</button></form></section></main>`;
 if(ticket.status!=='Awaiting Customer Approval'){
  const approved=ticket.decision==='Approved';
  const title=approved?'Estimasi disetujui':ticket.decision==='Rejected'?'Estimasi ditolak':'Estimasi tidak menunggu keputusan';
  const detail=ticket.status==='Awaiting Parts'
   ? 'Pusat servis menunggu komponen sebelum perbaikan dimulai.'
   : approved ? 'Pusat servis akan melanjutkan servis sesuai estimasi.'
   : ticket.decision==='Rejected' ? 'Pusat servis akan menghubungi Anda untuk tindak lanjut.'
   : 'Hubungi pusat servis jika perlu bantuan.';
  return `<main class="public-claim-shell"><section class="public-claim-card">
   <span class="eyebrow">ESTIMASI · ${esc(ticket.id)}</span><h1>${title}</h1><p class="muted">${detail}</p>
   <div class="public-claim-actions"><button class="btn" data-action="estimate-portal-exit">Kembali ke masuk</button></div>
  </section></main>`;
 }
 return `<main class="public-claim-shell"><section class="public-claim-card"><span class="eyebrow">PORTAL PELANGGAN · ${esc(ticket.id)}</span><h1>Persetujuan estimasi servis</h1><p>Periksa diagnosis dan rincian biaya. Pekerjaan baru dimulai setelah persetujuan Anda.</p><div class="mini-stat"><span>Perangkat</span><strong>${esc(ticket.brand)} ${esc(ticket.model)} · ${esc(ticket.category)}</strong></div><div class="mini-stat"><span>Diagnosis</span><strong>${esc(ticket.findings||ticket.diagnosis)}</strong></div><div class="mini-stat"><span>Rencana perbaikan</span><strong>${esc(ticket.recommendation)}</strong></div><div class="mini-stat"><span>Biaya jasa</span><strong>${money(ticket.labor)}</strong></div>${(ticket.parts||[]).map(p=>`<div class="mini-stat"><span>${esc(p.name)} × ${Number(p.qty)||1}</span><strong>${money((Number(p.price)||0)*(Number(p.qty)||1))}</strong></div>`).join('')}<div class="mini-stat"><span>Target indikatif</span><strong>${esc(ticket.etaDays||ticket.serviceDurationHours||1)} ${ticket.etaDays?'hari':'jam'}${ticket.etaReason?` · ${esc(ticket.etaReason)}`:''}</strong></div><div class="mini-stat invoice-total-line"><strong>Total estimasi</strong><strong>${money(ticket.estimate)}</strong></div><form id="estimate-decision-form" data-ticket-id="${esc(ticket.id)}"><div class="field"><label>Catatan (wajib jika tidak menyetujui)</label><textarea name="reason" rows="3" placeholder="Sampaikan pertanyaan atau alasan penolakan"></textarea></div><div class="actions"><button class="btn btn-danger" type="button" data-action="reject-estimate-public">Tidak menyetujui</button><button class="btn btn-primary" type="button" data-action="approve-estimate-public">Setujui estimasi</button></div></form><small class="sub-cell">Tautan uji ini berjalan pada browser/perangkat yang sama karena prototipe menyimpan data di penyimpanan lokal.</small></section></main>`;
}
if(new URLSearchParams(location.search).get('estimate')==='1'){logged=false;serasiPublicEstimateView=true;serasiEstimateTarget=''}
function serasiSubmitEstimateLookup(event){
 event.preventDefault();
 const values=Object.fromEntries(new FormData(event.currentTarget).entries()),ref=String(values.reference||'').trim().toUpperCase(),id=ref.replace(/^INV-/,'SER-'),match=S.tickets.find(t=>t.id===id&&claimPhoneMatches(t,values.phone));
 if(!match){notify('Nomor tiket/invoice atau HP tidak cocok.');return false}
 if(match.status!=='Awaiting Customer Approval'){notify('Estimasi tiket ini tidak sedang menunggu keputusan.');return false}
 serasiEstimateTarget=match.id;render();return false;
}
const serasiRenderWithEstimatePortal=render;
render=function(){if(serasiPublicEstimateView){document.getElementById('app').innerHTML=serasiEstimatePortal();return}return serasiRenderWithEstimatePortal()};
const serasiEstimateBeforeAction=clickAction;
clickAction=function(action,element){
 if(action==='issue-estimate'){
  const ticket=ticketFromEvent(element);if(role!=='Admin'||ticket?.status!=='Awaiting Estimate'||!ticket.diagnosis||!(ticket.estimate>0)){notify('Diagnosis dan total estimasi wajib tersedia.');return}
  const service=serasiService(ticket.serviceId),hours=Number(ticket.serviceDurationHours)||Number(service?.durationHours)||24,waitingParts=!estimateStockAvailable(ticket);ticket.etaDays=Math.max(1,Math.ceil(hours/24))+(waitingParts?3:0);ticket.etaReason=waitingParts?'Target indikatif mencakup waktu tunggu komponen':'Target indikatif mengikuti durasi master servis';ticket.due=D(ticket.etaDays);ticket.status='Awaiting Customer Approval';ticket.decision=null;ticket.estimateVersion=(ticket.estimateVersion||0)+1;ticket.issuedDate=D(0);ticket.estimateMessage={status:'Draft',created:D(0),url:serasiEstimateUrl()};addLog(ticket,`Estimasi v${ticket.estimateVersion} diterbitkan; menunggu persetujuan pelanggan (${money(ticket.estimate)})`);save();notify('Estimasi siap dibagikan. Pekerjaan dan reservasi stok menunggu persetujuan pelanggan.');render();return;
 }
 if(action==='open-estimate-message'){
  const ticket=S.tickets.find(x=>x.id===element.dataset.ticketId);if(!ticket)return;const message=`Halo ${ticket.customer}, diagnosis servis ${ticket.id} untuk ${ticket.brand} ${ticket.model} sudah selesai. Total estimasi ${money(ticket.estimate)}. Mohon tinjau rincian dan pilih setuju/tidak setuju di ${serasiEstimateUrl()} dengan nomor tiket ${ticket.id} dan nomor HP terdaftar. Pekerjaan dimulai setelah persetujuan. — SERASI`;
  openModal('Draf persetujuan estimasi',`<div class="alert">Salin pesan ini untuk dikirim melalui tawk.to atau kanal layanan yang disepakati. Pengiriman otomatis belum terhubung.</div><div class="field"><label>Pesan pelanggan</label><textarea id="serasi-estimate-message" rows="5" readonly>${esc(message)}</textarea></div><div class="sub-cell">Referensi ${esc(ticket.id)} · ${esc(ticket.customer)}</div>`,`<button class="btn btn-primary" data-action="copy-estimate-message" data-ticket-id="${esc(ticket.id)}">Salin pesan</button>`);return;
 }
 if(action==='approve-estimate-public'||action==='reject-estimate-public'){
  const form=document.getElementById('estimate-decision-form'),ticket=form&&byId(form.dataset.ticketId);if(!serasiPublicEstimateView||!ticket||ticket.status!=='Awaiting Customer Approval')return;
  if(action==='reject-estimate-public'){const reason=String(new FormData(form).get('reason')||'').trim();if(reason.length<5){notify('Isi alasan atau pertanyaan minimal 5 karakter.');return}ticket.decision='Rejected';ticket.decisionReason=reason;ticket.decisionDate=D(0);ticket.status='Estimate Rejected';addLog(ticket,'Pelanggan tidak menyetujui estimasi: '+reason)}
  else{ticket.decision='Approved';ticket.decisionDate=D(0);ticket.decisionBy='Pelanggan melalui portal prototipe';ticket.status=estimateStockAvailable(ticket)?'Ready for Repair':'Awaiting Parts';if(ticket.status==='Ready for Repair')reserveEstimateParts(ticket);addLog(ticket,`Pelanggan menyetujui estimasi v${ticket.estimateVersion||1}; ${ticket.status==='Awaiting Parts'?'menunggu penerimaan komponen':'siap dijadwalkan teknisi'}`)}
  save();notify(action==='approve-estimate-public'?'Persetujuan tersimpan. Admin dapat mengatur stok dan jadwal.':'Keputusan pelanggan tersimpan. Admin dapat mengatur pengembalian.');render();return;
 }
 if(action==='estimate-portal-back'){serasiEstimateTarget='';render();return}
 if(action==='estimate-portal-exit'){
  const url=new URL(location.href);
  url.searchParams.delete('estimate');
  history.replaceState(null,'',url.href);
  serasiEstimateTarget='';
  serasiPublicEstimateView=false;
  render();
  return;
 }
 if(action==='copy-estimate-message'){
  const ticket=S.tickets.find(x=>x.id===element.dataset.ticketId),text=document.getElementById('serasi-estimate-message')?.value;if(!ticket||!text)return;const write=navigator.clipboard?.writeText?.(text);if(!write){notify('Clipboard tidak tersedia; pilih teks lalu salin manual.');return}write.then(()=>{ticket.estimateMessage.status='Disalin';ticket.estimateMessage.copiedAt=D(0);addLog(ticket,'Tautan persetujuan dan draf estimasi disalin untuk kanal layanan');save();notify('Pesan tersalin untuk dikirim manual.');render()}).catch(()=>notify('Pilih teks pesan lalu salin secara manual.'));return;
 }
 return serasiEstimateBeforeAction(action,element);
};

render();
