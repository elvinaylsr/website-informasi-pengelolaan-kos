/* Tes untuk Rekap. */
(function () {
  'use strict';
  const { uji, benar, sama } = Tes;
  const data = [
    { id: 1, periode: '2026-11', jumlah: 900000, metode: 'Transfer', status: 'Lunas' },
    { id: 2, periode: '2026-11', jumlah: 1300000, metode: 'Tunai', status: 'Lunas' },
    { id: 3, periode: '2026-11', jumlah: 500000, metode: 'Tunai', status: 'Belum Lunas' },
    { id: 4, periode: '2026-12', jumlah: 900000, metode: 'E-Wallet', status: 'Lunas' },
    { id: 5, periode: '2025-12', jumlah: 700000, metode: 'Tunai', status: 'Lunas' }
  ];

  uji('rekap: selalu menghasilkan 12 bulan', () => sama(Rekap.bulanan([], 2026).length, 12));
  uji('rekap: bulan tanpa data bernilai nol', () => { const r = Rekap.bulanan(data, 2026)[0]; sama(r.transaksi + r.diterima + r.belum, 0); });
  uji('rekap: transaksi dihitung per bulan', () => sama(Rekap.bulanan(data, 2026)[10].transaksi, 3));
  uji('rekap: hanya status Lunas masuk ke diterima', () => sama(Rekap.bulanan(data, 2026)[10].diterima, 2200000));
  uji('rekap: Belum Lunas dijumlah terpisah', () => sama(Rekap.bulanan(data, 2026)[10].belum, 500000));
  uji('rekap: jumlah transaksi lunas dihitung', () => sama(Rekap.bulanan(data, 2026)[10].lunas, 2));
  uji('rekap: data tahun lain tidak ikut', () => sama(Rekap.bulanan(data, 2026)[11].diterima, 900000));
  uji('rekap: tahun lain dihitung sendiri', () => sama(Rekap.bulanan(data, 2025)[11].diterima, 700000));
  uji('rekap: total menjumlah seluruh bulan', () => { const t = Rekap.total(Rekap.bulanan(data, 2026)); sama(t.diterima, 3100000); sama(t.transaksi, 4); sama(t.belum, 500000); });
  uji('rekap: perMetode hanya menghitung yang Lunas', () => { const m = Rekap.perMetode(data, 2026); sama(m.Tunai, 1300000); sama(m.Transfer, 900000); sama(m['E-Wallet'], 900000); });
  uji('rekap: perMetode mengabaikan tahun lain', () => sama(Rekap.perMetode(data, 2026).Tunai, 1300000));
  uji('rekap: perubahan naik 50 persen', () => sama(Rekap.perubahan(150, 100), 50));
  uji('rekap: perubahan turun 25 persen', () => sama(Rekap.perubahan(75, 100), -25));
  uji('rekap: perubahan sama dengan nol persen', () => sama(Rekap.perubahan(100, 100), 0));
  uji('rekap: perubahan dari nol tidak bisa dibandingkan', () => sama(Rekap.perubahan(100, 0), null));
  uji('rekap: bulan terbaik adalah pemasukan terbesar', () => sama(Rekap.bulanTerbaik(Rekap.bulanan(data, 2026)).bulan, 11));
  uji('rekap: bulan terbaik kosong jika belum ada pemasukan', () => sama(Rekap.bulanTerbaik(Rekap.bulanan([], 2026)), null));
})();
