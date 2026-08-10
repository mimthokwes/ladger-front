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
              className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                deltaValue >= 0
                  ? "bg-[#5fae9d]/15 text-[#5fae9d]"
                  : "bg-[#c23417]/15 text-[#c23417]"
              }`}
            >
              {deltaText}
            </span>
          ) : (
            <span className="rounded bg-[#5fae9d]/10 px-2 py-0.5 text-[10px] font-medium text-[#5fae9d]">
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
          <span className="rounded bg-[#e8a33d]/10 px-2 py-0.5 text-[10px] font-medium text-[#e8a33d]">
            {assetCategories.length} aset terdata
          </span>
        }
        sub="Akumulasi seluruh aset aktif"
      />
      <StatCard
        label="Liquid Cash"
        value={formatIDRCompact(liquidCash)}
        badge={
          <span className="rounded bg-[#5fae9d]/10 px-2 py-0.5 text-[10px] font-medium text-[#5fae9d]">
            {cashAccounts.length} rekening kas
          </span>
        }
        sub="Dana siap pakai & darurat"
      />
      <StatCard
        label="Total Debt"
        value={<span className="text-[#c23417]">{formatIDRCompact(totalLiabilities)}</span>}
        badge={
          <span className="rounded bg-[#c23417]/10 px-2 py-0.5 text-[10px] font-medium text-[#c23417]">
            {liabilities.length} liabilitas
          </span>
        }
        sub={liabilities.map((l) => l.name).slice(0, 2).join(", ") || "Tidak ada utang tercatat"}
      />
    </div>
  );
}
