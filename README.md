# ✨ Ladger Frontend — Web Application

Aplikasi web modern untuk **Ladger — Personal Wealth & Life Assistant**, dibangun menggunakan **React 19, Vite, TailwindCSS v4, TanStack Query (v5), Recharts, dan Lenis Smooth Scroll**.

---

## 💎 Fitur Utama & Halaman Aplikasi

### 1. 📊 Central Dashboard (`/dashboard`)
* **Live Financial & Health Stat Cards**:
  * **Net Worth Real-Time**: Kalkulasi total nilai bersih aset keuangan.
  * **Liquid Cash**: Saldo kas dan rekening bank aktif siap pakai.
  * **Investasi & Portofolio**: Jumlah instrumen saham, crypto, dan aset aktif.
  * **Skor Kesehatan & BMI**: Indikator status fisik (BMI, berat badan, status ideal) yang terhubung langsung ke modul Health.
* **Portfolio Allocation Donut**: Visualisasi proporsi distribusi aset berdasarkan kategori (*Kas, Investasi, Properti, Piutang*).
* **Unified Activity Timeline**: Linimasa terpadu mencakup transaksi investasi, unggahan dokumen vault, rekam snapshot bulanan, hingga pencatatan log timbangan berat badan.
* **Net Worth Trend Chart**: Grafik interaktif perkembangan kekayaan dari rekam jejak snapshot bulanan.
* **Quick Access Navigation**: Pintasan cepat ke seluruh pilar platform.

### 2. 🏦 Wealth Management (`/wealth`)
* **Kategori Aset & Liabilitas**: Pengelompokan kas, rekening bank, tabungan, aset riil, dan utang/kewajiban pembayaran.
* **Instant Amount Update**: Pembaruan saldo kategori secara cepat tanpa reload halaman.
* **Monthly Historical Snapshots**: Rekam posisi saldo kekayaan untuk melihat pertumbuhan portofolio dari waktu ke waktu.
* **Rasio Kesehatan Finansial**: Perbandingan kas likuid vs total liabilitas.

### 3. 📈 Investment Portfolio (`/investment`)
* **Multi-Asset Tracker**: Pelacakan Saham Indonesia (IDX), Saham AS, Cryptocurrency, Reksadana, dan Logam Mulia (Emas).
* **Integrasi Live Market Yahoo Finance**: Harga pasar, valuasi portofolio, dan pergerakan persentase harian otomatis terupdate.
* **Manajemen Transaksi Beli/Jual**: Pencatatan histori *Buy/Sell*, *average buy price*, dan perhitungan estimasi keuntungan (*gain/loss*).
* **Alokasi Investasi**: Grafik komposisi portofolio berdasarkan bobot modal.

### 4. 💱 Live Market Ticker & Unified Search
* **Market Marquee**: Ticker berjalan menampilkan harga instrumen utama (IHSG, BBCA, BBRI, BTC, ETH, Gold, USD/IDR).
* **Unified Asset Search Drawer**: Pencarian instrumen pasar modal secara instan dengan *real-time quote preview*.

### 5. 🗄️ Secure Document Vault (`/documents`)
* **Pengarsipan Berkas Digital**: Manajemen dokumen penting berlabel kategori (*Financial, Personal, Investment, Other*).
* **Statistik Vault Otomatis**:
  * Total berkas dan kategori aktif.
  * Total ruang penyimpanan terpakai (*auto-format* KB/MB).
  * Persentase arsip finansial prioritas.
  * **Unggahan Terakhir (Last Upload)**: Perhitungan waktu relatif presisi (*"Baru saja"*, *"2j lalu"*, *"3 hari lalu"*) dari tanggal dokumen paling mutakhir.
* **Fitur Berbagi Terintegrasi**: Menggunakan **Native Web Share API** untuk membagikan file langsung ke aplikasi smartphone / desktop, dilengkapi *fallback modal*.
* **Direct Download & Safe Deletion**: Pengunduhan instan dan modal konfirmasi penghapusan berkas permanen.

### 6. 🩺 Health Tracker & Habits (`/health`)
* **Dynamic BMI Evaluation**:
  * Kalkulasi indeks massa tubuh otomatis dari data tinggi dan berat badan.
  * Penentuan kategori medis (*Kurus, Normal/Ideal, Kelebihan Berat, Obesitas*).
  * Rekomendasi rentang berat badan ideal dalam satuan kilogram.
