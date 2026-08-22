// src/features/investment/components/HoldingsTable.tsx
import { Plus, Layers } from "lucide-react";
import SectionPanel from "@/components/SectionPanel";
import EmptyState from "@/components/EmptyState";
import type { Instrument } from "@features/investment/types/investment.types";
import HoldingRow from "./HoldingRow";

interface HoldingsTableProps {
  instruments: Instrument[];
  loading: boolean;
  totalPortfolioValue: number;
  onAddPosition: () => void;
  onAddTx: (instrument: Instrument) => void;
  onDeleteInstrument: (instrument: Instrument) => void;
}

export default function HoldingsTable({
  instruments,
  loading,
  totalPortfolioValue,
  onAddPosition,
  onAddTx,
  onDeleteInstrument,
}: HoldingsTableProps) {
  return (
    <SectionPanel
      title="Holdings & Portofolio Aset"
      action={
        <button
          onClick={onAddPosition}
          className="liquid-glass-btn-primary flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white shadow-md cursor-pointer"
        >
          <Plus size={13} /> Tambah Posisi
        </button>
      }
    >
      {loading ? (
        <div className="py-12 text-center text-xs text-slate-400">
          Memuat portofolio aset...
        </div>
      ) : instruments.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="Belum ada posisi investasi"
          description="Tambahkan saham, crypto, ETF, atau instrumen investasi Anda"
          action={
            <button
              onClick={onAddPosition}
              className="liquid-glass-btn-primary mt-2 flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white shadow-md cursor-pointer"
            >
              Tambah Posisi Pertama
            </button>
          }
        />
      ) : (
        <div data-lenis-prevent className="w-full overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[var(--glass-border)] pb-2 text-left text-[10px] uppercase font-bold tracking-wider text-slate-400">
                <th className="pb-3 pl-2">Asset</th>
                <th className="pb-3 px-3 text-right">Current Price</th>
                <th className="pb-3 px-3 text-right">Nominal / Value</th>
                <th className="pb-3 px-3 text-right">Price Saat Buy</th>
                <th className="pb-3 px-3 text-right">Qty</th>
                <th className="pb-3 px-3 text-right">24H</th>
                <th className="pb-3 px-3 text-right">P&L</th>
                <th className="pb-3 px-3 text-right">Alloc %</th>
                <th className="pb-3 pr-2 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {instruments.map((inst) => (
                <HoldingRow
                  key={inst.id}
                  instrument={inst}
                  totalPortfolioValue={totalPortfolioValue}
                  onAddTx={onAddTx}
                  onDelete={onDeleteInstrument}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </SectionPanel>
  );
}
