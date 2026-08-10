// src/pages/WealthPages.tsx
import { useState, useMemo } from "react";
import { Plus, Camera } from "lucide-react";

import PageHeader from "@/components/PageHeader";
import {
  useWealthCategoriesQuery,
  useWealthSnapshotsQuery,
} from "@features/wealth/hooks/useWealthQueries";
import type { CategoryType } from "@features/wealth/types/wealth.types";

import WealthStatRow from "@features/wealth/components/WealthStatRow";
import BankAccountsPanel from "@features/wealth/components/BankAccountsPanel";
import LiabilitiesPanel from "@features/wealth/components/LiabilitiesPanel";
import AddCategoryModal from "@features/wealth/components/AddCategoryModal";
import AddSnapshotModal from "@features/wealth/components/AddSnapshotModal";
import CashflowHistoryChart, {
  type CashflowChartItem,
} from "@features/wealth/components/CashflowHistoryChart";
import AssetDistributionPanel from "@features/wealth/components/AssetDistributionPanel";
import SnapshotHistoryTable from "@features/wealth/components/SnapshotHistoryTable";
import { formatDate } from "@utils/format";

const ASSET_TYPES: CategoryType[] = ["cash", "investment", "property", "receivable"];
const LIABILITY_TYPES: CategoryType[] = ["liability"];

export default function WealthPages() {
  const { data: categories = [], isLoading: loadingCats } = useWealthCategoriesQuery();
  const { data: snapshots = [] } = useWealthSnapshotsQuery();
  const [addCatOpen, setAddCatOpen] = useState(false);
  const [addSnapOpen, setAddSnapOpen] = useState(false);

  // ── Derived metrics from real data ──────────────────────────────────────────
  const assets = useMemo(
    () => categories.filter((c) => ASSET_TYPES.includes(c.type)),
    [categories]
  );
  const liabilities = useMemo(
    () => categories.filter((c) => LIABILITY_TYPES.includes(c.type)),
    [categories]
  );

  const totalAssets = useMemo(
    () => assets.reduce((s, c) => s + Number(c.currentAmount), 0),
    [assets]
  );
  const totalLiabilities = useMemo(
    () => liabilities.reduce((s, c) => s + Number(c.currentAmount), 0),
    [liabilities]
  );
  const netWorth = totalAssets - totalLiabilities;
  const liquidCash = useMemo(
    () =>
      categories
        .filter((c) => c.type === "cash")
        .reduce((s, c) => s + Number(c.currentAmount), 0),
    [categories]
  );

  // ── Real Cashflow & Wealth History from Snapshots ───────────────────────────
  const chartData: CashflowChartItem[] = useMemo(() => {
    if (!snapshots || snapshots.length === 0) {
      return [];
    }

    // Sort snapshots chronologically
    const sorted = [...snapshots].sort((a, b) => a.period.localeCompare(b.period));

    return sorted.map((snap) => {
      let income = 0;
      let expense = 0;

      for (const item of snap.items) {
        const amt = Number(item.amount);
        if (item.category.type === "liability") {
          expense += amt;
        } else {
          income += amt;
        }
      }

      const monthLabel = formatDate(snap.period);

      return {
        month: monthLabel,
        income,
        expense,
        netWorth: Number(snap.netWorth),
      };
    });
  }, [snapshots]);

  return (
    <div className="min-h-full space-y-4 sm:space-y-6 bg-[#0d0a08] p-3.5 sm:p-6 lg:p-8">
      {/* Header */}
      <PageHeader
        title="Wealth"
        subtitle="Manajemen rekening, aset, liabilitas & riwayat kekayaan riil"
        action={
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setAddSnapOpen(true)}
              className="flex items-center gap-1.5 rounded-lg border border-[#2b2119] bg-[#14100a] px-3.5 py-1.5 text-xs text-[#a89a8a] transition-colors hover:bg-[#1c1710] hover:text-[#f0c896]"
            >
              <Camera size={13} />
              Catat Snapshot
            </button>
            <button
              onClick={() => setAddCatOpen(true)}
              className="flex items-center gap-1.5 rounded-lg bg-[#e8a33d] px-3.5 py-1.5 text-xs font-semibold text-black transition-colors hover:bg-[#d4922c]"
            >
              <Plus size={13} />
              Tambah Kategori
            </button>
          </div>
        }
      />

      {/* Stat Row */}
      <WealthStatRow
        netWorth={netWorth}
        totalAssets={totalAssets}
        liquidCash={liquidCash}
        totalLiabilities={totalLiabilities}
        categories={categories}
        liabilities={liabilities}
        snapshots={snapshots}
      />

      {/* Cashflow & Wealth History Chart */}
      <CashflowHistoryChart
        data={chartData}
        onOpenAddSnapshot={() => setAddSnapOpen(true)}
      />

      {/* Grid: Bank Accounts & (Liabilities + Real Asset Distribution) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <BankAccountsPanel
          assets={assets}
          totalAssets={totalAssets}
          loading={loadingCats}
          onOpenAddCategory={() => setAddCatOpen(true)}
        />

        <div className="flex flex-col gap-6">
          <LiabilitiesPanel
            liabilities={liabilities}
            totalLiabilities={totalLiabilities}
            onOpenAddCategory={() => setAddCatOpen(true)}
          />
          <AssetDistributionPanel
            categories={categories}
            totalAssets={totalAssets}
            totalLiabilities={totalLiabilities}
            onOpenAddCategory={() => setAddCatOpen(true)}
          />
        </div>
      </div>

      {/* Snapshot History Table */}
      <SnapshotHistoryTable snapshots={snapshots} />

      {/* Modals */}
      <AddCategoryModal open={addCatOpen} onClose={() => setAddCatOpen(false)} />
      <AddSnapshotModal
        open={addSnapOpen}
        onClose={() => setAddSnapOpen(false)}
        categories={categories}
      />
    </div>
  );
}
