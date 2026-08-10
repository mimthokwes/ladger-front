// src/features/documents/components/ShareDocumentModal.tsx
import { useState } from "react";
import {
  Share2,
  Mail,
  Copy,
  Download,
  Check,
  FileText,
  Send,
} from "lucide-react";
import Modal from "@/components/Modal";
import type { Document } from "@features/documents/types/documents.types";
import { documentsService } from "@features/documents/services/documents.service";
import { toast } from "@lib/toast";
import { formatDate } from "@utils/format";

interface ShareDocumentModalProps {
  open: boolean;
  onClose: () => void;
  document: Document | null;
}

export default function ShareDocumentModal({
  open,
  onClose,
  document: doc,
}: ShareDocumentModalProps) {
  const [copied, setCopied] = useState(false);
  const [sharingNative, setSharingNative] = useState(false);

  if (!doc) return null;

  // Pre-formatted text for sharing
  const shareSummary = `📄 *Dokumen Ladger: ${doc.title}*\n` +
    `📁 Kategori: ${doc.category}\n` +
    `📦 Ukuran: ${(doc.size / 1024).toFixed(1)} KB\n` +
    `🗓 Diunggah: ${formatDate(doc.uploadedAt)}\n` +
    (doc.description ? `📝 Catatan: ${doc.description}\n` : "") +
    `_Dikirim melalui Vault Dokumen Ladger._`;

  // 1. Share via WhatsApp
  const handleShareWhatsApp = () => {
    const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareSummary)}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
    toast.success("Membuka WhatsApp...");
    onClose();
  };

  // 2. Share via Email
  const handleShareEmail = () => {
    const subject = encodeURIComponent(`[Ladger Vault] Berkas: ${doc.title}`);
    const body = encodeURIComponent(
      `Halo,\n\nBerikut ringkasan dokumen dari Vault Ladger:\n\n` +
        `Judul: ${doc.title}\n` +
        `Kategori: ${doc.category}\n` +
        `Nama Berkas: ${doc.originalFilename}\n` +
        (doc.description ? `Keterangan: ${doc.description}\n` : "") +
        `Tanggal: ${formatDate(doc.uploadedAt)}\n\n` +
        `Salam,\nLadger Vault System`
    );
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
    toast.success("Membuka aplikasi Email...");
    onClose();
  };

  // 3. Native Web Share API (Direct file sharing on mobile / supported browsers)
  const handleNativeShare = async () => {
    try {
      setSharingNative(true);
      // Fetch file blob to share as actual attachment if browser supports it
      const blob = await documentsService.downloadDocument(doc.id);
      const file = new File([blob], doc.originalFilename || `${doc.title}.pdf`, {
        type: doc.mimeType || "application/octet-stream",
      });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: doc.title,
          text: shareSummary,
        });
        toast.success("Dokumen berhasil dibagikan");
        onClose();
      } else if (navigator.share) {
        await navigator.share({
          title: doc.title,
          text: shareSummary,
        });
        toast.success("Ringkasan dokumen dibagikan");
        onClose();
      } else {
        toast.info("Fitur Native Share tidak didukung di browser ini. Silakan gunakan WhatsApp / Email.");
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name !== "AbortError") {
        toast.error("Gagal membagikan berkas");
      }
    } finally {
      setSharingNative(false);
    }
  };

  // 4. Copy Summary Text to Clipboard
  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(shareSummary);
      setCopied(true);
      toast.success("Ringkasan dokumen disalin ke clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Gagal menyalin teks");
    }
  };

  // 5. Quick Download File
  const handleDownload = async () => {
    try {
      const blob = await documentsService.downloadDocument(doc.id);
      const url = window.URL.createObjectURL(blob);
      const a = window.document.createElement("a");
      a.href = url;
      a.download = doc.originalFilename || doc.title;
      window.document.body.appendChild(a);
      a.click();
      window.document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      toast.success(`Mengunduh berkas ${doc.originalFilename}`);
    } catch {
      toast.error("Gagal mengunduh berkas");
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Bagikan Dokumen"
      width="max-w-md"
      footer={
        <button
          onClick={onClose}
          className="rounded-lg border border-[#2b2119] px-4 py-2 text-xs text-[#a89a8a] transition-colors hover:bg-[#2b2119] hover:text-[#f0c896]"
        >
          Tutup
        </button>
      }
    >
      <div className="flex flex-col gap-4">
        {/* Document Info Header */}
        <div className="flex items-center gap-3 rounded-xl border border-[#2b2119] bg-[#14100a] p-3">
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg border border-[#2b2119] bg-[#1c1710] text-[#e8a33d]">
            <FileText size={20} />
          </div>
          <div className="min-w-0 flex-1">
            <h4 className="text-xs font-bold text-[#f0c896] truncate">{doc.title}</h4>
            <p className="text-[10px] text-[#a89a8a] truncate">{doc.originalFilename}</p>
            <span className="mt-0.5 inline-block text-[9px] font-semibold text-[#5fae9d]">
              Kategori: {doc.category}
            </span>
          </div>
        </div>

        {/* Share Options Grid */}
        <div className="space-y-2">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#a89a8a]">
            Pilih Saluran Berbagi
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {/* WhatsApp */}
            <button
              onClick={handleShareWhatsApp}
              className="flex items-center gap-2.5 rounded-xl border border-[#2b2119] bg-[#14100a] p-3 text-left transition-all hover:border-[#25D366]/50 hover:bg-[#25D366]/5 group"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#25D366]/15 text-[#25D366] group-hover:scale-105 transition-transform">
                <Send size={15} />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#f0c896] group-hover:text-[#25D366] transition-colors">
                  WhatsApp
                </p>
                <p className="text-[10px] text-[#a89a8a]">Kirim pesan instan</p>
              </div>
            </button>

            {/* Email */}
            <button
              onClick={handleShareEmail}
              className="flex items-center gap-2.5 rounded-xl border border-[#2b2119] bg-[#14100a] p-3 text-left transition-all hover:border-[#60a5fa]/50 hover:bg-[#60a5fa]/5 group"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#60a5fa]/15 text-[#60a5fa] group-hover:scale-105 transition-transform">
                <Mail size={15} />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#f0c896] group-hover:text-[#60a5fa] transition-colors">
                  Email
                </p>
                <p className="text-[10px] text-[#a89a8a]">Kirim via aplikasi email</p>
              </div>
            </button>

            {/* Native Mobile Share / AirDrop / Telegram */}
            <button
              onClick={handleNativeShare}
              disabled={sharingNative}
              className="flex items-center gap-2.5 rounded-xl border border-[#2b2119] bg-[#14100a] p-3 text-left transition-all hover:border-[#e8a33d]/50 hover:bg-[#e8a33d]/5 group disabled:opacity-50"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#e8a33d]/15 text-[#e8a33d] group-hover:scale-105 transition-transform">
                <Share2 size={15} />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#f0c896] group-hover:text-[#e8a33d] transition-colors">
                  {sharingNative ? "Menyiapkan berkas..." : "Kirim Berkas Asli"}
                </p>
                <p className="text-[10px] text-[#a89a8a]">AirDrop / Telegram / HP</p>
              </div>
            </button>

            {/* Copy Summary Text */}
            <button
              onClick={handleCopyText}
              className="flex items-center gap-2.5 rounded-xl border border-[#2b2119] bg-[#14100a] p-3 text-left transition-all hover:border-[#5fae9d]/50 hover:bg-[#5fae9d]/5 group"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#5fae9d]/15 text-[#5fae9d] group-hover:scale-105 transition-transform">
                {copied ? <Check size={15} /> : <Copy size={15} />}
              </div>
              <div>
                <p className="text-xs font-semibold text-[#f0c896] group-hover:text-[#5fae9d] transition-colors">
                  {copied ? "Disalin!" : "Salin Info"}
                </p>
                <p className="text-[10px] text-[#a89a8a]">Copy teks ke clipboard</p>
              </div>
            </button>
          </div>
        </div>

        {/* Fallback Download Box */}
        <div className="flex items-center justify-between rounded-xl border border-[#2b2119]/50 bg-[#1c1710]/50 p-2.5 text-xs">
          <span className="text-[11px] text-[#a89a8a]">Ingin simpan berkas di perangkat?</span>
          <button
            onClick={handleDownload}
            className="flex items-center gap-1 rounded-lg border border-[#2b2119] bg-[#14100a] px-2.5 py-1 text-[11px] font-medium text-[#f0c896] hover:border-[#e8a33d]"
          >
            <Download size={12} /> Unduh File
          </button>
        </div>
      </div>
    </Modal>
  );
}
