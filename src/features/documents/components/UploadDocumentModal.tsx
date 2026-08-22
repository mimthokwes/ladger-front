// src/features/documents/components/UploadDocumentModal.tsx
import { useState } from "react";
import { Upload } from "lucide-react";
import Modal from "@/components/Modal";
import FormField from "@/components/FormField";
import { useUploadDocumentMutation } from "@features/documents/hooks/useDocumentsQueries";
import type { DocumentCategory, CreateDocumentPayload } from "@features/documents/types/documents.types";
import { toast } from "@lib/toast";

function formatBytes(bytes: number, decimals = 1): string {
  if (!bytes) return "0 B";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

interface UploadModalProps {
  open: boolean;
  onClose: () => void;
}

export default function UploadDocumentModal({ open, onClose }: UploadModalProps) {
  const upload = useUploadDocumentMutation();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<DocumentCategory>("FINANCIAL");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const reset = () => {
    setTitle("");
    setCategory("FINANCIAL");
    setDescription("");
    setFile(null);
  };

  const handleSubmit = () => {
    if (!title.trim()) {
      toast.error("Judul dokumen wajib diisi");
      return;
    }
    if (!file) {
      toast.error("Silakan pilih file dokumen untuk diunggah");
      return;
    }

    const payload: CreateDocumentPayload = {
      title: title.trim(),
      category,
      description: description.trim() || undefined,
      file,
    };

    upload.mutate(payload, {
      onSuccess: () => {
        toast.success("Dokumen berhasil diunggah ke vault");
        onClose();
        reset();
      },
      onError: (err) => toast.error(err.message),
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Unggah Dokumen ke Vault"
      width="max-w-lg"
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
            disabled={upload.isPending}
            className="liquid-glass-btn-primary px-5 py-2 text-xs font-black text-white shadow-md disabled:opacity-50 cursor-pointer"
          >
            {upload.isPending ? "Mengunggah..." : "Unggah Dokumen"}
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <FormField label="Judul Dokumen">
          <input
            className="liquid-glass-input w-full rounded-xl px-3.5 py-2.5 text-xs focus:outline-none"
            placeholder="e.g. Sertifikat Rumah / Polis Asuransi 2026"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </FormField>

        <FormField label="Kategori">
          <select
            className="liquid-glass-input w-full rounded-xl px-3.5 py-2.5 text-xs focus:outline-none"
            value={category}
            onChange={(e) => setCategory(e.target.value as DocumentCategory)}
          >
            <option value="FINANCIAL" className="bg-slate-900 text-white">
              Financial (Pajak, Laporan, Polis)
            </option>
            <option value="PERSONAL" className="bg-slate-900 text-white">
              Personal (KTP, Paspor, SIM, KK)
            </option>
            <option value="INVESTMENT" className="bg-slate-900 text-white">
              Investment (Akta Saham, Bukti Kepemilikan)
            </option>
            <option value="OTHER" className="bg-slate-900 text-white">
              Other / Dokumen Lainnya
            </option>
          </select>
        </FormField>

        <FormField label="Deskripsi / Catatan Tambahan">
          <textarea
            rows={2}
            className="liquid-glass-input w-full rounded-xl px-3.5 py-2.5 text-xs focus:outline-none"
            placeholder="Catatan masa berlaku, nomor registrasi, dll."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </FormField>

        {/* File Picker / Dropzone */}
        <FormField label="File Dokumen (PDF, PNG, JPG, DOCX)">
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--glass-border)] bg-[var(--glass-bg)] p-6 text-center transition-colors hover:border-sky-400/50 shadow-sm">
            <input
              type="file"
              id="doc-file"
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  setFile(e.target.files[0]);
                }
              }}
            />
            <label
              htmlFor="doc-file"
              className="flex cursor-pointer flex-col items-center gap-2"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/15 border border-sky-500/30 text-sky-400">
                <Upload size={20} />
              </div>
              <div>
                <p className="text-xs font-bold text-[var(--text-h)]">
                  {file ? file.name : "Klik untuk memilih file"}
                </p>
                <p className="text-[10.5px] text-slate-400 mt-0.5">
                  {file
                    ? `${formatBytes(file.size)} • Siap diunggah`
                    : "Maksimal 10MB per file (Otomatis dienkripsi AES-256)"}
                </p>
              </div>
            </label>
          </div>
        </FormField>
      </div>
    </Modal>
  );
}
