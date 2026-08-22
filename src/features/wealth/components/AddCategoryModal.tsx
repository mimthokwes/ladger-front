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
            className="liquid-glass-btn-secondary px-4 py-2 text-xs font-bold text-slate-300 cursor-pointer"
          >
            Batal
          </button>
          <button
            onClick={handleSubmit}
            disabled={create.isPending}
            className="liquid-glass-btn-primary px-5 py-2 text-xs font-black text-white shadow-md disabled:opacity-50 cursor-pointer"
          >
            {create.isPending ? "Menyimpan..." : "Simpan Kategori"}
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <FormField label="Nama Kategori / Akun">
          <input
            className="liquid-glass-input w-full rounded-xl px-3.5 py-2.5 text-xs focus:outline-none"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. BCA Tabungan / KPR Bank"
          />
        </FormField>
        <FormField label="Tipe Kategori">
          <select
            className="liquid-glass-input w-full rounded-xl px-3.5 py-2.5 text-xs focus:outline-none"
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value as CategoryType })}
          >
            {(["cash", "investment", "property", "receivable", "liability"] as CategoryType[]).map(
              (t) => (
                <option key={t} value={t} className="bg-slate-900 text-white">
                  {CATEGORY_TYPE_LABELS[t]}
                </option>
              )
            )}
          </select>
        </FormField>
        <FormField label="Urutan Tampil">
          <input
            type="number"
            className="liquid-glass-input w-full rounded-xl px-3.5 py-2.5 text-xs focus:outline-none"
            value={form.sortOrder}
            onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
          />
        </FormField>
      </div>
    </Modal>
  );
}
