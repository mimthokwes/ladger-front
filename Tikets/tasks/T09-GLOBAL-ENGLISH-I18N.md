# T09 — Global English Localization & Copy Audit

## Tujuan
Memastikan **100% seluruh aplikasi `frontend-ledger-svelte`** menggunakan bahasa Inggris yang jelas, ringkas, dan konsisten dengan FigCraft (bukan campuran bahasa Indonesia & Inggris).

## Ruang Lingkup Audit
1. **Routes**:
   - `src/routes/+page.svelte` & `src/routes/auth/*` (Login, Register)
   - `src/routes/(app)/(user)/dashboard/+page.svelte`
   - `src/routes/(app)/(user)/wealth/+page.svelte`
   - `src/routes/(app)/(user)/investment/+page.svelte`
   - `src/routes/(app)/(user)/documents/+page.svelte`
   - `src/routes/(app)/(user)/health/+page.svelte`
   - `src/routes/(app)/settings/+page.svelte`
   - `src/routes/(app)/admin/+page.svelte`
2. **Shared Components & Utilities**:
   - `src/lib/components/*` (`AppShell.svelte`, `ConfirmDeleteModal.svelte`, `DatePicker.svelte`, `EmptyState.svelte`, `ToastContainer.svelte`, dll.)
   - `src/lib/errors.ts` (pesan error user-facing)
   - `src/lib/utils/format.ts` (format tanggal Inggris seperti `Dec 03, 2026`, label durasi `months`, `days`)
   - `src/lib/stores/toast.svelte.ts`

## Checklist Audit
- [ ] Tidak ada label navigasi, judul halaman, placeholder input, atau tombol dalam bahasa Indonesia (`Beranda`, `Kekayaan`, `Unggah`, `Batal`, `Simpan`, `Hapus`, `Hari ini`, dll.).
- [ ] Semua toast sukses/error memakai bahasa Inggris yang natural.
- [ ] Format tanggal konsisten (`en-US` / `Dec 03, 2026`).
- [ ] Jalankan `grep` terhadap kata kunci Indonesia umum di `src/` untuk memastikan tidak ada string yang terlewat.
- [ ] `npm run check` dan `npm run build` lulus 0 errors.
