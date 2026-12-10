const adminDashboardPeriods = [7, 30, 90, 365];
let adminDashboardDays = 30;

function adminDashboard() {
 return `${heading('Dasbor Servis', 'Pantau volume servis, penyelesaian, dan pembayaran.')}
  <section class="admin-analytics" aria-label="Analitik servis">
   <div class="analytics-toolbar">
    <span id="analytics-date-range">${adminDashboardDateRange()}</span>
    <label class="analytics-period">Periode
     <select id="analytics-period" class="serasi-select">
      ${adminDashboardPeriods.map(days => `<option value="${days}" ${days === adminDashboardDays ? 'selected' : ''}>${days} hari terakhir</option>`).join('')}
     </select>
    </label>
   </div>
   <div id="analytics-results">${adminDashboardResults()}</div>
  </section>`;
}

function adminDashboardDateRange() {
 return `${date(D(1 - adminDashboardDays))} – ${date(D(0))}`;
}

function adminDashboardResults() {
 const endDay = D(0);
 const firstDay = D(1 - adminDashboardDays);
 const inPeriod = value => value && value >= firstDay && value <= endDay;
 const received = S.tickets.filter(ticket => inPeriod(ticket.received));
 const completed = S.tickets.filter(ticket => inPeriod(ticket.handover) && ticket.status === 'Completed');
 const payments = S.tickets.flatMap(ticket => ticket.paymentHistory || []).filter(payment => inPeriod(payment.date));
 const step = adminDashboardDays <= 7 ? 1 : adminDashboardDays <= 30 ? 7 : adminDashboardDays <= 90 ? 14 : 42;
 const points = [];
 for (let offset = 1 - adminDashboardDays; offset <= 0; offset += step) {
  const from = D(offset);
  const to = D(Math.min(0, offset + step - 1));
  const within = value => value >= from && value <= to;
  points.push({
   label: date(from).slice(0, 5),
   range: from === to ? date(from) : `${date(from)} – ${date(to)}`,
   received: received.filter(ticket => within(ticket.received)).length,
   completed: completed.filter(ticket => within(ticket.handover)).length,
   revenue: payments.filter(payment => within(payment.date)).reduce((sum, payment) => sum + (Number(payment.amount) || 0), 0)
  });
 }
 const total = points.reduce((sum, point) => sum + point.revenue, 0);
 const active = received.filter(ticket => !['Completed', 'Cancelled'].includes(ticket.status)).length;
 return `<div class="grid analytics-metrics">
  ${metric('Tiket masuk', received.length, 'Berdasarkan tanggal diterima', 'ticket')}
  ${metric('Servis selesai', completed.length, 'Berdasarkan tanggal serah terima', 'check')}
  ${metric('Tiket masih aktif', active, 'Dari tiket yang masuk pada periode ini', 'wrench')}
  ${metric('Pembayaran diterima', money(total), 'Berdasarkan tanggal pembayaran', 'wallet')}
 </div>
 <div class="analytics-grid">
  ${adminTrendChart('Volume servis', 'Tiket masuk dan servis selesai per interval.', points, [
   {key: 'received', label: 'Tiket masuk', className: 'chart-received'},
   {key: 'completed', label: 'Servis selesai', className: 'chart-completed'}
  ], String)}
  ${adminTrendChart('Pembayaran', 'Pembayaran yang dicatat per interval (Rp).', points, [
   {key: 'revenue', label: 'Pembayaran', className: 'chart-completed'}
  ], money)}
  ${adminBreakdown('Status tiket masuk', 'Status terkini tiket yang masuk pada periode ini.', received, 'status')}
  ${adminBreakdown('Kategori perangkat', 'Jumlah tiket masuk menurut kategori perangkat.', received, 'category')}
 </div>`;
}

function adminTrendChart(title, description, points, series, format) {
 const peak = Math.max(0, ...points.flatMap(point => series.map(item => point[item.key])));
 const currency = series[0].key === 'revenue';
 const unit = currency ? 1000 : 1;
 const increment = Math.max(unit, Math.ceil(peak / (4 * unit)) * unit);
 const largest = increment * 4;
 const tickNumber = new Intl.NumberFormat('id-ID', {notation: 'compact', maximumFractionDigits: 1});
 const scale = Array.from({length: 5}, (_, index) => tickNumber.format(largest - increment * index));
 const columns = points.map(point => {
  const detail = series.map(item => `${item.label} ${format(point[item.key])}`).join(' · ');
  return `<div class="analytics-column">
   <button type="button" class="analytics-point" aria-label="${esc(point.range + ' · ' + detail)}" data-chart-detail="${esc(point.range + ' · ' + detail)}">
    ${series.map(item => `<span aria-hidden="true" class="analytics-bar ${item.className}" style="--bar-height:${100 * point[item.key] / largest}%"></span>`).join('')}
   </button>
   <span class="analytics-tick">${point.label}</span>
  </div>`;
 }).join('');
 return `<section class="card analytics-card">
  <div class="analytics-card-heading"><h2>${title}</h2><p>${description}</p></div>
  <div class="analytics-legend">${series.map(item => `<span><i class="${item.className}"></i>${item.label}</span>`).join('')}</div>
  <div class="analytics-chart-area"><div class="analytics-scale" aria-hidden="true">${scale.map(tick => `<span>${tick}</span>`).join('')}</div><div class="analytics-plot">${columns}</div></div>
  <p class="analytics-chart-detail" aria-live="polite">Pilih interval untuk melihat nilainya.</p>
 </section>`;
}

function adminBreakdown(title, description, tickets, key) {
 const groups = new Map();
 for (const ticket of tickets) {
  const label = ticket[key] || 'Lainnya';
  groups.set(label, (groups.get(label) || 0) + 1);
 }
 const ranked = [...groups].sort((a, b) => b[1] - a[1]);
 const peak = ranked[0]?.[1] || 1;
 return `<section class="card analytics-card">
  <div class="analytics-card-heading"><h2>${title}</h2><p>${description}</p></div>
  <div class="analytics-breakdown">
   ${ranked.map(([label, count]) => `<div class="analytics-breakdown-row">
    <span>${esc(label)}</span><div class="analytics-track" aria-hidden="true"><div style="width:${100 * count / peak}%"></div></div><strong>${count}</strong>
   </div>`).join('') || '<p class="analytics-empty">Belum ada tiket pada periode ini.</p>'}
  </div>
 </section>`;
}

document.addEventListener('change', event => {
 if (event.target.id !== 'analytics-period') return;
 const days = Number(event.target.value);
 if (!adminDashboardPeriods.includes(days)) return;
 adminDashboardDays = days;
 document.getElementById('analytics-date-range').textContent = adminDashboardDateRange();
 const results = document.getElementById('analytics-results');
 results.innerHTML = adminDashboardResults();
 localizeUI(results);
});

function showAdminChartPoint(event) {
 const point = event.target.closest('[data-chart-detail]');
 if (!point) return;
 const card = point.closest('.analytics-card');
 card.querySelector('.analytics-chart-detail').textContent = translateText(point.dataset.chartDetail);
 card.querySelector('.analytics-point.is-selected')?.classList.remove('is-selected');
 point.classList.add('is-selected');
}

for (const event of ['focusin', 'pointerover', 'click']) {
 document.addEventListener(event, showAdminChartPoint);
}
