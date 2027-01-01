/* Tes untuk MasaSewa. */
(function () {
  'use strict';
  const { uji, benar, sama } = Tes;
  const HARI = '2026-12-31';
  const s = o => Object.assign({ id: 1, penghuniId: 1, tglMasuk: '2026-07-01', durasi: 6, status: 'Aktif' }, o);

  /* Tambah bulan */
  uji('masa sewa: 31 Januari + 1 bulan menjadi 28 Februari', () => sama(MasaSewa.tambahBulan('2026-01-31', 1), '2026-02-28'));
  uji('masa sewa: 31 Januari + 1 bulan menjadi 29 Februari di tahun kabisat', () => sama(MasaSewa.tambahBulan('2028-01-31', 1), '2028-02-29'));
  uji('masa sewa: 31 Maret + 1 bulan menjadi 30 April', () => sama(MasaSewa.tambahBulan('2026-03-31', 1), '2026-04-30'));
  uji('masa sewa: menambah bulan melewati pergantian tahun', () => sama(MasaSewa.tambahBulan('2026-11-15', 3), '2027-02-15'));
  uji('masa sewa: 31 Desember + 2 bulan menjadi 28 Februari', () => sama(MasaSewa.tambahBulan('2026-12-31', 2), '2027-02-28'));
  uji('masa sewa: menambah nol bulan tidak mengubah tanggal', () => sama(MasaSewa.tambahBulan('2026-05-10', 0), '2026-05-10'));
  uji('masa sewa: menambah 12 bulan sama dengan setahun', () => sama(MasaSewa.tambahBulan('2026-05-10', 12), '2027-05-10'));

  /* Tanggal berakhir dan sisa hari */
  uji('masa sewa: tanggal berakhir dihitung dari tanggal masuk dan durasi', () => sama(MasaSewa.tglBerakhir(s()), '2027-01-01'));
  uji('masa sewa: sisa hari sebelum berakhir bernilai positif', () => sama(MasaSewa.sisaHari(s(), HARI), 1));
  uji('masa sewa: sisa hari bernilai nol pada hari terakhir', () => sama(MasaSewa.sisaHari(s({ tglMasuk: '2026-05-31', durasi: 7 }), HARI), 0));
  uji('masa sewa: sisa hari bernilai negatif setelah berakhir', () => sama(MasaSewa.sisaHari(s({ tglMasuk: '2026-06-01' }), HARI), -30));

  /* Kategori */
  uji('masa sewa: berakhir besok termasuk Segera', () => sama(MasaSewa.kategori(s(), HARI), 'Segera'));
  uji('masa sewa: berakhir hari ini termasuk Segera', () => sama(MasaSewa.kategori(s({ tglMasuk: '2026-05-31', durasi: 7 }), HARI), 'Segera'));
  uji('masa sewa: sudah lewat tanggal berakhir termasuk Berakhir', () => sama(MasaSewa.kategori(s({ tglMasuk: '2026-06-01' }), HARI), 'Berakhir'));
  uji('masa sewa: masih lama termasuk Berjalan', () => sama(MasaSewa.kategori(s({ tglMasuk: '2026-12-01', durasi: 12 }), HARI), 'Berjalan'));
  uji('masa sewa: sewa yang tidak aktif tidak perlu ditindaklanjuti', () => sama(MasaSewa.kategori(s({ status: 'Selesai' }), HARI), 'Tidak aktif'));
  uji('masa sewa: batas hari bisa diubah', () => sama(MasaSewa.kategori(s(), HARI, 0), 'Berjalan'));

  /* Daftar perhatian */
  const daftar = [s({ id: 1 }), s({ id: 2, tglMasuk: '2026-06-01' }), s({ id: 3, tglMasuk: '2026-12-01', durasi: 12 }), s({ id: 4, status: 'Selesai', tglMasuk: '2026-06-01' })];
  uji('masa sewa: daftar perhatian hanya memuat sewa aktif yang segera atau sudah berakhir', () => sama(MasaSewa.perhatian(daftar, HARI).length, 2));
  uji('masa sewa: daftar perhatian mengurutkan yang paling mendesak di atas', () => sama(MasaSewa.perhatian(daftar, HARI).map(x => x.sewa.id).join(), '2,1'));
  uji('masa sewa: daftar perhatian menyertakan sisa hari dan kategori', () => { const p = MasaSewa.perhatian(daftar, HARI)[0]; sama(p.sisa, -30); sama(p.kategori, 'Berakhir'); });
  uji('masa sewa: daftar perhatian kosong jika semua sewa masih lama', () => sama(MasaSewa.perhatian([daftar[2]], HARI).length, 0));

  /* Perpanjang dan selesaikan */
  uji('masa sewa: perpanjang menambah durasi', () => { const h = MasaSewa.perpanjang(s(), 6); benar(h.ok); sama(h.data.durasi, 12); });
  uji('masa sewa: perpanjang tidak mengubah objek aslinya', () => { const asli = s(); MasaSewa.perpanjang(asli, 6); sama(asli.durasi, 6); });
  uji('masa sewa: perpanjang menerima durasi yang tersimpan sebagai teks', () => sama(MasaSewa.perpanjang(s({ durasi: '6' }), 3).data.durasi, 9));
  uji('masa sewa: perpanjang menggeser tanggal berakhir', () => sama(MasaSewa.tglBerakhir(MasaSewa.perpanjang(s(), 6).data), '2027-07-01'));
  uji('masa sewa: perpanjang sewa yang sudah lewat membuatnya Berjalan kembali', () => {
    const lama = s({ tglMasuk: '2026-06-01' });
    sama(MasaSewa.kategori(lama, HARI), 'Berakhir');
    sama(MasaSewa.kategori(MasaSewa.perpanjang(lama, 6).data, HARI), 'Berjalan');
  });
  uji('masa sewa: perpanjang sewa yang selesai mengaktifkannya kembali', () => sama(MasaSewa.perpanjang(s({ status: 'Selesai' }), 3).data.status, 'Aktif'));
  uji('masa sewa: perpanjang nol bulan ditolak', () => sama(MasaSewa.perpanjang(s(), 0).ok, false));
  uji('masa sewa: perpanjang bilangan pecahan ditolak', () => sama(MasaSewa.perpanjang(s(), 1.5).ok, false));
  uji('masa sewa: perpanjang lebih dari batas ditolak', () => sama(MasaSewa.perpanjang(s(), MasaSewa.MAKS_PERPANJANG + 1).ok, false));
  uji('masa sewa: sewa yang dibatalkan tidak bisa diperpanjang', () => sama(MasaSewa.perpanjang(s({ status: 'Dibatalkan' }), 3).ok, false));
  uji('masa sewa: tandai selesai mengubah status', () => { const h = MasaSewa.tandaiSelesai(s()); benar(h.ok); sama(h.data.status, 'Selesai'); });
  uji('masa sewa: tandai selesai tidak mengubah objek aslinya', () => { const asli = s(); MasaSewa.tandaiSelesai(asli); sama(asli.status, 'Aktif'); });
  uji('masa sewa: sewa yang bukan Aktif tidak bisa ditandai selesai', () => sama(MasaSewa.tandaiSelesai(s({ status: 'Selesai' })).ok, false));
})();
