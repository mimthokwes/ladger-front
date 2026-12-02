# T01 — Beranda: Daily Financial Quote (30 Quotes, Rotasi 1 Hari Sekali)

## Tujuan
Mengganti quote statis di kartu **Daily quote** pada `/dashboard` dengan daftar **30 quote finansial & investasi ternama** yang berkualitas, yang otomatis berganti **1 hari sekali** secara deterministik berdasarkan tanggal lokal pengguna.

## File Target
- Buat file baru: `src/lib/data/dailyQuotes.ts`
- Update: `src/routes/(app)/(user)/dashboard/+page.svelte`

## Mekanisme Rotasi 1 Hari Sekali
Gunakan indeks deterministik berdasarkan kalender lokal (bukan `Math.random()` agar tidak berubah setiap refresh halaman, dan tepat berganti pada pukul `00:00` waktu lokal):

```ts
export function getDailyQuote(date: Date = new Date()): DailyQuote {
  const localMidnight = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const epochDays = Math.floor(localMidnight.getTime() / 86_400_000);
  const index = ((epochDays % DAILY_QUOTES.length) + DAILY_QUOTES.length) % DAILY_QUOTES.length;
  return DAILY_QUOTES[index];
}
```

- Pastikan tampilan kartu menggunakan background `var(--accent)` dan warna teks `var(--accent-ink)` (`#0B0D0E`) agar kontras terbaca jelas untuk ketiga pilihan warna aksen (`Slime Green`, `Neon Blue`, `Royal Purple`).
- Label pill di pojok kiri atas: `Daily quote`.

---

## Daftar Lengkap 30 Financial Quotes

1. **"The first rule of compounding: Never interrupt it unnecessarily."** — *Charlie Munger*
2. **"Rule No. 1: Never lose money. Rule No. 2: Never forget Rule No. 1."** — *Warren Buffett*
3. **"The individual investor should act consistently as an investor and not as a speculator."** — *Benjamin Graham*
4. **"Know what you own, and know why you own it."** — *Peter Lynch*
5. **"Don't look for the needle in the haystack. Just buy the haystack."** — *John C. Bogle*
6. **"Wealth is what you don't see."** — *Morgan Housel*
7. **"Spending money to show people how much money you have is the fastest way to have less money."** — *Morgan Housel*
8. **"The stock market is a device for transferring money from the impatient to the patient."** — *Warren Buffett*
9. **"In the short run, the market is a voting machine, but in the long run, it is a weighing machine."** — *Benjamin Graham*
10. **"Risk comes from not knowing what you're doing."** — *Warren Buffett*
11. **"Time in the market beats timing the market."** — *Ken Fisher*
12. **"Do not save what is left after spending, but spend what is left after saving."** — *Warren Buffett*
13. **"An investment in knowledge pays the best interest."** — *Benjamin Franklin*
14. **"A part of all you earn is yours to keep."** — *George S. Clason*
15. **"The four most dangerous words in investing are: 'This time it's different.'"** — *Sir John Templeton*
16. **"Be fearful when others are greedy, and greedy when others are fearful."** — *Warren Buffett*
17. **"It's not whether you're right or wrong that's important, but how much money you make when you're right and how much you lose when you're wrong."** — *George Soros*
18. **"Compound interest is the eighth wonder of the world. He who understands it, earns it; he who doesn't, pays it."** — *Albert Einstein (attributed)*
19. **"Price is what you pay. Value is what you get."** — *Warren Buffett*
20. **"You can't predict. You can prepare."** — *Howard Marks*
21. **"The most important quality for an investor is temperament, not intellect."** — *Warren Buffett*
22. **"Seek wealth, not money or status. Wealth is having assets that earn while you sleep."** — *Naval Ravikant*
23. **"Money is a terrible master but an excellent servant."** — *P.T. Barnum*
24. **"He who lives without discipline dies without honor."** — *Icelandic Proverb (quoted by Ray Dalio)*
25. **"Diversification is protection against ignorance. It makes little sense if you know what you are doing."** — *Warren Buffett*
26. **"The biggest investing errors come not from factors that are informational or analytical, but from those that are psychological."** — *Howard Marks*
27. **"Financial freedom is available to those who learn about it and work for it."** — *Robert Kiyosaki*
28. **"Save like a pessimist, invest like an optimist."** — *Morgan Housel*
29. **"A wise person should have money in their head, but not in their heart."** — *Jonathan Swift*
30. **"How many millionaires do you know who have become wealthy by investing in savings accounts? I rest my case."** — *Robert G. Allen*

## Kriteria Selesai (Acceptance Criteria)
- [ ] `src/lib/data/dailyQuotes.ts` berisi seluruh 30 quote di atas dengan tipe TypeScript `DailyQuote { text: string; author: string }`.
- [ ] Quote otomatis berganti setiap 1 hari sekali (berubah saat tanggal berganti, stabil saat refresh di hari yang sama).
- [ ] Teks quote pada `/dashboard` mudah dibaca (tinggi kartu cukup untuk quote terpanjang tanpa overflow/terpotong).
- [ ] Unit test atau verifikasi manual untuk tanggal berbeda (hari ke-1 s.d. ke-30) menghasilkan 30 quote unik secara siklik.
