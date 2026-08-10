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
          className="flex items-center gap-1 text-[11px] font-medium text-[#e8a33d] transition-opacity hover:opacity-80"
        >
          <Plus size={12} /> Tambah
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
          <div className="mt-4 flex items-center justify-between border-t border-[#2b2119] pt-3">
            <span className="text-xs font-semibold text-[#a89a8a]">Total Liabilities</span>
            <span className="text-sm font-bold text-[#c23417]">{formatIDR(totalLiabilities)}</span>
          </div>
        </>
      )}
    </SectionPanel>
  );
}
