/* Dashboard admin (simulasi). Hanya MEMBACA data kos lewat DB dari data.js yang sudah ada. */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const s = Auth.session(); if (!s) return;
  $('#nama').textContent = s.nama; $('#email').textContent = s.email; $('#logout').onclick = Auth.logout;

  /* Data simulasi pemilik. Budi = akun pemilik simulasi; angka kosnya dihitung dari data nyata. */
  const kamar = DB.get('kamar'), ph = DB.get('penghuni'), profil = DB.get('profil'), akun = DB.get('akun');
  const terisiBudi = kamar.filter(k => ph.some(p => p.kamarId === k.id)).length;
  const OWNERS = [
    { email: 'budi@email.com', nama: akun.nama, kos: profil.nama, kota: (profil.alamat.split(',').pop() || '').trim(), kamar: kamar.length, terisi: terisiBudi, def: 'Aktif' },
    { email: 'siti.rahma@email.com', nama: 'Siti Rahmawati', kos: 'Kos Anggrek', kota: 'Bandar Lampung', kamar: 12, terisi: 10, def: 'Aktif' },
    { email: 'hendra.w@email.com', nama: 'Hendra Wijaya', kos: 'Kos Mawar Putri', kota: 'Metro', kamar: 8, terisi: 5, def: 'Aktif' },
    { email: 'dewi.l@email.com', nama: 'Dewi Lestari', kos: 'Kos Cempaka', kota: 'Pringsewu', kamar: 10, terisi: 0, def: 'Menunggu' },
    { email: 'agus.s@email.com', nama: 'Agus Setiawan', kos: 'Kos Sakura', kota: 'Bandar Lampung', kamar: 15, terisi: 6, def: 'Nonaktif' }
  ];
  const BADGE = { Aktif: 'ok', Menunggu: 'warn', Nonaktif: 'bad' };
  const status = o => Auth.statusMap()[o.email] || o.def;
  const pct = o => o.kamar ? Math.round(o.terisi / o.kamar * 100) : 0;
  let q = '';

  function stats() {
    const l = OWNERS, n = t => l.filter(o => status(o) === t).length, ak = l.filter(o => status(o) === 'Aktif');
    const k = ak.reduce((a, o) => a + o.kamar, 0), t = ak.reduce((a, o) => a + o.terisi, 0);
    $('#stats').innerHTML = [['Total Pemilik Kos', l.length], ['Pemilik Aktif', n('Aktif')], ['Menunggu Verifikasi', n('Menunggu')], ['Nonaktif', n('Nonaktif')], ['Total Kamar (aktif)', k], ['Tingkat Hunian', (k ? Math.round(t / k * 100) : 0) + '%']]
      .map(x => '<div class="card stat"><div><b>' + x[1] + '</b><small>' + x[0] + '</small></div></div>').join('');
  }
  function rows() {
    const r = OWNERS.filter(o => !q || [o.nama, o.kos, o.kota, status(o)].join(' ').toLowerCase().includes(q));
    $('#rows').innerHTML = r.length ? r.map(o => '<tr><td><b>' + esc(o.nama) + '</b><br><small class="hint">' + esc(o.email) + '</small></td><td>' + esc(o.kos) + '<br><small class="hint">' + esc(o.kota) + '</small></td><td>' + o.terisi + ' / ' + o.kamar +
      '</td><td><div class="bar"><i style="width:' + pct(o) + '%"></i></div><small class="hint">' + pct(o) + '%</small></td><td><span class="badge b-' + BADGE[status(o)] + '">' + status(o) + '</span> ' +
      '<select data-e="' + esc(o.email) + '" class="mini" aria-label="Ubah status ' + esc(o.nama) + '">' + ['Aktif', 'Menunggu', 'Nonaktif'].map(t => '<option' + (t === status(o) ? ' selected' : '') + '>' + t + '</option>').join('') + '</select></td></tr>').join('')
      : '<tr><td colspan="5" class="empty">Data tidak ditemukan.</td></tr>';
  }
  function toast(m) { const t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(() => { t.hidden = true; }, 2400); }

  $('#q').oninput = e => { q = e.target.value.toLowerCase(); rows(); };
  $('#rows').onchange = e => { const sel = e.target.closest('select[data-e]'); if (!sel) return; Auth.setStatus(sel.dataset.e, sel.value); stats(); rows(); toast('Status akun diubah menjadi ' + sel.value); };
  const fl = Auth.takeFlash(); if (fl) toast(fl.m);
  stats(); rows();
})();
