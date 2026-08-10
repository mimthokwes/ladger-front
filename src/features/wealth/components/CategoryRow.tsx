// src/features/wealth/components/CategoryRow.tsx
import { Trash2 } from "lucide-react";
import type { WealthCategory, CategoryType } from "@features/wealth/types/wealth.types";
import { useDeleteCategoryMutation } from "@features/wealth/hooks/useWealthQueries";
import EditAmountCell from "./EditAmountCell";
import { toast } from "@lib/toast";

const CATEGORY_TYPE_LABELS: Record<CategoryType, string> = {
  cash: "Kas / Rekening",
  investment: "Investasi",
  property: "Properti",
  receivable: "Piutang",
  liability: "Liabilitas / Utang",
};

export function categoryColor(type: CategoryType): string {
  const map: Record<CategoryType, string> = {
    cash: "#5fae9d",
    investment: "#e8a33d",
    property: "#a78bfa",
    receivable: "#60a5fa",
    liability: "#c23417",
  };
  return map[type] || "#a89a8a";
}

interface CategoryRowProps {
  category: WealthCategory;
  totalReference: number;
}

export default function CategoryRow({ category, totalReference }: CategoryRowProps) {
  const deleteCategory = useDeleteCategoryMutation();
  const pct = totalReference > 0 ? (Number(category.currentAmount) / totalReference) * 100 : 0;
  const color = categoryColor(category.type);

  const handleDelete = () => {
    if (!confirm(`Hapus kategori "${category.name}"?`)) return;
    deleteCategory.mutate(category.id, {
      onSuccess: () => toast.success("Kategori dihapus"),
      onError: (e) => toast.error(e.message),
    });
  };

  return (
    <div className="group flex flex-col gap-2 border-b border-[#2b2119] py-3 last:border-0">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="h-2.5 w-2.5 flex-shrink-0 rounded-full" style={{ backgroundColor: color }} />
          <span className="text-xs font-medium text-[#f0c896]">{category.name}</span>
          <span className="rounded border border-[#2b2119] bg-[#14100a] px-1.5 py-0.5 text-[10px] text-[#a89a8a]">
            {CATEGORY_TYPE_LABELS[category.type]}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <EditAmountCell category={category} />
          <button
            onClick={handleDelete}
            className="text-[#a89a8a] opacity-0 transition-opacity hover:text-[#c23417] group-hover:opacity-100"
            title="Hapus"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>
      <div className="h-1.5 w-full rounded-full bg-[#14100a]">
        <div
          className="h-1.5 rounded-full transition-all duration-500"
          style={{ width: `${Math.min(pct, 100)}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}
