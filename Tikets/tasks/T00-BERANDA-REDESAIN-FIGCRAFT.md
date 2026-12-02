# T00 — Beranda / Home Redesign (FigCraft `01 - Home`)

## Tujuan
Menyelaraskan halaman utama `/dashboard` agar identik dengan desain final FigCraft **`01 - Home` (`node id: 784`)** dengan hirarki visual `/antislop-ui`, struktur bento grid yang bersih, dan 100% teks berbahasa Inggris.

## File Target
- `src/routes/(app)/(user)/dashboard/+page.svelte`
- `src/lib/components/AppShell.svelte`
- `src/lib/components/KpiCard.svelte`
- `src/lib/components/LineChart.svelte`

## Spesifikasi Desain & Fitur (Sesuai FigCraft `01 - Home`)
1. **Header Bar**:
   - Title: `Home`
   - Subtitle: `Good morning, {user.name} · Overview across wealth, portfolio, health & vault`
   - Status Pill: green dot + current date (`Dec 03, 2026`) + sync summary (`BRImo & SeaBank: Planned`)
   - Primary CTA Button (`--accent` fill, `--accent-ink` text): `+ Quick log`
2. **Row 1 — Hero & Top KPIs**:
   - **Hero Net Worth Card**:
     - Label `Total net worth` + badge `+4.2% this mo`
     - Nominal besar (`Rp 1.482.500.000`)
     - 3-column sub-metrics: `Gross Assets`, `Liabilities`, `Liquid Cash`
   - **3 Compact KPI Cards** (kanan):
     - `Investment portfolio` (nominal + `+14.8% PnL` badge + link `↗`)
     - `Weight & BMI` (`68.4 kg` + `BMI 22.9 · Normal` badge + link `↗`)
     - `Document vault` (`48 files` + `2 expiring H-30 · AES-256` warning badge + link `↗`)
3. **Row 2 — Trend & Activity**:
   - **Net worth trend** (kiri, ~65% width):
     - Subtitle `Based on monthly snapshots`
     - Range switcher `3M` / `6M` / `1Y` + link `Manage ->`
     - Line chart dengan garis & titik `--accent`
     - Footer pills: `Average`, `Consistency`, `Status: At Peak (ATH)`
   - **Recent transactions** (kanan, ~35% width):
     - Link `View all ->` ke `/investment`
     - Daftar 4 transaksi terbaru dengan badge `BUY` (hijau) / `SELL` (merah), ticker, detail unit/harga/tanggal, dan total nilai.
4. **Row 3 — Quote, Allocation, Health & Vault**:
   - **Daily quote card** (`--accent` background, `--accent-ink` text): diimplementasikan penuh di **T01**.
   - **Allocation & emergency fund**: stacked horizontal bar (Invest, Property, Cash, Emergency) + `Liquid cash runway` (`56.7 months safe`).
   - **Health & habits**: ringkasan `Current weight`, `Target`, `Streak`, checklist 3 habit harian, dan `Weekly consistency` progress bar.
   - **Document vault**: badge `AES-256-GCM`, warning banner `2 documents expiring within 30 days (H-30)`, dan 4 dokumen teratas lengkap dengan status (`H-18`, `H-27`, `Valid`).

## Kriteria Selesai (Acceptance Criteria)
- [ ] Seluruh layout responsif (mobile 1 kolom, tablet 2 kolom, desktop bento grid seperti FigCraft).
- [ ] Seluruh teks pada halaman `/dashboard` berbahasa Inggris.
- [ ] Warna aksen mengikuti CSS variable `--accent` (bukan hardcoded `#9CF82E`).
- [ ] `npm run check` dan `npm run build` lulus tanpa error.
