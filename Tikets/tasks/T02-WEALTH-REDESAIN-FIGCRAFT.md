# T02 — Wealth Redesign (FigCraft `02 - Wealth` & Modal Add Category)

## Tujuan
Menyelaraskan halaman `/wealth` dan modal tambah kategori kekayaan dengan desain FigCraft **`02 - Wealth` (`node id: 785`)** dan **`Component / Modal - Add Wealth Category` (`node id: 1545`)**.

## File Target
- `src/routes/(app)/(user)/wealth/+page.svelte`
- `src/lib/components/DonutChart.svelte` (bergantung pada **T04**)
- `src/lib/components/LineChart.svelte`
- `src/lib/components/Modal.svelte`

## Spesifikasi Desain & Fitur
1. **Header**:
   - Title: `Wealth`
   - Subtitle: `Net worth breakdown, asset categories & monthly snapshots`
   - Primary CTA (`--accent`): `+ Add category`
2. **Top KPI Strip**:
   - `Total net worth` + delta bulanan
   - `Gross assets`
   - `Total liabilities`
   - `Emergency runway` (dalam bulan)
3. **Charts Row**:
   - **Wealth allocation** card (kiri): menggunakan `DonutChart.svelte` hasil **T04** dengan segmen rounded-cap dan total terpusat.
   - **Monthly net worth trend** card (kanan): line chart snapshot bulanan + tombol `+ Record snapshot`.
4. **Asset & Liability Categories**:
   - Pengelompokan kategori (`Cash / Bank`, `Investment`, `Property`, `Liability`, `Other`) dengan badge warna netral/semantik, nilai saldo, dan tombol edit/hapus yang bersih.
5. **Modal — Add Wealth Category (`1545`)**:
   - Title: `Add wealth category`
   - Field `Category name` (placeholder: `BCA Checking Account`)
   - Pill selector `Asset type`: `Cash / Bank`, `Investment`, `Property`, `Liability`, `Other`
   - Field `Initial amount (IDR)` dengan format pemisah ribuan
   - Footer: `Cancel` & `Save category` (`--accent`)

## Kriteria Selesai (Acceptance Criteria)
- [ ] Tampilan `/wealth` sesuai dengan FigCraft `02 - Wealth`.
- [ ] Modal `Add wealth category` berfungsi penuh dengan validasi input dan teks berbahasa Inggris.
- [ ] Tidak ada hardcode warna hijau lama; seluruh highlight aktif memakai `var(--accent)`.
