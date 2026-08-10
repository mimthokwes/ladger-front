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
    <div className="flex flex-col justify-between rounded-2xl border border-[#2b2119] bg-[#1c1710] p-5 shadow-lg">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <User size={16} className="text-[#e8a33d]" />
            <span className="text-[10px] font-semibold uppercase tracking-widest text-[#a89a8a]">
              Profil Fisik & Rekam Medis
            </span>
          </div>

          <button
            onClick={onEdit}
            className="flex items-center gap-1 rounded-lg border border-[#2b2119] bg-[#14100a] px-2.5 py-1 text-xs text-[#a89a8a] transition-colors hover:border-[#e8a33d] hover:text-[#f0c896]"
          >
            <Edit3 size={12} /> Edit Profil
          </button>
        </div>

        {/* User Identity & Key Physical Stats Grid */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {/* Age / Umur */}
          <div className="rounded-xl border border-[#2b2119] bg-[#14100a] p-3">
            <div className="flex items-center gap-1.5 text-[10px] uppercase font-semibold text-[#a89a8a]">
              <Calendar size={11} className="text-[#e8a33d]" /> Umur
            </div>
            <p className="mt-1 text-lg font-bold text-[#f0c896]">
              {birthdayDetails.age !== null ? `${birthdayDetails.age} Th` : "—"}
            </p>
            <span className="text-[10px] text-[#a89a8a] truncate block">
              {birthdayDetails.formattedBirthDate
                ? formatDate(birthdayDetails.formattedBirthDate)
                : "Belum diset"}
            </span>
          </div>

          {/* Blood Type / Golongan Darah */}
          <div className="rounded-xl border border-[#2b2119] bg-[#14100a] p-3">
            <div className="flex items-center gap-1.5 text-[10px] uppercase font-semibold text-[#a89a8a]">
              <Droplets size={11} className="text-[#c23417]" /> Gol. Darah
            </div>
            <p className="mt-1 text-lg font-bold text-[#f0c896]">{bloodType || "—"}</p>
            <span className="text-[10px] text-[#a89a8a]">
              {gender ? (gender === "male" ? "Laki-laki" : "Perempuan") : "Gender —"}
            </span>
          </div>

          {/* Tinggi & Berat */}
          <div className="rounded-xl border border-[#2b2119] bg-[#14100a] p-3">
            <div className="flex items-center gap-1.5 text-[10px] uppercase font-semibold text-[#a89a8a]">
              <Heart size={11} className="text-[#5fae9d]" /> Postur Tubuh
            </div>
            <p className="mt-1 text-lg font-bold text-[#f0c896]">{heightCm} cm</p>
            <span className="text-[10px] text-[#a89a8a]">{weightKg} kg saat ini</span>
          </div>

          {/* Target Weight */}
          <div className="rounded-xl border border-[#2b2119] bg-[#14100a] p-3">
            <div className="flex items-center gap-1.5 text-[10px] uppercase font-semibold text-[#a89a8a]">
              <Target size={11} className="text-[#e8a33d]" /> Target Berat
            </div>
            <p className="mt-1 text-lg font-bold text-[#e8a33d]">
              {targetWeightKg ? `${targetWeightKg} kg` : "—"}
            </p>
            <span className="text-[10px] text-[#a89a8a]">
              {targetWeightKg ? `${Math.abs(weightKg - targetWeightKg).toFixed(1)} kg lagi` : "Belum diatur"}
            </span>
          </div>
        </div>

        {/* Medical Notes & Allergies */}
        <div className="mt-4 space-y-2 rounded-xl border border-[#2b2119] bg-[#14100a] p-3 text-xs">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="font-semibold text-[#a89a8a]">Alergi / Riwayat Medis:</span>
              <p className="mt-0.5 text-[#f0c896]">
                {allergies || "Tidak ada catatan alergi atau penyakit khusus."}
              </p>
            </div>
          </div>
          {notes && (
            <div className="border-t border-[#2b2119]/50 pt-2">
              <span className="font-semibold text-[#a89a8a]">Catatan Tambahan:</span>
              <p className="mt-0.5 text-[#a89a8a]">{notes}</p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-3 text-right text-[10px] text-[#a89a8a]">
        Terakhir diperbarui: {formatDate(profile.updatedAt)}
      </div>
    </div>
  );
}
