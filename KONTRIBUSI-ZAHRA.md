# Kontribusi Zahra Ayu Azhari (NPM 25312123)

Bagian yang saya kerjakan pada proyek KosKu: **halaman login, halaman penghuni (penyewa), dan halaman pembayaran**. Seluruh riwayat perubahan dapat dilihat pada tab *Commits* repositori ini dengan penulis "Zahra Ayu Azhari".

## 1. Halaman login
| Perubahan | File |
|---|---|
| Merapikan tata letak, kolom email dan password, tombol masuk, tombol lihat password, kotak akun simulasi, dan tampilan pesan login salah | `css/auth.css` |
| Validasi format email dan penguncian form 30 detik setelah 3 kali salah password | `js/login.js` |
| Pesan kesalahan muncul di bawah kolom yang bermasalah | `js/login.js`, `css/auth.css` |

## 2. Halaman penghuni (penyewa)
| Perubahan | File |
|---|---|
| Merapikan tampilan halaman, tabel, tombol tambah, formulir tambah dan edit, konfirmasi hapus, dan tampilan informasi | `css/zahra.css`, `pages/penghuni.html` |
| Validasi nama (minimal 3 huruf, tidak kembar) dan No. HP (08 diikuti 8-12 angka) | `js/pages/penghuni.js` |
| Pilihan pengurutan data (urutan input, nama A-Z, nama Z-A, nomor kamar) | `js/pages/penghuni-extra.js`, `pages/penghuni.html` |

## 3. Halaman pembayaran
| Perubahan | File |
|---|---|
| Merapikan tampilan halaman, tabel, warna status, dan formulir | `css/zahra.css`, `pages/pembayaran.html` |
| Filter status dan ekspor data ke CSV | `js/pages/pembayaran-extra.js` |
| Tombol cepat "Tandai Lunas" dengan konfirmasi | `js/pages/pembayaran-extra.js`, `css/zahra.css` |
| Ringkasan pemasukan per metode pembayaran | `js/pages/pembayaran-extra.js`, `css/zahra.css` |
| Mencegah pembayaran ganda pada penyewaan dan periode yang sama | `js/pages/pembayaran.js` |
| Peringatan jika jumlah bayar berbeda dari harga kamar | `js/pages/pembayaran.js` |

## 4. Tampilan di HP
Aturan tampilan layar kecil untuk halaman penghuni dan pembayaran ada di `css/zahra.css`.

## Catatan
- Aplikasi ini simulasi tanpa backend: data disimpan di `localStorage` dan akun login ditulis di `js/auth.js`. Untuk penggunaan nyata, autentikasi dan penyimpanan data harus dipindahkan ke server.
- Sebagian pengerjaan dibantu AI (Claude). Saya meninjau, mencoba, dan bertanggung jawab atas perubahan yang saya kirim.
