// src/components/ConfirmDeleteModal.tsx
import { AlertTriangle, Trash2 } from "lucide-react";
import Modal from "./Modal";

interface ConfirmDeleteModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  itemName?: string;
  itemSymbol?: string;
  description?: string;
  isLoading?: boolean;
}

export default function ConfirmDeleteModal({
  open,
  onClose,
  onConfirm,
  title = "Konfirmasi Hapus",
  itemName,
  itemSymbol,
  description,
  isLoading = false,
}: ConfirmDeleteModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      width="max-w-md"
      footer={
        <>
          <button
            onClick={onClose}
            disabled={isLoading}
            className="liquid-glass-btn-secondary rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-50"
          >
            Batal
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className="flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-red-600/30 transition-all hover:bg-red-500 disabled:opacity-50"
          >
            <Trash2 size={13} />
            {isLoading ? "Menghapus..." : "Hapus Permanen"}
          </button>
        </>
      }
    >
      <div className="flex flex-col items-center text-center py-2 space-y-4">
        {/* Warning Icon with Pulse */}
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-red-500/30 bg-red-500/10 text-red-400 shadow-md">
          <AlertTriangle size={28} />
        </div>

        {/* Content */}
        <div className="space-y-1.5">
          <h3 className="text-sm font-bold text-[var(--text-h)]">
            Hapus {itemSymbol ? `${itemSymbol} (${itemName || ""})` : itemName || "Data"}?
          </h3>
          <p className="text-xs text-neutral-400 leading-relaxed">
            {description ||
              "Semua data transaksi dan catatan terkait instrumen ini akan dihapus secara permanen dari portofolio Anda dan tidak dapat dikembalikan lagi."}
          </p>
        </div>

        <div className="w-full rounded-2xl border border-red-500/20 bg-red-500/5 p-3.5 text-[11px] text-[var(--text-h)] text-left">
          ⚠️ <strong>Perhatian:</strong> Nilai total portofolio, histori cashflow, dan alokasi aset akan dihitung ulang secara otomatis setelah aset ini dihapus.
        </div>
      </div>
    </Modal>
  );
}

