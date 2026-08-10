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
          className="flex items-center gap-1 text-[11px] font-medium text-[#e8a33d] transition-opacity hover:opacity-80"
        >
          <Plus size={12} /> Tambah
        </button>
      }
    >
      {loading ? (
        <div className="py-8 text-center text-xs text-[#a89a8a]">Memuat kategori...</div>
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
          <div className="mt-4 flex items-center justify-between border-t border-[#2b2119] pt-3">
            <span className="text-xs font-semibold text-[#a89a8a]">Total Liquid & Assets</span>
            <span className="text-sm font-bold text-[#5fae9d]">{formatIDR(totalAssets)}</span>
          </div>
        </>
      )}
    </SectionPanel>
  );
}
