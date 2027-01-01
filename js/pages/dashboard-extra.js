/* Tambahan dashboard: sewa yang segera berakhir dan keluhan yang belum selesai. */
(function () {
  'use strict';
  const hari = K.today();
  const penghuni = id => K.find('penghuni', id);
  const nomor = id => K.find('kamar', penghuni(id).kamarId).nomor || '-';
  const WARNA = { Tinggi: 'bad', Sedang: 'warn', Rendah: 'off' };

  const sewa = MasaSewa.perhatian(DB.get('sewa'), hari).slice(0, 5);
  const keluhan = Keluhan.urutkanPrioritas(DB.get('keluhan').filter(Keluhan.terbuka)).slice(0, 5);
  const semuaTerbuka = DB.get('keluhan').filter(Keluhan.terbuka).length;

  const sisa = p => p.kategori === 'Berakhir'
    ? '<span class="badge b-bad">Lewat ' + Math.abs(p.sisa) + ' hari</span>'
    : '<span class="badge b-warn">' + (p.sisa === 0 ? 'Hari ini' : p.sisa + ' hari lagi') + '</span>';

  const kartuSewa = '<div class="card"><h2 class="h2-link">Sewa Segera Berakhir <a href="pages/penyewaan.html">Kelola sewa</a></h2><div class="table-wrap"><table><thead><tr><th>Penghuni</th><th>Kamar</th><th>Berakhir</th><th>Sisa</th></tr></thead><tbody>' +
    (sewa.length
      ? sewa.map(p => '<tr><td><b>' + K.esc(penghuni(p.sewa.penghuniId).nama || '-') + '</b></td><td>' + K.esc(nomor(p.sewa.penghuniId)) + '</td><td>' + K.tgl(MasaSewa.tglBerakhir(p.sewa)) + '</td><td>' + sisa(p) + '</td></tr>').join('')
      : '<tr><td colspan="4" class="empty">Tidak ada sewa yang berakhir dalam ' + MasaSewa.BATAS_SEGERA + ' hari.</td></tr>') +
    '</tbody></table></div></div>';

  const kartuKeluhan = '<div class="card"><h2 class="h2-link">Keluhan Belum Selesai (' + semuaTerbuka + ') <a href="pages/keluhan.html">Lihat semua</a></h2><div class="table-wrap"><table><thead><tr><th>Keluhan</th><th>Kamar</th><th>Prioritas</th><th>Lama</th></tr></thead><tbody>' +
    (keluhan.length
      ? keluhan.map(k => '<tr><td>' + K.esc(k.judul) + '</td><td>' + K.esc(nomor(k.penghuniId)) + '</td><td><span class="badge b-' + (WARNA[k.prioritas] || 'off') + '">' + K.esc(k.prioritas) + '</span></td><td>' +
        Keluhan.lamaHari(k, hari) + ' hari' + (Keluhan.melewatiBatas(k, hari) ? ' <span class="badge b-bad">Lewat batas</span>' : '') + '</td></tr>').join('')
      : '<tr><td colspan="4" class="empty">Semua keluhan sudah selesai.</td></tr>') +
    '</tbody></table></div></div>';

  K.$('#content').insertAdjacentHTML('beforeend', '<div class="split dash-extra" style="margin-top:20px">' + kartuSewa + kartuKeluhan + '</div>');
})();
