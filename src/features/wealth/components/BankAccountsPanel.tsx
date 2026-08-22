// src/features/wealth/components/BankAccountsPanel.tsx
import { Plus, Wallet } from "lucide-react";
import SectionPanel from "@/components/SectionPanel";
import EmptyState from "@/components/EmptyState";
import CategoryRow from "./CategoryRow";
import type { WealthCategory } from "@features/wealth/types/wealth.types";
import { formatIDR } from "@utils/format";

interface BankAccountsPanelProps {
  assets: WealthCategory[];
  totalAssets: number;
  loading: boolean;
  onOpenAddCategory: () => void;
}

export default function BankAccountsPanel({
  assets,
  totalAssets,
  loading,
  onOpenAddCategory,
}: BankAccountsPanelProps) {
  return (
    <SectionPanel
      title="Bank Accounts & Assets"
      action={
        <button
          onClick={onOpenAddCategory}
          className="liquid-glass-btn-primary flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white shadow-md cursor-pointer"
        >
          <Plus size={13} /> Tambah
        </button>
      }
    >
      {loading ? (
        <div className="py-8 text-center text-xs text-slate-400">Memuat kategori...</div>
      ) : assets.length === 0 ? (
        <EmptyState
          icon={Wallet}
          title="Belum ada aset"
          description="Tambah rekening, investasi, atau aset Anda"
        />
      ) : (
        <>
          {assets.map((c) => (
            <CategoryRow key={c.id} category={c} totalReference={totalAssets} />
          ))}
          <div className="mt-4 flex items-center justify-between border-t border-[var(--glass-border)] pt-3">
            <span className="text-xs font-bold text-slate-400">Total Liquid & Assets</span>
            <span className="text-sm font-black text-emerald-400">{formatIDR(totalAssets)}</span>
          </div>
        </>
      )}
    </SectionPanel>
  );
}
