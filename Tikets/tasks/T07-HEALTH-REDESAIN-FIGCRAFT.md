# T07 — Health Redesign (Progress Bars, BMI Zone, Habits & Health Notes)

## Tujuan
Meredesain halaman `/health` agar identik dengan desain final FigCraft **`05 - Health` (`node id: 788`)**, berfokus pada visualisasi progress berat badan, evaluasi zona BMI, konsistensi kebiasaan harian, dan catatan kesehatan medis — **tanpa kata "Vitals"**.

## File Target
- `src/routes/(app)/(user)/health/+page.svelte`
- `src/lib/components/LineChart.svelte`

## Spesifikasi Desain & Fitur
1. **Header**:
   - Title: `Health` *(jangan pakai "Health & Vitals")*
   - Subtitle: `Weight progress, BMI evaluation, daily habits & medical health notes`
   - Status pill: `Status: Normal · 14-day streak`
   - Primary CTA (`--accent`): `+ Log weight`
2. **Row 1 — 4 Progress & Evaluation Cards**:
   - **Weight progress**: `68.4 kg -> 65.0 kg (3.4 kg to go)`, badge `-2.8 kg over 6 weeks`, progress bar horizontal (`Start: 71.2 kg`, `45% achieved`, `Goal: 65.0 kg`), dan info `Height · Pace · Est. goal`.
   - **BMI Score & Zone**: angka `22.9`, badge `Normal (18.5–24.9)`, 4-segmen zone bar (Underweight / Normal / Overweight / Obese) dengan segmen aktif menyala.
   - **Blood pressure & pulse**: `118/78`, badge `68 bpm · Optimal`, `Measured: Dec 02, 2026`.
   - **Habit consistency**: `14 days`, badge `86% weekly rate`, `2/3 habits done today`.
3. **Row 2 — Trend & Quick Log**:
   - **Weight trend & target line** (kiri): line chart tren mingguan + badge `Target: 65.0 kg`.
   - **Log weight & history** (kanan): inline quick-form (`Weight kg`, `BP 118/78`, `Pulse bpm`, tombol `Save` `--accent`) + 3 riwayat log terakhir dengan delta (`-0.3 kg`, `-0.5 kg`).
4. **Row 3 — Habits & Health Notes**:
   - **Habits & daily progress** (kiri): badge `2/3 done today`, input cepat `Add new habit target...` + tombol `+`, daftar habit interaktif dengan checkmark dan progress bar (`Daily · 14/14 days`, `3x/wk · 3/3 done`, `Yearly · Due Dec 15`).
   - **Health notes & medical condition** (kanan): tombol `+ Add note` (`--accent`), summary strip (`Blood Type: O+ · Allergies: None · Last Lab: Oct 2026 (Normal)`), dan kartu catatan terstruktur dengan badge kategori (`Cardio`, `Lab`, `Observation`) serta tanggal.

## Kriteria Selesai (Acceptance Criteria)
- [ ] Tidak ada kata `Vital` / `Vitals` di halaman `/health`.
- [ ] Progress bar berat badan, 4-zone BMI bar, habit checklist, dan kartu catatan medis berfungsi dan tampil rapi di desktop maupun mobile.
- [ ] Seluruh teks berbahasa Inggris.
