// src/pages/InvestmentPages.tsx
import { useState, useMemo } from "react";
import { Plus } from "lucide-react";

import PageHeader from "@/components/PageHeader";
import ConfirmDeleteModal from "@/components/ConfirmDeleteModal";
import {
  useInstrumentsQuery,
  useDeleteInstrumentMutation,
  useRecentTransactionsQuery,
} from "@features/investment/hooks/useInvestmentQueries";
import type { Instrument } from "@features/investment/types/investment.types";
import { toast } from "@lib/toast";

import InvestmentStatRow from "@features/investment/components/InvestmentStatRow";
import HoldingsTable from "@features/investment/components/HoldingsTable";
import PortfolioPerformanceChart, {
  type PerformancePoint,
} from "@features/investment/components/PortfolioPerformanceChart";
import InstrumentAllocationChart, {
  type InstrumentAllocationItem,
} from "@features/investment/components/InstrumentAllocationChart";
import RecentTransactionsPanel from "@features/investment/components/RecentTransactionsPanel";
import AddPositionModal from "@features/investment/components/AddPositionModal";
import AddTxModal from "@features/investment/components/AddTxModal";
import UnifiedAssetSearch from "@features/currency/components/UnifiedAssetSearch";
import LiveMarketTicker from "@features/currency/components/LiveMarketTicker";
import { formatDate } from "@utils/format";

