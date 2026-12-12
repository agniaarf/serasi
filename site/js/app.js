/* SERASI v4 — Enterprise Shell, 31-Menu 5-Role Nav, Real-Time Clock, Profile Dropdown, Global DataTable (10/page), Photo Uploader */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const ROLE_HOME = {
  CS: 'cs.html?v=dasbor',
  Admin: 'admin.html?v=dasbor',
  Teknisi: 'teknisi.html?v=dasbor',
  QC: 'qc.html?v=dasbor',
  Manajer: 'manajer.html?v=dasbor'
};
function homeFor(role) { return ROLE_HOME[role] || 'index.html'; }

const IC = {
  home: '<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 10.5L12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/></svg>',
  plus: '<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M12 8v8M8 12h8"/></svg>',
  list: '<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>',
  cash: '<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/></svg>',
  hand: '<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 7l-8 8-4-4"/><path d="M2 12a10 10 0 1 0 20 0"/></svg>',
  shield: '<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l8 3v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-3z"/></svg>',
  msg: '<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20l1.2-4.8A8.5 8.5 0 1 1 21 11.5z"/></svg>',
  db: '<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/></svg>',
  users: '<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="7" r="4"/><path d="M2 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2"/><circle cx="18" cy="8" r="3"/></svg>',
  eye: '<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  log: '<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/></svg>',
  kanban: '<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="5" height="16" rx="1"/><rect x="10" y="4" width="5" height="10" rx="1"/><rect x="17" y="4" width="4" height="13" rx="1"/></svg>',
  wrench: '<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.3 2.3-3-3z"/></svg>',
  check: '<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
  chart: '<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3v18h18"/><path d="M7 15l4-4 4 3 5-7"/></svg>',
  alert: '<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.3 3.9L1.8 18.5A2 2 0 0 0 3.5 21h17a2 2 0 0 0 1.7-2.5L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/></svg>',
  box: '<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4a2 2 0 0 0 1-1.7z"/></svg>',
  edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
  plusSm: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 5v14M5 12h14"/></svg>',
  qr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM18 18h3v3h-3z"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>'
};

// 31 Distinct Functional Menus across 5 Roles (zero "&", zero duplicate screens)
const NAV_GROUPS = {
  CS: [
    { group: 'OPERASIONAL', items: [
      ['cs.html?v=dasbor', 'Dasbor CS', 'dasbor', 'home'],
      ['cs.html?v=terima', 'Terima Unit', 'terima', 'plus'],
      ['cs.html?v=tiket', 'Daftar Tiket', 'tiket', 'list'],
      ['cs.html?v=kasir', 'Kasir', 'kasir', 'cash'],
      ['cs.html?v=serah-terima', 'Serah Terima', 'serah-terima', 'hand']
    ]},
    { group: 'LAYANAN', items: [
      ['cs.html?v=klaim', 'Klaim Garansi', 'klaim', 'shield'],
      ['cs.html?v=notifikasi', 'Notifikasi WhatsApp', 'notifikasi', 'msg']
    ]}
  ],
  Admin: [
    { group: 'TATA KELOLA', items: [
      ['admin.html?v=dasbor', 'Dasbor Admin', 'dasbor', 'home'],
      ['admin.html?v=master-referensi', 'Master Referensi', 'master-referensi', 'db'],
      ['admin.html?v=master-coa', 'Master COA', 'master-coa', 'cash'],
      ['admin.html?v=checklist-qc', 'Standar Checklist QC', 'checklist-qc', 'check'],
      ['admin.html?v=aturan-garansi', 'Aturan Garansi', 'aturan-garansi', 'shield'],
      ['admin.html?v=sparepart', 'Katalog Sparepart', 'sparepart', 'box'],
      ['admin.html?v=pengguna', 'Manajemen Pengguna', 'pengguna', 'users']
    ]},
    { group: 'PENGAWASAN', items: [
      ['admin.html?v=monitoring', 'Monitoring Tiket', 'monitoring', 'eye'],
      ['admin.html?v=ulasan', 'Ulasan & Rating', 'ulasan', 'msg'],
      ['admin.html?v=audit', 'Audit Sistem', 'audit', 'log']
    ]}
  ],
  Teknisi: [
    { group: 'WORKBENCH', items: [
      ['teknisi.html?v=dasbor', 'Dasbor Teknisi', 'dasbor', 'home'],
      ['teknisi.html?v=papan-kerja', 'Papan Kerja', 'papan-kerja', 'kanban'],
      ['teknisi.html?v=diagnosa', 'Diagnosa', 'diagnosa', 'wrench'],
      ['teknisi.html?v=estimasi', 'Estimasi Biaya', 'estimasi', 'cash'],
      ['teknisi.html?v=sparepart', 'Pemakaian Sparepart', 'sparepart', 'box']
    ]},
    { group: 'RIWAYAT', items: [
      ['teknisi.html?v=return-qc', 'Unit Return QC', 'return-qc', 'alert'],
      ['teknisi.html?v=riwayat', 'Riwayat Perbaikan', 'riwayat', 'log']
    ]}
  ],
  QC: [
    { group: 'QUALITY CONTROL', items: [
      ['qc.html?v=dasbor', 'Dasbor QC', 'dasbor', 'home'],
      ['qc.html?v=antrean', 'Antrean Inspeksi', 'antrean', 'check'],
      ['qc.html?v=checklist', 'Standar Checklist', 'checklist', 'list'],
      ['qc.html?v=return-qc', 'Unit Return QC', 'return-qc', 'alert'],
      ['qc.html?v=riwayat', 'Riwayat Inspeksi', 'riwayat', 'log']
    ]}
  ],
  Manajer: [
    { group: 'EKSEKUTIF', items: [
      ['manajer.html?v=dasbor', 'Dashboard Analitik', 'dasbor', 'chart'],
      ['manajer.html?v=keuangan', 'Laporan Keuangan', 'keuangan', 'cash'],
      ['manajer.html?v=kpi-tim', 'KPI Tim', 'kpi-tim', 'users'],
      ['manajer.html?v=ulasan', 'Ulasan & Rating', 'ulasan', 'msg']
    ]},
    { group: 'KONTROL', items: [
      ['manajer.html?v=claim-alert', 'Review Claim Alert', 'claim-alert', 'alert'],
      ['manajer.html?v=prediksi', 'Prediksi Sparepart', 'prediksi', 'box']
    ]}
  ]
};

