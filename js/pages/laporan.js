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

  /* Penanda naik atau turun dibanding bulan sebelumnya. */
  const penanda = p => p === null ? '<span class="hint">-</span>' : p > 0 ? '<span class="naik">\u25B2 ' + p + '%</span>' : p < 0 ? '<span class="turun">\u25BC ' + Math.abs(p) + '%</span>' : '<span class="hint">0%</span>';

  /* Tabel rekap per bulan beserta baris total tahunan. */
  function renderTabel() {
    const r = data(), t = Rekap.total(r);
    bagian.tabel.innerHTML = '<table><thead><tr><th>Bulan</th><th>Transaksi</th><th>Lunas</th><th>Diterima</th><th>Belum Lunas</th><th>Perubahan</th></tr></thead><tbody>' +
      r.map((x, i) => '<tr><td>' + NAMA_BULAN[x.bulan - 1] + '</td><td>' + x.transaksi + '</td><td>' + x.lunas + '</td><td>' + K.rupiah(x.diterima) + '</td><td>' + K.rupiah(x.belum) + '</td><td>' + penanda(Rekap.perubahan(x.diterima, i ? r[i - 1].diterima : 0)) + '</td></tr>').join('') +
      '</tbody><tfoot><tr><th>Total ' + tahun + '</th><th>' + t.transaksi + '</th><th>' + t.lunas + '</th><th>' + K.rupiah(t.diterima) + '</th><th>' + K.rupiah(t.belum) + '</th><th></th></tr></tfoot></table>';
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

  /* Grafik batang 12 bulan, digambar dengan SVG. */
  const SINGKAT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const ringkasUang = v => v >= 1e6 ? (v / 1e6).toFixed(1).replace('.', ',') + ' jt' : Math.round(v / 1000) + ' rb';
  function renderGrafik() {
    const r = data(), maks = Math.max.apply(null, r.map(x => x.diterima)) || 1;
    const batang = r.map((x, i) => {
      const px = 14 + i * 50, h = Math.round(x.diterima / maks * 110);
      return '<rect class="g-bar" x="' + px + '" y="' + (130 - h) + '" width="34" height="' + h + '" rx="5"/><text class="g-lbl" x="' + (px + 17) + '" y="150" text-anchor="middle">' + SINGKAT[i] + '</text>' +
        (x.diterima ? '<text class="g-val" x="' + (px + 17) + '" y="' + (123 - h) + '" text-anchor="middle">' + ringkasUang(x.diterima) + '</text>' : '');
    }).join('');
    bagian.grafik.innerHTML = '<div class="bb-judul"><b>Pemasukan per bulan ' + tahun + '</b><span>Hanya pembayaran berstatus Lunas</span></div>' +
      '<svg viewBox="0 0 620 160" role="img" aria-label="Grafik batang pemasukan per bulan tahun ' + tahun + '">' + batang + '</svg>';
  }
  RENDER.push(renderGrafik);

  /* Ekspor rekap tahunan ke CSV (dapat dibuka di Excel). */
  const csv = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
  const tombolCsv = document.createElement('button');
  tombolCsv.type = 'button'; tombolCsv.className = 'btn ghost'; tombolCsv.id = 'lap-csv'; tombolCsv.textContent = 'Ekspor CSV';
  K.$('.lap-aksi').appendChild(tombolCsv);
  tombolCsv.onclick = () => {
    const r = data(), t = Rekap.total(r);
    const baris = [['Bulan', 'Transaksi', 'Lunas', 'Diterima (Rp)', 'Belum Lunas (Rp)']]
      .concat(r.map(x => [NAMA_BULAN[x.bulan - 1], x.transaksi, x.lunas, x.diterima, x.belum]))
      .concat([['Total ' + tahun, t.transaksi, t.lunas, t.diterima, t.belum]]);
    const blob = new Blob(['\ufeff' + baris.map(b => b.map(csv).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'laporan-kosku-' + tahun + '.csv';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    K.toast('File CSV berhasil dibuat');
  };

  /* Cetak laporan tahunan: halaman baru berisi tabel rekap dan ringkasan, lalu dialog cetak terbuka. */
  const tombolCetak = document.createElement('button');
  tombolCetak.type = 'button'; tombolCetak.className = 'btn'; tombolCetak.id = 'lap-cetak'; tombolCetak.textContent = 'Cetak Laporan';
  K.$('.lap-aksi').appendChild(tombolCetak);
  tombolCetak.onclick = () => {
    const r = data(), t = Rekap.total(r), metode = Rekap.perMetode(DB.get('bayar'), tahun), terbaik = Rekap.bulanTerbaik(r);
    const w = window.open('', '_blank', 'width=900,height=700');
    if (!w) return K.toast('Izinkan pop-up browser untuk mencetak laporan', 'err');
    w.document.write('<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><title>Laporan Keuangan ' + tahun + '</title><style>body{font-family:Arial,sans-serif;margin:28px;color:#222}h1{margin:0;font-size:21px}p{margin:3px 0;color:#555}table{width:100%;border-collapse:collapse;margin:18px 0}th,td{border:1px solid #ccc;padding:7px 9px;font-size:13px}th{background:#f1f3f1;text-align:left}td:nth-child(n+2){text-align:right}</style></head><body>' +
      '<h1>Laporan Keuangan ' + tahun + ' - ' + K.esc(DB.get('profil').nama) + '</h1><p>' + K.esc(DB.get('profil').alamat) + ' &middot; Dicetak ' + K.tgl(K.today()) + '</p>' +
      '<table><tr><th>Bulan</th><th>Transaksi</th><th>Lunas</th><th>Diterima</th><th>Belum Lunas</th></tr>' +
      r.map(x => '<tr><td>' + NAMA_BULAN[x.bulan - 1] + '</td><td>' + x.transaksi + '</td><td>' + x.lunas + '</td><td>' + K.rupiah(x.diterima) + '</td><td>' + K.rupiah(x.belum) + '</td></tr>').join('') +
      '<tr><th>Total</th><th>' + t.transaksi + '</th><th>' + t.lunas + '</th><th>' + K.rupiah(t.diterima) + '</th><th>' + K.rupiah(t.belum) + '</th></tr></table>' +
      '<p>Diterima per metode: ' + ['Tunai', 'Transfer', 'E-Wallet'].map(m => m + ' ' + K.rupiah(metode[m] || 0)).join(', ') + '</p>' +
      '<p>Bulan dengan pemasukan terbesar: ' + (terbaik ? NAMA_BULAN[terbaik.bulan - 1] + ' (' + K.rupiah(terbaik.diterima) + ')' : '-') + '</p></body></html>');
    w.document.close(); w.focus(); setTimeout(() => w.print(), 300);
  };

  /*__FITUR__*/

  render();
})();
