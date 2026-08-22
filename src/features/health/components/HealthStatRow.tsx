// src/features/health/components/HealthStatRow.tsx
import { Activity, Scale, Calendar, CheckSquare } from "lucide-react";
import StatCard from "@/components/StatCard";
import type { HealthProfile, HealthObligation, HealthLog } from "../types/health.types";
import { formatDate } from "@utils/format";

interface HealthStatRowProps {
  profile: HealthProfile;
  obligations: HealthObligation[];
  logs: HealthLog[];
}

export default function HealthStatRow({
  profile,
  obligations,
  logs,
}: HealthStatRowProps) {
  const { bmiEvaluation, birthdayDetails, weightKg, targetWeightKg } = profile;

  // Weight delta from logs
  let deltaText = "Stabil";
  let deltaColor = "text-[#5fae9d]";
  if (logs.length >= 2) {
    const latest = logs[logs.length - 1];
    const prev = logs[logs.length - 2];
    const delta = Math.round((latest.weightKg - prev.weightKg) * 10) / 10;
    if (delta !== 0) {
      deltaText = `${delta > 0 ? "+" : ""}${delta} kg vs lalu`;
      deltaColor = delta > 0 ? "text-[#e8a33d]" : "text-[#5fae9d]";
    }
  }

  const completedObligations = obligations.filter((o) => o.isCompleted).length;
  const totalObligations = obligations.length;
  const completionPct =
    totalObligations > 0 ? Math.round((completedObligations / totalObligations) * 100) : 0;

  return (
    <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
      {/* 1. BMI Metric */}
      <StatCard
        label="Skor BMI"
        value={
          <span
            className={
              bmiEvaluation.isWarning
                ? bmiEvaluation.category === "underweight"
                  ? "text-[#60a5fa]"
                  : "text-[#c23417]"
                : "text-[#5fae9d]"
            }
          >
            {bmiEvaluation.bmi}
          </span>
        }
        badge={
          <span
            className={`flex items-center gap-1 rounded px-1.5 py-0.5 text-[9px] sm:text-[10px] font-bold ${
              bmiEvaluation.isWarning
                ? "bg-[#c23417]/15 text-[#c23417]"
                : "bg-[#5fae9d]/15 text-[#5fae9d]"
            }`}
          >
            <Activity size={10} />
            {bmiEvaluation.label}
          </span>
        }
        sub={`Ideal: ${bmiEvaluation.idealWeightMin}-${bmiEvaluation.idealWeightMax} kg`}
      />

      {/* 2. Berat Badan */}
      <StatCard
        label="Berat Badan"
        value={`${weightKg} kg`}
        badge={
          <span className={`rounded-full border border-[var(--glass-border)] bg-[var(--glass-bg)] px-2 py-0.5 text-[9px] sm:text-[10px] font-bold ${deltaColor}`}>
            <Scale size={11} className="inline mr-1" />
            {deltaText}
          </span>
        }
        sub={
          targetWeightKg
            ? `Target: ${targetWeightKg} kg (${Math.abs(weightKg - targetWeightKg).toFixed(1)} kg)`
            : "Target belum diset"
        }
      />

      {/* 3. Umur & Ulang Tahun */}
      <StatCard
        label="Usia Pengguna"
        value={birthdayDetails.age !== null ? `${birthdayDetails.age} Tahun` : "—"}
        badge={
          <span className="flex items-center gap-1 rounded bg-[#e8a33d]/15 px-1.5 py-0.5 text-[9px] sm:text-[10px] font-semibold text-[#e8a33d]">
            <Calendar size={10} />
            {birthdayDetails.isBirthdayToday
              ? "Hari Ini! 🎂"
              : birthdayDetails.daysUntilNextBirthday !== null
              ? `${birthdayDetails.daysUntilNextBirthday} hari lagi`
              : "Set tgl lahir"}
          </span>
        }
        sub={
          birthdayDetails.formattedBirthDate
            ? formatDate(birthdayDetails.formattedBirthDate)
            : "Lengkapi profil Anda"
        }
      />

      {/* 4. Kewajiban & Rutinitas */}
      <StatCard
        label="Kewajiban Sehat"
        value={`${completedObligations}/${totalObligations}`}
        badge={
          <span className="flex items-center gap-1 rounded bg-[#5fae9d]/15 px-1.5 py-0.5 text-[9px] sm:text-[10px] font-semibold text-[#5fae9d]">
            <CheckSquare size={10} />
            {completionPct}% Terpenuhi
          </span>
        }
        sub={`${totalObligations - completedObligations} tugas belum selesai`}
      />
    </div>
  );
}
