/* Halaman Keluhan: penghuni melapor kerusakan atau gangguan, pemilik memantau penanganannya. */
(function () {
  'use strict';
  const hariIni = () => K.today();
  const penghuni = id => K.find('penghuni', id);
  const nomorKamar = id => K.find('kamar', penghuni(id).kamarId).nomor || '-';
  const WARNA = { Baru: 'bad', Diproses: 'warn', Selesai: 'ok', Tinggi: 'bad', Sedang: 'warn', Rendah: 'off' };
  const lencana = t => '<span class="badge b-' + (WARNA[t] || 'off') + '">' + K.esc(t) + '</span>';

  /* Pilihan filter yang sedang aktif. Diubah oleh keluhan-extra.js, lalu tabel digambar ulang. */
  const filter = { status: '', prioritas: '', kategori: '' };

  function lama(k) {
    const h = Keluhan.lamaHari(k, hariIni());
    return h + ' hari' + (Keluhan.melewatiBatas(k, hariIni()) ? ' <span class="badge b-bad">Lewat batas</span>' : '');
  }

  /* Kartu ringkasan di atas tabel. Dihitung dari seluruh data, tidak terpengaruh filter. */
  function ringkasan() {
    const semua = DB.get('keluhan'), h = Keluhan.hitung(semua), rata = Keluhan.rataRataSelesai(semua);
    const kartu = [['Keluhan Terbuka', h.terbuka], ['Mendesak (Tinggi)', h.mendesak], ['Sedang Diproses', h.diproses], ['Selesai', h.selesai],
      ['Rata-rata Penyelesaian', rata === null ? '-' : rata + ' hari']];
    return '<div class="cards">' + kartu.map(x => '<div class="card stat"><div><b>' + x[1] + '</b><small>' + x[0] + '</small></div></div>').join('') + '</div>';
  }

  /* Tombol cepat untuk memajukan status satu langkah (Baru -> Diproses -> Selesai). */
  function tombolAksi(k) {
    const next = Keluhan.statusBerikutnya(k.status);
    if (!next) return '';
    return '<button type="button" class="btn ghost maju" data-maju="' + k.id + '" title="Ubah status menjadi ' + next + '">' + (next === 'Selesai' ? 'Selesaikan' : 'Proses') + '</button>';
  }

  const halaman = K.crud({
    key: 'keluhan', title: 'Keluhan', addLabel: 'Catat Keluhan', label: r => r.judul,
    text: r => [r.judul, r.kategori, r.prioritas, r.status, r.catatan, penghuni(r.penghuniId).nama, nomorKamar(r.penghuniId)].join(' '),
    top: ringkasan,
    saring: r => Keluhan.cocok(r, filter),
    urut: Keluhan.urutkanPrioritas,
    aksi: tombolAksi,
    cols: [
      { label: 'Tanggal', html: r => K.tgl(r.tanggal) },
      { label: 'Penghuni', html: r => '<b>' + K.esc(penghuni(r.penghuniId).nama || '-') + '</b><small>Kamar ' + K.esc(nomorKamar(r.penghuniId)) + '</small>' },
      { label: 'Keluhan', html: r => K.esc(r.judul) + '<small>' + K.esc(r.kategori) + '</small>' },
      { label: 'Prioritas', html: r => lencana(r.prioritas) },
      { label: 'Status', html: r => lencana(r.status) },
      { label: 'Lama', html: lama }
    ],
    fields: [
      { k: 'penghuniId', label: 'Penghuni', type: 'select', num: true, full: true,
        options: () => DB.get('penghuni').map(p => ({ v: p.id, l: p.nama + ' · Kamar ' + (K.find('kamar', p.kamarId).nomor || '-') })) },
      { k: 'judul', label: 'Judul Keluhan', full: true },
      { k: 'kategori', label: 'Kategori', type: 'select', options: () => K.opts(Keluhan.KATEGORI) },
      { k: 'prioritas', label: 'Prioritas', type: 'select', options: () => K.opts(Keluhan.PRIORITAS) },
      { k: 'status', label: 'Status', type: 'select', options: () => K.opts(Keluhan.STATUS) },
      { k: 'tanggal', label: 'Tanggal Lapor', type: 'date' },
      { k: 'catatan', label: 'Catatan Penanganan', type: 'textarea', required: false, full: true }
    ],
    defaults: () => ({ kategori: 'Lainnya', prioritas: 'Sedang', status: 'Baru', tanggal: hariIni() }),
    validate: (d, item) => {
      const err = Keluhan.validasi(d, hariIni(), item);
      /* Tanggal selesai ikut berubah mengikuti status, supaya data tetap konsisten. */
      if (!err) d.tglSelesai = Keluhan.tglSelesaiUntuk(d.status, item && item.tglSelesai, hariIni());
      return err;
    },
    view: r => '<dl><dt>Penghuni</dt><dd>' + K.esc(penghuni(r.penghuniId).nama || '-') + ' (Kamar ' + K.esc(nomorKamar(r.penghuniId)) + ')</dd>' +
      '<dt>Keluhan</dt><dd>' + K.esc(r.judul) + '</dd><dt>Kategori</dt><dd>' + K.esc(r.kategori) + '</dd>' +
      '<dt>Prioritas</dt><dd>' + lencana(r.prioritas) + '</dd><dt>Status</dt><dd>' + lencana(r.status) + '</dd>' +
      '<dt>Dilaporkan</dt><dd>' + K.tgl(r.tanggal) + '</dd><dt>Selesai</dt><dd>' + K.tgl(r.tglSelesai) + '</dd>' +
      '<dt>Lama</dt><dd>' + lama(r) + '</dd><dt>Catatan</dt><dd>' + K.esc(r.catatan || '-') + '</dd></dl>'
  });

  /* Memajukan status satu langkah lewat jendela konfirmasi, sekaligus mengisi catatan penanganan. */
  K.$('#content').addEventListener('click', e => {
    const b = e.target.closest('button[data-maju]'); if (!b) return;
    const semua = DB.get('keluhan'), k = semua.find(x => x.id === Number(b.dataset.maju)); if (!k) return;
    const next = Keluhan.statusBerikutnya(k.status); if (!next) return;
    K.openModal({
      title: 'Ubah Status Keluhan', ok: 'Ubah Status',
      body: '<p>Ubah status <b>' + K.esc(k.judul) + '</b> dari ' + lencana(k.status) + ' menjadi ' + lencana(next) + '?</p>' +
        '<label class="fld" style="margin-top:12px"><span>Catatan penanganan (opsional)</span><textarea name="catatan" rows="3">' + K.esc(k.catatan) + '</textarea></label>',
      onSubmit(f) {
        const hasil = Keluhan.ubahStatus(k, next, hariIni());
        if (!hasil.ok) { K.toast(hasil.pesan, 'err'); return false; }
        Object.assign(k, hasil.data, { catatan: f.elements.catatan.value.trim() });
        DB.set('keluhan', semua); halaman.render(); K.toast('Status keluhan diperbarui');
      }
    });
  });

  window.HalamanKeluhan = { filter: filter, render: halaman.render };
})();
