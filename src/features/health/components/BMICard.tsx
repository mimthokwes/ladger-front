// src/features/health/components/BMICard.tsx
import { Activity, AlertTriangle, CheckCircle2, ShieldAlert, Scale } from "lucide-react";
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
          textColor: "text-sky-400",
          bgColor: "bg-sky-500/15",
          borderColor: "border-sky-500/40",
          icon: AlertTriangle,
        };
      case "normal":
        return {
          textColor: "text-emerald-400",
          bgColor: "bg-emerald-500/15",
          borderColor: "border-emerald-500/40",
          icon: CheckCircle2,
        };
      case "overweight":
        return {
          textColor: "text-amber-400",
          bgColor: "bg-amber-500/15",
          borderColor: "border-amber-500/40",
          icon: AlertTriangle,
        };
      case "obese":
      default:
        return {
          textColor: "text-rose-400",
          bgColor: "bg-rose-500/15",
          borderColor: "border-rose-500/40",
          icon: ShieldAlert,
        };
    }
  };

  const theme = getCategoryTheme();
  const StatusIcon = theme.icon;

  return (
    <div className="liquid-glass-card flex flex-col justify-between p-6 shadow-2xl">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity size={16} className="text-sky-400" />
            <span className="text-[10.5px] font-extrabold uppercase tracking-widest text-[var(--accent)]">
              Indeks Massa Tubuh (BMI)
            </span>
          </div>

          <span
            className={`flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-black ${theme.bgColor} ${theme.textColor} ${theme.borderColor}`}
          >
            <StatusIcon size={13} />
            {label}
          </span>
        </div>

        {/* Big BMI Display & Stats */}
        <div className="mt-5 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-2">
              <span className={`text-3xl sm:text-4xl font-black ${theme.textColor}`}>{bmi}</span>
              <span className="text-xs font-semibold text-slate-400">kg/m²</span>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Tinggi: <strong className="text-[var(--text-h)]">{heightCm} cm</strong> • Berat:{" "}
              <strong className="text-[var(--text-h)]">{weightKg} kg</strong>
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-3 text-right shadow-sm">
            <span className="text-[9.5px] uppercase font-bold text-slate-400 tracking-wider">
              Rentang Ideal Anda
            </span>
            <p className="text-xs sm:text-sm font-black text-emerald-400 mt-0.5">
              {idealWeightMin} - {idealWeightMax} kg
            </p>
          </div>
        </div>

        {/* Visual Gauge Bar */}
        <div className="mt-5 space-y-1.5">
          <div className="relative h-3 w-full overflow-hidden rounded-full bg-[var(--glass-bg)] p-0.5 border border-[var(--glass-border)]">
            {/* Color spectrum gradients */}
            <div className="flex h-full w-full rounded-full overflow-hidden">
              <div className="h-full w-[25%] bg-sky-400" title="Kurus (< 18.5)" />
              <div className="h-full w-[35%] bg-emerald-400" title="Normal (18.5 - 24.9)" />
              <div className="h-full w-[20%] bg-amber-400" title="Overweight (25.0 - 29.9)" />
              <div className="h-full w-[20%] bg-rose-400" title="Obesitas (>= 30.0)" />
            </div>

            {/* Marker Indicator */}
            <div
              className="absolute top-0 -ml-1 h-3 w-2 rounded-full border border-black bg-white shadow-md transition-all duration-500"
              style={{ left: `${gaugePercent}%` }}
            />
          </div>

          {/* Gauge Labels */}
          <div className="flex justify-between text-[9.5px] font-bold text-slate-400">
            <span className="text-sky-400">Kurus (&lt;18.5)</span>
            <span className="text-emerald-400">Ideal (18.5-24.9)</span>
            <span className="text-amber-400">Overweight (25-29.9)</span>
            <span className="text-rose-400">Obesitas (≥30)</span>
          </div>
        </div>

        {/* Warning / Status Card */}
        <div
          className={`mt-5 flex items-start gap-3 rounded-2xl border p-3.5 text-xs leading-relaxed shadow-sm ${
            isWarning
              ? `${theme.bgColor} ${theme.borderColor} ${theme.textColor}`
              : "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
          }`}
        >
          <StatusIcon size={17} className="mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <p className="font-bold">{isWarning ? "Peringatan BMI" : "Kondisi Tubuh Optimal"}</p>
            <p className="mt-0.5 text-[11px] text-slate-300 leading-relaxed">{warningMessage}</p>
          </div>
        </div>
      </div>

      {/* Action Footer */}
      {onOpenLogWeight && (
        <div className="mt-5 pt-4 border-t border-[var(--glass-border)] flex items-center justify-between">
          <span className="text-[11px] text-slate-400 font-medium">Ingin memperbarui timbangan hari ini?</span>
          <button
            onClick={onOpenLogWeight}
            className="liquid-glass-btn-primary flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-white shadow-md cursor-pointer"
          >
            <Scale size={13} /> Catat Timbangan
          </button>
        </div>
      )}
    </div>
  );
}
