# T05 — Kalkulator DCA (What-If Simulator) Redesign & Polish

## Tujuan
Menyelaraskan tampilan dan copy **DCA Calculator (What-If Simulator)** di halaman `/investment` agar sesuai dengan prinsip `/antislop-ui`, 100% berbahasa Inggris, menggunakan dynamic `--accent`, dan bebas bug input.

## File Target
- `src/routes/(app)/(user)/investment/+page.svelte` (saat ini berada di sekitar baris 519–548 dan bagian template DCA)
- Opsional ekstrak menjadi komponen terpisah: `src/lib/components/DcaCalculator.svelte` agar `investment/+page.svelte` lebih modular dan mudah dirawat.

## Kondisi Saat Ini & Hal yang Perlu Diperbaiki
- Logika matematika **Annuity Due** (setoran awal bulan) sudah ada di `investment/+page.svelte` (`dcaMonthly`, `dcaYears`, `dcaReturnPct`, `dcaFutureValue`, `dcaPrincipal`, `dcaGain`).
- **Yang belum / perlu diperbaiki**:
  1. Seluruh label, tooltip, dan komentar UI masih berbahasa Indonesia (`setoran awal bulan`, format `id-ID` vs konsistensi tampilan).
  2. Layout kartu perlu dirapikan mengikuti gaya `/antislop-ui` (tanpa badge/emoji dekoratif berlebih, hirarki angka jelas).
  3. Progress / breakdown bar `Total Principal` vs `Estimated Return` wajib menggunakan `var(--accent)` untuk porsi return/growth.

## Spesifikasi Fitur
1. **Input Controls**:
   - **Monthly contribution (IDR)**: input angka dengan pemisah ribuan otomatis + quick preset chips (e.g., `Rp 1M`, `Rp 2.5M`, `Rp 5M`, `Rp 10M`).
   - **Investment horizon (Years)**: slider + numeric input (`1` – `50` years).
   - **Expected annual return (%)**: slider + numeric input (`0%` – `30%`, step `0.5%`, default `8%`).
2. **Output Summary**:
   - **Projected future value** (angka besar).
   - **Total principal invested** vs **Estimated compound gain** (`+XX.X%` badge).
   - **Visual Breakdown Bar**: proporsi Principal vs Compound Gain.
3. **Edge Cases**:
   - Guard jika `dcaReturnPct === 0` (pakai `pmt * n`, hindari pembagian nol `NaN`).
   - Guard jika input dikosongkan (`""`) tidak memunculkan `NaN` atau `-Infinity`.

## Kriteria Selesai (Acceptance Criteria)
- [ ] Seluruh label dan penjelasan Kalkulator DCA berbahasa Inggris.
- [ ] Quick presets & input manual sinkron 2 arah tanpa bug format angka.
- [ ] Hasil perhitungan Annuity Due akurat untuk `r = 0%` maupun `r > 0%`.
