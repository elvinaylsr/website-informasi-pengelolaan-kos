/* Halaman Laporan Keuangan: rekap pemasukan per bulan dan per tahun dari data pembayaran. */
(function () {
  'use strict';
  const box = K.$('#content');
  box.innerHTML = '<div id="lap-ringkas"></div><div class="card" id="lap-grafik"></div><div class="card"><div class="table-wrap" id="lap-tabel"></div></div>';
  const bagian = { ringkas: K.$('#lap-ringkas'), grafik: K.$('#lap-grafik'), tabel: K.$('#lap-tabel') };
  const RENDER = []; /* fungsi penggambar bagian halaman, dijalankan ulang saat tahun diganti */
  function render() { RENDER.forEach(f => f()); }

  /*__FITUR__*/

  render();
})();
