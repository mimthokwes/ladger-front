# FigCraft Redesign & Feature Implementation Checklist (`frontend-ledger-svelte`)

> **Aturan Tracking**:
> 1. Setiap kali satu task (`T00`–`T09`) selesai dikerjakan dan diverifikasi (`npm run check` / `npm run build` / uji visual browser), ubah `[ ]` menjadi `[x]` beserta tanggal penyelesaiannya (`*(selesai YYYY-MM-DD)*`).
> 2. Perbarui bagian **Status, Catatan & Known Issues** pada setiap item jika masih ada bug, ketergantungan backend, atau bagian yang belum selesai agar progres selalu tercatat dengan jelas.
> 3. Referensi utama desain visual berada di **FigCraft** (Page 1: `01 - Home` s.d. `06 - Settings` + 7 standalone components).

---

## Ringkasan Target & Prinsip Desain
- **Target Codebase**: `/home/mimthokwes/coding/self-project/ladger-v0-dev/rewrite/frontend-ledger-svelte`
- **Design System**: Dark OLED surface (`#0B0D0E`, `#131618`, `#1A1E20`, border `#24292B`), tipografi `Inter`, single dynamic accent (`--accent`: Slime Green `#9CF82E` / Neon Blue `#00E5FF` / Royal Purple `#C084FC`), prinsip `/antislop-ui` (tanpa gradient AI generik, tanpa emoji warna-warni, icon monochrome line-only `lucide-svelte`).
- **Bahasa UI**: **100% English** di seluruh halaman, komponen modal, badge, chart label, toast, dan validasi.

---

## Daftar Task (`Tikets/tasks/`)

- [x] **T00** — [Beranda / Home Redesign (FigCraft `01 - Home`)](./tasks/T00-BERANDA-REDESAIN-FIGCRAFT.md) *(selesai 2026-12-03)*
  - *Status*: Selesai di `src/routes/(app)/(user)/dashboard/+page.svelte`.
  - *Catatan / Known Issues*: Hero Net Worth card (Gross Assets, Liabilities, Liquid Cash), 3 KPI cards, Net Worth Trend (`3M`/`6M`/`1Y`), Recent Transactions, Health & Habits, dan Document Vault sudah sesuai FigCraft `01 - Home`.
- [x] **T01** — [Beranda: Daily Financial Quote (30 Curated Quotes, Rotasi 1 Hari Sekali)](./tasks/T01-BERANDA-DAILY-QUOTE.md) *(selesai 2026-12-03)*
  - *Status*: Selesai di `src/lib/data/dailyQuotes.ts` + terintegrasi di `/dashboard`.
  - *Catatan / Known Issues*: Berisi 30 quote finansial ternama dengan rotasi deterministik 1 hari sekali (berubah setiap pergantian hari lokal).
- [x] **T02** — [Wealth Redesign (FigCraft `02 - Wealth` & Modal Add Category)](./tasks/T02-WEALTH-REDESAIN-FIGCRAFT.md) *(selesai 2026-12-03)*
  - *Status*: Selesai di `src/routes/(app)/(user)/wealth/+page.svelte`.
  - *Catatan / Known Issues*: Memakai `DonutChart.svelte` baru (`T04`), `LineChart.svelte` dinamis `--accent`, dan seluruh copy, label Payday Split, Snapshot Diff, Emergency Runway, serta modal `Add wealth category` sudah berbahasa Inggris.
- [x] **T03** — [Investment Portfolio Redesign (FigCraft `03 - Investment Portfolio` & Modals)](./tasks/T03-INVESTMENT-REDESAIN-FIGCRAFT.md) *(selesai 2026-12-03)*
  - *Status*: Selesai di `src/routes/(app)/(user)/investment/+page.svelte` & `src/lib/components/DatePicker.svelte`.
  - *Catatan / Known Issues*: Seluruh copy, KPI, treemap, asset type breakdown, modal `Add instrument`, `Record transaction`, dan `DatePicker` sudah berbahasa Inggris.
