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
      <div className="relative overflow-hidden rounded-2xl border border-[#e8a33d] bg-gradient-to-r from-[#e8a33d]/20 via-[#f0c896]/15 to-[#5fae9d]/20 p-5 shadow-2xl backdrop-blur-md animate-pulse">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-center sm:text-left">
            <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl bg-[#e8a33d] text-black shadow-xl">
              <PartyPopper size={30} />
            </div>
            <div>
              <div className="flex items-center justify-center sm:justify-start gap-2">
                <Sparkles size={16} className="text-[#e8a33d]" />
                <h3 className="text-base sm:text-lg font-extrabold text-[#f0c896]">
                  🎉 Selamat Ulang Tahun yang ke-{age} Tahun, {userName}! 🎂
                </h3>
              </div>
              <p className="mt-1 text-xs text-[#f0c896]/90 leading-relaxed">
                Semoga selalu diberikan kesehatan prima, kebahagiaan berlimpah, dan kesuksesan finansial sepanjang tahun ini!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-[#e8a33d]/40 bg-[#14100a]/80 px-4 py-2 text-xs font-bold text-[#e8a33d]">
            <Gift size={15} />
            <span>Hari Spesial Anda!</span>
          </div>
        </div>
      </div>
    );
  }

  // 2. Standard Upcoming Birthday Banner
  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-xl border border-[#2b2119] bg-[#14100a] px-4 py-3 text-xs">
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg border border-[#2b2119] bg-[#1c1710] text-[#e8a33d]">
          <Cake size={16} />
        </div>
        <div>
          {formattedBirthDate ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-[#f0c896]">
                Ulang Tahun Berikutnya (Usia {age !== null ? age + 1 : "—"} th):
              </span>
              <span className="rounded-md border border-[#e8a33d]/30 bg-[#e8a33d]/15 px-2 py-0.5 text-[11px] font-bold text-[#e8a33d]">
                {daysUntilNextBirthday !== null ? `${daysUntilNextBirthday} hari lagi` : "—"}
              </span>
            </div>
          ) : (
            <span className="text-[#a89a8a]">
              Tanggal lahir belum diisi. Lengkapi profil untuk melihat usia & hitung mundur ulang tahun.
            </span>
          )}
        </div>
      </div>

      {onEditBirthDate && (
        <button
          onClick={onEditBirthDate}
          className="flex items-center gap-1 text-[11px] font-medium text-[#a89a8a] transition-colors hover:text-[#e8a33d]"
        >
          <Calendar size={12} /> {formattedBirthDate ? "Ubah Tanggal Lahir" : "Isi Tanggal Lahir"}
        </button>
      )}
    </div>
  );
}
