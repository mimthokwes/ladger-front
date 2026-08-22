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
          className="liquid-glass-btn-secondary px-5 py-2 text-xs font-bold text-slate-300 cursor-pointer"
        >
          Tutup
        </button>
      }
    >
      <div className="flex flex-col gap-4">
        {/* Document Info Header */}
        <div className="flex items-center gap-3 rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-3.5 shadow-sm">
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl border border-sky-500/30 bg-sky-500/15 text-sky-400">
            <FileText size={20} />
          </div>
          <div className="min-w-0 flex-1">
            <h4 className="text-xs font-bold text-[var(--text-h)] truncate">{doc.title}</h4>
            <p className="text-[10.5px] text-slate-400 truncate">{doc.originalFilename}</p>
            <span className="mt-0.5 inline-block text-[9.5px] font-bold text-teal-400">
              Kategori: {doc.category}
            </span>
          </div>
        </div>

        {/* Share Options Grid */}
        <div className="space-y-2.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Pilih Saluran Berbagi
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {/* WhatsApp */}
            <button
              onClick={handleShareWhatsApp}
              className="flex items-center gap-3 rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-3.5 text-left transition-all hover:border-[#25D366]/50 hover:bg-[#25D366]/10 group cursor-pointer"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#25D366]/15 text-[#25D366] group-hover:scale-110 transition-transform">
                <Send size={16} />
              </div>
              <div>
                <p className="text-xs font-bold text-[var(--text-h)] group-hover:text-[#25D366] transition-colors">
                  WhatsApp
                </p>
                <p className="text-[10px] text-slate-400">Kirim pesan instan</p>
              </div>
            </button>

            {/* Email */}
            <button
              onClick={handleShareEmail}
              className="flex items-center gap-3 rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-3.5 text-left transition-all hover:border-sky-400/50 hover:bg-sky-500/10 group cursor-pointer"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400 group-hover:scale-110 transition-transform">
                <Mail size={16} />
              </div>
              <div>
                <p className="text-xs font-bold text-[var(--text-h)] group-hover:text-sky-400 transition-colors">
                  Email
                </p>
                <p className="text-[10px] text-slate-400">Kirim via email</p>
              </div>
            </button>

            {/* Native Mobile Share / AirDrop / Telegram */}
            <button
              onClick={handleNativeShare}
              disabled={sharingNative}
              className="flex items-center gap-3 rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-3.5 text-left transition-all hover:border-indigo-400/50 hover:bg-indigo-500/10 group disabled:opacity-50 cursor-pointer"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400 group-hover:scale-110 transition-transform">
                <Share2 size={16} />
              </div>
              <div>
                <p className="text-xs font-bold text-[var(--text-h)] group-hover:text-indigo-400 transition-colors">
                  {sharingNative ? "Menyiapkan..." : "Kirim Berkas"}
                </p>
                <p className="text-[10px] text-slate-400">AirDrop / Telegram</p>
              </div>
            </button>

            {/* Copy Summary Text */}
            <button
              onClick={handleCopyText}
              className="flex items-center gap-3 rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-3.5 text-left transition-all hover:border-teal-400/50 hover:bg-teal-500/10 group cursor-pointer"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-teal-500/15 text-teal-400 group-hover:scale-110 transition-transform">
                {copied ? <Check size={16} /> : <Copy size={16} />}
              </div>
              <div>
                <p className="text-xs font-bold text-[var(--text-h)] group-hover:text-teal-400 transition-colors">
                  {copied ? "Disalin!" : "Salin Info"}
                </p>
                <p className="text-[10px] text-slate-400">Copy ringkasan teks</p>
              </div>
            </button>
          </div>
        </div>

        {/* Fallback Download Box */}
        <div className="flex items-center justify-between rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-3 text-xs">
          <span className="text-[11px] text-slate-400 font-medium">Ingin simpan berkas di perangkat?</span>
          <button
            onClick={handleDownload}
            className="liquid-glass-btn-primary flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white shadow-sm cursor-pointer"
          >
            <Download size={13} /> Unduh File
          </button>
        </div>
      </div>
    </Modal>
  );
}
