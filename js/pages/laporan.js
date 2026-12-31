/* Halaman Laporan Keuangan: rekap pemasukan per bulan dan per tahun dari data pembayaran. */
(function () {
  'use strict';
  const box = K.$('#content');
  box.innerHTML = '<div id="lap-ringkas"></div><div class="card" id="lap-grafik"></div><div class="card"><div class="table-wrap" id="lap-tabel"></div></div>';
  const bagian = { ringkas: K.$('#lap-ringkas'), grafik: K.$('#lap-grafik'), tabel: K.$('#lap-tabel') };
  const RENDER = []; /* fungsi penggambar bagian halaman, dijalankan ulang saat tahun diganti */
  function render() { RENDER.forEach(f => f()); }

  let tahun = Number(K.today().slice(0, 4));
  const NAMA_BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const data = () => Rekap.bulanan(DB.get('bayar'), tahun);

  /* Tabel rekap per bulan beserta baris total tahunan. */
  function renderTabel() {
    const r = data(), t = Rekap.total(r);
    bagian.tabel.innerHTML = '<table><thead><tr><th>Bulan</th><th>Transaksi</th><th>Lunas</th><th>Diterima</th><th>Belum Lunas</th></tr></thead><tbody>' +
      r.map(x => '<tr><td>' + NAMA_BULAN[x.bulan - 1] + '</td><td>' + x.transaksi + '</td><td>' + x.lunas + '</td><td>' + K.rupiah(x.diterima) + '</td><td>' + K.rupiah(x.belum) + '</td></tr>').join('') +
      '</tbody><tfoot><tr><th>Total ' + tahun + '</th><th>' + t.transaksi + '</th><th>' + t.lunas + '</th><th>' + K.rupiah(t.diterima) + '</th><th>' + K.rupiah(t.belum) + '</th></tr></tfoot></table>';
  }
  RENDER.push(renderTabel);

  /* Pilihan tahun dibuat dari data pembayaran, ditambah tahun berjalan. */
  const bar = document.createElement('div');
  bar.className = 'lap-bar';
  bar.innerHTML = '<label>Tahun <select id="lap-tahun" style="width:auto"></select></label><span class="lap-aksi"></span>';
  box.prepend(bar);
  const selT = K.$('#lap-tahun');
  function isiTahun() {
    const th = new Set(DB.get('bayar').map(b => Number(String(b.periode).slice(0, 4)))); th.add(Number(K.today().slice(0, 4)));
    selT.innerHTML = Array.from(th).sort((a, b) => b - a).map(y => '<option' + (y === tahun ? ' selected' : '') + '>' + y + '</option>').join('');
  }
  selT.onchange = () => { tahun = Number(selT.value); render(); };
  isiTahun();

  /* Kartu ringkasan tahunan dan rincian per metode pembayaran. */
  function renderRingkas() {
    const r = data(), t = Rekap.total(r), terbaik = Rekap.bulanTerbaik(r), metode = Rekap.perMetode(DB.get('bayar'), tahun);
    const aktif = r.filter(x => x.diterima > 0).length;
    const kartu = [['Total Diterima ' + tahun, K.rupiah(t.diterima)], ['Belum Lunas', K.rupiah(t.belum)],
      ['Rata-rata per Bulan', K.rupiah(aktif ? Math.round(t.diterima / aktif) : 0)], ['Bulan Terbaik', terbaik ? NAMA_BULAN[terbaik.bulan - 1] : '-']];
    bagian.ringkas.innerHTML = '<div class="cards">' + kartu.map(k => '<div class="card stat"><div><b>' + K.esc(k[1]) + '</b><small>' + k[0] + '</small></div></div>').join('') + '</div>' +
      '<div class="ringkas"><span>Diterima per metode:</span>' + ['Tunai', 'Transfer', 'E-Wallet'].map(m => '<b class="chip-m">' + m + ' &middot; ' + K.rupiah(metode[m] || 0) + '</b>').join('') + '</div>';
  }
  RENDER.push(renderRingkas);

  /*__FITUR__*/

  render();
})();
