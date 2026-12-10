function enhanceWorkspaceTables(root) {
 const collator = new Intl.Collator('id-ID', {numeric: true, sensitivity: 'base'});

 for (const table of root.querySelectorAll('.content .table:not(.summary-tickets)')) {
  const wrap = table.closest('.table-wrap');
  const header = table.tHead?.rows[0];
  const body = table.tBodies[0];
  if (!wrap || !header || table.tHead.rows.length !== 1 || !body) continue;

  const columns = Array.from(header.cells);
  const rows = Array.from(body.rows).filter(row => row.cells.length === columns.length &&
   Array.from(row.cells).every(cell => cell.colSpan === 1 && cell.rowSpan === 1));
  const emptyRows = Array.from(body.rows).filter(row => !rows.includes(row));
  if (emptyRows.some(row => row.cells.length !== 1)) continue;
  table.dataset.workspaceDataTable = '';
  const hasNumbers = /^(no\.?|#)$/i.test(columns[0].textContent.trim());
  const numberedHeader = hasNumbers ? columns[0] : document.createElement('th');
  numberedHeader.textContent = 'No.';
  numberedHeader.classList.add('row-number');
  if (!hasNumbers) header.prepend(numberedHeader);

  const actionColumn = columns.findIndex(cell => /^(aksi|tindakan|action|detail|)$/i.test(cell.textContent.trim()));
  const sortableValue = text => {
   const primary = text.split('\n')[0].trim();
   const date = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(primary);
   if (date) return date[3] + date[2] + date[1];
   const amount = /^Rp\s*([\d.]+)$/.exec(primary);
   return amount ? amount[1].replaceAll('.', '') : primary;
  };
  const records = rows.map(row => {
   const cells = Array.from(row.cells);
   const text = cells.map(cell => cell.innerText.trim());
   const values = text.map(sortableValue);
   const number = hasNumbers ? cells[0] : row.insertCell(0);
   number.classList.add('row-number');
   const ticketId = row.querySelector('.ticket-id');
   if (row.dataset.ticket && ticketId && !ticketId.matches('button, a')) {
    const link = document.createElement('button');
    link.type = 'button';
    link.className = 'text-button ticket-id ticket-link';
    link.dataset.ticket = row.dataset.ticket;
    link.textContent = ticketId.textContent;
    if (ticketId.matches('td, th')) ticketId.replaceChildren(link);
    else ticketId.replaceWith(link);
   }
   return {row, number, values, search: text.filter((_, index) => index !== actionColumn && (!hasNumbers || index !== 0)).join(' ').toLocaleLowerCase('id-ID')};
  });

  if (actionColumn >= 0) {
   columns[actionColumn].textContent = 'Aksi';
   columns[actionColumn].classList.add('row-action-cell');
   for (const {row} of records) {
    const cell = row.cells[actionColumn + Number(!hasNumbers)];
    cell.classList.add('row-action-cell');
    for (const button of cell.querySelectorAll('button')) {
     const label = button.textContent.trim();
     const edit = /^edit$/i.test(label);
     const remove = /^(hapus|arsipkan)\b/i.test(label);
     if (!edit && !remove) continue;
     button.classList.add('row-icon-button');
     if (remove) button.classList.add('row-icon-danger');
     button.title = label;
     button.setAttribute('aria-label', label);
     button.innerHTML = ic(edit ? 'edit' : 'trash');
    }
    if (cell.querySelector('button') && !cell.querySelector('.row-actions')) {
     const group = document.createElement('div');
     group.className = 'row-actions';
     group.append(...cell.childNodes);
     cell.append(group);
    }
   }
  }
  for (const cell of header.cells) cell.scope = 'col';

  const empty = emptyRows[0] || body.insertRow();
  const emptyCell = empty.cells[0] || empty.insertCell();
  emptyCell.colSpan = header.cells.length;
  emptyCell.classList.add('empty');
  if (!emptyRows.length) emptyCell.textContent = 'Tidak ada data yang cocok.';

  const ticketTable = wrap.closest('.service-ticket-table');
  const existingSearch = ticketTable && root.querySelector('#table-search');
  const search = existingSearch || document.createElement('input');
  if (!existingSearch) {
   search.type = 'search';
   search.className = 'data-table-search';
   search.placeholder = 'Cari dalam tabel…';
   const tableName = wrap.closest('.card')?.querySelector('.card-head h2')?.textContent.trim();
   search.setAttribute('aria-label', tableName ? 'Cari ' + tableName.toLocaleLowerCase('id-ID') : 'Cari dalam tabel');
   const container = document.createElement('div');
   container.className = 'data-table-search-wrap form-search';
   container.innerHTML = ic('search');
   container.append(search);
   wrap.before(container);
  }

  const footer = document.createElement('div');
  footer.className = 'data-table-footer';
  const count = document.createElement('span');
  count.setAttribute('aria-live', 'polite');
  const controls = document.createElement('div');
  controls.className = 'data-table-controls';
  controls.setAttribute('role', 'group');
  controls.setAttribute('aria-label', 'Halaman tabel');
  const size = document.createElement('select');
  size.className = 'serasi-select data-table-size';
  size.setAttribute('aria-label', 'Baris per halaman');
  const defaultPageSize = 25;
  for (const value of [10, 15, 25, 50, 75, 100]) {
   size.add(new Option(String(value), String(value), false, value === defaultPageSize));
  }
  size.add(new Option('Semua', 'all'));
  footer.append(size, count, controls);
  wrap.after(footer);

  let pageNumber = 1;
  let pageSize = defaultPageSize;
  let sortColumn = -1;
  let direction = 1;
  let globalQuery = '';
  size.addEventListener('change', () => {
   pageSize = size.value === 'all' ? Math.max(1, records.length) : Number(size.value);
   pageNumber = 1;
   refresh();
  });

  function refresh() {
   const query = search.value.trim().toLocaleLowerCase('id-ID');
   const matches = records.filter(record => record.search.includes(query) &&
    (!record.row.matches('tr.clickable') || record.search.includes(globalQuery)));
   if (sortColumn >= 0) {
    matches.sort((a, b) => direction * collator.compare(a.values[sortColumn], b.values[sortColumn]));
   }
   const pages = Math.max(1, Math.ceil(matches.length / pageSize));
   pageNumber = Math.min(pageNumber, pages);
   const offset = (pageNumber - 1) * pageSize;
   for (const {row} of records) row.hidden = true;
   matches.slice(offset, offset + pageSize).forEach(({row, number}, index) => {
    number.textContent = offset + index + 1;
    row.hidden = false;
    body.append(row);
   });
   empty.hidden = matches.length > 0;
   count.textContent = matches.length ? `${offset + 1}–${Math.min(offset + pageSize, matches.length)} dari ${matches.length}` : '0 data';

   const focusedControl = controls.contains(document.activeElement) ? document.activeElement.dataset.control : '';
   controls.replaceChildren();
   const addPageButton = (label, target, key, accessibleLabel, disabled = false) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn btn-sm';
    button.dataset.control = key;
    button.textContent = label;
    button.setAttribute('aria-label', accessibleLabel);
    button.disabled = disabled;
    if (key === String(pageNumber)) button.setAttribute('aria-current', 'page');
    button.addEventListener('click', () => {
     pageNumber = target;
     refresh();
    });
    controls.append(button);
   };
   addPageButton('‹', pageNumber - 1, 'prev', 'Halaman sebelumnya', pageNumber === 1);
   const first = Math.max(1, Math.min(pageNumber - 2, pages - 4));
   for (let number = first; number <= Math.min(first + 4, pages); number++) {
    addPageButton(String(number), number, String(number), `Halaman ${number}`);
   }
   addPageButton('›', pageNumber + 1, 'next', 'Halaman berikutnya', pageNumber === pages);
   if (focusedControl) {
    const target = Array.from(controls.children).find(control => control.dataset.control === focusedControl && !control.disabled);
    (target || controls.querySelector('[aria-current="page"]'))?.focus();
   }
  }

  if (records.length > 1) columns.forEach((cell, index) => {
   if ((hasNumbers && index === 0) || index === actionColumn) return;
   const button = document.createElement('button');
   button.type = 'button';
   button.className = 'data-table-sort';
   button.textContent = cell.textContent;
   cell.replaceChildren(button);
   button.addEventListener('click', () => {
    direction = sortColumn === index ? -direction : 1;
    sortColumn = index;
    pageNumber = 1;
    columns.forEach(column => column.removeAttribute('aria-sort'));
    cell.setAttribute('aria-sort', direction === 1 ? 'ascending' : 'descending');
    refresh();
   });
  });

  search.addEventListener('input', () => {
   pageNumber = 1;
   refresh();
  });
  if (existingSearch || records.some(({row}) => row.matches('tr.clickable'))) {
   root.querySelector('#global-search')?.addEventListener('input', event => {
    if (existingSearch) search.value = event.currentTarget.value;
    else globalQuery = event.currentTarget.value.trim().toLocaleLowerCase('id-ID');
    pageNumber = 1;
    refresh();
   });
  }
  refresh();
 }
}