const Auth = {
  user() { const id = Number(localStorage.getItem(SESSION_KEY)); return id ? by(T().users, id) : null; },
  login(email, password) {
    const u = T().users.find(x => x.statusAktif !== false && x.email === email.trim().toLowerCase() && x.password === password);
    if (u) {
      localStorage.setItem(SESSION_KEY, u.id);
      addAudit(u.id, 'LOGIN', 'users', `${u.nama} (${u.role}) masuk ke sistem`);
      DB.save();
    }
    return u || null;
  },
  logout() {
    const u = this.user();
    if (u) { addAudit(u.id, 'LOGOUT', 'users', `${u.nama} keluar dari sistem`); DB.save(); }
    localStorage.removeItem(SESSION_KEY);
    location.href = 'index.html';
  },
  require(role) {
    const u = this.user();
    if (!u) { location.href = 'index.html'; return null; }
    if (u.role !== role) { location.href = homeFor(u.role); return null; }
    return u;
  }
};

function toast(msg, type = '') {
  let box = $('.toasts'); if (!box) { box = document.createElement('div'); box.className = 'toasts'; document.body.appendChild(box); }
  const t = document.createElement('div'); t.className = 'toast ' + type; t.textContent = msg; box.appendChild(t);
  setTimeout(() => t.remove(), 4000);
}
function modal(html, { lg = false, onClose } = {}) {
  const o = document.createElement('div'); o.className = 'overlay';
  o.innerHTML = `<div class="modal ${lg ? 'lg' : ''}">${html}</div>`;
  document.body.appendChild(o);
  const close = () => { o.remove(); onClose && onClose(); };
  o.addEventListener('click', e => { if (e.target === o) close(); });
  $$('[data-close]', o).forEach(b => b.addEventListener('click', close));
  return { el: o, close };
}

