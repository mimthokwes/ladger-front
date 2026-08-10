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
          className="flex items-center gap-1 text-[11px] font-medium text-[#e8a33d] transition-opacity hover:opacity-80"
        >
          <Plus size={12} /> Tambah Posisi
        </button>
      }
    >
      {loading ? (
        <div className="py-12 text-center text-xs text-[#a89a8a]">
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
              className="mt-2 rounded-lg bg-[#e8a33d] px-3 py-1.5 text-xs font-semibold text-black"
            >
              Tambah Posisi Pertama
            </button>
          }
        />
      ) : (
        <div data-lenis-prevent className="w-full overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#2b2119] pb-2 text-left text-[10px] uppercase tracking-wider text-[#a89a8a]">
                <th className="pb-2 pl-2">Asset</th>
                <th className="pb-2 px-3 text-right">Current Price</th>
                <th className="pb-2 px-3 text-right">Nominal / Value</th>
                <th className="pb-2 px-3 text-right">Price Saat Buy</th>
                <th className="pb-2 px-3 text-right">Qty</th>
                <th className="pb-2 px-3 text-right">24H</th>
                <th className="pb-2 px-3 text-right">P&L</th>
                <th className="pb-2 px-3 text-right">Alloc %</th>
                <th className="pb-2 pr-2 text-right">Aksi</th>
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
