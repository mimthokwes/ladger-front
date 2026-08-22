// src/features/investment/components/InvestmentStatRow.tsx
import { ArrowUpRight, ArrowDownRight, Wallet, TrendingUp } from "lucide-react";
import StatCard from "@/components/StatCard";
import { formatIDRCompact, formatPercent } from "@utils/format";

interface InvestmentStatRowProps {
  totalPortfolioValue: number;
  totalInvestedCost: number;
  unrealizedGain: number;
  activeHoldingsCount: number;
}

export default function InvestmentStatRow({
  totalPortfolioValue,
  totalInvestedCost,
  unrealizedGain,
  activeHoldingsCount,
}: InvestmentStatRowProps) {
  const isGainPositive = unrealizedGain >= 0;
  const gainPct =
    totalInvestedCost > 0 ? (unrealizedGain / totalInvestedCost) * 100 : 0;

  return (
    <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
      <StatCard
        label="Portfolio Value"
        value={formatIDRCompact(totalPortfolioValue)}
        badge={
          <span className="flex items-center gap-1 rounded bg-sky-500/15 px-1.5 py-0.5 text-[9px] sm:text-[10px] font-medium text-sky-400">
            <Wallet size={10} /> Nilai Pasar
          </span>
        }
        sub="Akumulasi nilai pasar saat ini"
      />
      <StatCard
        label="Invested Cost"
        value={formatIDRCompact(totalInvestedCost)}
        badge={
          <span className="rounded bg-slate-500/15 px-1.5 py-0.5 text-[9px] sm:text-[10px] font-medium text-slate-400">
            Modal Pokok
          </span>
        }
        sub="Modal beli + fee transaksi"
      />
      <StatCard
        label="Unrealised P&L"
        value={
          <span className={isGainPositive ? "text-emerald-400" : "text-rose-400"}>
            {isGainPositive ? "+" : ""}
            {formatIDRCompact(unrealizedGain)}
          </span>
        }
        badge={
          <span
            className={`flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[9px] sm:text-[10px] font-medium ${
              isGainPositive
                ? "bg-emerald-500/15 text-emerald-400"
                : "bg-rose-500/15 text-rose-400"
            }`}
          >
            {isGainPositive ? <ArrowUpRight size={10} /> : <ArrowDownRight size={10} />}
            {formatPercent(gainPct)}
          </span>
        }
        sub="Floating profit/loss"
      />
      <StatCard
        label="Active Holdings"
        value={`${activeHoldingsCount} Aset`}
        badge={
          <span className="flex items-center gap-1 rounded bg-[#60a5fa]/15 px-1.5 py-0.5 text-[9px] sm:text-[10px] font-medium text-[#60a5fa]">
            <TrendingUp size={10} /> Portofolio
          </span>
        }
        sub="Saham & crypto terdaftar"
      />
    </div>
  );
}
