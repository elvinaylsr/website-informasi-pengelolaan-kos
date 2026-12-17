(function () {
  'use strict';
  const ph = () => DB.get('penghuni');
  const penghuniDi = k => (ph().find(p => p.kamarId === k.id) || {}).nama || '-';
  K.crud({
    key: 'kamar', title: 'Kamar', addLabel: 'Tambah Kamar', label: r => 'Kamar ' + r.nomor,
    text: r => [r.nomor, r.tipe, r.fasilitas, K.statusKamar(r, ph())].join(' '),
    cols: [{ label: 'No.', html: r => '<b>' + K.esc(r.nomor) + '</b>' }, { label: 'Tipe', k: 'tipe' }, { label: 'Harga / bulan', html: r => K.rupiah(r.harga) },
      { label: 'Fasilitas', k: 'fasilitas' }, { label: 'Penghuni', html: r => K.esc(penghuniDi(r)) }, { label: 'Status', html: r => K.badge(K.statusKamar(r, ph())) }],
    fields: [{ k: 'nomor', label: 'Nomor Kamar' }, { k: 'tipe', label: 'Tipe', type: 'select', options: () => K.opts(['Standar', 'Deluxe', 'VIP']) },
      { k: 'harga', label: 'Harga per Bulan (Rp)', type: 'number', min: 1 }, { k: 'kondisi', label: 'Kondisi', type: 'select', options: () => K.opts(['Tersedia', 'Perawatan']) },
      { k: 'fasilitas', label: 'Fasilitas', type: 'textarea', full: true }],
    defaults: () => ({ tipe: 'Standar', kondisi: 'Tersedia' }),
    validate: (d, item, all) => all.some(r => r.nomor.toLowerCase() === d.nomor.toLowerCase() && (!item || r.id !== item.id)) ? 'Nomor kamar sudah digunakan' : d.harga <= 0 ? 'Harga harus lebih dari 0' : null,
    canDelete: r => ph().some(p => p.kamarId === r.id) ? 'Kamar masih ditempati, pindahkan penghuni terlebih dahulu' : null,
    view: r => '<dl><dt>Nomor</dt><dd>' + K.esc(r.nomor) + '</dd><dt>Tipe</dt><dd>' + K.esc(r.tipe) + '</dd><dt>Harga</dt><dd>' + K.rupiah(r.harga) + ' / bulan</dd><dt>Fasilitas</dt><dd>' + K.esc(r.fasilitas) +
      '</dd><dt>Status</dt><dd>' + K.badge(K.statusKamar(r, ph())) + '</dd><dt>Penghuni</dt><dd>' + K.esc(penghuniDi(r)) + '</dd></dl>'
  });
})();
