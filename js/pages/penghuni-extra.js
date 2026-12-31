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
      if (s) {
        const bln = Math.max(0, Math.floor((new Date(K.today() + 'T00:00:00') - new Date(s.tglMasuk + 'T00:00:00')) / 864e5 / 30.4));
        cell.insertAdjacentHTML('beforeend', '<br><small class="hint tgl-masuk">Masuk ' + K.tgl(s.tglMasuk) + ' &middot; ' + (bln ? bln + ' bulan' : 'baru masuk') + '<br>Kontrak s.d. ' + K.tgl(K.addMonths(s.tglMasuk, s.durasi)) + '</small>');
      }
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

  /* Tombol Detail: jendela berisi data lengkap penghuni, kontrak sewa, dan riwayat pembayarannya. */
  function tombolDetail() {
    rows.querySelectorAll('tr').forEach(tr => {
      const ubah = tr.querySelector('button[data-e]'); if (!ubah || tr.querySelector('.dtl')) return;
      const t = document.createElement('button');
      t.type = 'button'; t.className = 'icon-btn dtl'; t.dataset.dtl = ubah.dataset.e; t.title = 'Lihat detail'; t.innerHTML = K.ic('eye');
      ubah.before(t);
    });
  }
  function detailPenghuni(id) {
    const p = DB.get('penghuni').find(x => x.id === id); if (!p) return;
    const k = DB.get('kamar').find(x => x.id === p.kamarId), sewa = DB.get('sewa').filter(s => s.penghuniId === id), s = sewa.find(v => v.status === 'Aktif') || sewa[0];
    const riwayat = DB.get('bayar').filter(b => sewa.some(v => v.id === b.sewaId)).sort((a, b) => b.periode.localeCompare(a.periode));
    const data = [['Nama', p.nama], ['No. HP', p.hp], ['Pekerjaan', p.pekerjaan], ['Kamar', k ? k.nomor + ' (' + k.tipe + ') - ' + K.rupiah(k.harga) + ' / bulan' : 'Belum menempati kamar'],
      ['Tanggal masuk', s ? K.tgl(s.tglMasuk) : '-'], ['Kontrak berakhir', s ? K.tgl(K.addMonths(s.tglMasuk, s.durasi)) : '-']];
    K.openModal({
      title: 'Detail Penghuni', ok: null,
      body: '<table class="detail">' + data.map(r => '<tr><td>' + r[0] + '</td><td><b>' + K.esc(r[1]) + '</b></td></tr>').join('') + '</table><h4>Riwayat pembayaran</h4>' +
        (riwayat.length ? '<table class="detail">' + riwayat.map(b => '<tr><td>' + K.bulan(b.periode) + '</td><td>' + K.rupiah(b.jumlah) + '</td><td>' + K.badge(b.status) + '</td></tr>').join('') + '</table>' : '<p class="hint">Belum ada pembayaran tercatat.</p>')
    });
  }
  rows.addEventListener('click', e => { const t = e.target.closest('button[data-dtl]'); if (t) detailPenghuni(Number(t.dataset.dtl)); });
  TAMBAHAN.push(tombolDetail);

  /* Peringatan kontrak: lencana kuning jika berakhir dalam 30 hari, merah jika sudah lewat. */
  function lencanaKontrak() {
    const sewa = DB.get('sewa');
    rows.querySelectorAll('tr').forEach(tr => {
      const cell = tr.children[0], id = idBaris2(tr);
      if (!cell || !id || cell.querySelector('.kontrak')) return;
      const s = sewa.find(x => x.penghuniId === id && x.status === 'Aktif'); if (!s) return;
      const sisa = Math.ceil((new Date(K.addMonths(s.tglMasuk, s.durasi) + 'T00:00:00') - new Date(K.today() + 'T00:00:00')) / 864e5);
      if (sisa < 0) cell.insertAdjacentHTML('beforeend', '<br><span class="badge b-bad kontrak">Kontrak sudah berakhir</span>');
      else if (sisa <= 30) cell.insertAdjacentHTML('beforeend', '<br><span class="badge b-warn kontrak">Berakhir ' + sisa + ' hari lagi</span>');
    });
  }
  TAMBAHAN.push(lencanaKontrak);

  /* Cetak daftar penghuni yang sedang tampil (sesuai pencarian dan filter). */
  const cetak = document.createElement('button');
  cetak.type = 'button'; cetak.className = 'btn ghost'; cetak.id = 'cetak-ph'; cetak.textContent = 'Cetak Daftar';
  exp.after(cetak);
  cetak.onclick = () => {
    const data = new Map(DB.get('penghuni').map(p => [p.id, p])), kamar = DB.get('kamar'), sewa = DB.get('sewa');
    const daftar = baris().map(tr => data.get(idBaris2(tr))).filter(Boolean);
    if (!daftar.length) return K.toast('Tidak ada data untuk dicetak', 'err');
    const w = window.open('', '_blank', 'width=900,height=700');
    if (!w) return K.toast('Izinkan pop-up browser untuk mencetak daftar', 'err');
    const isi = daftar.map((p, i) => { const s = sewa.find(x => x.penghuniId === p.id && x.status === 'Aktif'), k = kamar.find(x => x.id === p.kamarId) || {};
      return '<tr><td>' + (i + 1) + '</td><td>' + K.esc(p.nama) + '</td><td>' + K.esc(p.hp) + '</td><td>' + K.esc(p.pekerjaan) + '</td><td>' + K.esc(k.nomor || '-') + '</td><td>' + (s ? K.tgl(s.tglMasuk) : '-') + '</td></tr>'; }).join('');
    w.document.write('<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><title>Daftar Penghuni</title><style>body{font-family:Arial,sans-serif;margin:28px;color:#222}h1{margin:0;font-size:21px}p{margin:3px 0;color:#555}table{width:100%;border-collapse:collapse;margin:18px 0}th,td{border:1px solid #ccc;padding:7px 9px;text-align:left;font-size:13px}th{background:#f1f3f1}</style></head><body><h1>Daftar Penghuni - ' + K.esc(DB.get('profil').nama) + '</h1><p>Jumlah: ' + daftar.length + ' penghuni &middot; Dicetak ' + K.tgl(K.today()) + '</p><table><tr><th>No</th><th>Nama</th><th>No. HP</th><th>Pekerjaan</th><th>Kamar</th><th>Tanggal Masuk</th></tr>' + isi + '</table></body></html>');
    w.document.close(); w.focus(); setTimeout(() => w.print(), 300);
  };

  /* Klik nomor HP untuk menyalinnya ke papan klip. */
  function tandaiHp() { rows.querySelectorAll('tr').forEach(tr => { const td = tr.children[1]; if (td && idBaris2(tr) && !td.classList.contains('salin-hp')) { td.classList.add('salin-hp'); td.title = 'Klik untuk menyalin nomor'; } }); }
  rows.addEventListener('click', async e => {
    const td = e.target.closest('td.salin-hp'); if (!td) return;
    const nomor = td.textContent.trim();
    try { await navigator.clipboard.writeText(nomor); }
    catch (x) { const a = document.createElement('textarea'); a.value = nomor; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch (y) { /* abaikan */ } a.remove(); }
    K.toast('Nomor ' + nomor + ' disalin');
  });
  TAMBAHAN.push(tandaiHp);

  /* Memberi label kolom pada tiap sel agar tabel bisa tampil sebagai kartu di layar HP (lihat css/zahra.css). */
  function labelKolom() {
    const th = Array.from(document.querySelectorAll('thead th')).map(t => t.textContent.trim());
    rows.querySelectorAll('tr').forEach(tr => Array.from(tr.children).forEach((td, i) => { if (th[i] && !td.dataset.label && !td.classList.contains('empty')) td.dataset.label = th[i]; }));
  }
  TAMBAHAN.push(labelKolom);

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
