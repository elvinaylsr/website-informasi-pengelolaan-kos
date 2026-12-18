(function () {
  'use strict';
  const sewaLabel = id => { const s = K.find('sewa', id), p = K.find('penghuni', s.penghuniId); return (p.nama || '-') + ' — Kamar ' + (K.find('kamar', p.kamarId).nomor || '-'); };
  /* Peringatan (tidak memblokir): jumlah bayar berbeda dari harga kamar penghuni. Muncul setelah notifikasi simpan hilang. */
  const hargaKamar = sewaId => { const s = K.find('sewa', sewaId), p = K.find('penghuni', s.penghuniId); return K.find('kamar', p.kamarId).harga || 0; };
  const peringatiNominal = d => {
    const harga = hargaKamar(d.sewaId);
    if (harga && d.jumlah !== harga) setTimeout(() => K.toast('Peringatan: jumlah ' + K.rupiah(d.jumlah) + ' berbeda dari harga kamar ' + K.rupiah(harga), 'err'), 2700);
  };
  K.crud({
    key: 'bayar', title: 'Pembayaran', addLabel: 'Catat Pembayaran', label: r => 'pembayaran ' + sewaLabel(r.sewaId),
    text: r => [sewaLabel(r.sewaId), r.metode, r.status, K.bulan(r.periode)].join(' '),
    top: () => {
      const all = DB.get('bayar'), l = all.filter(b => b.status === 'Lunas'), bln = K.today().slice(0, 7);
      const sum = a => a.reduce((s, b) => s + b.jumlah, 0);
      return '<div class="cards">' + [['Total Diterima', K.rupiah(sum(l))], ['Diterima Bulan Ini', K.rupiah(sum(l.filter(b => b.tanggal.slice(0, 7) === bln)))], ['Belum Lunas', all.filter(b => b.status !== 'Lunas').length + ' transaksi']]
        .map(s => '<div class="card stat"><div class="ico">' + K.ic('bayar') + '</div><div><b>' + s[1] + '</b><small>' + s[0] + '</small></div></div>').join('') + '</div>';
    },
    cols: [{ label: 'Tanggal', html: r => K.tgl(r.tanggal) }, { label: 'Penghuni / Kamar', html: r => '<b>' + K.esc(sewaLabel(r.sewaId)) + '</b>' }, { label: 'Periode', html: r => K.bulan(r.periode) },
      { label: 'Jumlah', html: r => K.rupiah(r.jumlah) }, { label: 'Metode', k: 'metode' }, { label: 'Status', html: r => K.badge(r.status) }],
    fields: [{ k: 'sewaId', label: 'Penyewaan', type: 'select', num: true, full: true, options: () => DB.get('sewa').map(s => ({ v: s.id, l: sewaLabel(s.id) })) },
      { k: 'tanggal', label: 'Tanggal Bayar', type: 'date' }, { k: 'periode', label: 'Periode', type: 'month' }, { k: 'jumlah', label: 'Jumlah (Rp)', type: 'number', min: 1 },
      { k: 'metode', label: 'Metode', type: 'select', options: () => K.opts(['Tunai', 'Transfer', 'E-Wallet']) }, { k: 'status', label: 'Status', type: 'select', full: true, options: () => K.opts(['Lunas', 'Belum Lunas']) }],
    defaults: () => ({ tanggal: K.today(), periode: K.today().slice(0, 7), metode: 'Transfer', status: 'Lunas' }),
    validate: (d, item, all) => !d.sewaId ? 'Pilih penyewaan terlebih dahulu (tambahkan di halaman Penyewaan)' : d.jumlah <= 0 ? 'Jumlah harus lebih dari 0'
      : d.tanggal > K.today() ? 'Tanggal bayar tidak boleh melebihi hari ini'
      : all.some(b => b.sewaId === d.sewaId && b.periode === d.periode && (!item || b.id !== item.id)) ? 'Pembayaran untuk penyewaan dan periode ini sudah tercatat'
      : (peringatiNominal(d), null)
  });
})();
