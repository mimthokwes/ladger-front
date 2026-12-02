# T06 — Document Vault Redesign (Card Grid, Menu Titik Tiga, Delete Password, Upload + Description)

## Tujuan
Meredesain halaman `/documents` agar sesuai dengan desain final FigCraft **`04 - Document Vault` (`node id: 787`)**, **`Component / Modal - Delete Document (Password)` (`2572`)**, dan **`Component / Modal - Upload Document & Photo` (`2589`)**.

## File Target
- `src/routes/(app)/(user)/documents/+page.svelte`
- `src/lib/components/ConfirmDeleteModal.svelte` (atau modal khusus password delete)
- `src/lib/api.ts` (cek tipe payload upload/list dokumen)

## Spesifikasi Desain & Fitur
1. **Halaman Document Vault (`787`) — Bukan Format Column/Table**:
   - **Header**: Title `Document Vault` + badge `AES-256-GCM`, subtitle `End-to-end encrypted file archive with password-protected deletion`, Search input (`Search file name or category...`), CTA button `+ Upload document` (`--accent`).
   - **Vault Summary & Filter Bar**: `TOTAL FILES`, `VAULT STORAGE` progress bar, pill warning `2 expiring within 30 days (H-30)`, dan filter tabs (`All`, `Financial`, `Investment`, `Personal`, `Other`).
   - **3-Column File Archive Card Grid** (bukan tabel/kolom):
     - Setiap card memiliki:
       - Top accent stripe (berdasarkan kategori / status expiry).
       - Baris atas: Format badge (`PDF` / `JPG` / `PNG`) + Category pill (`FINANCIAL`, `INVESTMENT`, `PERSONAL`, `OTHER`) + **Tombol titik tiga (`⋮`)** di kanan atas.
       - Nama dokumen (`Annual Tax Return 2025 & Slip`) + ringkasan deskripsi opsional (jika ada).
       - Metadata: ukuran file & tanggal upload (`2.4 MB · Uploaded Dec 02, 2026`).
       - Footer card: `AES-256 Encrypted` + status expiry (`Valid` / `H-18` / `H-27`).
   - **Dropdown Menu Titik Tiga (`⋮`)**:
     - Klik `⋮` memunculkan popover menu dengan 2 aksi:
       - `Share` (membuka link/opsi share terenkripsi)
       - `Delete` (warna merah `#EF4444`, memicu modal konfirmasi password)
   - **Bottom Card**: `Vault Summary & Expiry Radar` (persentase kategori + daftar dokumen yang mendekati kedaluwarsa).
2. **Modal — Delete Document with Password (`2572`)**:
   - Title: `Delete document?`
   - Pesan konfirmasi: `Are you sure you want to permanently delete this document? This action cannot be undone.`
   - Box target dokumen (nama file + metadata).
   - Input password: `Enter password to confirm` (wajib diisi sebelum tombol `Delete Permanently` aktif / dikirim ke backend untuk verifikasi).
   - Footer: `Cancel` & `Delete Permanently` (merah).
3. **Modal — Upload Document & Photo (`2589`)**:
   - Title: `Upload document / photo`
   - Dropzone seret & lepas mendukung **foto & dokumen** (`JPG, PNG, WEBP, or PDF · Max 10 MB · AES-256-GCM`) + preview status file terpilih (`✓ driver-license-2026.jpg · 840 KB · Ready to encrypt`).
   - Field `Document / photo title`
   - Pill selector `Category` (`Finance`, `Investment`, `Personal`, `Other`)
   - **Field baru `Description (optional)`**: textarea (`64px+`) dengan placeholder `Add a short note about this document (e.g., renewal info, policy number, or where the original is stored)...`
   - Field `Expiry date (optional — for Expiry Radar)` dengan `DatePicker`
   - Footer: `Cancel` & `Encrypt & Upload` (`--accent`)

## Catatan / Potensi Gap Backend
- Periksa apakah endpoint upload & delete dokumen di `backend-ledger-rs` sudah menerima field `description` dan parameter `password` saat delete. Jika backend belum mendukung `description` atau verifikasi password delete, catat di `Tikets/checklist.md` dan siapkan fallback UI/error handling yang jelas.

## Kriteria Selesai (Acceptance Criteria)
- [ ] Layout tabel/kolom lama diganti penuh menjadi grid card berkas seperti FigCraft `04 - Document Vault`.
- [ ] Klik `⋮` membuka menu `Share` & `Delete`, dan klik `Delete` membuka modal konfirmasi + input password.
- [ ] Modal upload mendukung file foto (`JPG/PNG/WEBP`) & `PDF` serta memiliki field `Description (optional)`.
