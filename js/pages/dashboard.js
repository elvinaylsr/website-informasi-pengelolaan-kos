(function () {
  'use strict';
  const kamar = DB.get('kamar'), ph = DB.get('penghuni'), by = DB.get('bayar');
  const st = kamar.map(k => K.statusKamar(k, ph));
  const terisi = st.filter(s => s === 'Terisi').length;
  const persen = kamar.length ? Math.round(terisi / kamar.length * 100) : 0;
  const bln = K.today().slice(0, 7);
  const masuk = by.filter(b => b.status === 'Lunas' && b.tanggal.slice(0, 7) === bln).reduce((s, b) => s + b.jumlah, 0);
  const stats = [['kamar', 'Total Kamar', kamar.length], ['kamar', 'Kamar Terisi', st.filter(s => s === 'Terisi').length], ['kamar', 'Kamar Kosong', st.filter(s => s === 'Kosong').length],
    ['penghuni', 'Penghuni', ph.length], ['bayar', 'Pembayaran Bulan Ini', K.rupiah(masuk)]];
  const recent = by.slice().sort((a, b) => b.tanggal.localeCompare(a.tanggal)).slice(0, 5);
  const nama = b => K.esc(K.find('penghuni', K.find('sewa', b.sewaId).penghuniId).nama || '-');

  K.$('#content').innerHTML =
    '<div class="cards">' + stats.map(s => '<div class="card stat"><div class="ico">' + K.ic(s[0]) + '</div><div><b>' + s[2] + '</b><small>' + s[1] + '</small></div></div>').join('') + '</div>' +
    '<div class="card pad" style="margin-bottom:20px"><b>Okupansi Kamar</b> <span class="hint">' + terisi + ' dari ' + kamar.length + ' kamar terisi (' + persen + '%)</span><div class="bar" style="margin-top:10px"><i style="width:' + persen + '%"></i></div></div>' +
    '<div class="split"><div class="card"><h2>Status Kamar</h2><div class="rooms">' +
    kamar.map((k, i) => '<a href="pages/kamar.html" class="room ' + (st[i] === 'Terisi' ? 'ok' : st[i] === 'Perawatan' ? 'warn' : '') + '"><b>' + K.esc(k.nomor) + '</b><small>' + st[i] + '</small></a>').join('') +
    '</div></div><div class="card"><h2 class="h2-link">Pembayaran Terbaru <a href="pages/pembayaran.html">Lihat semua</a></h2><div class="table-wrap"><table><thead><tr><th>Penghuni</th><th>Tanggal</th><th>Jumlah</th><th>Status</th></tr></thead><tbody>' +
    (recent.length ? recent.map(b => '<tr><td>' + nama(b) + '</td><td>' + K.tgl(b.tanggal) + '</td><td>' + K.rupiah(b.jumlah) + '</td><td>' + K.badge(b.status) + '</td></tr>').join('') : '<tr><td colspan="4" class="empty">Belum ada pembayaran.</td></tr>') +
    '</tbody></table></div></div></div>';
})();
