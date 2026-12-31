/* Aturan validasi data. Dipisah dari tampilan supaya bisa diuji otomatis (buka tests/index.html). */
(function (global) {
  'use strict';
  const POLA_HP = /^08\d{8,12}$/;
  const sama = (a, b) => String(a).toLowerCase() === String(b).toLowerCase();

  /* d = data yang diisi, item = data lama saat mengedit (null saat menambah), all = seluruh data tersimpan.
     Hasilnya pesan kesalahan, atau null jika data sudah benar. */
  function penghuni(d, item, all) {
    if (d.nama.length < 3) return 'Nama minimal 3 huruf';
    if (!POLA_HP.test(d.hp)) return 'No. HP harus diawali 08 dan terdiri dari 10-14 angka';
    if (all.some(p => sama(p.nama, d.nama) && (!item || p.id !== item.id))) return 'Nama penghuni sudah terdaftar';
    if (d.kamarId && all.some(p => p.kamarId === d.kamarId && (!item || p.id !== item.id))) return 'Kamar tersebut sudah ditempati penghuni lain';
    return null;
  }

  global.Validasi = { penghuni };
  if (typeof module !== 'undefined' && module.exports) module.exports = global.Validasi;
})(typeof window !== 'undefined' ? window : globalThis);
