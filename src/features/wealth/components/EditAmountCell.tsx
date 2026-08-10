// src/features/wealth/components/EditAmountCell.tsx
import { useState } from "react";
import { Pencil, Check, X } from "lucide-react";
import type { WealthCategory } from "@features/wealth/types/wealth.types";
import { useUpdateCategoryAmountMutation } from "@features/wealth/hooks/useWealthQueries";
import { formatIDR, formatThousand, parseThousand } from "@utils/format";
import { toast } from "@lib/toast";

interface EditAmountCellProps {
  category: WealthCategory;
}

export default function EditAmountCell({ category }: EditAmountCellProps) {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(String(category.currentAmount));
  const updateAmount = useUpdateCategoryAmountMutation();

  const save = () => {
    const amount = parseFloat(parseThousand(val));
    if (isNaN(amount)) {
      toast.error("Jumlah tidak valid");
      return;
    }
    updateAmount.mutate(
      { id: category.id, payload: { amount } },
      {
        onSuccess: () => {
          toast.success("Jumlah diperbarui");
          setEditing(false);
        },
        onError: (e) => toast.error(e.message),
      }
    );
  };

  if (editing) {
    return (
      <span className="flex items-center gap-1">
        <input
          type="text"
          autoFocus
          className="w-36 rounded border border-[#e8a33d] bg-[#14100a] px-2 py-0.5 text-right text-xs text-[#f0c896] outline-none"
          value={formatThousand(val)}
          onChange={(e) => setVal(parseThousand(e.target.value))}
          onKeyDown={(e) => {
            if (e.key === "Enter") save();
            if (e.key === "Escape") setEditing(false);
          }}
        />
        <button
          onClick={save}
          className="text-[#5fae9d] transition-opacity hover:opacity-80"
          title="Simpan"
        >
          <Check size={14} />
        </button>
        <button
          onClick={() => setEditing(false)}
          className="text-[#a89a8a] transition-opacity hover:opacity-80"
          title="Batal"
        >
          <X size={14} />
        </button>
      </span>
    );
  }

  return (
    <button
      onClick={() => {
        setVal(String(category.currentAmount));
        setEditing(true);
      }}
      className="group flex items-center gap-1.5 text-right text-xs font-semibold text-[#f0c896] transition-colors hover:text-[#e8a33d]"
    >
      {formatIDR(category.currentAmount)}
      <Pencil size={11} className="opacity-0 transition-opacity group-hover:opacity-70" />
    </button>
  );
}
