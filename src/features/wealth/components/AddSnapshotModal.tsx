// src/features/wealth/components/AddSnapshotModal.tsx
import { useState } from "react";
import Modal from "@/components/Modal";
import FormField from "@/components/FormField";
import { useCreateSnapshotMutation } from "@features/wealth/hooks/useWealthQueries";
import type { WealthCategory, CreateSnapshotPayload } from "@features/wealth/types/wealth.types";
import { categoryColor } from "./CategoryRow";
import { toast } from "@lib/toast";

interface AddSnapshotModalProps {
  open: boolean;
  onClose: () => void;
  categories: WealthCategory[];
}

export default function AddSnapshotModal({
  open,
  onClose,
  categories,
}: AddSnapshotModalProps) {
  const create = useCreateSnapshotMutation();
  const today = new Date().toISOString().split("T")[0];
  const [period, setPeriod] = useState(today);
  const [amounts, setAmounts] = useState<Record<number, string>>({});

  const items = categories.map((c) => ({
    categoryId: c.id,
    amount: parseFloat(amounts[c.id] ?? String(c.currentAmount)) || 0,
  }));

  const handleSubmit = () => {
    const payload: CreateSnapshotPayload = {
      period,
      items: items.filter((i) => i.amount >= 0),
    };
    if (payload.items.length === 0) {
      toast.error("Minimal 1 item diperlukan");
      return;
    }
    create.mutate(payload, {
      onSuccess: () => {
        toast.success("Snapshot berhasil disimpan");
        onClose();
      },
      onError: (e) => toast.error(e.message),
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Buat Snapshot Kekayaan"
      width="max-w-xl"
      footer={
        <>
          <button
            onClick={onClose}
            className="rounded-lg border border-[#2b2119] px-4 py-2 text-xs text-[#a89a8a] transition-colors hover:bg-[#2b2119] hover:text-[#f0c896]"
          >
            Batal
          </button>
          <button
            onClick={handleSubmit}
            disabled={create.isPending}
            className="rounded-lg bg-[#e8a33d] px-4 py-2 text-xs font-semibold text-black transition-colors hover:bg-[#d4922c] disabled:opacity-50"
          >
            {create.isPending ? "Menyimpan..." : "Simpan Snapshot"}
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <FormField label="Periode Snapshot (Tanggal)">
          <input
            type="date"
            className="w-full rounded-lg border border-[#2b2119] bg-[#14100a] px-3 py-2 text-xs text-[#f0c896] outline-none transition-colors focus:border-[#e8a33d]"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
          />
        </FormField>
        <div>
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-[#a89a8a]">
            Nilai Per Kategori
          </p>
          <div data-lenis-prevent className="flex max-h-72 flex-col gap-2 overflow-y-auto pr-1">
            {categories.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between gap-4 rounded-lg border border-[#2b2119]/50 bg-[#14100a] p-2.5"
              >
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <span
                    className="h-2 w-2 flex-shrink-0 rounded-full"
                    style={{ backgroundColor: categoryColor(c.type) }}
                  />
                  <span className="truncate text-xs text-[#f0c896]">{c.name}</span>
                </div>
                <input
                  type="number"
                  className="w-36 rounded border border-[#2b2119] bg-[#1c1710] px-2.5 py-1 text-right text-xs text-[#f0c896] outline-none focus:border-[#e8a33d]"
                  defaultValue={c.currentAmount}
                  onChange={(e) =>
                    setAmounts((prev) => ({ ...prev, [c.id]: e.target.value }))
                  }
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}
