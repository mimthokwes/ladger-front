// src/features/wealth/components/WealthStatRow.tsx
import StatCard from "@/components/StatCard";
import { formatIDRCompact } from "@utils/format";
import type { WealthCategory, WealthSnapshot } from "@features/wealth/types/wealth.types";

interface WealthStatRowProps {
  netWorth: number;
  totalAssets: number;
  liquidCash: number;
  totalLiabilities: number;
  categories: WealthCategory[];
  liabilities: WealthCategory[];
  snapshots: WealthSnapshot[];
}

export default function WealthStatRow({
  netWorth,
  totalAssets,
  liquidCash,
  totalLiabilities,
  categories,
  liabilities,
  snapshots,
}: WealthStatRowProps) {
  const cashAccounts = categories.filter((c) => c.type === "cash");
  const assetCategories = categories.filter((c) => c.type !== "liability");

  // Calculate real net worth delta from last 2 snapshots if available
  let deltaText = "Berdasarkan aset terkini";
  let deltaValue: number | null = null;
  if (snapshots.length >= 2) {
    const sorted = [...snapshots].sort((a, b) => a.period.localeCompare(b.period));
    const latest = sorted[sorted.length - 1];
    const prev = sorted[sorted.length - 2];
    deltaValue = Number(latest.netWorth) - Number(prev.netWorth);
    deltaText = `${deltaValue >= 0 ? "+" : ""}${formatIDRCompact(deltaValue)} vs snapshot lalu`;
  }

  return (
    <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
      <StatCard
        label="Net Worth"
        value={formatIDRCompact(netWorth)}
        badge={
          deltaValue !== null ? (
            <span
              className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${
                deltaValue >= 0
                  ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
                  : "bg-rose-500/15 border-rose-500/30 text-rose-400"
              }`}
            >
              {deltaText}
            </span>
          ) : (
            <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
              {categories.length} kategori aktif
            </span>
          )
        }
        sub="Total nilai kekayaan bersih"
      />
      <StatCard
        label="Total Assets"
        value={formatIDRCompact(totalAssets)}
        badge={
          <span className="rounded-md border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 text-[10px] font-bold text-sky-400">
            {assetCategories.length} aset terdata
          </span>
        }
        sub="Akumulasi seluruh aset aktif"
      />
      <StatCard
        label="Liquid Cash"
        value={formatIDRCompact(liquidCash)}
        badge={
          <span className="rounded-md border border-teal-500/30 bg-teal-500/10 px-2 py-0.5 text-[10px] font-bold text-teal-400">
            {cashAccounts.length} rekening kas
          </span>
        }
        sub="Dana siap pakai & darurat"
      />
      <StatCard
        label="Total Debt"
        value={<span className="text-rose-400">{formatIDRCompact(totalLiabilities)}</span>}
        badge={
          <span className="rounded-md border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-[10px] font-bold text-rose-400">
            {liabilities.length} liabilitas
          </span>
        }
        sub={liabilities.map((l) => l.name).slice(0, 2).join(", ") || "Tidak ada utang tercatat"}
      />
    </div>
  );
}
