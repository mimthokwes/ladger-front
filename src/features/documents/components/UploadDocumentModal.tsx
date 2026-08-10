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
            className="rounded-lg border border-[#2b2119] px-4 py-2 text-xs text-[#a89a8a] transition-colors hover:bg-[#2b2119] hover:text-[#f0c896]"
          >
            Batal
          </button>
          <button
            onClick={handleSubmit}
            disabled={upload.isPending}
            className="rounded-lg bg-[#e8a33d] px-4 py-2 text-xs font-semibold text-black transition-colors hover:bg-[#d4922c] disabled:opacity-50"
          >
            {upload.isPending ? "Mengunggah..." : "Unggah Dokumen"}
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <FormField label="Judul Dokumen">
          <input
            className="w-full rounded-lg border border-[#2b2119] bg-[#14100a] px-3 py-2 text-xs text-[#f0c896] placeholder-[#a89a8a]/50 outline-none focus:border-[#e8a33d]"
            placeholder="e.g. Sertifikat Rumah / Polis Asuransi 2026"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </FormField>

        <FormField label="Kategori">
          <select
            className="w-full rounded-lg border border-[#2b2119] bg-[#14100a] px-3 py-2 text-xs text-[#f0c896] outline-none focus:border-[#e8a33d]"
            value={category}
            onChange={(e) => setCategory(e.target.value as DocumentCategory)}
          >
            <option value="FINANCIAL" className="bg-[#1c1710]">
              Financial (Pajak, Laporan, Polis)
            </option>
            <option value="PERSONAL" className="bg-[#1c1710]">
              Personal (KTP, Paspor, SIM, KK)
            </option>
            <option value="INVESTMENT" className="bg-[#1c1710]">
              Investment (Akta Saham, Bukti Kepemilikan)
            </option>
            <option value="OTHER" className="bg-[#1c1710]">
              Other / Dokumen Lainnya
            </option>
          </select>
        </FormField>

        <FormField label="Deskripsi / Catatan Tambahan">
          <textarea
            rows={2}
            className="w-full rounded-lg border border-[#2b2119] bg-[#14100a] px-3 py-2 text-xs text-[#f0c896] placeholder-[#a89a8a]/50 outline-none focus:border-[#e8a33d]"
            placeholder="Catatan masa berlaku, nomor registrasi, dll."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </FormField>

        {/* File Picker / Dropzone */}
        <FormField label="File Dokumen (PDF, PNG, JPG, DOCX)">
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#2b2119] bg-[#14100a] p-6 text-center transition-colors hover:border-[#e8a33d]">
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
              <Upload size={20} className="text-[#e8a33d]" />
              {file ? (
                <div>
                  <p className="text-xs font-semibold text-[#f0c896]">{file.name}</p>
                  <p className="text-[10px] text-[#a89a8a]">{formatBytes(file.size)}</p>
                </div>
              ) : (
                <div>
                  <p className="text-xs text-[#f0c896]">
                    Klik untuk memilih file atau seret file ke sini
                  </p>
                  <p className="mt-0.5 text-[10px] text-[#a89a8a]">
                    Maksimal ukuran file 15MB
                  </p>
                </div>
              )}
            </label>
          </div>
        </FormField>
      </div>
    </Modal>
  );
}
