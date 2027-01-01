/* Tes untuk Keluhan. */
(function () {
  'use strict';
  const { uji, benar, sama } = Tes;
  const HARI = '2026-12-31';
  const k = o => Object.assign({ id: 1, penghuniId: 1, judul: 'Lampu kamar mati', kategori: 'Listrik', prioritas: 'Sedang', status: 'Baru', tanggal: '2026-12-28', tglSelesai: '', catatan: '' }, o);

  /* Selisih dan lama hari */
  uji('keluhan: selisih hari pada tanggal yang sama adalah nol', () => sama(Keluhan.selisihHari('2026-12-31', '2026-12-31'), 0));
  uji('keluhan: selisih hari melewati pergantian tahun', () => sama(Keluhan.selisihHari('2026-12-28', '2027-01-02'), 5));
  uji('keluhan: selisih hari memperhitungkan tahun kabisat', () => sama(Keluhan.selisihHari('2028-02-28', '2028-03-01'), 2));
  uji('keluhan: lama keluhan terbuka dihitung sampai hari ini', () => sama(Keluhan.lamaHari(k(), HARI), 3));
  uji('keluhan: lama keluhan selesai dihitung sampai tanggal selesai', () => sama(Keluhan.lamaHari(k({ status: 'Selesai', tglSelesai: '2026-12-29' }), HARI), 1));
  uji('keluhan: lama tidak pernah negatif', () => sama(Keluhan.lamaHari(k({ tanggal: '2027-01-05' }), HARI), 0));

  /* Batas penanganan */
  uji('keluhan: prioritas tinggi lewat batas setelah 3 hari', () => benar(Keluhan.melewatiBatas(k({ prioritas: 'Tinggi' }), HARI)));
  uji('keluhan: prioritas sedang 3 hari belum lewat batas', () => benar(!Keluhan.melewatiBatas(k({ prioritas: 'Sedang' }), HARI)));
  uji('keluhan: prioritas rendah lewat batas setelah 11 hari', () => benar(Keluhan.melewatiBatas(k({ prioritas: 'Rendah', tanggal: '2026-12-20' }), HARI)));
  uji('keluhan: keluhan selesai tidak pernah lewat batas', () => benar(!Keluhan.melewatiBatas(k({ prioritas: 'Tinggi', status: 'Selesai', tglSelesai: '2026-12-31', tanggal: '2026-12-01' }), HARI)));

  /* Alur status */
  uji('keluhan: Baru boleh menjadi Diproses', () => benar(Keluhan.boleh('Baru', 'Diproses')));
  uji('keluhan: Baru boleh langsung Selesai', () => benar(Keluhan.boleh('Baru', 'Selesai')));
  uji('keluhan: Selesai tidak boleh kembali ke Baru', () => benar(!Keluhan.boleh('Selesai', 'Baru')));
  uji('keluhan: Selesai boleh dibuka lagi menjadi Diproses', () => benar(Keluhan.boleh('Selesai', 'Diproses')));
  uji('keluhan: status yang tidak dikenal ditolak', () => benar(!Keluhan.boleh('Baru', 'Ditunda')));
  uji('keluhan: status berikutnya dari Baru adalah Diproses', () => sama(Keluhan.statusBerikutnya('Baru'), 'Diproses'));
  uji('keluhan: status berikutnya dari Diproses adalah Selesai', () => sama(Keluhan.statusBerikutnya('Diproses'), 'Selesai'));
  uji('keluhan: Selesai tidak punya status berikutnya', () => sama(Keluhan.statusBerikutnya('Selesai'), null));

  uji('keluhan: ubah status ke Selesai mengisi tanggal selesai', () => { const h = Keluhan.ubahStatus(k({ status: 'Diproses' }), 'Selesai', HARI); benar(h.ok); sama(h.data.tglSelesai, HARI); });
  uji('keluhan: membuka lagi keluhan mengosongkan tanggal selesai', () => { const h = Keluhan.ubahStatus(k({ status: 'Selesai', tglSelesai: '2026-12-30' }), 'Diproses', HARI); benar(h.ok); sama(h.data.tglSelesai, ''); });
  uji('keluhan: ubah status tidak mengubah objek aslinya', () => { const asli = k(); Keluhan.ubahStatus(asli, 'Diproses', HARI); sama(asli.status, 'Baru'); });
  uji('keluhan: ubah status yang tidak diizinkan memberi pesan', () => { const h = Keluhan.ubahStatus(k({ status: 'Selesai' }), 'Baru', HARI); sama(h.ok, false); benar(h.pesan.length > 0); });
  uji('keluhan: ubah ke status tidak dikenal ditolak', () => sama(Keluhan.ubahStatus(k(), 'Ditunda', HARI).ok, false));
  uji('keluhan: tanggal selesai lama dipertahankan saat tetap Selesai', () => sama(Keluhan.tglSelesaiUntuk('Selesai', '2026-12-20', HARI), '2026-12-20'));

  /* Validasi */
  uji('keluhan: data yang benar lolos validasi', () => sama(Keluhan.validasi(k(), HARI), null));
  uji('keluhan: penghuni wajib dipilih', () => benar(Keluhan.validasi(k({ penghuniId: '' }), HARI) !== null));
  uji('keluhan: judul minimal 5 huruf', () => benar(Keluhan.validasi(k({ judul: 'AC' }), HARI) !== null));
  uji('keluhan: judul yang hanya spasi ditolak', () => benar(Keluhan.validasi(k({ judul: '      ' }), HARI) !== null));
  uji('keluhan: kategori yang tidak dikenal ditolak', () => benar(Keluhan.validasi(k({ kategori: 'Hewan' }), HARI) !== null));
  uji('keluhan: prioritas yang tidak dikenal ditolak', () => benar(Keluhan.validasi(k({ prioritas: 'Darurat' }), HARI) !== null));
  uji('keluhan: tanggal lapor tidak boleh di masa depan', () => benar(Keluhan.validasi(k({ tanggal: '2027-01-01' }), HARI) !== null));
  uji('keluhan: perpindahan status yang dilarang ditolak saat mengedit', () => benar(Keluhan.validasi(k({ status: 'Baru' }), HARI, k({ status: 'Selesai' })) !== null));
  uji('keluhan: perpindahan status yang diizinkan lolos saat mengedit', () => sama(Keluhan.validasi(k({ status: 'Diproses' }), HARI, k({ status: 'Baru' })), null));

  /* Filter dan pengurutan */
  const contoh = [
    k({ id: 1, prioritas: 'Rendah', status: 'Baru', tanggal: '2026-12-20', kategori: 'Air' }),
    k({ id: 2, prioritas: 'Tinggi', status: 'Diproses', tanggal: '2026-12-25', kategori: 'Listrik' }),
    k({ id: 3, prioritas: 'Tinggi', status: 'Baru', tanggal: '2026-12-22', kategori: 'Listrik' }),
    k({ id: 4, prioritas: 'Sedang', status: 'Selesai', tanggal: '2026-12-01', tglSelesai: '2026-12-10', kategori: 'Air' }),
    k({ id: 5, prioritas: 'Sedang', status: 'Selesai', tanggal: '2026-12-05', tglSelesai: '2026-12-15', kategori: 'Furnitur' })
  ];
  uji('keluhan: filter kosong menampilkan semua data', () => sama(Keluhan.saring(contoh, {}).length, 5));
  uji('keluhan: filter status', () => sama(Keluhan.saring(contoh, { status: 'Selesai' }).length, 2));
  uji('keluhan: filter gabungan status dan prioritas', () => sama(Keluhan.saring(contoh, { status: 'Baru', prioritas: 'Tinggi' }).length, 1));
  uji('keluhan: filter kategori', () => sama(Keluhan.saring(contoh, { kategori: 'Listrik' }).length, 2));
  uji('keluhan: urutan menaruh yang terbuka di atas', () => sama(Keluhan.urutkanPrioritas(contoh).slice(0, 3).every(Keluhan.terbuka), true));
  uji('keluhan: prioritas tertinggi dan paling lama menunggu di urutan pertama', () => sama(Keluhan.urutkanPrioritas(contoh)[0].id, 3));
  uji('keluhan: keluhan selesai terbaru di atas yang lama', () => sama(Keluhan.urutkanPrioritas(contoh)[3].id, 5));
  uji('keluhan: pengurutan tidak mengubah array asli', () => { const salinan = contoh.map(x => x.id); Keluhan.urutkanPrioritas(contoh); sama(contoh.map(x => x.id).join(), salinan.join()); });

  /* Statistik */
  uji('keluhan: hitung jumlah per status', () => { const h = Keluhan.hitung(contoh); sama(h.baru, 2); sama(h.diproses, 1); sama(h.selesai, 2); sama(h.total, 5); });
  uji('keluhan: hitung keluhan terbuka dan mendesak', () => { const h = Keluhan.hitung(contoh); sama(h.terbuka, 3); sama(h.mendesak, 2); });
  uji('keluhan: hitung data kosong menghasilkan nol', () => sama(Keluhan.hitung([]).total + Keluhan.hitung([]).terbuka, 0));
  uji('keluhan: rata-rata penyelesaian dibulatkan satu desimal', () => sama(Keluhan.rataRataSelesai(contoh), 9.5));
  uji('keluhan: rata-rata penyelesaian kosong jika belum ada yang selesai', () => sama(Keluhan.rataRataSelesai([k()]), null));
  uji('keluhan: per kategori diurutkan dari yang terbanyak', () => { const p = Keluhan.perKategori(contoh); sama(p[0].jumlah, 2); sama(p.length, 3); });
  uji('keluhan: per kategori yang jumlahnya sama diurutkan menurut nama', () => sama(Keluhan.perKategori(contoh).map(x => x.kategori).join(), 'Air,Listrik,Furnitur'));
})();
