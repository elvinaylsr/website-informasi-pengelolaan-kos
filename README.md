# KosKu - Website Informasi Pengelolaan Kos

## Tentang KosKu

KosKu adalah website yang dipakai pemilik kos untuk mencatat dan memantau usaha kosnya. Data kamar, penghuni, masa sewa, dan pembayaran dikumpulkan di satu tempat, jadi pemilik tidak perlu lagi membuka beberapa catatan yang terpisah.

Untuk saat ini KosKu masih berupa simulasi tampilan (frontend) tanpa backend dan database. Semua data disimpan di browser, sehingga website bisa langsung dicoba tanpa instalasi apa pun.

## Latar Belakang

Banyak pemilik kos masih mencatat data secara manual, misalnya di buku tulis, di spreadsheet, atau lewat chat WhatsApp. Cara ini memang mudah dimulai, tapi makin merepotkan kalau jumlah kamar dan penghuninya bertambah:

- data penghuni, kamar, dan pembayaran tersebar di beberapa tempat
- sulit mengetahui kamar mana yang kosong dan siapa yang menempati kamar tertentu
- pembayaran yang belum masuk mudah terlewat, apalagi kalau tanggal jatuh tempo tiap penghuni berbeda
- membuat rekap pembayaran per bulan memakan waktu

Karena itu kami membuat KosKu sebagai alat bantu sederhana supaya pengelolaan kos lebih tertata dan tagihan yang terlambat bisa langsung terlihat.

## Fitur Utama

- **Login pemilik kos.** Ada validasi form, tombol lihat password, dan opsi "Ingat Saya" untuk menyimpan email di perangkat.
- **Dashboard.** Menampilkan jumlah kamar, kamar terisi dan kosong, persentase hunian, serta pembayaran terbaru.
- **Pengingat jatuh tempo.** Penghuni yang belum membayar ditandai merah kalau sudah terlambat dan kuning kalau jatuh tempo dalam 7 hari ke depan.
- **Data kamar.** Tambah, ubah, hapus, dan lihat detail kamar beserta harga, fasilitas, dan statusnya.
- **Data penghuni.** Simpan nama, nomor HP, pekerjaan, dan kamar yang ditempati. Daftarnya bisa diurutkan.
- **Penyewaan.** Catat tanggal masuk, lama sewa, tanggal berakhir, dan status sewa setiap penghuni.
- **Pembayaran.** Catat pembayaran, filter berdasarkan status, tandai transaksi menjadi lunas, dan ekspor ke file CSV yang bisa dibuka di Excel.
- **Profil kos dan pengaturan akun.** Atur nama, alamat, deskripsi, foto kos, data akun, dan password.
- **Halaman admin.** Ada halaman login admin yang terpisah dari pemilik kos.
- **Laporan keuangan.** Rekap pemasukan per bulan dan per tahun, grafik batang, ekspor CSV, dan cetak laporan.
- **Keluhan penghuni.** Catat kerusakan atau gangguan, atur prioritas, majukan status (Baru, Diproses, Selesai), filter, dan ekspor ke CSV. Keluhan yang melewati batas waktu ditandai.
- **Hunian per tipe kamar.** Di halaman Kamar ada ringkasan kamar terisi, kosong, dan perawatan per tipe, beserta pendapatan yang belum terisi.
- **Masa sewa.** Sewa yang segera atau sudah berakhir muncul di halaman Penyewaan dan dashboard, lengkap dengan tombol perpanjang dan selesaikan.
- **Kuitansi dengan terbilang.** Jumlah pembayaran pada kuitansi ikut ditulis dengan huruf, misalnya "Sembilan ratus ribu rupiah".
- **Cadangkan dan pulihkan data.** Seluruh data bisa diunduh sebagai berkas JSON dan dipulihkan lagi lewat menu Pengaturan.
- **Tampilan responsif.** Bisa dibuka dengan nyaman di HP maupun laptop.

## Teknologi

