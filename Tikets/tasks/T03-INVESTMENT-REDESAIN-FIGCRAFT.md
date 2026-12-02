# T03 — Investment Portfolio Redesign (FigCraft `03 - Investment Portfolio` & Modals)

## Tujuan
Menyelaraskan halaman `/investment` serta modal pendukungnya dengan desain FigCraft **`03 - Investment Portfolio` (`node id: 786`)**, **`Component / Modal - Add Instrument` (`1573`)**, **`Component / Modal - Record Transaction` (`1598`)**, dan **`Component / DatePicker` (`1631`)**.

## File Target
- `src/routes/(app)/(user)/investment/+page.svelte`
- `src/lib/components/DatePicker.svelte`
- `src/lib/components/LineChart.svelte`

## Spesifikasi Desain & Fitur
1. **Header**:
   - Title: `Investment Portfolio`
   - Subtitle: `Live market valuation, unrealized & realized PnL, and transaction log`
   - Action buttons: `+ Add instrument` (secondary) & `+ Record transaction` (`--accent`)
2. **KPI Strip**:
   - `Portfolio value`, `Unrealized PnL`, `Realized PnL`, `Total cost basis`
3. **Instrument Selector & Detail**:
   - Kartu/pill instrumen aktif menggunakan `var(--accent)` background dan `var(--accent-ink)` text.
   - Menampilkan ticker (`BBCA.JK`, `BTC`, `TLKM.JK`, `AAPL`), jumlah unit, average buy price, live price, dan return %.
4. **Portfolio Performance & Transaction History**:
   - Chart performa portofolio + tabel/list riwayat transaksi (`Buy` / `Sell` badge, date, price, quantity, fee, notes).
   - Kalkulator DCA terintegrasi rapi di halaman ini (detail lengkap di **T05**).
5. **Modals & DatePicker**:
   - **Add instrument (`1573`)**: `Search or type Symbol / Ticker`, `Instrument name`, `Instrument type` (`Stocks`, `Crypto`, `Mutual Funds`, `Other`), `Cancel`, `Save instrument`.
   - **Record transaction (`1598`)**: `Action` (`Buy` / `Sell`), `Date` (`Dec 03, 2026`), `Fee`, `Price`, `Quantity acquired`, `Notes` (`Additional notes (optional)`), `Cancel`, `Save transaction`.
   - **DatePicker (`1631`)**: Header bulan (`December 2026`), hari Inggris (`Sun`–`Sat`), tombol cepat `Today`.

## Kriteria Selesai (Acceptance Criteria)
- [ ] Seluruh halaman `/investment` dan 3 modal/picker di atas berbahasa Inggris dan sesuai layout FigCraft.
- [ ] `DatePicker.svelte` mendukung format tanggal Inggris (`Dec 03, 2026`) dan highlight tanggal aktif menggunakan `var(--accent)`.
- [ ] `npm run check` lulus tanpa error.
