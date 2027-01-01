/* Tes untuk Cadangan. */
(function () {
  'use strict';
  const { uji, benar, sama } = Tes;
  const contoh = () => ({
    kamar: [{ id: 1, nomor: 'A1', tipe: 'Standar', harga: 900000, kondisi: 'Tersedia' }, { id: 2, nomor: 'A2', tipe: 'Standar', harga: 900000, kondisi: 'Tersedia' }],
    penghuni: [{ id: 1, nama: 'Rina', hp: '081234567801', pekerjaan: 'Mahasiswa', kamarId: 1 }, { id: 2, nama: 'Dimas', hp: '081234567802', pekerjaan: 'Guru', kamarId: '' }],
    sewa: [{ id: 1, penghuniId: 1, tglMasuk: '2026-07-01', durasi: 6, status: 'Aktif' }],
    bayar: [{ id: 1, sewaId: 1, tanggal: '2026-12-01', periode: '2026-12', jumlah: 900000, metode: 'Tunai', status: 'Lunas' }],
    keluhan: [{ id: 1, penghuniId: 1, judul: 'Lampu mati', kategori: 'Listrik', prioritas: 'Sedang', status: 'Baru', tanggal: '2026-12-30', tglSelesai: '', catatan: '' }],
    profil: { nama: 'Kos Melati', alamat: 'Jl. Contoh 1', deskripsi: '', foto: '' },
    akun: { nama: 'Budi', email: 'budi@email.com', hp: '0812', password: 'rahasia' }
  });
  const berkas = () => ({ aplikasi: 'KosKu', versi: 1, dibuat: '2026-12-31T08:00:00.000Z', data: contoh() });
  const salah = (ubah) => { const b = berkas(); ubah(b); return Cadangan.periksa(b); };

  /* Membuat cadangan */
  uji('cadangan: berkas memuat seluruh kunci data', () => { const b = Cadangan.bangun(k => contoh()[k], 'sekarang'); sama(Object.keys(b.data).sort().join(), Cadangan.KUNCI.slice().sort().join()); });
  uji('cadangan: berkas mencatat nama aplikasi, versi, dan waktu', () => { const b = Cadangan.bangun(k => contoh()[k], 'sekarang'); sama(b.aplikasi, 'KosKu'); sama(b.versi, 1); sama(b.dibuat, 'sekarang'); });
  uji('cadangan: password akun dikosongkan', () => sama(Cadangan.bangun(k => contoh()[k], 'x').data.akun.password, ''));
  uji('cadangan: data asli tidak berubah saat membuat cadangan', () => { const asli = contoh(); Cadangan.bangun(k => asli[k], 'x'); sama(asli.akun.password, 'rahasia'); });
  uji('cadangan: cadangan yang baru dibuat lolos pemeriksaan', () => sama(Cadangan.periksa(Cadangan.bangun(k => contoh()[k], 'x')).ok, true));

  /* Memeriksa berkas */
  uji('cadangan: berkas yang benar lolos pemeriksaan', () => sama(Cadangan.periksa(berkas()).ok, true));
  uji('cadangan: bukan objek ditolak', () => sama(Cadangan.periksa('teks').ok, false));
  uji('cadangan: null ditolak', () => sama(Cadangan.periksa(null).ok, false));
  uji('cadangan: berkas dari aplikasi lain ditolak', () => sama(salah(b => { b.aplikasi = 'Lain'; }).ok, false));
  uji('cadangan: versi yang tidak didukung ditolak', () => sama(salah(b => { b.versi = 2; }).ok, false));
  uji('cadangan: berkas tanpa bagian data ditolak', () => sama(salah(b => { delete b.data; }).ok, false));
  uji('cadangan: data yang bukan daftar ditolak', () => sama(salah(b => { b.data.kamar = {}; }).ok, false));
  uji('cadangan: data tanpa id ditolak', () => sama(salah(b => { delete b.data.kamar[0].id; }).ok, false));
  uji('cadangan: id ganda ditolak', () => sama(salah(b => { b.data.kamar[1].id = 1; }).ok, false));
  uji('cadangan: penghuni boleh belum punya kamar', () => sama(salah(b => { b.data.penghuni[0].kamarId = ''; }).ok, true));
  uji('cadangan: penghuni yang menunjuk kamar tidak ada ditolak', () => sama(salah(b => { b.data.penghuni[0].kamarId = 99; }).ok, false));
  uji('cadangan: sewa yang menunjuk penghuni tidak ada ditolak', () => sama(salah(b => { b.data.sewa[0].penghuniId = 99; }).ok, false));
  uji('cadangan: pembayaran yang menunjuk sewa tidak ada ditolak', () => sama(salah(b => { b.data.bayar[0].sewaId = 99; }).ok, false));
  uji('cadangan: keluhan yang menunjuk penghuni tidak ada ditolak', () => sama(salah(b => { b.data.keluhan[0].penghuniId = 99; }).ok, false));
  uji('cadangan: profil yang bukan objek ditolak', () => sama(salah(b => { b.data.profil = []; }).ok, false));
  uji('cadangan: pesan masalah dibatasi jumlahnya', () => sama(salah(b => { b.data.kamar = []; for (let i = 0; i < 30; i++) b.data.sewa.push({ id: i + 10, penghuniId: 99 }); }).masalah.length <= 8, true));
  uji('cadangan: pesan masalah menyebut data yang bermasalah', () => benar(salah(b => { b.data.bayar[0].sewaId = 99; }).masalah[0].indexOf('bayar') !== -1));

  /* Ringkasan dan nama berkas */
  uji('cadangan: ringkasan menghitung jumlah data per jenis', () => { const r = Cadangan.ringkas(contoh()); sama(r.kamar, 2); sama(r.penghuni, 2); sama(r.sewa, 1); sama(r.bayar, 1); sama(r.keluhan, 1); });
  uji('cadangan: ringkasan data kosong bernilai nol', () => sama(Cadangan.ringkas(null).kamar, 0));
  uji('cadangan: nama berkas memuat tanggal', () => sama(Cadangan.namaBerkas('2026-12-31'), 'cadangan-kosku-2026-12-31.json'));

  /* Memulihkan */
  const gudangPalsu = (awal, gagalPadaKunci) => {
    const isi = JSON.parse(JSON.stringify(awal));
    return { isi: isi, ambil: k => isi[k], simpan: (k, v) => { if (k === gagalPadaKunci) return false; isi[k] = JSON.parse(JSON.stringify(v)); return true; } };
  };
  uji('cadangan: pemulihan mengganti seluruh data', () => {
    const awal = contoh(); awal.kamar = [{ id: 7, nomor: 'Z9', tipe: 'VIP', harga: 1, kondisi: 'Tersedia' }];
    const g = gudangPalsu(awal), h = Cadangan.terapkan(berkas(), g.simpan, g.ambil);
    sama(h.ok, true); sama(g.isi.kamar.length, 2); sama(g.isi.kamar[0].nomor, 'A1');
  });
  uji('cadangan: pemulihan mempertahankan password akun yang sedang dipakai', () => {
    const awal = contoh(); awal.akun.password = 'baru123';
    const g = gudangPalsu(awal); Cadangan.terapkan(berkas(), g.simpan, g.ambil);
    sama(g.isi.akun.password, 'baru123');
  });
  uji('cadangan: pemulihan yang gagal mengembalikan data lama', () => {
    const awal = contoh(); awal.kamar = [{ id: 7, nomor: 'Z9', tipe: 'VIP', harga: 1, kondisi: 'Tersedia' }];
    const g = gudangPalsu(awal, 'bayar'), h = Cadangan.terapkan(berkas(), g.simpan, g.ambil);
    sama(h.ok, false); sama(g.isi.kamar[0].nomor, 'Z9'); benar(h.pesan.length > 0);
  });
})();
