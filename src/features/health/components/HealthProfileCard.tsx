// src/features/health/components/HealthProfileCard.tsx
import { User, Heart, Edit3, Calendar, Droplets, Target } from "lucide-react";
import type { HealthProfile } from "../types/health.types";
import { formatDate } from "@utils/format";

interface HealthProfileCardProps {
  profile: HealthProfile;
  userName?: string;
  onEdit: () => void;
}

export default function HealthProfileCard({
  profile,
  userName = "Pengguna",
  onEdit,
}: HealthProfileCardProps) {
  const { birthdayDetails, heightCm, weightKg, targetWeightKg, bloodType, gender, allergies, notes } =
    profile;

  return (
    <div className="liquid-glass-card flex flex-col justify-between p-6 shadow-2xl">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <User size={16} className="text-sky-400" />
            <span className="text-[10.5px] font-extrabold uppercase tracking-widest text-[var(--accent)]">
              Profil Fisik • {userName}
            </span>
          </div>

          <button
            onClick={onEdit}
            className="liquid-glass-btn-secondary flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-300 cursor-pointer"
          >
            <Edit3 size={13} /> Edit Profil
          </button>
        </div>

        {/* User Identity & Key Physical Stats Grid */}
        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {/* Age / Umur */}
          <div className="rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-3.5 shadow-sm">
            <div className="flex items-center gap-1.5 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
              <Calendar size={12} className="text-sky-400" /> Umur
            </div>
            <p className="mt-1 text-lg font-black text-[var(--text-h)]">
              {birthdayDetails.age !== null ? `${birthdayDetails.age} Th` : "—"}
            </p>
            <span className="text-[10px] text-slate-400 font-medium truncate block">
              {birthdayDetails.formattedBirthDate
                ? formatDate(birthdayDetails.formattedBirthDate)
                : "Belum diset"}
            </span>
          </div>

          {/* Blood Type / Golongan Darah */}
          <div className="rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-3.5 shadow-sm">
            <div className="flex items-center gap-1.5 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
              <Droplets size={12} className="text-rose-400" /> Gol. Darah
            </div>
            <p className="mt-1 text-lg font-black text-[var(--text-h)]">{bloodType || "—"}</p>
            <span className="text-[10px] text-slate-400 font-medium">
              {gender ? (gender === "male" ? "Laki-laki" : "Perempuan") : "Gender —"}
            </span>
          </div>

          {/* Tinggi & Berat */}
          <div className="rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-3.5 shadow-sm">
            <div className="flex items-center gap-1.5 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
              <Heart size={12} className="text-emerald-400" /> Postur Tubuh
            </div>
            <p className="mt-1 text-lg font-black text-[var(--text-h)]">{heightCm} cm</p>
            <span className="text-[10px] text-slate-400 font-medium">{weightKg} kg saat ini</span>
          </div>

          {/* Target Weight */}
          <div className="rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-3.5 shadow-sm">
            <div className="flex items-center gap-1.5 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
              <Target size={12} className="text-indigo-400" /> Target Berat
            </div>
            <p className="mt-1 text-lg font-black text-indigo-400">
              {targetWeightKg ? `${targetWeightKg} kg` : "—"}
            </p>
            <span className="text-[10px] text-slate-400 font-medium">
              {targetWeightKg ? `${Math.abs(weightKg - targetWeightKg).toFixed(1)} kg lagi` : "Belum diatur"}
            </span>
          </div>
        </div>

        {/* Medical Notes & Allergies */}
        <div className="mt-4 space-y-2 rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-3.5 text-xs shadow-sm">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="font-bold text-slate-400">Alergi / Riwayat Medis:</span>
              <p className="mt-1 text-slate-200 font-medium leading-relaxed">
                {allergies || "Tidak ada catatan alergi atau penyakit khusus."}
              </p>
            </div>
          </div>
          {notes && (
            <div className="border-t border-[var(--glass-border)] pt-2.5">
              <span className="font-bold text-slate-400">Catatan Tambahan:</span>
              <p className="mt-1 text-slate-300 font-medium leading-relaxed">{notes}</p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-3.5 text-right text-[10px] text-slate-400 font-medium">
        Terakhir diperbarui: {formatDate(profile.updatedAt)}
      </div>
    </div>
  );
}
