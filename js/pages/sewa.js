(function () {
  'use strict';
  const ph = id => K.find('penghuni', id);
    /* Lepas kamar dari penghuni jika tidak ada sewa aktif lain */
  const kosongkanKamar = (d, item) => {
    const masihAktif = DB.get('sewa').some(s => s.penghuniId === d.penghuniId && s.status === 'Aktif' && (!item || s.id !== item.id));
    if (masihAktif) return;
    const semua = DB.get('penghuni'), p = semua.find(x => x.id === d.penghuniId);
    if (p && p.kamarId === d.kamarId) { p.kamarId = ''; DB.set('penghuni', semua); }
  };
  K.crud({
    key: 'sewa', title: 'Penyewaan', addLabel: 'Tambah Penyewaan', label: r => 'Sewa ' + (ph(r.penghuniId).nama || ''),
    text: r => [ph(r.penghuniId).nama, K.find('kamar', ph(r.penghuniId).kamarId).nomor, r.status].join(' '),
    cols: [{ label: 'Penghuni', html: r => '<b>' + K.esc(ph(r.penghuniId).nama || '-') + '</b>' }, { label: 'Kamar', html: r => K.esc(K.find('kamar', ph(r.penghuniId).kamarId).nomor || '-') },
      { label: 'Tanggal Masuk', html: r => K.tgl(r.tglMasuk) }, { label: 'Masa Sewa', html: r => r.durasi + ' bulan' },
      { label: 'Berakhir', html: r => K.tgl(K.addMonths(r.tglMasuk, r.durasi)) }, { label: 'Status', html: r => K.badge(r.status) }],
    fields: [{ k: 'penghuniId', label: 'Penghuni', type: 'select', num: true, full: true, options: () => DB.get('penghuni').map(p => ({ v: p.id, l: p.nama })) },
      { k: 'tglMasuk', label: 'Tanggal Masuk', type: 'date' }, { k: 'durasi', label: 'Masa Sewa (bulan)', type: 'number', min: 1 },
      { k: 'status', label: 'Status', type: 'select', full: true, options: () => K.opts(['Aktif', 'Selesai', 'Dibatalkan']) }],
    defaults: () => ({ tglMasuk: K.today(), durasi: 6, status: 'Aktif' }),
        validate: (d, item) => {
      if (!d.penghuniId) return 'Pilih penghuni terlebih dahulu (tambahkan di halaman Penghuni)';
      if (d.durasi < 1) return 'Masa sewa minimal 1 bulan';
      d.kamarId = item && item.penghuniId === d.penghuniId && item.kamarId ? item.kamarId : ph(d.penghuniId).kamarId;
      if (!d.kamarId) return 'Penghuni belum punya kamar';
            d.tglSelesai = d.status === 'Selesai' ? (item && item.tglSelesai) || K.today() : '';
      if (d.status !== 'Aktif') kosongkanKamar(d, item);
      return null;
    },
    canDelete: r => DB.get('bayar').some(b => b.sewaId === r.id) ? 'Penyewaan memiliki riwayat pembayaran' : null
  });
})();
