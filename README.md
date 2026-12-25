# RETAIL PRO POS — Starter MVP

Aplikasi kasir web responsif yang dapat dipasang sebagai PWA di Android. Versi ini merupakan fondasi awal yang berjalan di browser dan menyimpan data secara lokal.

## Fitur yang sudah tersedia
- Katalog produk, SKU/barcode, harga modal/jual, dan stok.
- Keranjang, diskon nominal, pembayaran tunai/transfer/kartu/QRIS.
- Validasi stok dan pengurangan stok setelah transaksi.
- Riwayat transaksi, ringkasan omzet dan estimasi laba kotor.
- Struk cetak melalui dialog print browser.
- Ekspor transaksi CSV, backup dan restore JSON.
- Cache aplikasi agar antarmuka dapat dibuka offline setelah kunjungan online pertama.

## Menjalankan dari HP Android
1. Buat repository GitHub bernama `retail-pro-pos`.
2. Unggah seluruh isi folder ini ke repository (bukan folder ZIP-nya).
3. Aktifkan GitHub Pages: Settings → Pages → Deploy from a branch → `main` → `/ (root)`.
4. Buka URL Pages dari Chrome Android saat online. Pilih menu ⋮ → **Tambahkan ke layar utama** / **Install app**.
5. Buka aplikasi sekali saat online agar file inti tersimpan untuk penggunaan offline.

Alternatif: deploy folder ini ke layanan static hosting yang mendukung HTTPS. Service worker/PWA membutuhkan HTTPS (atau localhost).

## Penting: batas versi awal
- Data transaksi tersimpan di localStorage browser pada satu perangkat/browser. Hapus data browser dapat menghapus data aplikasi; lakukan backup berkala.
- Offline di versi ini berarti transaksi tersimpan lokal. **Belum ada sinkronisasi cloud antarperangkat/cabang**, akun pengguna, server database, atau isolasi data SaaS.
- Belum ada integrasi printer thermal khusus, payment gateway, sinkronisasi stok multi-kasir, audit server, pajak kompleks, retur, pembelian/pemasok, dan AI prediktif.
- Jangan gunakan untuk operasional bisnis kritis atau banyak kasir sebelum backend, autentikasi, backup server, pengujian keamanan, dan sinkronisasi konflik dibangun serta diuji.

## Tahap pengembangan berikutnya
1. API backend + PostgreSQL dan autentikasi.
2. Tenant/company, cabang, gudang, peran dan hak akses.
3. Antrian transaksi offline dengan ID unik, idempotensi, dan sinkronisasi dua arah.
4. Audit log, backup otomatis, retur, pembelian, kas, pajak, dan laporan akuntansi.
5. Pengujian perangkat Android, barcode scanner, dan printer thermal.

## Keamanan
Jangan menyimpan kata sandi, data kartu, atau informasi sensitif pelanggan pada versi lokal ini. Buat backup data dan simpan di lokasi aman.

\n## Pembaruan Tahap 2 (POS)\n- Pemindaian barcode keyboard-wedge: fokus pada kolom pencarian, pindai kode, lalu akhiri dengan Enter; produk dengan SKU/barcode cocok otomatis masuk keranjang.\n- Tahan transaksi dan lanjutkan kembali transaksi yang tersimpan di perangkat yang sama. Data transaksi tertahan ikut backup/restore.\n- Pembaruan ini tetap memakai localStorage; fitur tahan transaksi belum tersinkron antarperangkat.\n- Pembayaran non-tunai pada versi ini BELUM diverifikasi otomatis. Jangan anggap QRIS/transfer lunas hanya dari pilihan metode pembayaran. Integrasi payment gateway membutuhkan backend aman dan webhook terverifikasi.\n
## Pembaruan Tahap 3 — Produk & Persediaan (lokal)
- Data produk memiliki kategori, satuan, stok minimum, dan tanggal kedaluwarsa opsional.
- Ringkasan inventaris: jumlah produk, stok menipis, stok habis, dan estimasi nilai persediaan berdasarkan harga modal.
- Filter kategori dan pencarian nama/SKU/kategori.
- Pencatatan stok masuk, stok keluar, dan stok opname (jumlah fisik aktual).
- Riwayat pergerakan stok untuk stok awal, penyesuaian, penjualan, masuk, keluar, dan opname.
- Backup/restore JSON menyertakan riwayat pergerakan stok.
- Produk lama tetap dimigrasikan dengan kategori "Umum", satuan "pcs", dan stok minimum 5.

**Batas penting:** fitur Tahap 3 ini masih menyimpan data di localStorage satu browser/perangkat. Ini bukan stok multi-cabang cloud. Jangan menganggap catatan stok dari beberapa perangkat otomatis bergabung. Untuk operasi multi-cabang dibutuhkan backend, database pusat, akun dan hak akses, serta audit server.
