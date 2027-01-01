/* Aturan dan perhitungan keluhan penghuni. Semua fungsi murni (tidak menyentuh tampilan maupun localStorage), sehingga mudah diuji (buka tests/index.html). */
(function (global) {
  'use strict';
  const KATEGORI = ['Listrik', 'Air', 'Furnitur', 'Kebersihan', 'Keamanan', 'Lainnya'];
  const PRIORITAS = ['Rendah', 'Sedang', 'Tinggi'];
  const STATUS = ['Baru', 'Diproses', 'Selesai'];
  /* Perpindahan status yang diizinkan. Keluhan yang sudah selesai boleh dibuka lagi (kembali ke Diproses). */
  const ALUR = { Baru: ['Diproses', 'Selesai'], Diproses: ['Baru', 'Selesai'], Selesai: ['Diproses'] };
  const MAJU = { Baru: 'Diproses', Diproses: 'Selesai' };
  /* Batas wajar penanganan (hari) menurut prioritas. Lewat dari batas ini keluhan ditandai terlambat. */
  const BATAS_HARI = { Tinggi: 2, Sedang: 5, Rendah: 10 };
  const HARI_MS = 86400000;

  const bobot = p => PRIORITAS.indexOf(p) + 1;
  const terbuka = k => k.status !== 'Selesai';
  const hariKe = s => { const p = String(s).split('-').map(Number); return Date.UTC(p[0], p[1] - 1, p[2]) / HARI_MS; };
  const selisihHari = (dari, sampai) => Math.round(hariKe(sampai) - hariKe(dari));

  /* Lama keluhan: sampai tanggal selesai jika sudah selesai, selain itu sampai hari ini. Tidak pernah negatif. */
  function lamaHari(k, hariIni) {
    const akhir = k.status === 'Selesai' && k.tglSelesai ? k.tglSelesai : hariIni;
    return Math.max(0, selisihHari(k.tanggal, akhir));
  }

  function melewatiBatas(k, hariIni) {
    return terbuka(k) && lamaHari(k, hariIni) > (BATAS_HARI[k.prioritas] || BATAS_HARI.Rendah);
  }

  const boleh = (dari, ke) => (ALUR[dari] || []).indexOf(ke) !== -1;
  const statusBerikutnya = status => MAJU[status] || null;

  /* Tanggal selesai mengikuti status: terisi saat Selesai (memakai tanggal lama bila ada), kosong untuk status lain. */
  const tglSelesaiUntuk = (status, lama, hariIni) => status === 'Selesai' ? (lama || hariIni) : '';

  /* Mengubah status tanpa mengubah objek aslinya. Hasil: { ok: true, data } atau { ok: false, pesan }. */
  function ubahStatus(k, ke, hariIni) {
    if (STATUS.indexOf(ke) === -1) return { ok: false, pesan: 'Status tidak dikenal' };
    if (!boleh(k.status, ke)) return { ok: false, pesan: 'Status ' + k.status + ' tidak bisa langsung diubah menjadi ' + ke };
    return { ok: true, data: Object.assign({}, k, { status: ke, tglSelesai: tglSelesaiUntuk(ke, k.tglSelesai, hariIni) }) };
  }

  /* d = data yang diisi, item = data lama saat mengedit (kosong saat menambah). Hasilnya pesan kesalahan, atau null jika benar. */
  function validasi(d, hariIni, item) {
    if (!d.penghuniId) return 'Pilih penghuni yang melapor (tambahkan di halaman Penghuni)';
    if (String(d.judul || '').trim().length < 5) return 'Judul keluhan minimal 5 huruf';
    if (KATEGORI.indexOf(d.kategori) === -1) return 'Kategori tidak valid';
    if (PRIORITAS.indexOf(d.prioritas) === -1) return 'Prioritas tidak valid';
    if (STATUS.indexOf(d.status) === -1) return 'Status tidak valid';
    if (!d.tanggal) return 'Tanggal lapor wajib diisi';
    if (d.tanggal > hariIni) return 'Tanggal lapor tidak boleh melebihi hari ini';
    if (item && item.status !== d.status && !boleh(item.status, d.status)) return 'Status ' + item.status + ' tidak bisa langsung diubah menjadi ' + d.status;
    return null;
  }

  /* Filter kosong berarti semua data cocok. f = { status, prioritas, kategori }. */
  function cocok(k, f) {
    f = f || {};
    return (!f.status || k.status === f.status) && (!f.prioritas || k.prioritas === f.prioritas) && (!f.kategori || k.kategori === f.kategori);
  }
  const saring = (list, f) => list.filter(k => cocok(k, f));

  /* Keluhan yang masih terbuka di atas: prioritas tertinggi dulu, lalu yang paling lama menunggu.
     Keluhan yang sudah selesai di bagian bawah, yang terbaru selesai di atas. */
  function banding(a, b) {
    if (terbuka(a) !== terbuka(b)) return terbuka(a) ? -1 : 1;
    if (!terbuka(a)) return String(b.tglSelesai || '').localeCompare(String(a.tglSelesai || '')) || (b.id - a.id);
    return (bobot(b.prioritas) - bobot(a.prioritas)) || String(a.tanggal).localeCompare(String(b.tanggal)) || (a.id - b.id);
  }
  const urutkanPrioritas = list => list.slice().sort(banding);

  function hitung(list) {
    const h = { total: list.length, baru: 0, diproses: 0, selesai: 0, terbuka: 0, mendesak: 0 };
    list.forEach(k => {
      if (k.status === 'Baru') h.baru++;
      else if (k.status === 'Diproses') h.diproses++;
      else if (k.status === 'Selesai') h.selesai++;
      if (terbuka(k)) { h.terbuka++; if (k.prioritas === 'Tinggi') h.mendesak++; }
    });
    return h;
  }

  /* Rata-rata lama penyelesaian (hari, satu angka desimal). null jika belum ada keluhan yang selesai. */
  function rataRataSelesai(list) {
    const l = list.filter(k => k.status === 'Selesai' && k.tglSelesai);
    if (!l.length) return null;
    const total = l.reduce((s, k) => s + Math.max(0, selisihHari(k.tanggal, k.tglSelesai)), 0);
    return Math.round(total / l.length * 10) / 10;
  }

  /* Jumlah keluhan per kategori, yang terbanyak di atas. Kategori tanpa keluhan tidak ditampilkan. */
  function perKategori(list) {
    const h = {};
    list.forEach(k => { h[k.kategori] = (h[k.kategori] || 0) + 1; });
    return Object.keys(h).map(n => ({ kategori: n, jumlah: h[n] })).sort((a, b) => (b.jumlah - a.jumlah) || a.kategori.localeCompare(b.kategori));
  }

  global.Keluhan = {
    KATEGORI: KATEGORI, PRIORITAS: PRIORITAS, STATUS: STATUS, BATAS_HARI: BATAS_HARI,
    bobot: bobot, terbuka: terbuka, selisihHari: selisihHari, lamaHari: lamaHari, melewatiBatas: melewatiBatas,
    boleh: boleh, statusBerikutnya: statusBerikutnya, tglSelesaiUntuk: tglSelesaiUntuk, ubahStatus: ubahStatus,
    validasi: validasi, cocok: cocok, saring: saring, urutkanPrioritas: urutkanPrioritas,
    hitung: hitung, rataRataSelesai: rataRataSelesai, perKategori: perKategori
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = global.Keluhan;
})(typeof window !== 'undefined' ? window : globalThis);
