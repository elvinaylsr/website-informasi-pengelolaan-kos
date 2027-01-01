/* Penyimpanan sementara (localStorage) + data awal.
   Semua akses data lewat objek DB, sehingga nanti mudah diganti dengan fetch() ke API/MySQL. */
(function () {
  'use strict';
  const PREFIX = 'kosku_';
  const fmt = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

  const seed = {
    /* Data kos sengaja kosong: diisi sendiri oleh pemilik lewat halaman masing-masing. */
    kamar: [],
    penghuni: [],
    sewa: [],
    bayar: [],
    profil: { nama: 'Kos Melati', alamat: 'Jl. Teuku Umar No. 12, Bandar Lampung', deskripsi: 'Kos nyaman dan bersih, dekat kampus dan pusat kota. Tersedia parkir motor dan WiFi.', foto: '' },
    akun: { nama: 'Budi Santoso', email: 'budi@email.com', hp: '081200000000', password: '' }
  };

  const DB = {
    get(key) {
      try { const v = localStorage.getItem(PREFIX + key); if (v) return JSON.parse(v); } catch (e) { /* abaikan */ }
      const d = JSON.parse(JSON.stringify(seed[key]));
      DB.set(key, d);
      return d;
    },
    set(key, val) { try { localStorage.setItem(PREFIX + key, JSON.stringify(val)); return true; } catch (e) { return false; } },
    nextId: list => list.reduce((m, x) => Math.max(m, x.id), 0) + 1,
    reset() { Object.keys(seed).forEach(k => { try { localStorage.removeItem(PREFIX + k); } catch (e) { /* abaikan */ } }); }
  };
  window.DB = DB;
})();