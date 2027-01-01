/* Tes untuk Terbilang. */
(function () {
  'use strict';
  const { uji, sama } = Tes;
  const cek = (n, h) => uji('terbilang: ' + n + ' dibaca "' + h + '"', () => sama(Terbilang.angka(n), h));

  cek(0, 'nol'); cek(1, 'satu'); cek(10, 'sepuluh'); cek(11, 'sebelas'); cek(12, 'dua belas'); cek(19, 'sembilan belas');
  cek(20, 'dua puluh'); cek(21, 'dua puluh satu'); cek(99, 'sembilan puluh sembilan');
  cek(100, 'seratus'); cek(101, 'seratus satu'); cek(111, 'seratus sebelas'); cek(200, 'dua ratus'); cek(999, 'sembilan ratus sembilan puluh sembilan');
  cek(1000, 'seribu'); cek(1001, 'seribu satu'); cek(2000, 'dua ribu'); cek(11000, 'sebelas ribu'); cek(100000, 'seratus ribu'); cek(900000, 'sembilan ratus ribu');
  cek(1000000, 'satu juta'); cek(1250000, 'satu juta dua ratus lima puluh ribu'); cek(1800000, 'satu juta delapan ratus ribu');
  cek(1000000000, 'satu miliar'); cek(1000000001, 'satu miliar satu'); cek(2000000000000, 'dua triliun');

  uji('terbilang: pecahan dibuang', () => sama(Terbilang.angka(1500.9), 'seribu lima ratus'));
  uji('terbilang: angka negatif diberi awalan minus', () => sama(Terbilang.angka(-5), 'minus lima'));
  uji('terbilang: teks angka diterima', () => sama(Terbilang.angka('900000'), 'sembilan ratus ribu'));
  uji('terbilang: bukan angka menghasilkan teks kosong', () => sama(Terbilang.angka('abc'), ''));
  uji('terbilang: angka terlalu besar menghasilkan teks kosong', () => sama(Terbilang.angka(1e20), ''));
  uji('terbilang: kalimat rupiah diawali huruf kapital', () => sama(Terbilang.rupiah(900000), 'Sembilan ratus ribu rupiah'));
  uji('terbilang: nol rupiah', () => sama(Terbilang.rupiah(0), 'Nol rupiah'));
  uji('terbilang: kalimat rupiah untuk bukan angka kosong', () => sama(Terbilang.rupiah('abc'), ''));
})();