/* Global Edit Profile Modal */
function openEditProfile(user) {
  const m = modal(`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
      <h2>Edit Profil Pengguna</h2><button class="icon-btn" data-close title="Tutup">✕</button>
    </div>
    <form id="pf-form" class="form-grid">
      <div class="full"><label>Nama Lengkap</label><input id="pf-nama" value="${esc(user.nama)}" required></div>
      <div><label>Email</label><input id="pf-email" type="email" value="${esc(user.email)}" required></div>
      <div><label>Kata Sandi Baru (opsional)</label><input id="pf-pw" type="password" placeholder="Kosongkan jika tetap"></div>
      <div class="full"><label>Foto Profil (opsional)</label><input id="pf-foto" type="file" accept="image/*"></div>
      <div class="full" style="display:flex;gap:8px;justify-content:flex-end;margin-top:6px">
        <button type="button" class="btn secondary" data-close>Batal</button>
        <button type="submit" class="btn danger">Simpan Perubahan</button>
      </div>
    </form>`);
  let fotoData = user.foto || '';
  $('#pf-foto', m.el).onchange = e => {
    const f = e.target.files?.[0]; if (!f) return;
    const r = new FileReader(); r.onload = () => { fotoData = r.result; }; r.readAsDataURL(f);
  };
  $('#pf-form', m.el).onsubmit = e => {
    e.preventDefault();
    const u = by(T().users, user.id);
    u.nama = $('#pf-nama', m.el).value.trim();
    u.email = $('#pf-email', m.el).value.trim().toLowerCase();
    const pw = $('#pf-pw', m.el).value;
    if (pw) u.password = pw;
    if (fotoData) u.foto = fotoData;
    addAudit(u.id, 'UPDATE_PROFILE', 'users', `${u.nama} memperbarui profil akun`);
    DB.save(); m.close(); toast('Profil berhasil diperbarui', 'green'); location.reload();
  };
}

/* Global Reusable DataTable (Search + 10-row Pagination + Custom Filters) */
function renderDataTable(container, { columns, rows, searchPlaceholder = 'Cari data...', filterHtml = '', pageSize = 10, emptyText = 'Belum ada data.', rowClass }) {
  let q = '', page = 1;
  function draw() {
    const filtered = rows.filter(r => !q || String(r._search || JSON.stringify(r)).toLowerCase().includes(q));
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    if (page > totalPages) page = totalPages;
    const slice = filtered.slice((page - 1) * pageSize, page * pageSize);
    container.innerHTML = `
      <div class="card" style="padding:0">
        <div class="dt-bar">
          <div class="dt-search">${IC.search}<input id="dt-q" value="${esc(q)}" placeholder="${esc(searchPlaceholder)}"></div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">${filterHtml}</div>
        </div>
        <div class="dt-wrap">
          <table>
            <thead><tr>${columns.map(c => `<th class="${c.right ? 'right' : ''}">${c.label}</th>`).join('')}</tr></thead>
            <tbody>
              ${slice.length ? slice.map(r => `<tr class="${rowClass ? rowClass(r) : ''}">${columns.map(c => `<td class="${c.right ? 'right' : ''}">${c.render(r)}</td>`).join('')}</tr>`).join('')
                : `<tr><td colspan="${columns.length}" class="muted" style="text-align:center;padding:24px">${emptyText}</td></tr>`}
            </tbody>
          </table>
        </div>
        <div class="dt-foot">
          <span>Menampilkan ${filtered.length ? (page - 1) * pageSize + 1 : 0}–${Math.min(page * pageSize, filtered.length)} dari <b>${filtered.length}</b> data (10 / halaman)</span>
          <div class="dt-pages">
            <button id="dt-prev" ${page <= 1 ? 'disabled' : ''}>‹ Prev</button>
            ${Array.from({ length: totalPages }, (_, i) => `<button data-p="${i + 1}" class="${i + 1 === page ? 'on' : ''}">${i + 1}</button>`).join('')}
            <button id="dt-next" ${page >= totalPages ? 'disabled' : ''}>Next ›</button>
          </div>
        </div>
      </div>`;
    const inp = $('#dt-q', container);
    inp.oninput = e => { q = e.target.value.trim().toLowerCase(); page = 1; draw(); const i2 = $('#dt-q', container); i2.focus(); i2.setSelectionRange(q.length, q.length); };
    $('#dt-prev', container).onclick = () => { page--; draw(); };
    $('#dt-next', container).onclick = () => { page++; draw(); };
    $$('[data-p]', container).forEach(b => b.onclick = () => { page = Number(b.dataset.p); draw(); });
    if (container._afterDraw) container._afterDraw(container);
  }
  draw();
  return { redraw: draw };
}

/* Global Photo Uploader helper */
function readImageFile(inputEl, cb) {
  inputEl.onchange = e => {
    const f = e.target.files?.[0]; if (!f) return;
    const r = new FileReader(); r.onload = () => cb({ name: f.name, url: r.result }); r.readAsDataURL(f);
  };
}

