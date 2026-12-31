/* Tes untuk Validasi.penghuni. */
(function () {
  'use strict';
  const { uji, benar, sama } = Tes;
  const ada = [
    { id: 1, nama: 'Rina Marlina', hp: '081234567801', kamarId: 1 },
    { id: 2, nama: 'Dimas Pratama', hp: '081234567802', kamarId: 3 }
  ];
  const baru = u => Object.assign({ nama: 'Citra Dewi', hp: '085266778899', pekerjaan: 'Guru', kamarId: '' }, u);

  uji('penghuni: data yang benar diterima', () => sama(Validasi.penghuni(baru(), null, ada), null));
  uji('penghuni: nama kurang dari 3 huruf ditolak', () => sama(Validasi.penghuni(baru({ nama: 'Al' }), null, ada), 'Nama minimal 3 huruf'));
  uji('penghuni: nama tepat 3 huruf diterima', () => sama(Validasi.penghuni(baru({ nama: 'Ali' }), null, ada), null));
  uji('penghuni: No. HP tidak diawali 08 ditolak', () => benar(/No\. HP/.test(Validasi.penghuni(baru({ hp: '6281234567890' }), null, ada))));
  uji('penghuni: No. HP berisi huruf ditolak', () => benar(/No\. HP/.test(Validasi.penghuni(baru({ hp: '0812abc67890' }), null, ada))));
  uji('penghuni: No. HP terlalu pendek ditolak', () => benar(/No\. HP/.test(Validasi.penghuni(baru({ hp: '08123' }), null, ada))));
  uji('penghuni: No. HP terlalu panjang ditolak', () => benar(/No\. HP/.test(Validasi.penghuni(baru({ hp: '0812345678901234' }), null, ada))));
  uji('penghuni: No. HP 10 angka (batas bawah) diterima', () => sama(Validasi.penghuni(baru({ hp: '0812345678' }), null, ada), null));
  uji('penghuni: No. HP 14 angka (batas atas) diterima', () => sama(Validasi.penghuni(baru({ hp: '08123456789012' }), null, ada), null));
  uji('penghuni: nama kembar ditolak tanpa peduli huruf besar', () => sama(Validasi.penghuni(baru({ nama: 'rina MARLINA' }), null, ada), 'Nama penghuni sudah terdaftar'));
  uji('penghuni: mengedit diri sendiri tidak dianggap kembar', () => sama(Validasi.penghuni(baru({ nama: 'Rina Marlina' }), ada[0], ada), null));
  uji('penghuni: kamar yang sudah dipakai ditolak', () => sama(Validasi.penghuni(baru({ kamarId: 3 }), null, ada), 'Kamar tersebut sudah ditempati penghuni lain'));
  uji('penghuni: tetap di kamar sendiri saat mengedit diterima', () => sama(Validasi.penghuni(baru({ nama: 'Rina Marlina', kamarId: 1 }), ada[0], ada), null));
  uji('penghuni: boleh belum punya kamar', () => sama(Validasi.penghuni(baru({ kamarId: '' }), null, ada), null));
})();
