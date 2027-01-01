/* Perhitungan masa sewa. Semua fungsi murni (tidak menyentuh tampilan maupun localStorage), sehingga mudah diuji.
   Tanggal memakai teks berformat YYYY-MM-DD. */
(function (global) {
  'use strict';
  const BATAS_SEGERA = 30;      /* sewa yang berakhir dalam 30 hari ke depan dianggap "segera berakhir" */
  const MAKS_PERPANJANG = 36;   /* satu kali perpanjangan paling lama 36 bulan */
  const HARI_MS = 86400000;
  const pad = n => String(n).padStart(2, '0');
  const parse = s => { const p = String(s).split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
  const fmt = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());

  /* Menambah bulan tanpa meloncat ke bulan berikutnya: 31 Januari + 1 bulan = 28 Februari (29 di tahun kabisat). */
  function tambahBulan(tgl, n) {
    const d = parse(tgl), y = d.getFullYear(), m = d.getMonth() + Number(n);
    const akhirBulan = new Date(y, m + 1, 0).getDate();
    return fmt(new Date(y, m, Math.min(d.getDate(), akhirBulan)));
  }

  const tglBerakhir = s => tambahBulan(s.tglMasuk, s.durasi);
  const sisaHari = (s, hariIni) => Math.round((parse(tglBerakhir(s)) - parse(hariIni)) / HARI_MS);

  /* Berakhir = sudah lewat tanggal berakhir, Segera = berakhir dalam batas hari, Berjalan = masih lama.
     Sewa yang statusnya bukan Aktif tidak perlu ditindaklanjuti. */
  function kategori(s, hariIni, batas) {
    if (s.status !== 'Aktif') return 'Tidak aktif';
    const sisa = sisaHari(s, hariIni);
    if (sisa < 0) return 'Berakhir';
    return sisa <= (batas == null ? BATAS_SEGERA : batas) ? 'Segera' : 'Berjalan';
  }

  /* Daftar sewa yang perlu ditindaklanjuti (sudah lewat atau segera berakhir), yang paling mendesak di atas. */
  function perhatian(daftar, hariIni, batas) {
    return daftar.map(s => ({ sewa: s, sisa: sisaHari(s, hariIni), kategori: kategori(s, hariIni, batas) }))
      .filter(x => x.kategori === 'Berakhir' || x.kategori === 'Segera')
      .sort((a, b) => a.sisa - b.sisa || a.sewa.id - b.sewa.id);
  }

  /* Perpanjangan menambah durasi dan mengaktifkan kembali sewa yang sudah lewat tanggalnya. Objek asli tidak diubah. */
  function perpanjang(s, bulan) {
    if (!Number.isInteger(bulan) || bulan < 1) return { ok: false, pesan: 'Perpanjangan minimal 1 bulan' };
    if (bulan > MAKS_PERPANJANG) return { ok: false, pesan: 'Perpanjangan paling lama ' + MAKS_PERPANJANG + ' bulan sekali' };
    if (s.status === 'Dibatalkan') return { ok: false, pesan: 'Sewa yang dibatalkan tidak bisa diperpanjang' };
    return { ok: true, data: Object.assign({}, s, { durasi: Number(s.durasi) + bulan, status: 'Aktif' }) };
  }

  function tandaiSelesai(s) {
    if (s.status !== 'Aktif') return { ok: false, pesan: 'Hanya sewa yang berstatus Aktif yang bisa diselesaikan' };
    return { ok: true, data: Object.assign({}, s, { status: 'Selesai' }) };
  }

  global.MasaSewa = {
    BATAS_SEGERA: BATAS_SEGERA, MAKS_PERPANJANG: MAKS_PERPANJANG,
    tambahBulan: tambahBulan, tglBerakhir: tglBerakhir, sisaHari: sisaHari, kategori: kategori,
    perhatian: perhatian, perpanjang: perpanjang, tandaiSelesai: tandaiSelesai
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = global.MasaSewa;
})(typeof window !== 'undefined' ? window : globalThis);