- HTML5
- CSS3 (tanpa framework)
- JavaScript (vanilla)
- localStorage dan sessionStorage untuk menyimpan data sementara

## Struktur Folder

```text
Website Kos/
├── index.html                  # Halaman login pemilik kos
├── dashboard.html              # Dashboard pemilik kos
├── KONTRIBUSI-ZAHRA.md         # Catatan kontribusi Zahra
├── admin/
│   ├── index.html              # Halaman utama admin
│   └── login.html              # Halaman login admin
├── pages/                      # Halaman pemilik kos
│   ├── kamar.html
│   ├── penghuni.html
│   ├── penyewaan.html
│   ├── pembayaran.html
│   ├── profil.html
│   └── pengaturan.html
├── css/
│   ├── style.css               # Gaya utama aplikasi
│   ├── auth.css                # Gaya halaman login
│   └── zahra.css               # Gaya tambahan
├── js/
│   ├── app.js                  # Fungsi bersama (sidebar, tabel CRUD, modal, format tanggal dan rupiah)
│   ├── auth.js                 # Login, logout, dan penjaga akses halaman
│   ├── login.js                # Logika halaman login
│   ├── admin.js                # Logika halaman admin
│   ├── data.js                 # Penyimpanan data (DB) dan data contoh
│   └── pages/
│       ├── dashboard.js        # Ringkasan dan pengingat jatuh tempo
│       ├── kamar.js
│       ├── penghuni.js
│       ├── penghuni-extra.js   # Pengurutan data penghuni
│       ├── sewa.js
│       ├── pembayaran.js
│       ├── pembayaran-extra.js # Filter status, tandai lunas, ekspor CSV
│       ├── profil.js
│       └── setting.js
├── assets/
│   └── img/
│       ├── logo.svg            # Logo KosKu
│       ├── kos-default.svg     # Gambar bawaan foto kos
│       └── login-visual.jpg    # Ilustrasi halaman login
└── Laporan Tahap 1/            # Dokumen laporan (PDF)
```

## Cara Menjalankan

1. Unduh atau clone repositori ini:
   ```bash
   git clone https://github.com/elvinaylsr/website-informasi-pengelolaan-kos.git
   ```
2. Buka folder proyek, lalu buka `index.html` di browser (Chrome, Edge, atau Firefox).
3. Masuk memakai akun simulasi. Daftarnya ada di bagian "Akun simulasi untuk pengujian" pada halaman login, dan tombol "Isi otomatis" akan mengisi form.

Kalau ada halaman yang tampil tidak semestinya, coba buka lewat server lokal, misalnya ekstensi Live Server di VS Code.

## Alur Penggunaan

1. Tambahkan data **kamar** lebih dulu.
2. Tambahkan **penghuni** dan pilih kamar yang ditempati.
3. Buat **penyewaan** untuk penghuni tersebut (tanggal masuk dan lama sewa).
4. Catat **pembayaran** untuk penyewaan itu.
5. Lihat **dashboard** untuk memantau hunian dan tagihan yang perlu perhatian.

## Pengujian Otomatis

Aturan perhitungan dan validasi dipisah dari tampilan sehingga bisa diuji tanpa server. Buka `tests/index.html` di browser, lalu semua tes di folder `tests/` dijalankan dan hasilnya ditampilkan di halaman. Tes mencakup validasi penghuni dan pembayaran, rekap keuangan, keluhan, hunian kamar, masa sewa, terbilang, dan cadangan data.

## Catatan

- Data hanya tersimpan di browser yang dipakai. Kalau data situs dihapus, datanya ikut hilang. Data contoh bisa dikembalikan lewat menu Pengaturan > Reset Data.
- Status login disimpan di sessionStorage dan hilang saat tab ditutup.
- Belum ada backend, jadi password dan keamanan akun belum berfungsi seperti aplikasi sungguhan.

## Tim Pembuat

Kelompok pengembang KosKu:

- Elvina Yulia Sari
- Zahra Ayu Azhari
