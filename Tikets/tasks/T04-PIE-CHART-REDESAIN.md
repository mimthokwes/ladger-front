# T04 — Pie / Donut Chart Redesign (`DonutChart.svelte`)

## Tujuan
Mengubah bentuk komponen `DonutChart.svelte` agar identik dengan bentuk referensi yang disetujui di FigCraft (segmented ring donut dengan rounded ends, celah antar-segmen, dan inner ring border tipis), sambil tetap mempertahankan tema warna aplikasi (termasuk dukungan dinamis `var(--accent)` untuk segmen utama).

## File Target
- `src/lib/components/DonutChart.svelte`
- Dipakai di: `src/routes/(app)/(user)/wealth/+page.svelte`, `src/routes/(app)/(user)/dashboard/+page.svelte`

## Spesifikasi Visual & Teknis
1. **Geometri Segmented Ring**:
   - Tebal ring proporsional (cutout ~72%–76%).
   - Ujung tiap segmen **membulat (`rounded caps`)** dengan jarak/gap bersih antar-segmen (di Chart.js: gunakan `borderRadius: 999` + `spacing: 6` atau custom SVG arc dengan `stroke-linecap="round"` agar presisi dan bebas artefak overlap).
   - **Rekomendasi Implementasi**: Pertimbangkan SVG `<circle>` / `<path>` dengan `stroke-linecap="round"` jika Chart.js `borderRadius` + `spacing` masih menyisakan sudut tajam/tumpang tindih pada segmen kecil (<5%).
2. **Center Label & Inner Ring**:
   - Lingkaran tipis di dalam ring (`1px solid #24292B` atau `rgba(255,255,255,0.06)`).
   - Teks tengah: `Total` (muted `#737B7D`, `12px`) di atas nominal besar (`Rp 1,48B`, bold `#F4F6F5`).
3. **Palette Warna**:
   - Segmen 1 (terbesar): `var(--accent)` (mengikuti pilihan tema di Settings: Slime Green / Neon Blue / Royal Purple).
   - Segmen 2: `#38BDF8` (Sky Cyan)
   - Segmen 3: `#A78BFA` (Soft Violet)
   - Segmen 4: `#34D399` (Mint Green)
   - Segmen 5+: `#F59E0B` (Amber) / `#64748B` (Slate)
4. **Legend Samping**:
   - Titik bulat warna + nama kategori + persentase/nominal sejajar rapi tanpa card bertumpuk.

## Kriteria Selesai (Acceptance Criteria)
- [ ] Bentuk pie/donut chart memiliki ujung segmen membulat rapi dan celah konsisten, bahkan untuk segmen kecil.
- [ ] Hover/tooltip tetap menampilkan nama kategori, nominal, dan persentase secara akurat.
- [ ] Segmen utama otomatis berubah warna saat tema aksen diganti di Settings (**T08**).
