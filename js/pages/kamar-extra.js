/* Tambahan halaman kamar: ringkasan hunian per tipe. Digambar ulang setiap isi tabel kamar berubah. */
(function () {
  'use strict';
  const top = K.$('#top'), rows = K.$('#rows');
  if (!top || !rows) return;

  function gambar() {
    const kamar = DB.get('kamar'), ph = DB.get('penghuni');
    const per = Okupansi.perTipe(kamar, ph), t = Okupansi.total(per), kosong = Okupansi.daftarKosong(kamar, ph);
    if (!per.length) { top.innerHTML = ''; return; }
    const baris = r => '<tr><td><b>' + K.esc(r.tipe) + '</b></td><td>' + r.jumlah + '</td><td>' + r.terisi + '</td><td>' + r.kosong + '</td><td>' + r.perawatan + '</td>' +
      '<td><div class="hun-bar"><div class="bar"><i style="width:' + r.persen + '%"></i></div><span>' + r.persen + '%</span></div></td>' +
      '<td>' + K.rupiah(r.aktual) + '</td><td>' + K.rupiah(r.hilang) + '</td></tr>';
    top.innerHTML = '<div class="card hunian"><h2>Hunian per Tipe Kamar</h2><div class="table-wrap"><table><thead><tr><th>Tipe</th><th>Kamar</th><th>Terisi</th><th>Kosong</th><th>Perawatan</th><th>Hunian</th><th>Sewa Aktif / Bulan</th><th>Belum Terisi / Bulan</th></tr></thead><tbody>' +
      per.map(baris).join('') + '</tbody><tfoot><tr><th>Total</th><th>' + t.jumlah + '</th><th>' + t.terisi + '</th><th>' + t.kosong + '</th><th>' + t.perawatan + '</th><th>' + t.persen + '%</th><th>' + K.rupiah(t.aktual) + '</th><th>' + K.rupiah(t.hilang) + '</th></tr></tfoot></table></div>' +
      '<p class="hun-siap">' + (kosong.length
        ? 'Siap disewakan: ' + kosong.map(k => '<b class="chip-m">' + K.esc(k.nomor) + ' &middot; ' + K.rupiah(k.harga) + '</b>').join(' ')
        : 'Semua kamar yang tersedia sudah terisi.') + '</p></div>';
  }

  new MutationObserver(gambar).observe(rows, { childList: true });
  gambar();
})();
