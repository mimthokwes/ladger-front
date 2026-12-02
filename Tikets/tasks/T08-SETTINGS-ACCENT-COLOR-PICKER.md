# T08 — Settings & Dynamic Theme Accent Color Picker (3 Pilihan Warna Ngejreng)

## Tujuan
Menyelaraskan halaman `/settings` dengan FigCraft **`06 - Settings` (`node id: 789`)** dan **`Component / Accent Color Picker` (`node id: 2430`)**, sehingga pengguna dapat memilih **3 warna aksen yang cerah/ngejreng (tidak membosankan dan tidak gelap)** dan seluruh komponen yang memakai warna aksen otomatis berubah mengikuti pilihan tersebut.

## File Target
- `src/lib/stores/settings.svelte.ts`
- `src/app.css`
- `src/routes/(app)/settings/+page.svelte`
- Seluruh komponen/halaman yang masih meng-hardcode `#9CF82E` / warna lime (wajib diganti ke `var(--accent)` dan `var(--accent-ink)`).

## 3 Pilihan Warna Aksen (Sesuai FigCraft `2430`)
1. **Slime Green** *(Default)*:
   - `--accent`: `#9CF82E`
   - `--accent-ink`: `#0B0D0E`
2. **Neon Blue** *(Biru Stabilo)*:
   - `--accent`: `#00E5FF` (atau `#00D4FF` — cerah neon cyan-blue, kontras tinggi di dark `#0B0D0E`)
   - `--accent-ink`: `#0B0D0E`
3. **Royal Purple** *(Ungu Elegan Ngejreng)*:
   - `--accent`: `#B366FF` (atau `#A855F7` — ungu vibrant terang agar tetap kontras di atas surface gelap)
   - `--accent-ink`: `#0B0D0E` (atau `#FFFFFF` jika luminance lebih gelap; uji rasio kontras WCAG >= 4.5:1)

## Mekanisme Penerapan Global
- Simpan preferensi di `settingsStore` (`localStorage` key, mis. `ledger_accent_theme`) dan sinkronkan ke `document.documentElement.style.setProperty('--accent', ...)` serta `--accent-ink` setiap kali berubah dan saat initial mount (`+layout.svelte`).
- Pastikan chart (`LineChart.svelte`, `DonutChart.svelte`, `BarChart.svelte`) membaca `getComputedStyle(document.documentElement).getPropertyValue('--accent')` atau reaktif terhadap `settingsStore.accentColor` agar canvas Chart.js ikut berubah saat warna diganti.

## Kriteria Selesai (Acceptance Criteria)
- [ ] Komponen `Accent Color Picker` di `/settings` menampilkan 3 opsi (`Slime Green`, `Neon Blue`, `Royal Purple`) dengan indikator `Active` seperti FigCraft `2430`.
- [ ] Memilih warna langsung mengubah seluruh tombol CTA, nav active, chart line, badge aktif, focus ring input, dan kartu Daily Quote tanpa perlu reload halaman.
- [ ] Pilihan warna tersimpan persisten di `localStorage` setelah refresh.
