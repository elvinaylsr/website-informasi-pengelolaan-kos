(function () {
  'use strict';
  const kamarNo = id => K.find('kamar', id).nomor || '-';
  K.crud({
    key: 'penghuni', title: 'Penghuni', addLabel: 'Tambah Penghuni', label: r => r.nama,
    text: r => [r.nama, r.hp, r.pekerjaan, kamarNo(r.kamarId)].join(' '),
    cols: [{ label: 'Nama', html: r => '<b>' + K.esc(r.nama) + '</b>' }, { label: 'No. HP', k: 'hp' }, { label: 'Pekerjaan', k: 'pekerjaan' },
      { label: 'Kamar', html: r => r.kamarId ? K.badge('Terisi').replace('Terisi', 'Kamar ' + K.esc(kamarNo(r.kamarId))) : '<span class="hint">Belum ada</span>' }],
    fields: [{ k: 'nama', label: 'Nama Lengkap', full: true }, { k: 'hp', label: 'No. HP', type: 'tel' }, { k: 'pekerjaan', label: 'Pekerjaan' },
      { k: 'kamarId', label: 'Kamar yang Ditempati', type: 'select', num: true, required: false, full: true,
        options: () => [{ v: '', l: '— Belum menempati kamar —' }].concat(DB.get('kamar').map(k => ({ v: k.id, l: k.nomor + ' · ' + k.tipe }))) }],
    defaults: () => ({ kamarId: '' }),
    validate: (d, item, all) => d.nama.length < 3 ? 'Nama minimal 3 huruf'
      : !/^08\d{8,12}$/.test(d.hp) ? 'No. HP harus diawali 08 dan terdiri dari 10-14 angka'
      : all.some(p => p.nama.toLowerCase() === d.nama.toLowerCase() && (!item || p.id !== item.id)) ? 'Nama penghuni sudah terdaftar'
      : d.kamarId && all.some(p => p.kamarId === d.kamarId && (!item || p.id !== item.id)) ? 'Kamar tersebut sudah ditempati penghuni lain' : null,
    canDelete: r => DB.get('sewa').some(s => s.penghuniId === r.id) ? 'Penghuni memiliki data penyewaan, hapus penyewaan terlebih dahulu' : null
  });
})();
