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
            className="rounded-lg border border-[#2b2119] px-4 py-2 text-xs text-[#a89a8a] transition-colors hover:bg-[#2b2119] hover:text-[#f0c896] disabled:opacity-50"
          >
            Batal
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className="flex items-center gap-1.5 rounded-lg bg-[#c23417] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#a52a12] disabled:opacity-50"
          >
            <Trash2 size={13} />
            {isLoading ? "Menghapus..." : "Hapus Permanen"}
          </button>
        </>
      }
    >
      <div className="flex flex-col items-center text-center py-2 space-y-4">
        {/* Warning Icon with Pulse */}
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#c23417]/30 bg-[#c23417]/10 text-[#c23417]">
          <AlertTriangle size={28} />
        </div>

        {/* Content */}
        <div className="space-y-1.5">
          <h3 className="text-sm font-bold text-[#f0c896]">
            Hapus {itemSymbol ? `${itemSymbol} (${itemName || ""})` : itemName || "Data"}?
          </h3>
          <p className="text-xs text-[#a89a8a] leading-relaxed">
            {description ||
              "Semua data transaksi dan catatan terkait instrumen ini akan dihapus secara permanen dari portofolio Anda dan tidak dapat dikembalikan lagi."}
          </p>
        </div>

        <div className="w-full rounded-xl border border-[#c23417]/20 bg-[#c23417]/5 p-3 text-[11px] text-[#f0c896]/90 text-left">
          ⚠️ <strong>Perhatian:</strong> Nilai total portofolio, histori cashflow, dan alokasi aset akan dihitung ulang secara otomatis setelah aset ini dihapus.
        </div>
      </div>
    </Modal>
  );
}
