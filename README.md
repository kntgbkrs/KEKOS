# KEKOS

Tampilan aplikasi pengelolaan kos. HTML, CSS, dan JavaScript biasa, tanpa proses build.

Data dan login dilayani Google Apps Script. Alamatnya diisi di `js/config.js`. Repositori ini tidak memuat sandi, kunci, atau data penghuni.

| Berkas | Isi |
|---|---|
| `js/config.js` | Alamat Web App Apps Script |
| `js/inti.js` | Data di memori, sinkronisasi, hitungan tagihan dan laporan |
| `js/ui.js` | Komponen, formulir, modal, grafik |
| `js/halaman-operasional.js` | Dashboard, Kamar, Penghuni, Sewa, Tagihan |
| `js/halaman-kontrol.js` | Properti, Pengeluaran, Laporan, Tugas, Staf, Pengaturan |
| `js/kalender.js` | Pemilih rentang tanggal di Laporan |
| `js/berkas.js` | Unduhan Excel, PDF, dan gambar kuitansi |
| `js/app.js` | Menu, login, kejadian |

Setelah mengubah berkas CSS atau JS, naikkan angka `?v=` di `index.html` supaya browser pengguna mengambil versi baru.
