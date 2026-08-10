// src/features/wealth/components/AssetDistributionPanel.tsx
import { useMemo } from "react";
import { PieChart, ArrowUpRight, Plus } from "lucide-react";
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
        color: "bg-[#5fae9d]",
        badge: "Kas Lancar",
        badgeColor: "text-[#5fae9d] bg-[#5fae9d]/10 border-[#5fae9d]/30",
      },
      {
        type: "investment",
        label: "Saham, Reksadana & Crypto",
        amount: investSum,
        percentage: (investSum / baseAsset) * 100,
        count: investCategories.length,
        color: "bg-[#e8a33d]",
        badge: "Investasi",
        badgeColor: "text-[#e8a33d] bg-[#e8a33d]/10 border-[#e8a33d]/30",
      },
      {
        type: "property",
        label: "Properti & Real Estate",
        amount: propertySum,
        percentage: (propertySum / baseAsset) * 100,
        count: propertyCategories.length,
        color: "bg-[#60a5fa]",
        badge: "Aset Tetap",
        badgeColor: "text-[#60a5fa] bg-[#60a5fa]/10 border-[#60a5fa]/30",
      },
      {
        type: "receivable",
        label: "Piutang & Tagihan",
        amount: receivableSum,
        percentage: (receivableSum / baseAsset) * 100,
        count: receivableCategories.length,
        color: "bg-[#a78bfa]",
        badge: "Piutang",
        badgeColor: "text-[#a78bfa] bg-[#a78bfa]/10 border-[#a78bfa]/30",
      },
      {
        type: "liability",
        label: "Utang & Liabilitas",
        amount: liabilitySum,
        percentage: totalAssets > 0 ? (liabilitySum / totalAssets) * 100 : 0,
        count: liabilityCategories.length,
        color: "bg-[#c23417]",
        badge: "Kewajiban",
        badgeColor: "text-[#c23417] bg-[#c23417]/10 border-[#c23417]/30",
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
            className="flex items-center gap-1 text-[11px] font-medium text-[#e8a33d] transition-opacity hover:opacity-80"
          >
            <Plus size={12} /> Tambah Kategori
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
                className="mt-2 rounded-lg bg-[#e8a33d] px-3 py-1.5 text-xs font-semibold text-black"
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
            <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[#1c1710] p-0.5">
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
                <tr className="border-b border-[#2b2119] pb-2 text-left text-[10px] uppercase tracking-wider text-[#a89a8a]">
                  <th className="pb-2 font-normal">Kategori Alokasi</th>
                  <th className="pb-2 text-right font-normal">Jumlah Nilai</th>
                  <th className="pb-2 text-right font-normal">% Aset</th>
                  <th className="pb-2 text-right font-normal">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2b2119]/40">
                {groups.map((group) => (
                  <tr key={group.type} className="hover:bg-[#14100a]/40 transition-colors">
                    <td className="py-2.5">
                      <div className="flex items-center gap-2">
                        <span className={`h-2 w-2 rounded-full ${group.color}`} />
                        <div>
                          <p className="font-semibold text-[#f0c896]">{group.label}</p>
                          <p className="text-[10px] text-[#a89a8a]">{group.count} item terdaftar</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-2.5 text-right font-medium text-[#f0c896]">
                      {formatIDR(group.amount)}
                    </td>
                    <td className="py-2.5 text-right font-semibold text-[#a89a8a]">
                      {group.type === "liability"
                        ? `${group.percentage.toFixed(1)}% rasio utang`
                        : `${group.percentage.toFixed(1)}%`}
                    </td>
                    <td className="py-2.5 text-right">
                      <span
                        className={`inline-block rounded border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider ${group.badgeColor}`}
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