function standardizeFormFields(root) {
 for (const [formIndex, form] of Array.from(root.querySelectorAll('form')).entries()) {
  if (form.id === 'login-form') continue;
  form.classList.add('standard-form');
  for (const [index, field] of Array.from(form.querySelectorAll('.field')).entries()) {
   const label = field.querySelector(':scope > label');
   const control = field.querySelector('input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]), select, textarea');
   if (!label || !control || label.htmlFor) continue;
   if (!control.id) control.id = `${form.id || 'serasi-form-' + formIndex}-field-${index + 1}`;
   label.htmlFor = control.id;
   if (control.required && !label.textContent.trimEnd().endsWith('*')) {
    const marker = document.createElement('span');
    marker.className = 'field-required';
    marker.setAttribute('aria-hidden', 'true');
    marker.textContent = ' *';
    label.append(marker);
   }
  }
 }
}

function standardizeWorkspaceControls(root) {
 for (const select of root.querySelectorAll('.shell select, #modal-root select, form select')) {
  if (select.multiple || select.size > 1) continue;
  select.classList.add('serasi-select');
 }
 for (const button of root.querySelectorAll('button.btn')) {
  if (/^Kembali(?:\s|$)/i.test(button.textContent.trim())) button.textContent = 'Kembali';
 }
}
