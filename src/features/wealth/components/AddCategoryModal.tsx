// src/features/wealth/components/AddCategoryModal.tsx
import { useState } from "react";
import Modal from "@/components/Modal";
import FormField from "@/components/FormField";
import { useCreateCategoryMutation } from "@features/wealth/hooks/useWealthQueries";
import type { CategoryType, CreateCategoryPayload } from "@features/wealth/types/wealth.types";
import { toast } from "@lib/toast";

const CATEGORY_TYPE_LABELS: Record<CategoryType, string> = {
  cash: "Kas / Rekening",
  investment: "Investasi",
  property: "Properti",
  receivable: "Piutang",
  liability: "Liabilitas / Utang",
};

interface AddCategoryModalProps {
  open: boolean;
  onClose: () => void;
}

export default function AddCategoryModal({ open, onClose }: AddCategoryModalProps) {
  const create = useCreateCategoryMutation();
  const [form, setForm] = useState<CreateCategoryPayload & { currentAmount: string }>({
    name: "",
    type: "cash",
    sortOrder: 0,
    currentAmount: "0",
  });

  const handleSubmit = () => {
    if (!form.name.trim()) {
      toast.error("Nama kategori wajib diisi");
      return;
    }
    create.mutate(
      { name: form.name.trim(), type: form.type, sortOrder: Number(form.sortOrder) || 0 },
      {
        onSuccess: () => {
          toast.success("Kategori berhasil ditambahkan");
          onClose();
          setForm({ name: "", type: "cash", sortOrder: 0, currentAmount: "0" });
        },
        onError: (e) => toast.error(e.message),
      }
    );
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Tambah Kategori"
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
            {create.isPending ? "Menyimpan..." : "Simpan"}
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <FormField label="Nama Kategori / Akun">
          <input
            className="w-full rounded-lg border border-[#2b2119] bg-[#14100a] px-3 py-2 text-xs text-[#f0c896] placeholder-[#a89a8a]/50 outline-none transition-colors focus:border-[#e8a33d]"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. BCA Tabungan / KPR Bank"
          />
        </FormField>
        <FormField label="Tipe Kategori">
          <select
            className="w-full rounded-lg border border-[#2b2119] bg-[#14100a] px-3 py-2 text-xs text-[#f0c896] outline-none transition-colors focus:border-[#e8a33d]"
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value as CategoryType })}
          >
            {(["cash", "investment", "property", "receivable", "liability"] as CategoryType[]).map(
              (t) => (
                <option key={t} value={t} className="bg-[#1c1710]">
                  {CATEGORY_TYPE_LABELS[t]}
                </option>
              )
            )}
          </select>
        </FormField>
        <FormField label="Urutan Tampil">
          <input
            type="number"
            className="w-full rounded-lg border border-[#2b2119] bg-[#14100a] px-3 py-2 text-xs text-[#f0c896] outline-none transition-colors focus:border-[#e8a33d]"
            value={form.sortOrder}
            onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
          />
        </FormField>
      </div>
    </Modal>
  );
}
