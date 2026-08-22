// src/features/health/components/BirthdayGreetingBanner.tsx
import { Cake, Sparkles, Calendar, Gift, PartyPopper } from "lucide-react";
import type { BirthdayDetails } from "../types/health.types";

interface BirthdayGreetingBannerProps {
  birthdayDetails: BirthdayDetails;
  userName?: string;
  onEditBirthDate?: () => void;
}

export default function BirthdayGreetingBanner({
  birthdayDetails,
  userName = "Pengguna",
  onEditBirthDate,
}: BirthdayGreetingBannerProps) {
  const { age, isBirthdayToday, daysUntilNextBirthday, formattedBirthDate } = birthdayDetails;

  // 1. Festive Birthday Celebration Banner (If Today is Birthday!)
  if (isBirthdayToday) {
    return (
      <div className="liquid-glass-panel relative overflow-hidden rounded-2xl p-5 sm:p-6 shadow-2xl border-sky-400/40">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-center sm:text-left">
            <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-sky-400 to-indigo-500 text-white shadow-xl">
              <PartyPopper size={30} />
            </div>
            <div>
              <div className="flex items-center justify-center sm:justify-start gap-2">
                <Sparkles size={16} className="text-sky-400" />
                <h3 className="text-base sm:text-lg font-black text-[var(--text-h)]">
                  🎉 Selamat Ulang Tahun yang ke-{age} Tahun, {userName}! 🎂
                </h3>
              </div>
              <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                Semoga selalu diberikan kesehatan prima, kebahagiaan berlimpah, dan kesuksesan finansial sepanjang tahun ini!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-sky-500/40 bg-sky-500/20 px-4 py-2 text-xs font-black text-sky-300 shadow-md">
            <Gift size={15} />
            <span>Hari Spesial Anda!</span>
          </div>
        </div>
      </div>
    );
  }

  // 2. Standard Upcoming Birthday Banner
  return (
    <div className="liquid-glass-card flex flex-col sm:flex-row items-center justify-between gap-3.5 p-4 text-xs shadow-md">
      <div className="flex items-center gap-3.5">
        <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl border border-sky-500/30 bg-sky-500/15 text-sky-400 shadow-sm">
          <Cake size={18} />
        </div>
        <div>
          {formattedBirthDate ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-[var(--text-h)]">
                Ulang Tahun Berikutnya (Usia {age !== null ? age + 1 : "—"} th):
              </span>
              <span className="rounded-full border border-sky-500/30 bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-black text-sky-400">
                {daysUntilNextBirthday !== null ? `${daysUntilNextBirthday} hari lagi` : "—"}
              </span>
            </div>
          ) : (
            <span className="text-slate-400 font-medium">
              Tanggal lahir belum diisi. Lengkapi profil untuk melihat usia & hitung mundur ulang tahun.
            </span>
          )}
        </div>
      </div>

      {onEditBirthDate && (
        <button
          onClick={onEditBirthDate}
          className="flex items-center gap-1.5 text-xs font-bold text-sky-400 transition-colors hover:text-sky-300 cursor-pointer"
        >
          <Calendar size={13} /> {formattedBirthDate ? "Ubah Tanggal Lahir" : "Isi Tanggal Lahir"}
        </button>
      )}
    </div>
  );
}
