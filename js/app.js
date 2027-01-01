/* Layout bersama, utilitas, modal, dan mesin CRUD generik. */
(function () {
  'use strict';
  const root = document.body.dataset.root || '';
  const page = document.body.dataset.page;

  const PATHS = {
    dashboard: '<rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/>',
    kamar: '<path d="M3 20v-9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v9M3 16h18M7 9V6a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v3"/>',
    penghuni: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-6 7-6s7 2.5 7 6M16 4.5a3.5 3.5 0 0 1 0 7M22 20c0-2.8-2-5-5-5.7"/>',
    sewa: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    bayar: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
    profil: '<path d="M4 21V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v16M14 10h5a1 1 0 0 1 1 1v10M2 21h20M8 8h2M8 12h2M8 16h2"/>',
    setting: '<path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    keluhan: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
    laporan: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>'
  };
  const ic = n => '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + PATHS[n] + '</svg>';
  const $ = (s, e) => (e || document).querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rupiah = n => 'Rp ' + Number(n || 0).toLocaleString('id-ID');
  const fmt = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const today = () => fmt(new Date());
  const tgl = s => s ? new Date(s + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-';
  const bulan = s => s ? new Date(s + '-01T00:00:00').toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }) : '-';
  const addMonths = (s, n) => {
  const d = new Date(s + 'T00:00:00'), hari = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + Number(n));
  d.setDate(Math.min(hari, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
  return fmt(d);
  };
  const BADGE = { Terisi: 'ok', Kosong: 'off', Perawatan: 'warn', Aktif: 'ok', Selesai: 'off', Dibatalkan: 'bad', Lunas: 'ok', 'Belum Lunas': 'warn' };
  const badge = t => '<span class="badge b-' + (BADGE[t] || 'off') + '">' + esc(t) + '</span>';
  const find = (key, id) => DB.get(key).find(r => r.id === Number(id)) || {};
  const statusKamar = (k, penghuni) => penghuni.some(p => p.kamarId === k.id) ? 'Terisi' : (k.kondisi === 'Perawatan' ? 'Perawatan' : 'Kosong');
  const opts = arr => arr.map(x => ({ v: x, l: x }));

  /* ---- Sidebar ---- */
  const NAV = [['dashboard', 'Dashboard', 'dashboard.html'], ['kamar', 'Kamar', 'pages/kamar.html'], ['penghuni', 'Penghuni', 'pages/penghuni.html'],
    ['sewa', 'Penyewaan', 'pages/penyewaan.html'], ['bayar', 'Pembayaran', 'pages/pembayaran.html'], ['laporan', 'Laporan', 'pages/laporan.html'], ['keluhan', 'Keluhan', 'pages/keluhan.html'], ['profil', 'Profil Kos', 'pages/profil.html'], ['setting', 'Pengaturan', 'pages/pengaturan.html']];
  const aside = $('#sidebar');
  aside.innerHTML = '<a class="brand" href="' + root + 'dashboard.html"><img src="' + root + 'assets/img/logo.svg" alt="" width="32" height="32"><span>KosKu</span></a><nav>' +
    NAV.map(n => '<a href="' + root + n[2] + '" class="' + (n[0] === page ? 'on' : '') + '">' + ic(n[0]) + '<span>' + n[1] + '</span></a>').join('') +
    '</nav><div class="me"><span class="role-tag">Pemilik Kos</span><strong>' + esc(DB.get('akun').nama) + '</strong><small>' + esc(DB.get('profil').nama) + '</small>' +
    '<button type="button" class="btn ghost logout" id="logout">Keluar</button></div>';
  $('#logout').onclick = () => { if (window.Auth) Auth.logout(); else location.href = root + 'index.html'; };
  const back = document.createElement('div'); back.className = 'backdrop';
  aside.after(back);
  $('#menu').innerHTML = ic('menu');
  $('#menu').onclick = () => aside.classList.toggle('open');
  back.onclick = () => aside.classList.remove('open');

  /* ---- Modal & toast ---- */
  function openModal(o) {
    const w = document.createElement('div'); w.className = 'overlay';
    w.innerHTML = '<form class="modal"><div class="mh"><h3>' + esc(o.title) + '</h3><button type="button" class="icon-btn" data-x aria-label="Tutup">' + ic('x') + '</button></div><div class="mb">' + o.body + '</div><div class="mf"><button type="button" class="btn ghost" data-x>' + (o.ok === null ? 'Tutup' : 'Batal') + '</button>' +
      (o.ok === null ? '' : '<button class="btn ' + (o.danger ? 'danger' : '') + '">' + (o.ok || 'Simpan') + '</button>') + '</div></form>';
    document.body.appendChild(w);
    w.addEventListener('click', e => { if (e.target === w || e.target.closest('[data-x]')) w.remove(); });
    w.firstChild.addEventListener('submit', e => { e.preventDefault(); if (o.onSubmit && o.onSubmit(e.target) === false) return; w.remove(); });
    const f = $('input,select,textarea', w); if (f) f.focus();
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { const o = document.querySelectorAll('.overlay'); if (o.length) o[o.length - 1].remove(); } });
  function toast(msg, type) {
    const t = document.createElement('div'); t.className = 'toast ' + (type || ''); t.textContent = msg;
    document.body.appendChild(t); setTimeout(() => t.remove(), 2600);
  }

  /* ---- Mesin CRUD generik ---- */
  function crud(c) {
    const box = $('#content'); let q = '';
    const list = () => DB.get(c.key);
    box.innerHTML = '<div id="top"></div><div class="card"><div class="toolbar"><input class="search" id="q" placeholder="Cari data..."><button class="btn" id="add">' + ic('plus') + ' ' + c.addLabel + '</button></div><div class="table-wrap"><table><thead><tr>' +
      c.cols.map(x => '<th>' + x.label + '</th>').join('') + '<th></th></tr></thead><tbody id="rows"></tbody></table></div></div>';

    function renderBody() {
      if (c.top) $('#top').innerHTML = c.top();
      let rows = list().filter(r => (!q || c.text(r).toLowerCase().includes(q)) && (!c.saring || c.saring(r)));
      if (c.urut) rows = c.urut(rows);
      $('#rows').innerHTML = rows.length ? rows.map(r => '<tr>' + c.cols.map(x => '<td>' + (x.html ? x.html(r) : esc(r[x.k])) + '</td>').join('') +
        '<td class="act">' + (c.aksi ? c.aksi(r) : '') + (c.view ? '<button class="icon-btn" data-v="' + r.id + '" title="Lihat">' + ic('eye') + '</button>' : '') +
        '<button class="icon-btn" data-e="' + r.id + '" title="Edit">' + ic('edit') + '</button><button class="icon-btn danger" data-d="' + r.id + '" title="Hapus">' + ic('trash') + '</button></td></tr>').join('')
        : '<tr><td colspan="' + (c.cols.length + 1) + '" class="empty">Belum ada data.</td></tr>';
    }

    function field(f, v) {
      const req = f.required === false ? '' : 'required';
      let inp;
      if (f.type === 'select') inp = '<select name="' + f.k + '" ' + req + '>' + f.options().map(o => '<option value="' + esc(o.v) + '"' + (String(o.v) === String(v == null ? '' : v) ? ' selected' : '') + '>' + esc(o.l) + '</option>').join('') + '</select>';
      else if (f.type === 'textarea') inp = '<textarea name="' + f.k + '" rows="3" ' + req + '>' + esc(v) + '</textarea>';
      else inp = '<input name="' + f.k + '" type="' + (f.type || 'text') + '" value="' + esc(v) + '" ' + req + (f.min != null ? ' min="' + f.min + '"' : '') + '>';
      return '<label class="fld' + (f.full ? ' full' : '') + '"><span>' + f.label + '</span>' + inp + '</label>';
    }

    function form(item) {
      const isNew = !item, v = item || (c.defaults ? c.defaults() : {});
      openModal({
        title: (isNew ? 'Tambah ' : 'Edit ') + c.title,
        body: '<div class="grid2">' + c.fields.map(f => field(f, v[f.k])).join('') + '</div>',
        onSubmit(fm) {
          const d = {};
          c.fields.forEach(f => { let x = fm.elements[f.k].value.trim(); if (f.type === 'number' || f.num) x = x === '' ? '' : Number(x); d[f.k] = x; });
          const all = list(), err = c.validate && c.validate(d, item, all);
          if (err) { toast(err, 'err'); return false; }
          if (isNew) { d.id = DB.nextId(all); all.push(d); } else Object.assign(all.find(r => r.id === item.id), d);
          DB.set(c.key, all); renderBody(); toast(isNew ? 'Data berhasil ditambahkan' : 'Perubahan disimpan');
        }
      });
    }

    $('#add').onclick = () => form(null);
    $('#q').oninput = e => { q = e.target.value.toLowerCase(); renderBody(); };
    box.addEventListener('click', e => {
      const b = e.target.closest('button[data-e],button[data-d],button[data-v]'); if (!b) return;
      const id = Number(b.dataset.e || b.dataset.d || b.dataset.v), item = list().find(r => r.id === id); if (!item) return;
      if (b.dataset.e) form(item);
      else if (b.dataset.v) openModal({ title: 'Detail ' + c.title, body: c.view(item), ok: null });
      else {
        const err = c.canDelete && c.canDelete(item); if (err) return toast(err, 'err');
        openModal({ title: 'Hapus ' + c.title, ok: 'Hapus', danger: true, body: '<p>Hapus <b>' + esc(c.label(item)) + '</b>? Tindakan ini tidak dapat dibatalkan.</p>',
          onSubmit() { DB.set(c.key, list().filter(r => r.id !== id)); renderBody(); toast('Data dihapus'); } });
      }
    });
    renderBody();
    return { render: renderBody };
  }

  const fl = window.Auth && Auth.takeFlash();
  if (fl) toast(fl.m, fl.t);

  window.K = { root, $, ic, esc, rupiah, tgl, bulan, today, addMonths, badge, find, statusKamar, opts, openModal, toast, crud };
})();
