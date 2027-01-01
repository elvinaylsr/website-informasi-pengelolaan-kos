/* Mengubah angka menjadi tulisan bahasa Indonesia, dipakai pada kuitansi.
   Contoh: 1250000 menjadi "satu juta dua ratus lima puluh ribu". Fungsi murni, mudah diuji. */
(function (global) {
  'use strict';
  const SATUAN = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas'];
  const SKALA = [[1e12, 'triliun'], [1e9, 'miliar'], [1e6, 'juta'], [1e3, 'ribu']];

  /* Untuk 1 sampai 999. Angka 100 dan 1000 punya bentuk khusus: "seratus" dan "seribu", bukan "satu ratus". */
  function bawahSeribu(n) {
    if (n < 12) return SATUAN[n];
    if (n < 20) return SATUAN[n - 10] + ' belas';
    if (n < 100) return SATUAN[Math.floor(n / 10)] + ' puluh' + (n % 10 ? ' ' + SATUAN[n % 10] : '');
    const ratusan = Math.floor(n / 100), sisa = n % 100;
    return (ratusan === 1 ? 'seratus' : SATUAN[ratusan] + ' ratus') + (sisa ? ' ' + bawahSeribu(sisa) : '');
  }

  /* Angka bulat (pecahan dibuang). Hasil kosong jika bukan angka atau terlalu besar untuk dihitung dengan tepat. */
  function angka(nilai) {
    let n = Math.trunc(Number(nilai));
    if (!Number.isSafeInteger(n)) return '';
    if (n < 0) return 'minus ' + angka(-n);
    if (n === 0) return 'nol';
    const bagian = [];
    SKALA.forEach(s => {
      const q = Math.floor(n / s[0]);
      if (!q) return;
      bagian.push(s[0] === 1e3 && q === 1 ? 'seribu' : angka(q) + ' ' + s[1]);
      n -= q * s[0];
    });
    if (n) bagian.push(bawahSeribu(n));
    return bagian.join(' ');
  }

  /* Bentuk kalimat untuk kuitansi: huruf pertama kapital dan diakhiri kata "rupiah". */
  function rupiah(nilai) {
    const t = angka(nilai);
    return t ? t.charAt(0).toUpperCase() + t.slice(1) + ' rupiah' : '';
  }

  global.Terbilang = { angka: angka, rupiah: rupiah };
  if (typeof module !== 'undefined' && module.exports) module.exports = global.Terbilang;
})(typeof window !== 'undefined' ? window : globalThis);
