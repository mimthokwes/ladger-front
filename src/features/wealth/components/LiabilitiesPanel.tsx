// src/features/wealth/components/LiabilitiesPanel.tsx
import { Plus, Wallet } from "lucide-react";
import SectionPanel from "@/components/SectionPanel";
import EmptyState from "@/components/EmptyState";
import CategoryRow from "./CategoryRow";
import type { WealthCategory } from "@features/wealth/types/wealth.types";
import { formatIDR } from "@utils/format";

interface LiabilitiesPanelProps {
  liabilities: WealthCategory[];
  totalLiabilities: number;
  onOpenAddCategory: () => void;
}

export default function LiabilitiesPanel({
  liabilities,
  totalLiabilities,
  onOpenAddCategory,
}: LiabilitiesPanelProps) {
  return (
    <SectionPanel
      title="Liabilities"
      action={
        <button
          onClick={onOpenAddCategory}
          className="liquid-glass-btn-primary flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white shadow-md cursor-pointer"
        >
          <Plus size={13} /> Tambah
        </button>
      }
    >
      {liabilities.length === 0 ? (
        <EmptyState
          icon={Wallet}
          title="Tidak ada utang"
          description="Catat utang atau liabilitas aktif Anda"
        />
      ) : (
        <>
          {liabilities.map((c) => (
            <CategoryRow key={c.id} category={c} totalReference={totalLiabilities} />
          ))}
          <div className="mt-4 flex items-center justify-between border-t border-[var(--glass-border)] pt-3">
            <span className="text-xs font-bold text-slate-400">Total Liabilities</span>
            <span className="text-sm font-black text-rose-400">{formatIDR(totalLiabilities)}</span>
          </div>
        </>
      )}
    </SectionPanel>
  );
}