export default function InvestmentPages() {
  const { data: instruments = [], isLoading: loadingInstruments } = useInstrumentsQuery();
  const { data: recentTxs = [] } = useRecentTransactionsQuery();
  const deleteInstrument = useDeleteInstrumentMutation();

  const [addPosOpen, setAddPosOpen] = useState(false);
  const [selectedInitialAsset, setSelectedInitialAsset] = useState<{
    symbol?: string;
    name?: string;
    type?: string;
  } | null>(null);
  const [selectedInstForTx, setSelectedInstForTx] = useState<Instrument | null>(null);
  const [instrumentToDelete, setInstrumentToDelete] = useState<Instrument | null>(null);

  // ── Calculate Real Portfolio Metrics from Recent Transactions & Instruments ─
  const { totalPortfolioEst, totalCostEst, unrealizedGainEst, allocationItems } = useMemo(() => {
    let totalValue = 0;
    let totalCost = 0;

    // Aggregate transactions by instrument
    const txByInst: Record<
      number,
      { buyQty: number; sellQty: number; buyCost: number; sellVal: number }
    > = {};

    for (const tx of recentTxs) {
      const q = parseFloat(tx.quantity) || 0;
      const p = parseFloat(tx.price) || 0;
      const f = parseFloat(tx.fee) || 0;

      if (!txByInst[tx.instrumentId]) {
        txByInst[tx.instrumentId] = { buyQty: 0, sellQty: 0, buyCost: 0, sellVal: 0 };
      }

      if (tx.type === "buy") {
        txByInst[tx.instrumentId].buyQty += q;
        txByInst[tx.instrumentId].buyCost += q * p + f;
      } else {
        txByInst[tx.instrumentId].sellQty += q;
        txByInst[tx.instrumentId].sellVal += q * p - f;
      }
    }

    const items: InstrumentAllocationItem[] = [];

    for (const inst of instruments) {
      const instData = txByInst[inst.id] || { buyQty: 0, sellQty: 0, buyCost: 0, sellVal: 0 };
      const qty = Math.max(0, instData.buyQty - instData.sellQty);
      const netCost = Math.max(0, instData.buyCost - instData.sellVal);
      const avgPrice = instData.buyQty > 0 ? instData.buyCost / instData.buyQty : 0;
      const instVal = qty > 0 ? (avgPrice > 0 ? qty * avgPrice : netCost) : 0;

      totalValue += instVal;
      totalCost += netCost;

      if (qty > 0 || instVal > 0) {
        items.push({
          symbol: inst.symbol,
          name: inst.name,
          type: inst.type,
          value: instVal,
        });
      }
    }

    return {
      totalPortfolioEst: totalValue,
      totalCostEst: totalCost,
      unrealizedGainEst: totalValue - totalCost,
      allocationItems: items,
    };
  }, [instruments, recentTxs]);

  // ── Real Performance Trend Data Points ─────────────────────────────────────
  const performanceTrend: PerformancePoint[] = useMemo(() => {
    if (recentTxs.length === 0) {
      return [];
    }

    const sorted = [...recentTxs].sort(
      (a, b) => new Date(a.transactionDate).getTime() - new Date(b.transactionDate).getTime()
    );

    let cumulative = 0;
    const points: PerformancePoint[] = [];

    for (const tx of sorted) {
      const q = parseFloat(tx.quantity) || 0;
      const p = parseFloat(tx.price) || 0;
      if (tx.type === "buy") cumulative += q * p;
      else cumulative -= q * p;

      const dateLabel = formatDate(tx.transactionDate);
      points.push({
        month: dateLabel,
        value: Math.max(0, cumulative),
      });
    }

    return points.slice(-8);
  }, [recentTxs]);

  const handleConfirmDelete = () => {
    if (!instrumentToDelete) return;
    deleteInstrument.mutate(instrumentToDelete.id, {
      onSuccess: () => {
        toast.success(`Instrumen ${instrumentToDelete.symbol} berhasil dihapus`);
        setInstrumentToDelete(null);
      },
      onError: (e) => toast.error(e.message),
    });
  };

  const handleOpenAddWithAsset = (asset: { symbol: string; name: string; type: string }) => {
    setSelectedInitialAsset(asset);
    setAddPosOpen(true);
  };

  return (
    <div className="min-h-full space-y-4 sm:space-y-6 bg-transparent p-3.5 sm:p-6 lg:p-8 text-[var(--text)]">
      {/* Page Header */}
      <PageHeader
        title="Investments"
        subtitle="Portofolio, posisi saham, crypto & transaksi riil"
        action={
          <button
            onClick={() => {
              setSelectedInitialAsset(null);
              setAddPosOpen(true);
            }}
            className="liquid-glass-btn-primary flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold text-black shadow-md"
          >
            <Plus size={13} />
            Tambah Posisi
          </button>
        }
      />

      {/* TOP SECTION: Unified Crypto & Stock Search (Placed at Top) */}
      <UnifiedAssetSearch onAddPositionWithAsset={handleOpenAddWithAsset} />

      {/* TOP SECTION: Live Market Price Tickers */}
      <LiveMarketTicker />

      {/* Real Investment Stat Row */}
      <InvestmentStatRow
        totalPortfolioValue={totalPortfolioEst}
        totalInvestedCost={totalCostEst}
        unrealizedGain={unrealizedGainEst}
        activeHoldingsCount={instruments.length}
      />

      {/* Compact Portfolio Performance Chart */}
      <PortfolioPerformanceChart
        data={performanceTrend}
        currentValue={totalPortfolioEst}
      />

      {/* Middle Grid: Instrument Allocation Pie Chart (Left) & Recent Transactions (Right) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <InstrumentAllocationChart
          data={allocationItems}
          totalValue={totalPortfolioEst}
        />
        <RecentTransactionsPanel />
      </div>

      {/* Bottom: Holdings Table (Full Width) */}
      <div className="w-full">
        <HoldingsTable
          instruments={instruments}
          loading={loadingInstruments}
          totalPortfolioValue={totalPortfolioEst}
          onAddPosition={() => {
            setSelectedInitialAsset(null);
            setAddPosOpen(true);
          }}
          onAddTx={(inst) => setSelectedInstForTx(inst)}
          onDeleteInstrument={(inst) => setInstrumentToDelete(inst)}
        />
      </div>

      {/* Modals */}
      <AddPositionModal
        open={addPosOpen}
        onClose={() => {
          setAddPosOpen(false);
          setSelectedInitialAsset(null);
        }}
        initialData={selectedInitialAsset}
      />
      <AddTxModal
        open={!!selectedInstForTx}
        onClose={() => setSelectedInstForTx(null)}
        instrument={selectedInstForTx}
      />
      <ConfirmDeleteModal
        open={!!instrumentToDelete}
        onClose={() => setInstrumentToDelete(null)}
        onConfirm={handleConfirmDelete}
        itemSymbol={instrumentToDelete?.symbol}
        itemName={instrumentToDelete?.name}
        isLoading={deleteInstrument.isPending}
      />
    </div>
  );
}