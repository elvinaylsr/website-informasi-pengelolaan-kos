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

  function pembayaran(d, item, all, hariIni) {
    if (!d.sewaId) return 'Pilih penyewaan terlebih dahulu (tambahkan di halaman Penyewaan)';
    if (d.jumlah <= 0) return 'Jumlah harus lebih dari 0';
    if (d.tanggal > hariIni) return 'Tanggal bayar tidak boleh melebihi hari ini';
    if (all.some(b => b.sewaId === d.sewaId && b.periode === d.periode && (!item || b.id !== item.id))) return 'Pembayaran untuk penyewaan dan periode ini sudah tercatat';
    return null;
  }

  global.Validasi = { penghuni, pembayaran };
  if (typeof module !== 'undefined' && module.exports) module.exports = global.Validasi;
})(typeof window !== 'undefined' ? window : globalThis);
