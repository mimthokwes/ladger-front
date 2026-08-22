// src/features/dashboard/components/DashboardStatRow.tsx
import { Wallet, TrendingUp, HeartPulse } from "lucide-react";
import StatCard from "@/components/StatCard";
import { formatIDRCompact } from "@utils/format";
import type { WealthCategory } from "@features/wealth/types/wealth.types";
import type { HealthProfile } from "@features/health/types/health.types";

interface DashboardStatRowProps {
  netWorth: number;
  totalAssets: number;
  liquidCash: number;
  totalLiabilities: number;
  categories: WealthCategory[];
  documentsCount: number;
  instrumentsCount: number;
  healthProfile?: HealthProfile | null;
}

export default function DashboardStatRow({
  netWorth,
  totalAssets,
  liquidCash,
  categories,
  instrumentsCount,
  healthProfile,
}: DashboardStatRowProps) {
  const cashCount = categories.filter((c) => c.type === "cash").length;

  const bmiEval = healthProfile?.bmiEvaluation;
  const weightKg = healthProfile?.weightKg;

  let bmiValueNode: React.ReactNode = <span className="text-slate-500">—</span>;
  let bmiBadgeNode: React.ReactNode = (
    <span className="flex items-center gap-1 rounded-md border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 text-[10px] font-bold text-sky-400">
      <HeartPulse size={11} /> Belum diisi
    </span>
  );
  let bmiSubText = "Kelola data di menu Health";

  if (bmiEval && weightKg !== undefined) {
    const isWarning = bmiEval.isWarning;
    const isUnder = bmiEval.category === "underweight";
    const textColor = isWarning
      ? isUnder
        ? "text-sky-400"
        : "text-rose-400"
      : "text-emerald-400";
    const badgeColor = isWarning
      ? isUnder
        ? "border border-sky-500/30 bg-sky-500/15 text-sky-400"
        : "border border-rose-500/30 bg-rose-500/15 text-rose-400"
      : "border border-emerald-500/30 bg-emerald-500/15 text-emerald-400";

    bmiValueNode = <span className={textColor}>{bmiEval.bmi} BMI</span>;
    bmiBadgeNode = (
      <span
        className={`flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold ${badgeColor}`}
      >
        <HeartPulse size={11} /> {bmiEval.label}
      </span>
    );
    bmiSubText = `Berat ${weightKg} kg (Ideal: ${bmiEval.idealWeightMin} - ${bmiEval.idealWeightMax} kg)`;
  }

  return (
    <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
      {/* 1. Net Worth */}
      <StatCard
        label="Net Worth"
        value={formatIDRCompact(netWorth)}
        badge={
          <span className="flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
            <Wallet size={11} /> Real-time
          </span>
        }
        sub={`Total nilai aset ${formatIDRCompact(totalAssets)}`}
      />

      {/* 2. Liquid Cash */}
      <StatCard
        label="Liquid Cash"
        value={formatIDRCompact(liquidCash)}
        badge={
          <span className="rounded-md border border-teal-500/30 bg-teal-500/10 px-2 py-0.5 text-[10px] font-bold text-teal-400">
            {cashCount} akun aktif
          </span>
        }
        sub="Dana kas siap pakai"
      />

      {/* 3. Investasi & Instrumen */}
      <StatCard
        label="Investasi & Posisi"
        value={`${instrumentsCount} Instrumen`}
        badge={
          <span className="flex items-center gap-1 rounded-md border border-indigo-500/30 bg-indigo-500/15 px-2 py-0.5 text-[10px] font-bold text-indigo-400">
            <TrendingUp size={11} /> Saham & Crypto
          </span>
        }
        sub="Aset portofolio terdaftar"
      />

      {/* 4. Skor Kesehatan & BMI */}
      <StatCard
        label="Skor Kesehatan"
        value={bmiValueNode}
        badge={bmiBadgeNode}
        sub={bmiSubText}
      />
    </div>
  );
}

