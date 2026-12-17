/* Penyimpanan sementara (localStorage) + data dummy.
   Semua akses data lewat objek DB, sehingga nanti mudah diganti dengan fetch() ke API/MySQL. */
(function () {
  'use strict';
  const PREFIX = 'kosku_';
  const fmt = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const ago = n => { const d = new Date(); d.setDate(d.getDate() - n); return fmt(d); };

  const seed = {
    kamar: [
      { id: 1, nomor: 'A1', tipe: 'Standar', harga: 900000, fasilitas: 'Kasur, lemari, kipas angin', kondisi: 'Tersedia' },
      { id: 2, nomor: 'A2', tipe: 'Standar', harga: 900000, fasilitas: 'Kasur, lemari, kipas angin', kondisi: 'Tersedia' },
      { id: 3, nomor: 'B1', tipe: 'Deluxe', harga: 1300000, fasilitas: 'AC, kamar mandi dalam, kasur', kondisi: 'Tersedia' },
      { id: 4, nomor: 'B2', tipe: 'Deluxe', harga: 1300000, fasilitas: 'AC, kamar mandi dalam, kasur', kondisi: 'Tersedia' },
      { id: 5, nomor: 'C1', tipe: 'VIP', harga: 1800000, fasilitas: 'AC, water heater, TV, meja kerja', kondisi: 'Tersedia' },
      { id: 6, nomor: 'C2', tipe: 'Standar', harga: 950000, fasilitas: 'Kasur, lemari', kondisi: 'Perawatan' }
    ],
    penghuni: [
      { id: 1, nama: 'Rina Marlina', hp: '081234567801', pekerjaan: 'Mahasiswa', kamarId: 1 },
      { id: 2, nama: 'Dimas Pratama', hp: '081234567802', pekerjaan: 'Karyawan swasta', kamarId: 3 },
      { id: 3, nama: 'Sari Wulandari', hp: '081234567803', pekerjaan: 'Guru', kamarId: 2 },
      { id: 4, nama: 'Andi Saputra', hp: '081234567804', pekerjaan: 'Wiraswasta', kamarId: 4 }
    ],
    sewa: [
      { id: 1, penghuniId: 1, tglMasuk: ago(150), durasi: 12, status: 'Aktif' },
      { id: 2, penghuniId: 2, tglMasuk: ago(80), durasi: 6, status: 'Aktif' },
      { id: 3, penghuniId: 3, tglMasuk: ago(200), durasi: 12, status: 'Aktif' },
      { id: 4, penghuniId: 4, tglMasuk: ago(20), durasi: 3, status: 'Aktif' }
    ],
    bayar: [
      { id: 1, sewaId: 1, tanggal: ago(2), periode: ago(2).slice(0, 7), jumlah: 900000, metode: 'Transfer', status: 'Lunas' },
      { id: 2, sewaId: 2, tanggal: ago(3), periode: ago(3).slice(0, 7), jumlah: 1300000, metode: 'Tunai', status: 'Lunas' },
      { id: 3, sewaId: 3, tanggal: ago(35), periode: ago(35).slice(0, 7), jumlah: 900000, metode: 'Transfer', status: 'Lunas' },
      { id: 4, sewaId: 4, tanggal: ago(1), periode: ago(1).slice(0, 7), jumlah: 1300000, metode: 'E-Wallet', status: 'Belum Lunas' },
      { id: 5, sewaId: 1, tanggal: ago(32), periode: ago(32).slice(0, 7), jumlah: 900000, metode: 'Transfer', status: 'Lunas' }
    ],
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
