/* Tambahan halaman penghuni: pilihan pengurutan data. */
(function () {
  'use strict';
  const bar = document.querySelector('.toolbar'), add = document.querySelector('#add'), rows = document.querySelector('#rows');
  if (!bar || !add || !rows) return;
  const TAMBAHAN = []; /* fungsi tambahan yang dijalankan ulang setiap tabel digambar ulang */

  const sel = document.createElement('select');
  sel.id = 'urut'; sel.setAttribute('aria-label', 'Urutkan penghuni'); sel.style.width = 'auto';
  sel.innerHTML = '<option value="id">Urutan input</option><option value="az">Nama A-Z</option><option value="za">Nama Z-A</option><option value="kamar">Nomor kamar</option>';
  const exp = document.createElement('button');
  exp.type = 'button'; exp.className = 'btn ghost'; exp.id = 'ekspor-ph'; exp.textContent = 'Ekspor CSV';
  const fk = document.createElement('select');
  fk.id = 'fkamar'; fk.setAttribute('aria-label', 'Filter kamar penghuni'); fk.style.width = 'auto';
  fk.innerHTML = '<option value="">Semua penghuni</option><option value="ada">Sudah punya kamar</option><option value="belum">Belum punya kamar</option><option value="tunggak">Menunggak pembayaran</option>';
  add.before(sel, fk, exp);

  const teks = (tr, i) => (tr.children[i] ? tr.children[i].textContent.trim() : '');
  const idBaris = tr => Number((tr.querySelector('button[data-e]') || {}).dataset ? tr.querySelector('button[data-e]').dataset.e : 0);
  const nama = tr => { const b = tr.querySelector('b'); return b ? b.textContent.trim() : teks(tr, 0); };
  const banding = {
    id: (a, b) => idBaris(a) - idBaris(b),
    az: (a, b) => nama(a).localeCompare(nama(b), 'id'),
    za: (a, b) => nama(b).localeCompare(nama(a), 'id'),
    /* penghuni yang belum punya kamar ditaruh paling bawah */
    kamar: (a, b) => {
      const ka = teks(a, 3).replace('Kamar', '').trim(), kb = teks(b, 3).replace('Kamar', '').trim();
      const adaA = !!(a.children[3] && a.children[3].querySelector('.badge')), adaB = !!(b.children[3] && b.children[3].querySelector('.badge'));
      if (adaA && !adaB) return -1;
      if (!adaA && adaB) return 1;
      return ka.localeCompare(kb, 'id', { numeric: true });
    }
  };

  /* Ringkasan di atas tabel: jumlah penghuni dan keterisian kamar. */
  const ring = document.createElement('div');
  ring.className = 'ringkas';
  document.querySelector('#top').after(ring);
  function ringkasan() {
    const ph = DB.get('penghuni'), total = DB.get('kamar').length, terisi = new Set(ph.filter(p => p.kamarId).map(p => p.kamarId)).size;
    ring.innerHTML = '<span>Ringkasan:</span>' + [['Penghuni', ph.length], ['Kamar terisi', terisi + ' dari ' + total], ['Kamar tanpa penghuni', total - terisi]]
      .map(x => '<b class="chip-m">' + x[0] + ' &middot; ' + x[1] + '</b>').join('');
  }
  /* Keterangan di bawah tabel: jumlah penghuni yang tampil. */
  const info = document.createElement('div');
  info.className = 'info-tabel';
  document.querySelector('.table-wrap').after(info);
  const baris = () => Array.from(rows.querySelectorAll('tr')).filter(tr => !tr.hidden && tr.querySelector('button[data-e]'));
  function infoTabel() { info.innerHTML = 'Menampilkan <b>' + baris().length + '</b> dari <b>' + DB.get('penghuni').length + '</b> penghuni'; }
  /* Tombol WA di tiap baris: membuka percakapan WhatsApp dengan penghuni. */
  const noWa = hp => { const d = String(hp || '').replace(/\D/g, ''); return d.charAt(0) === '0' ? '62' + d.slice(1) : d; };
  const idBaris2 = tr => { const b = tr.querySelector('button[data-e]'); return b ? Number(b.dataset.e) : 0; };
  function tombolWa() {
    const data = new Map(DB.get('penghuni').map(p => [p.id, p])), kos = DB.get('profil').nama;
    rows.querySelectorAll('tr').forEach(tr => {
      const ubah = tr.querySelector('button[data-e]'), p = data.get(idBaris2(tr));
      if (!ubah || !p || !p.hp || tr.querySelector('.wa')) return;
      const a = document.createElement('a');
      a.className = 'icon-btn wa'; a.target = '_blank'; a.rel = 'noopener'; a.title = 'Chat WhatsApp dengan ' + p.nama; a.textContent = 'WA';
      a.href = 'https://wa.me/' + noWa(p.hp) + '?text=' + encodeURIComponent('Halo ' + p.nama + ', ini pesan dari pemilik ' + kos + '.');
      ubah.before(a);
    });
  }
  const csv = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
  exp.onclick = () => {
    const data = new Map(DB.get('penghuni').map(p => [p.id, p])), kamar = DB.get('kamar');
    const daftar = baris().map(tr => data.get(idBaris2(tr))).filter(Boolean);
    if (!daftar.length) return K.toast('Tidak ada data untuk diekspor', 'err');
    const isi = [['Nama', 'No. HP', 'Pekerjaan', 'Kamar']].concat(daftar.map(p => [p.nama, p.hp, p.pekerjaan, (kamar.find(k => k.id === p.kamarId) || {}).nomor || '-']));
    const blob = new Blob(['\ufeff' + isi.map(r => r.map(csv).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'penghuni-kosku-' + K.today() + '.csv';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    K.toast('File CSV berhasil dibuat');
  };
  function filterKamar() {
    const data = new Map(DB.get('penghuni').map(p => [p.id, p])), t = menunggakSet();
    rows.querySelectorAll('tr').forEach(tr => {
      const p = data.get(idBaris2(tr)); if (!p) return;
      tr.hidden = (fk.value === 'ada' && !p.kamarId) || (fk.value === 'belum' && !!p.kamarId) || (fk.value === 'tunggak' && !t.has(p.id));
    });
  }
  const cari = document.querySelector('#q'), reset = document.createElement('button');
  reset.type = 'button'; reset.className = 'btn ghost'; reset.id = 'reset'; reset.textContent = 'Reset filter'; reset.style.display = 'none';
  add.before(reset);
  const tampilReset = () => { reset.style.display = (fk.value || cari.value) ? '' : 'none'; };
  reset.onclick = () => { const adaCari = cari.value; fk.value = ''; cari.value = ''; if (adaCari) cari.dispatchEvent(new Event('input')); filterKamar(); infoTabel(); tampilReset(); };
  cari.addEventListener('input', tampilReset);
  fk.onchange = () => { filterKamar(); infoTabel(); tampilReset(); };
  /* Tanggal mulai menghuni ditampilkan di bawah nama, diambil dari data penyewaan. */
  function tanggalMasuk() {
    const sewa = DB.get('sewa');
    rows.querySelectorAll('tr').forEach(tr => {
      const cell = tr.children[0], id = idBaris2(tr);
      if (!cell || !id || cell.querySelector('.tgl-masuk')) return;
      const s = sewa.find(x => x.penghuniId === id && x.status === 'Aktif') || sewa.find(x => x.penghuniId === id);
      if (s) cell.insertAdjacentHTML('beforeend', '<br><small class="hint tgl-masuk">Masuk ' + K.tgl(s.tglMasuk) + '</small>');
    });
  }
  /* Lencana "Menunggak" bagi penghuni yang masih punya pembayaran berstatus Belum Lunas. */
  const menunggakSet = () => {
    const sewa = DB.get('sewa'), hasil = new Set();
    DB.get('bayar').filter(b => b.status === 'Belum Lunas').forEach(b => { const x = sewa.find(v => v.id === b.sewaId); if (x) hasil.add(x.penghuniId); });
    return hasil;
  };
  function lencanaTunggak() {
    const t = menunggakSet();
    rows.querySelectorAll('tr').forEach(tr => {
      const cell = tr.children[0], id = idBaris2(tr), nm = cell && cell.querySelector('b');
      if (!nm || !id || cell.querySelector('.tunggak') || !t.has(id)) return;
      nm.insertAdjacentHTML('afterend', ' <span class="badge b-bad tunggak">Menunggak</span>');
    });
  }
  TAMBAHAN.push(lencanaTunggak);

  function sinkron() { urutkan(); filterKamar(); ringkasan(); infoTabel(); tombolWa(); tanggalMasuk(); TAMBAHAN.forEach(f => f()); }

  const obs = new MutationObserver(sinkron);
  function urutkan() {
    obs.disconnect(); /* hindari perulangan: mengurutkan juga mengubah isi tabel */
    const data = Array.from(rows.querySelectorAll('tr')).filter(tr => tr.querySelector('button[data-e]'));
    data.sort(banding[sel.value]).forEach(tr => rows.appendChild(tr));
    obs.observe(rows, { childList: true });
  }
  /* Pilihan urutan diingat selama tab terbuka. */
  const KUNCI = 'kosku_urut_penghuni';
  try { const v = sessionStorage.getItem(KUNCI); if (v && banding[v]) sel.value = v; } catch (e) { /* abaikan */ }
  sel.onchange = () => { try { sessionStorage.setItem(KUNCI, sel.value); } catch (e) { /* abaikan */ } urutkan(); };
  obs.observe(rows, { childList: true });
  sinkron();
})();