* **Riwayat Timbangan & Tren**: Grafik histori berat badan dengan indikator perubahan bobot (*delta kg vs pengukuran sebelumnya*).
* **Birthday Greeting Banner**: Deteksi ulang tahun hari ini dengan ucapan personal, atau hitung mundur hari menuju ulang tahun berikutnya.
* **Kewajiban & Rutinitas Sehat**: Checklist kebiasaan harian/mingguan (olahraga, minum obat, pemeriksaan medis) dengan persentase pemenuhan target.

### 7. 🛡️ Admin Portal & User Management (`/admin`)
* **Role-Based Dynamic Access**: Portal khusus yang hanya dapat diakses oleh akun dengan role `admin`, otomatis diarahkan ke `/admin` saat login.
* **Manajemen & Monitoring Pengguna**: Daftar seluruh pengguna terdaftar, pencarian instan nama/email, serta indikator jumlah aset, dokumen, dan log kesehatan setiap user.
* **Kontrol Akun & Reset Password**: Modal admin untuk mengganti role pengguna (*user* ↔ *admin*) dan mereset password pengguna.
* **One-Click Database Backup (.json)**: Unduhan langsung seluruh salinan data platform Ladger ke format JSON untuk pemeliharaan & arsip offline.
* **System Health Monitor**: Pantauan status enkripsi vault AES-256-GCM, cookie HTTP-Only, memory runtime, dan waktu aktif server.

### 8. 🌐 Premium Showcase Landing Page (`/`)
* **Halaman Depan Publik Interaktif**: Menampilkan demo live nilai kekayaan, ticker saham/crypto live, dan simulasi Privacy Mode.
* **Penjelasan Keamanan & Privasi Transparan**: Komparasi arsitektur Cloudflare Tunnel, Zero Open Ports, dan AES-256-GCM Server-Side Vault.
* **Eksplorasi Modul Interaktif**: Tab interaktif untuk melihat kapabilitas modul Finansial, Investasi, Vault, Kesehatan, dan Admin.
* **Auto-Direct Cerdas**: Jika pengguna sudah memiliki sesi login aktif, membuka URL `/` otomatis mengarahkan ke `/dashboard` (atau `/admin` untuk akun administrator).

### 9. 🚀 Interactive Onboarding Product Tour
* **Panduan Pengenalan Multi-Langkah**: Muncul otomatis untuk pengguna baru yang baru saja mendaftar untuk memperkenalkan setiap fitur utama secara visual.
* **Dukungan Akses Ulang**: Pengguna dapat membuka kembali tour panduan kapan saja melalui tombol di halaman Settings (`/settings`).

### 10. 🔒 Privacy Mode & Navigasi Responsif
* **Sembunyikan Nominal (Privacy Mode)**: Menyembunyikan seluruh nominal uang (`Rp ****` / `$ ****`) untuk keamanan saat membuka aplikasi di ruang publik.
* **Lenis Smooth Scroll**: Pengalaman navigasi scrolling yang sangat halus (*buttery smooth*) di seluruh halaman.
* **Dual Responsive Layout**: Sidebar desktop elegan dengan *tooltips* dan *bottom navigation bar* yang nyaman untuk penggunaan smartphone.

---

## 🛠️ Tech Stack & Library

* **Framework & UI**: React 19, TypeScript, Vite
* **Styling**: TailwindCSS (v4), Lucide React Icons
* **Data Fetching & State**: TanStack React Query (v5), Axios, Zustand
* **Smooth Scrolling**: Lenis (`lenis` & `lenis/react`)
* **Data Visualization**: Recharts (Donut Chart, Line Chart)
* **Form & Validation**: React Hook Form, Zod
* **Notifications**: Sonner / Custom Toast System

---

## 🎨 Design System & Color Palette

Antarmuka dirancang dengan estetika **Dark Luxury & Warm Minimalist**:

* **Background**: `#0d0a08` & `#14100a`
* **Card Background**: `#1c1710`
* **Border Lines**: `#2b2119`
* **Primary Accent (Gold/Amber)**: `#e8a33d`
* **Secondary Accent (Emerald/Teal)**: `#5fae9d`
* **Typography**: `#f0c896` (Headers) & `#a89a8a` (Body/Subtitles)

---

## ⚙️ Konfigurasi Environment (`.env`)

Buat file `.env` di folder `frontend-ledger/`:

```env
VITE_API_URL=http://localhost:5000/api
```

---

## 💻 Panduan Menjalankan

### 1. Instalasi Dependensi
```bash
cd frontend-ledger
npm install
```

### 2. Menjalankan Server Development
```bash
npm run dev
```
Aplikasi akan berjalan di `http://localhost:5173`.

### 3. Build untuk Production
```bash
npm run build
```

### 4. Preview Production Build
```bash
npm run preview
```
