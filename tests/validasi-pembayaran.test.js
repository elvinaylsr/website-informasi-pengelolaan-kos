/* Tes untuk Validasi.pembayaran. */
(function () {
  'use strict';
  const { uji, benar, sama } = Tes;
  const HARI_INI = '2026-12-18';
  const ada = [{ id: 1, sewaId: 1, periode: '2026-11', jumlah: 900000 }];
  const baru = u => Object.assign({ sewaId: 1, periode: '2026-12', jumlah: 900000, tanggal: '2026-12-10' }, u);
  const cek = (d, item) => Validasi.pembayaran(d, item || null, ada, HARI_INI);

  uji('pembayaran: data yang benar diterima', () => sama(cek(baru()), null));
  uji('pembayaran: penyewaan wajib dipilih', () => benar(/penyewaan/.test(cek(baru({ sewaId: '' })))));
  uji('pembayaran: jumlah nol ditolak', () => sama(cek(baru({ jumlah: 0 })), 'Jumlah harus lebih dari 0'));
  uji('pembayaran: jumlah negatif ditolak', () => sama(cek(baru({ jumlah: -5000 })), 'Jumlah harus lebih dari 0'));
  uji('pembayaran: tanggal besok ditolak', () => sama(cek(baru({ tanggal: '2026-12-19' })), 'Tanggal bayar tidak boleh melebihi hari ini'));
  uji('pembayaran: tanggal hari ini diterima', () => sama(cek(baru({ tanggal: HARI_INI })), null));
  uji('pembayaran: tanggal kemarin diterima', () => sama(cek(baru({ tanggal: '2026-12-17' })), null));
  uji('pembayaran: periode yang sama untuk penyewaan yang sama ditolak', () => sama(cek(baru({ periode: '2026-11' })), 'Pembayaran untuk penyewaan dan periode ini sudah tercatat'));
  uji('pembayaran: periode sama untuk penyewaan lain diterima', () => sama(cek(baru({ sewaId: 2, periode: '2026-11' })), null));
  uji('pembayaran: mengedit data sendiri tidak dianggap ganda', () => sama(cek(baru({ periode: '2026-11' }), ada[0]), null));
  uji('pembayaran: pesan jumlah didahulukan sebelum pesan tanggal', () => sama(cek(baru({ jumlah: 0, tanggal: '2027-01-01' })), 'Jumlah harus lebih dari 0'));
})();
