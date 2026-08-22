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
          className="w-36 rounded-lg border border-sky-400/50 bg-[var(--glass-bg)] px-2.5 py-0.5 text-right text-xs text-[var(--text-h)] outline-none shadow-sm"
          value={formatThousand(val)}
          onChange={(e) => setVal(parseThousand(e.target.value))}
          onKeyDown={(e) => {
            if (e.key === "Enter") save();
            if (e.key === "Escape") setEditing(false);
          }}
        />
        <button
          onClick={save}
          className="text-emerald-400 transition-opacity hover:opacity-80 cursor-pointer"
          title="Simpan"
        >
          <Check size={14} />
        </button>
        <button
          onClick={() => setEditing(false)}
          className="text-slate-400 transition-opacity hover:opacity-80 cursor-pointer"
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
      className="group flex items-center gap-1.5 text-right text-xs font-black text-[var(--text-h)] transition-colors hover:text-sky-400 cursor-pointer"
    >
      {formatIDR(category.currentAmount)}
      <Pencil size={11} className="opacity-0 transition-opacity group-hover:opacity-70 text-slate-400" />
    </button>
  );
}
