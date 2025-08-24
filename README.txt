# GroTrack — Household Groceries & Usage Tracker

**Last build:** 2025-08-24 15:42:52.744589

## Cara Pakai (Lokal)
1. Ekstrak ZIP ini, buka `index.html` di browser (Chrome/Firefox/Edge di HP/PC).
2. Buka menu **Pengaturan**, isi **GAS WebApp URL** setelah Anda deploy Apps Script (lihat bagian di bawah).
3. Mulai dari menu **Produk** (tambah master) atau langsung **Belanja** → scan / tambah manual.
4. Catat **Pemakaian**. Cek **Persediaan** untuk sisa stok (FIFO).
5. **Laporan** → Export Excel (.xlsx).
6. **Sinkronisasi** → Push/Pull/Sinkron penuh.

> Semua tabel di page menggunakan **nowrap** dan dapat di-scroll horizontal pada HP.

### Barcode
- Gunakan tombol **Scan** (kamera belakang). Jika tidak ada barcode, isi nama produk (SKU akan dibuat otomatis).

### Navbar Auto Hide
- Saat memilih menu di mobile, navbar akan otomatis **collapse** (auto hide).

## Deploy Google Apps Script (GAS)
1. Buat Google Sheet baru dengan tabs: **Products, Categories, Stores, Purchases, PurchaseItems, Usages, Adjustments**.
   - Baris pertama tiap sheet isi header sesuai field yang dipakai (lihat data export atau Code.gs).
2. Di Google Drive → **New** → **Google Apps Script**. Tempel isi `GAS/Code.gs`.
3. Ganti project setting agar terhubung ke Sheet tersebut (buka langsung dari Sheet: Extensions → Apps Script).
4. Deploy: **Deploy** → **New deployment** → **Web app** → Execute as **Me**, Who has access: **Anyone with the link**.
5. Salin **Web app URL**, masukkan ke Pengaturan aplikasi di `index.html` (GAS WebApp URL). **Jangan** tambahkan slash di akhir.

## Catatan
- Aplikasi ini offline-first (LocalStorage). Library dari CDN (Bootstrap, ZXing, SheetJS) butuh internet saat pertama kali dibuka.
- Ingin full offline? Tambahkan Service Worker untuk cache asset CDN.

Selamat mencoba!
