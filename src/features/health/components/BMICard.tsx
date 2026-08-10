// src/features/health/components/BMICard.tsx
import { Activity, AlertTriangle, CheckCircle2, ShieldAlert, Sparkles, Scale } from "lucide-react";
import type { BMIEvaluation } from "../types/health.types";

interface BMICardProps {
  bmiEvaluation: BMIEvaluation;
  weightKg: number;
  heightCm: number;
  onOpenLogWeight?: () => void;
}

export default function BMICard({
  bmiEvaluation,
  weightKg,
  heightCm,
  onOpenLogWeight,
}: BMICardProps) {
  const { bmi, category, label, isWarning, warningMessage, idealWeightMin, idealWeightMax } =
    bmiEvaluation;

  // Percentage position on visual gauge (clamped 10 to 40 BMI range -> 0% to 100%)
  const gaugePercent = Math.min(Math.max(((bmi - 12) / (38 - 12)) * 100, 2), 98);

  const getCategoryTheme = () => {
    switch (category) {
      case "underweight":
        return {
          textColor: "text-[#60a5fa]",
          bgColor: "bg-[#60a5fa]/15",
          borderColor: "border-[#60a5fa]/40",
          icon: AlertTriangle,
        };
      case "normal":
        return {
          textColor: "text-[#5fae9d]",
          bgColor: "bg-[#5fae9d]/15",
          borderColor: "border-[#5fae9d]/40",
          icon: CheckCircle2,
        };
      case "overweight":
        return {
          textColor: "text-[#e8a33d]",
          bgColor: "bg-[#e8a33d]/15",
          borderColor: "border-[#e8a33d]/40",
          icon: AlertTriangle,
        };
      case "obese":
      default:
        return {
          textColor: "text-[#c23417]",
          bgColor: "bg-[#c23417]/15",
          borderColor: "border-[#c23417]/40",
          icon: ShieldAlert,
        };
    }
  };

  const theme = getCategoryTheme();
  const StatusIcon = theme.icon;

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-[#2b2119] bg-[#1c1710] p-5 shadow-lg">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity size={16} className="text-[#e8a33d]" />
            <span className="text-[10px] font-semibold uppercase tracking-widest text-[#a89a8a]">
              Indeks Massa Tubuh (BMI)
            </span>
          </div>

          <span
            className={`flex items-center gap-1 rounded-md border px-2.5 py-0.5 text-xs font-bold ${theme.bgColor} ${theme.textColor} ${theme.borderColor}`}
          >
            <StatusIcon size={12} />
            {label}
          </span>
        </div>

        {/* Big BMI Display & Stats */}
        <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-2">
              <span className={`text-3xl sm:text-4xl font-black ${theme.textColor}`}>{bmi}</span>
              <span className="text-xs font-medium text-[#a89a8a]">kg/m²</span>
            </div>
            <p className="mt-1 text-xs text-[#a89a8a]">
              Tinggi: <strong className="text-[#f0c896]">{heightCm} cm</strong> • Berat:{" "}
              <strong className="text-[#f0c896]">{weightKg} kg</strong>
            </p>
          </div>

          <div className="rounded-xl border border-[#2b2119] bg-[#14100a] p-2.5 text-right">
            <span className="text-[10px] uppercase font-semibold text-[#a89a8a]">
              Rentang Ideal Anda
            </span>
            <p className="text-xs sm:text-sm font-bold text-[#5fae9d]">
              {idealWeightMin} - {idealWeightMax} kg
            </p>
          </div>
        </div>

        {/* Visual Gauge Bar */}
        <div className="mt-5 space-y-1.5">
          <div className="relative h-3 w-full overflow-hidden rounded-full bg-[#14100a] p-0.5 border border-[#2b2119]">
            {/* Color spectrum gradients */}
            <div className="flex h-full w-full rounded-full overflow-hidden">
              <div className="h-full w-[25%] bg-[#60a5fa]" title="Kurus (< 18.5)" />
              <div className="h-full w-[35%] bg-[#5fae9d]" title="Normal (18.5 - 24.9)" />
              <div className="h-full w-[20%] bg-[#e8a33d]" title="Overweight (25.0 - 29.9)" />
              <div className="h-full w-[20%] bg-[#c23417]" title="Obesitas (>= 30.0)" />
            </div>

            {/* Marker Indicator */}
            <div
              className="absolute top-0 -ml-1 h-3 w-2 rounded-full border border-black bg-white shadow-md transition-all duration-500"
              style={{ left: `${gaugePercent}%` }}
            />
          </div>

          {/* Gauge Labels */}
          <div className="flex justify-between text-[9px] font-semibold text-[#a89a8a]">
            <span className="text-[#60a5fa]">Kurus (&lt;18.5)</span>
            <span className="text-[#5fae9d]">Ideal (18.5-24.9)</span>
            <span className="text-[#e8a33d]">Overweight (25-29.9)</span>
            <span className="text-[#c23417]">Obesitas (≥30)</span>
          </div>
        </div>

        {/* Warning / Status Card */}
        <div
          className={`mt-4 flex items-start gap-3 rounded-xl border p-3 text-xs leading-relaxed ${
            isWarning
              ? `${theme.bgColor} ${theme.borderColor} ${theme.textColor}`
              : "border-[#5fae9d]/30 bg-[#5fae9d]/10 text-[#5fae9d]"
          }`}
        >
          <StatusIcon size={16} className="mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <p className="font-semibold">{isWarning ? "Peringatan BMI" : "Kondisi Tubuh Optimal"}</p>
            <p className="mt-0.5 text-[11px] text-[#f0c896]/90">{warningMessage}</p>
          </div>
        </div>
      </div>

      {/* Action Footer */}
      {onOpenLogWeight && (
        <div className="mt-4 pt-3 border-t border-[#2b2119]/60 flex items-center justify-between">
          <span className="text-[11px] text-[#a89a8a]">Ingin memperbarui timbangan hari ini?</span>
          <button
            onClick={onOpenLogWeight}
            className="flex items-center gap-1 rounded-lg border border-[#2b2119] bg-[#14100a] px-3 py-1.5 text-xs font-semibold text-[#e8a33d] transition-colors hover:border-[#e8a33d] hover:bg-[#e8a33d]/10"
          >
            <Scale size={13} /> Catat Timbangan
          </button>
        </div>
      )}
    </div>
  );
}