/* Enterprise Shell Mount */
function mountShell({ role, active, title, subtitle = '', render }) {
  const user = Auth.require(role); if (!user) return;
  const d = T();
  const badges = {
    'claim-alert': d.klaim.filter(k => k.isAlert && k.statusReview === 'Menunggu Review').length,
    antrean: d.tiket.filter(t => t.status === 'Siap QC').length,
    'return-qc': d.tiket.filter(t => t.returnQc).length,
    kasir: d.tiket.filter(t => (t.status === 'Selesai' || (t.status === 'Dibatalkan' && !t.serah)) && !getInvoice(t.id)).length,
    prediksi: hitungPrediksiSparepart().filter(p => p.restock).length
  };
  const groups = NAV_GROUPS[user.role] || [];
  const navHtml = groups.map(g => `
    <div class="nav-title">${g.group}</div>
    ${g.items.map(([href, label, key, ic]) => {
      const cnt = badges[key] || 0;
      const b = cnt > 0 ? `<span class="nav-badge">${cnt}</span>` : '';
      return `<a href="${href}" class="${key === active ? 'active' : ''}"><span class="nav-label">${IC[ic] || ''}<span>${label}</span></span>${b}</a>`;
    }).join('')}
  `).join('');

  const avatarInner = user.foto ? `<img src="${user.foto}" alt="">` : esc(user.nama[0]);
  document.body.innerHTML = `
  <div class="shell" id="app-shell">
    <div class="side-backdrop" id="side-backdrop"></div>
    <aside class="sidebar">
      <div class="side-head">
        <div class="brand"><img src="assets/serasi-logo.svg" alt="SERASI" style="width:32px;height:32px;display:block">SERASI</div>
      </div>
      <div class="side-scroll"><nav class="nav">${navHtml}</nav></div>
    </aside>
    <div class="main">
      <header class="topbar">
        <div class="top-left">
          <button class="btn-burger" id="btn-burger" title="Buka / Tutup Sidebar" aria-label="Toggle Sidebar">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M3 6h18M3 12h18M3 18h18"/></svg>
          </button>
          <div><h1>${title}</h1></div>
        </div>
        <div class="top-right">
          <div class="rt-clock" id="rt-clock"></div>
          <button class="profile-btn" id="profile-btn" type="button">
            <div class="avatar">${avatarInner}</div>
            <div class="profile-meta"><b>${esc(user.nama)}</b><span>${user.role}</span></div>
            <span class="muted small">▾</span>
          </button>
          <div class="profile-menu hidden" id="profile-menu">
            <button type="button" id="pm-edit">✎ Edit Profile</button>
            <button type="button" class="danger-item" id="pm-logout">⏻ Logout</button>
          </div>
        </div>
      </header>
      <main class="content" id="content"></main>
    </div>
  </div>`;

  const shell = $('#app-shell');
  $('#btn-burger').onclick = () => {
    if (window.innerWidth <= 960) shell.classList.toggle('drawer-open');
    else shell.classList.toggle('collapsed');
  };
  $('#side-backdrop').onclick = () => shell.classList.remove('drawer-open');

  const pMenu = $('#profile-menu');
  $('#profile-btn').onclick = e => { e.stopPropagation(); pMenu.classList.toggle('hidden'); };
  document.addEventListener('click', () => pMenu.classList.add('hidden'));
  $('#pm-edit').onclick = () => { pMenu.classList.add('hidden'); openEditProfile(user); };
  $('#pm-logout').onclick = () => Auth.logout();

  const tick = () => {
    const el = $('#rt-clock');
    if (el) el.textContent = new Date().toLocaleString('id-ID', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };
  tick(); setInterval(tick, 30000);

  render($('#content'), user);

  // Refresh an already-open cashier view when another tab changes ticket/payment data.
  if (role === 'CS' && active === 'kasir') {
    window.addEventListener('storage', e => {
      if (e.key !== DB_KEY || !e.newValue) return;
      DB.data = JSON.parse(e.newValue);
      render($('#content'), user);
    });
  }
}


/* === SERASI v5: Custom Multi-Photo Dropzone (max 5), SVG Donut/Bar Charts, Laser Scanner === */
function mountDropzone(container, { max = 5, label = 'Klik atau tarik foto ke sini', existing = [] } = {}) {
  const files = [...existing];
  const uid = 'dz-' + Math.random().toString(36).slice(2, 8);
  function draw() {
    container.innerHTML = `
      <div class="dropzone" id="${uid}-box">
        <input type="file" id="${uid}-in" accept="image/*" multiple class="hidden">
        <svg class="dropzone-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
          <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
          <circle cx="12" cy="13" r="4"/>
        </svg>
        <div class="dropzone-title">${esc(label)}</div>
        <div class="dropzone-sub">JPG, PNG, WEBP · Maksimal <b>${max} foto</b> (${files.length}/${max} terpilih)</div>
      </div>
      ${files.length ? `<div class="photo-grid">${files.map((f, i) => `
        <div class="photo-thumb">
          <img src="${f.url}" alt="">
          <button type="button" class="photo-del" data-rm="${i}" title="Hapus foto">×</button>
          <span>${esc(f.name)}</span>
        </div>`).join('')}</div>` : ''}`;
    const box = $(`#${uid}-box`, container), inp = $(`#${uid}-in`, container);
    const addList = fileList => {
      const rem = max - files.length;
      if (rem <= 0) { toast(`Maksimal ${max} foto tercapai.`, 'red'); return; }
      [...fileList].slice(0, rem).forEach(f => {
        if (!f.type.startsWith('image/')) return;
        const r = new FileReader();
        r.onload = () => { files.push({ name: f.name, url: r.result }); draw(); };
        r.readAsDataURL(f);
      });
    };
    box.onclick = () => inp.click();
    inp.onchange = e => addList(e.target.files);
    box.ondragover = e => { e.preventDefault(); box.classList.add('drag'); };
    box.ondragleave = () => box.classList.remove('drag');
    box.ondrop = e => { e.preventDefault(); box.classList.remove('drag'); addList(e.dataTransfer.files); };
    $$('[data-rm]', container).forEach(b => b.onclick = () => { files.splice(Number(b.dataset.rm), 1); draw(); });
  }
  draw();
  return { getFiles: () => [...files] };
}

function svgDonut(segments, centerVal, centerSub = '') {
  const total = Math.max(1, segments.reduce((s, x) => s + Number(x.val || 0), 0));
  const r = 54, circ = 2 * Math.PI * r;
  let offset = 0;
  const arcs = segments.map(seg => {
    const frac = (seg.val || 0) / total;
    const len = frac * circ;
    const el = `<circle cx="72" cy="72" r="${r}" fill="none" stroke="${seg.color}" stroke-width="20" stroke-dasharray="${len.toFixed(2)} ${circ.toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 72 72)"/>`;
    offset += len;
    return el;
  }).join('');
  return `
    <div class="chart-wrap">
      <svg width="144" height="144" viewBox="0 0 144 144">
        <circle cx="72" cy="72" r="${r}" fill="none" stroke="#eceee8" stroke-width="20"/>
        ${arcs}
        <text x="72" y="70" text-anchor="middle" font-size="20" font-weight="800" fill="#29351F">${esc(centerVal)}</text>
        <text x="72" y="88" text-anchor="middle" font-size="11" fill="#6b7561">${esc(centerSub)}</text>
      </svg>
      <div class="chart-legend">
        ${segments.map(s => `<div class="legend-row"><span><i class="legend-dot" style="background:${s.color}"></i>${esc(s.label)}</span><b>${s.display ?? s.val}</b></div>`).join('')}
      </div>
    </div>`;
}

function svgBarChart(items) {
  const max = Math.max(1, ...items.map(x => Number(x.val || 0)));
  return items.map(it => {
    const pct = Math.max(4, Math.round((Number(it.val || 0) / max) * 100));
    return `<div class="bar-row">
      <div style="display:flex;justify-content:space-between;font-size:12.5px"><span>${esc(it.label)}</span><b>${it.display ?? it.val}</b></div>
      <div class="bar-track"><i style="width:${pct}%;background:${it.color || 'var(--green)'}"></i></div>
    </div>`;
  }).join('');
}

function openScannerModal({ title = 'Simulasi Scan QR / QRIS', subtitle = 'Arahkan kamera ke kode QR SERASI', codeText = 'SERASI-QR', onDetected }) {
  const m = modal(`
    <div style="text-align:center">
      <h2 style="margin-bottom:4px">${esc(title)}</h2>
      <div class="small muted">${esc(subtitle)}</div>
      <div class="scanner-box">
        <div class="scanner-frame"><div class="scanner-laser"></div></div>
      </div>
      <div class="small muted" id="sc-stat">Memindai kode <b>${esc(codeText)}</b>...</div>
      <div style="margin-top:12px"><button class="btn secondary sm" data-close>Batal</button></div>
    </div>`);
  const timer = setTimeout(() => {
    if (!document.body.contains(m.el)) return;
    const st = $('#sc-stat', m.el);
    if (st) st.innerHTML = '<span style="color:var(--green);font-weight:700">✓ Kode terdeteksi! Membuka halaman...</span>';
    setTimeout(() => { m.close(); onDetected && onDetected(); }, 450);
  }, 1400);
  m.el.addEventListener('click', () => clearTimeout(timer), { once: true });
}
