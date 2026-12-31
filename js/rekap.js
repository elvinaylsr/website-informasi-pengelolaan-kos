/* Perhitungan rekap pembayaran. Semua fungsi murni (hasilnya hanya bergantung pada data masukan), sehingga mudah diuji. */
(function (global) {
  'use strict';
  const tahunDari = periode => String(periode).slice(0, 4);

  /* Rekap 12 bulan untuk satu tahun. bayar = daftar pembayaran, tahun = angka seperti 2026. */
  function bulanan(bayar, tahun) {
    const hasil = [];
    for (let m = 1; m <= 12; m++) hasil.push({ bulan: m, periode: tahun + '-' + String(m).padStart(2, '0'), transaksi: 0, lunas: 0, diterima: 0, belum: 0 });
    bayar.forEach(b => {
      if (tahunDari(b.periode) !== String(tahun)) return;
      const r = hasil[Number(String(b.periode).slice(5, 7)) - 1];
      if (!r) return;
      r.transaksi += 1;
      if (b.status === 'Lunas') { r.lunas += 1; r.diterima += b.jumlah; } else r.belum += b.jumlah;
    });
    return hasil;
  }

  function total(rekap) {
    return rekap.reduce((t, r) => ({ transaksi: t.transaksi + r.transaksi, lunas: t.lunas + r.lunas, diterima: t.diterima + r.diterima, belum: t.belum + r.belum }),
      { transaksi: 0, lunas: 0, diterima: 0, belum: 0 });
  }

  /* Total uang diterima (hanya yang Lunas) per metode pembayaran pada satu tahun. */
  function perMetode(bayar, tahun) {
    const hasil = {};
    bayar.forEach(b => { if (tahunDari(b.periode) === String(tahun) && b.status === 'Lunas') hasil[b.metode] = (hasil[b.metode] || 0) + b.jumlah; });
    return hasil;
  }

  /* Persentase perubahan dibanding bulan sebelumnya. null jika bulan sebelumnya nol (tidak bisa dibandingkan). */
  function perubahan(sekarang, sebelumnya) {
    if (!sebelumnya) return null;
    return Math.round((sekarang - sebelumnya) / sebelumnya * 100);
  }

  /* Bulan dengan pemasukan terbesar, atau null jika belum ada pemasukan. */
  function bulanTerbaik(rekap) {
    let terbaik = null;
    rekap.forEach(r => { if (r.diterima > 0 && (!terbaik || r.diterima > terbaik.diterima)) terbaik = r; });
    return terbaik;
  }

  global.Rekap = { bulanan: bulanan, total: total, perMetode: perMetode, perubahan: perubahan, bulanTerbaik: bulanTerbaik };
  if (typeof module !== 'undefined' && module.exports) module.exports = global.Rekap;
})(typeof window !== 'undefined' ? window : globalThis);
