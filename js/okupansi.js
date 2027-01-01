/* Perhitungan hunian kamar per tipe. Fungsi murni (hasilnya hanya bergantung pada data masukan), sehingga mudah diuji. */
(function (global) {
  'use strict';
  const URUTAN = ['Standar', 'Deluxe', 'VIP'];
  const persen = (a, b) => b ? Math.round(a / b * 100) : 0;

  /* Aturan status sama dengan K.statusKamar: ada penghuni = Terisi, kondisi Perawatan = Perawatan, selain itu Kosong. */
  function status(k, penghuni) {
    if (penghuni.some(p => p.kamarId === k.id)) return 'Terisi';
    return k.kondisi === 'Perawatan' ? 'Perawatan' : 'Kosong';
  }

  const urutTipe = (a, b) => {
    const x = URUTAN.indexOf(a.tipe), y = URUTAN.indexOf(b.tipe);
    return (x < 0 ? 99 : x) - (y < 0 ? 99 : y) || a.tipe.localeCompare(b.tipe);
  };

  /* Ringkasan per tipe kamar.
     potensi = uang sewa jika semua kamar yang tidak sedang perawatan terisi,
     aktual  = uang sewa dari kamar yang terisi,
     hilang  = potensi dikurangi aktual (pendapatan yang tidak didapat karena kamar kosong).
     persen  = kamar terisi dibanding seluruh kamar pada tipe tersebut (sama seperti yang dipakai dashboard). */
  function perTipe(kamar, penghuni) {
    const peta = {};
    kamar.forEach(k => {
      const t = peta[k.tipe] || (peta[k.tipe] = { tipe: k.tipe, jumlah: 0, terisi: 0, kosong: 0, perawatan: 0, potensi: 0, aktual: 0 });
      const s = status(k, penghuni);
      t.jumlah++;
      if (s === 'Terisi') { t.terisi++; t.aktual += k.harga; } else if (s === 'Kosong') t.kosong++; else t.perawatan++;
      if (s !== 'Perawatan') t.potensi += k.harga;
    });
    return Object.keys(peta).map(n => {
      const t = peta[n];
      return Object.assign(t, { persen: persen(t.terisi, t.jumlah), hilang: t.potensi - t.aktual });
    }).sort(urutTipe);
  }

  function total(rekap) {
    const t = rekap.reduce((h, r) => ({ jumlah: h.jumlah + r.jumlah, terisi: h.terisi + r.terisi, kosong: h.kosong + r.kosong, perawatan: h.perawatan + r.perawatan,
      potensi: h.potensi + r.potensi, aktual: h.aktual + r.aktual, hilang: h.hilang + r.hilang }),
    { jumlah: 0, terisi: 0, kosong: 0, perawatan: 0, potensi: 0, aktual: 0, hilang: 0 });
    t.persen = persen(t.terisi, t.jumlah);
    return t;
  }

  /* Kamar yang siap disewakan (kosong dan tidak sedang perawatan), diurutkan menurut nomor kamar. */
  function daftarKosong(kamar, penghuni) {
    return kamar.filter(k => status(k, penghuni) === 'Kosong').sort((a, b) => String(a.nomor).localeCompare(String(b.nomor), 'id', { numeric: true }));
  }

  global.Okupansi = { status: status, perTipe: perTipe, total: total, daftarKosong: daftarKosong };
  if (typeof module !== 'undefined' && module.exports) module.exports = global.Okupansi;
})(typeof window !== 'undefined' ? window : globalThis);
