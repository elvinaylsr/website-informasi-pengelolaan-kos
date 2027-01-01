/* Cadangan data KosKu: membuat isi berkas cadangan (JSON), memeriksa berkas sebelum dipulihkan, lalu menerapkannya.
   Semua fungsi tidak menyentuh tampilan; penyimpanan diberikan dari luar sehingga mudah diuji. */
(function (global) {
  'use strict';
  const APLIKASI = 'KosKu', VERSI = 1, MAKS_MASALAH = 8;
  const DAFTAR = ['kamar', 'penghuni', 'sewa', 'bayar', 'keluhan']; /* berupa daftar data */
  const TUNGGAL = ['profil', 'akun'];                                 /* berupa satu objek */
  const KUNCI = DAFTAR.concat(TUNGGAL);
  const objek = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const salin = v => v === undefined ? undefined : JSON.parse(JSON.stringify(v));

  /* ambil = fungsi yang membaca data per kunci (misalnya DB.get), waktu = teks tanggal dan jam pembuatan.
     Password akun sengaja tidak ikut dicadangkan supaya berkas aman dibagikan. */
  function bangun(ambil, waktu) {
    const data = {};
    KUNCI.forEach(k => { data[k] = salin(ambil(k)); });
    if (objek(data.akun)) data.akun.password = '';
    return { aplikasi: APLIKASI, versi: VERSI, dibuat: waktu, data: data };
  }

  /* Memeriksa struktur berkas dan keterkaitan antardata (misalnya pembayaran harus menunjuk ke sewa yang ada).
     Hasil: { ok, masalah } dengan paling banyak MAKS_MASALAH pesan. */
  function periksa(berkas) {
    const masalah = [], tambah = m => { if (masalah.length < MAKS_MASALAH) masalah.push(m); };
    if (!objek(berkas)) return { ok: false, masalah: ['Isi berkas bukan data cadangan KosKu'] };
    if (berkas.aplikasi !== APLIKASI) return { ok: false, masalah: ['Berkas ini bukan cadangan KosKu'] };
    if (berkas.versi !== VERSI) return { ok: false, masalah: ['Versi cadangan ' + berkas.versi + ' tidak didukung (yang didukung: versi ' + VERSI + ')'] };
    if (!objek(berkas.data)) return { ok: false, masalah: ['Berkas tidak berisi bagian data'] };

    const d = berkas.data, id = {};
    DAFTAR.forEach(k => {
      if (!Array.isArray(d[k])) { tambah('Data "' + k + '" harus berupa daftar'); return; }
      const ada = new Set();
      d[k].forEach((r, i) => {
        if (!objek(r) || !Number.isInteger(r.id) || r.id < 1) { tambah('Data "' + k + '" urutan ke-' + (i + 1) + ' tidak punya id yang benar'); return; }
        if (ada.has(r.id)) tambah('Data "' + k + '" memiliki id ganda: ' + r.id);
        ada.add(r.id);
      });
      id[k] = ada;
    });
    TUNGGAL.forEach(k => { if (!objek(d[k])) tambah('Data "' + k + '" harus berupa objek'); });

    /* Keterkaitan: kolom pada daftar tertentu harus menunjuk ke data yang ada. Kolom boleh kosong jika kosongOk. */
    const rujuk = (daftar, kolom, tujuan, kosongOk) => {
      if (!Array.isArray(d[daftar]) || !id[tujuan]) return;
      d[daftar].forEach(r => {
        if (!objek(r)) return;
        if (kosongOk && (r[kolom] === '' || r[kolom] == null)) return;
        if (!id[tujuan].has(r[kolom])) tambah('Data "' + daftar + '" id ' + r.id + ' menunjuk ke ' + tujuan + ' yang tidak ada');
      });
    };
    rujuk('penghuni', 'kamarId', 'kamar', true);
    rujuk('sewa', 'penghuniId', 'penghuni', false);
    rujuk('bayar', 'sewaId', 'sewa', false);
    rujuk('keluhan', 'penghuniId', 'penghuni', false);
    return { ok: masalah.length === 0, masalah: masalah };
  }

  /* Jumlah data per kunci, untuk ditampilkan sebelum pemulihan. */
  function ringkas(data) {
    const h = {};
    DAFTAR.forEach(k => { h[k] = Array.isArray(data && data[k]) ? data[k].length : 0; });
    return h;
  }

  const namaBerkas = tanggal => 'cadangan-kosku-' + tanggal + '.json';

  /* Memulihkan data. simpan(kunci, nilai) mengembalikan false jika gagal, ambil(kunci) membaca data saat ini.
     Jika ada yang gagal disimpan, data yang sudah diganti dikembalikan ke kondisi semula. Password akun saat ini dipertahankan. */
  function pulihkan(berkas, simpan, ambil) {
    const sebelum = {};
    KUNCI.forEach(k => { sebelum[k] = salin(ambil(k)); });
    const baru = salin(berkas.data);
    baru.akun.password = (sebelum.akun && sebelum.akun.password) || '';
    const selesai = [];
    for (let i = 0; i < KUNCI.length; i++) {
      const k = KUNCI[i];
      if (simpan(k, baru[k]) === false) {
        selesai.forEach(x => simpan(x, sebelum[x]));
        return { ok: false, pesan: 'Penyimpanan browser penuh atau diblokir, data lama dikembalikan' };
      }
      selesai.push(k);
    }
    return { ok: true };
  }

  global.Cadangan = { KUNCI: KUNCI, bangun: bangun, periksa: periksa, ringkas: ringkas, namaBerkas: namaBerkas, terapkan: pulihkan };
  if (typeof module !== 'undefined' && module.exports) module.exports = global.Cadangan;
})(typeof window !== 'undefined' ? window : globalThis);
