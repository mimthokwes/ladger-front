// src/features/wealth/components/AssetDistributionPanel.tsx
import { useMemo } from "react";
import { PieChart, Plus } from "lucide-react";
import SectionPanel from "@/components/SectionPanel";
import EmptyState from "@/components/EmptyState";
import { formatIDR } from "@utils/format";
import type { WealthCategory } from "@features/wealth/types/wealth.types";

interface AssetDistributionPanelProps {
  categories: WealthCategory[];
  totalAssets: number;
  totalLiabilities: number;
  onOpenAddCategory?: () => void;
}

interface CategoryGroup {
  type: string;
  label: string;
  amount: number;
  percentage: number;
  count: number;
  color: string;
  badge: string;
  badgeColor: string;
}

export default function AssetDistributionPanel({
  categories,
  totalAssets,
  totalLiabilities,
  onOpenAddCategory,
}: AssetDistributionPanelProps) {
  const groups: CategoryGroup[] = useMemo(() => {
    const cashCategories = categories.filter((c) => c.type === "cash");
    const investCategories = categories.filter((c) => c.type === "investment");
    const propertyCategories = categories.filter((c) => c.type === "property");
    const receivableCategories = categories.filter((c) => c.type === "receivable");
    const liabilityCategories = categories.filter((c) => c.type === "liability");

    const cashSum = cashCategories.reduce((s, c) => s + Number(c.currentAmount), 0);
    const investSum = investCategories.reduce((s, c) => s + Number(c.currentAmount), 0);
    const propertySum = propertyCategories.reduce((s, c) => s + Number(c.currentAmount), 0);
    const receivableSum = receivableCategories.reduce((s, c) => s + Number(c.currentAmount), 0);
    const liabilitySum = liabilityCategories.reduce((s, c) => s + Number(c.currentAmount), 0);

    const baseAsset = totalAssets > 0 ? totalAssets : 1;

    const list: CategoryGroup[] = [
      {
        type: "cash",
        label: "Kas & Rekening Bank",
        amount: cashSum,
        percentage: (cashSum / baseAsset) * 100,
        count: cashCategories.length,
        color: "bg-sky-400",
        badge: "Kas Lancar",
        badgeColor: "text-sky-400 bg-sky-500/10 border-sky-500/30",
      },
      {
        type: "investment",
        label: "Saham, Reksadana & Crypto",
        amount: investSum,
        percentage: (investSum / baseAsset) * 100,
        count: investCategories.length,
        color: "bg-indigo-400",
        badge: "Investasi",
        badgeColor: "text-indigo-400 bg-indigo-500/10 border-indigo-500/30",
      },
      {
        type: "property",
        label: "Properti & Real Estate",
        amount: propertySum,
        percentage: (propertySum / baseAsset) * 100,
        count: propertyCategories.length,
        color: "bg-purple-400",
        badge: "Aset Tetap",
        badgeColor: "text-purple-400 bg-purple-500/10 border-purple-500/30",
      },
      {
        type: "receivable",
        label: "Piutang & Tagihan",
        amount: receivableSum,
        percentage: (receivableSum / baseAsset) * 100,
        count: receivableCategories.length,
        color: "bg-teal-400",
        badge: "Piutang",
        badgeColor: "text-teal-400 bg-teal-500/10 border-teal-500/30",
      },
      {
        type: "liability",
        label: "Utang & Liabilitas",
        amount: liabilitySum,
        percentage: totalAssets > 0 ? (liabilitySum / totalAssets) * 100 : 0,
        count: liabilityCategories.length,
        color: "bg-rose-400",
        badge: "Kewajiban",
        badgeColor: "text-rose-400 bg-rose-500/10 border-rose-500/30",
      },
    ];

    return list.filter((g) => g.count > 0 || g.amount > 0);
  }, [categories, totalAssets, totalLiabilities]);

  return (
    <SectionPanel
      title="Asset & Wealth Distribution"
      action={
        onOpenAddCategory && (
          <button
            onClick={onOpenAddCategory}
            className="liquid-glass-btn-primary flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white shadow-md cursor-pointer"
          >
            <Plus size={13} /> Tambah Kategori
          </button>
        )
      }
    >
      {groups.length === 0 ? (
        <EmptyState
          icon={PieChart}
          title="Belum ada kategori aset"
          description="Tambahkan kategori kas, investasi, properti, atau utang Anda"
          action={
            onOpenAddCategory && (
              <button
                onClick={onOpenAddCategory}
                className="liquid-glass-btn-primary mt-2 flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white shadow-md cursor-pointer"
              >
                Tambah Kategori Pertama
              </button>
            )
          }
        />
      ) : (
        <div className="space-y-4">
          {/* Multi-segment Distribution Bar */}
          {totalAssets > 0 && (
            <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[var(--glass-bg)] border border-[var(--glass-border)] p-0.5">
              {groups
                .filter((g) => g.type !== "liability" && g.amount > 0)
                .map((g) => (
                  <div
                    key={g.type}
                    style={{ width: `${Math.max(2, g.percentage)}%` }}
                    className={`h-full first:rounded-l-full last:rounded-r-full ${g.color}`}
                    title={`${g.label}: ${g.percentage.toFixed(1)}%`}
                  />
                ))}
            </div>
          )}

          {/* Table Breakdown */}
          <div data-lenis-prevent className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-[var(--glass-border)] pb-2 text-left text-[10px] uppercase font-bold tracking-wider text-slate-400">
                  <th className="pb-2.5">Kategori Alokasi</th>
                  <th className="pb-2.5 text-right">Jumlah Nilai</th>
                  <th className="pb-2.5 text-right">% Aset</th>
                  <th className="pb-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--glass-border)]/50">
                {groups.map((group) => (
                  <tr key={group.type} className="hover:bg-[var(--glass-bg-hover)] transition-colors">
                    <td className="py-2.5">
                      <div className="flex items-center gap-2">
                        <span className={`h-2.5 w-2.5 rounded-full ${group.color}`} />
                        <div>
                          <p className="font-bold text-[var(--text-h)]">{group.label}</p>
                          <p className="text-[10px] text-slate-400 font-medium">{group.count} item terdaftar</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-2.5 text-right font-black text-[var(--text-h)]">
                      {formatIDR(group.amount)}
                    </td>
                    <td className="py-2.5 text-right font-bold text-slate-400">
                      {group.type === "liability"
                        ? `${group.percentage.toFixed(1)}% rasio utang`
                        : `${group.percentage.toFixed(1)}%`}
                    </td>
                    <td className="py-2.5 text-right">
                      <span
                        className={`inline-block rounded-md border px-2 py-0.5 text-[9px] font-bold ${group.badgeColor}`}
                      >
                        {group.badge}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </SectionPanel>
  );
}
