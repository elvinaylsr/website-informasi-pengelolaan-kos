/* Tes untuk Okupansi. */
(function () {
  'use strict';
  const { uji, benar, sama } = Tes;
  const kamar = [
    { id: 1, nomor: 'A1', tipe: 'Standar', harga: 900000, kondisi: 'Tersedia' },
    { id: 2, nomor: 'A2', tipe: 'Standar', harga: 900000, kondisi: 'Tersedia' },
    { id: 3, nomor: 'B1', tipe: 'Deluxe', harga: 1300000, kondisi: 'Tersedia' },
    { id: 4, nomor: 'B2', tipe: 'Deluxe', harga: 1300000, kondisi: 'Tersedia' },
    { id: 5, nomor: 'C1', tipe: 'VIP', harga: 1800000, kondisi: 'Tersedia' },
    { id: 6, nomor: 'C2', tipe: 'Standar', harga: 950000, kondisi: 'Perawatan' }
  ];
  const penghuni = [{ id: 1, kamarId: 1 }, { id: 2, kamarId: 3 }, { id: 3, kamarId: 2 }];
  const per = Okupansi.perTipe(kamar, penghuni);
  const tipe = n => per.filter(t => t.tipe === n)[0];

  uji('okupansi: kamar yang ditempati berstatus Terisi', () => sama(Okupansi.status(kamar[0], penghuni), 'Terisi'));
  uji('okupansi: kamar tanpa penghuni berstatus Kosong', () => sama(Okupansi.status(kamar[3], penghuni), 'Kosong'));
  uji('okupansi: kamar perawatan tanpa penghuni berstatus Perawatan', () => sama(Okupansi.status(kamar[5], penghuni), 'Perawatan'));
  uji('okupansi: kamar perawatan yang ada penghuninya tetap Terisi', () => sama(Okupansi.status(kamar[5], [{ id: 9, kamarId: 6 }]), 'Terisi'));

  uji('okupansi: tipe diurutkan Standar, Deluxe, VIP', () => sama(per.map(t => t.tipe).join(), 'Standar,Deluxe,VIP'));
  uji('okupansi: jumlah kamar per tipe', () => { sama(tipe('Standar').jumlah, 3); sama(tipe('Deluxe').jumlah, 2); sama(tipe('VIP').jumlah, 1); });
  uji('okupansi: kamar terisi, kosong, dan perawatan dihitung terpisah', () => { const t = tipe('Standar'); sama(t.terisi, 2); sama(t.kosong, 0); sama(t.perawatan, 1); });
  uji('okupansi: persen hunian dibulatkan', () => { sama(tipe('Standar').persen, 67); sama(tipe('Deluxe').persen, 50); sama(tipe('VIP').persen, 0); });
  uji('okupansi: kamar perawatan tidak masuk potensi pendapatan', () => sama(tipe('Standar').potensi, 1800000));
  uji('okupansi: pendapatan aktual hanya dari kamar terisi', () => { sama(tipe('Deluxe').aktual, 1300000); sama(tipe('VIP').aktual, 0); });
  uji('okupansi: pendapatan yang hilang adalah potensi dikurangi aktual', () => { sama(tipe('Deluxe').hilang, 1300000); sama(tipe('VIP').hilang, 1800000); sama(tipe('Standar').hilang, 0); });
  uji('okupansi: tipe yang tidak dikenal diurutkan paling belakang', () => {
    const r = Okupansi.perTipe(kamar.concat([{ id: 7, nomor: 'D1', tipe: 'Premium', harga: 2000000, kondisi: 'Tersedia' }]), penghuni);
    sama(r[r.length - 1].tipe, 'Premium');
  });
  uji('okupansi: data kosong menghasilkan daftar kosong', () => sama(Okupansi.perTipe([], []).length, 0));

  uji('okupansi: total menjumlah seluruh tipe', () => {
    const t = Okupansi.total(per);
    sama(t.jumlah, 6); sama(t.terisi, 3); sama(t.kosong, 2); sama(t.perawatan, 1);
  });
  uji('okupansi: total pendapatan potensial, aktual, dan hilang', () => {
    const t = Okupansi.total(per);
    sama(t.potensi, 6200000); sama(t.aktual, 3100000); sama(t.hilang, 3100000);
  });
  uji('okupansi: total persen sama dengan terisi dibagi seluruh kamar', () => sama(Okupansi.total(per).persen, 50));
  uji('okupansi: total data kosong bernilai nol tanpa error pembagian', () => { const t = Okupansi.total([]); sama(t.jumlah + t.persen + t.potensi, 0); });

  uji('okupansi: daftar kamar kosong tidak memuat kamar perawatan atau terisi', () => sama(Okupansi.daftarKosong(kamar, penghuni).map(k => k.nomor).join(), 'B2,C1'));
  uji('okupansi: daftar kamar kosong diurutkan menurut nomor secara numerik', () => {
    const k = [{ id: 1, nomor: 'A10', tipe: 'Standar', harga: 1, kondisi: 'Tersedia' }, { id: 2, nomor: 'A2', tipe: 'Standar', harga: 1, kondisi: 'Tersedia' }];
    sama(Okupansi.daftarKosong(k, []).map(x => x.nomor).join(), 'A2,A10');
  });
})();