- [x] **T04** — [Pie / Donut Chart Redesign (`DonutChart.svelte`)](./tasks/T04-PIE-CHART-REDESAIN.md) *(selesai 2026-12-03)*
  - *Status*: Selesai di `src/lib/components/DonutChart.svelte`.
  - *Catatan / Known Issues*: Menggunakan SVG segmented ring dengan `stroke-linecap="round"`, gap bersih antar-segmen, inner ring hairline, hover highlight, dan segmen utama mengikuti `--accent`.
- [x] **T05** — [Kalkulator DCA (What-If Simulator) Redesign & Polish](./tasks/T05-KALKULATOR-DCA.md) *(selesai 2026-12-03)*
  - *Status*: Selesai di `src/routes/(app)/(user)/investment/+page.svelte`.
  - *Catatan / Known Issues*: Dilengkapi quick preset chips (`Rp 1M`, `Rp 2.5M`, `Rp 5M`, `Rp 10M`), breakdown bar Principal vs Compound Gain (`--accent`), dan seluruh copy berbahasa Inggris.
- [x] **T06** — [Document Vault Redesign (Card Grid, Menu Titik Tiga, Delete Password, Upload + Description)](./tasks/T06-DOCUMENTS-REDESAIN-FIGCRAFT.md) *(selesai 2026-12-03)*
  - *Status*: Selesai di `src/routes/(app)/(user)/documents/+page.svelte`.
  - *Catatan / Known Issues*: 3-col file archive card grid, menu `⋮` (`Download` / `Share` / `Delete`), modal konfirmasi password saat hapus, dan modal upload foto/dokumen dengan field `Description (optional)`. Endpoint `DELETE /documents/:id` di `backend-ledger-rs` (`src/modules/documents.rs`) sudah ditambahkan validasi `password` (`bcrypt::verify`).
- [x] **T07** — [Health Redesign (Progress Bars, BMI Zone, Habits & Health Notes)](./tasks/T07-HEALTH-REDESAIN-FIGCRAFT.md) *(selesai 2026-12-03)*
  - *Status*: Selesai di `src/routes/(app)/(user)/health/+page.svelte`.
  - *Catatan / Known Issues*: Kata "Vitals" sudah dihapus; dilengkapi Weight Progress bar, 4-zone BMI bar, Habit Consistency, Weight Trend Chart, Quick Log, Habits checklist, dan Health Notes.
- [x] **T08** — [Settings & Dynamic Theme Accent Color Picker (3 Pilihan Warna Ngejreng)](./tasks/T08-SETTINGS-ACCENT-COLOR-PICKER.md) *(selesai 2026-12-03)*
  - *Status*: Selesai di `src/lib/stores/settings.svelte.ts`, `src/lib/components/LineChart.svelte`, `src/lib/components/DonutChart.svelte`, dan `src/routes/(app)/settings/+page.svelte`.
  - *Catatan / Known Issues*: 3 tema tersedia (`Slime Green #9CF82E`, `Neon Blue #00E5FF`, `Royal Purple #C084FC`) dengan persistensi `localStorage` dan update live ke CSS variables & chart.
- [x] **T09** — [Global English Localization & Copy Audit](./tasks/T09-GLOBAL-ENGLISH-I18N.md) *(selesai 2026-12-03)*
  - *Status*: Selesai di seluruh routes (`+page.svelte`, `auth/*`, `dashboard`, `wealth`, `investment`, `documents`, `health`, `settings`, `admin`) dan shared components/utils (`AppShell`, `ConfirmDeleteModal`, `DatePicker`, `format.ts`, `errors.ts`).

---

## Log Perubahan & Bug Tracker
| Tanggal | Task | Status | Catatan / Bug yang Ditemukan |
|---|---|---|---|
| 2026-12-03 | Setup `Tikets/` | Selesai | Seluruh rundown `T00`–`T09` dibuat berdasarkan desain final FigCraft. |
| 2026-12-03 | T00, T01, T04, T06, T07, T08 | Selesai | Diimplementasikan di `frontend-ledger-svelte`. Bug `toast.info` pada `documents/+page.svelte` diperbaiki ke `toast.error`. |
| 2026-12-03 | T02, T03, T05, T09 | Selesai | Seluruh halaman `wealth`, `investment`, Kalkulator DCA (plus quick presets), `auth/*`, `admin`, dan landing page diselaraskan ke bahasa Inggris & FigCraft. |
