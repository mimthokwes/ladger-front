// src/features/documents/components/DocumentCard.tsx
import { useState, useEffect } from "react";
import {
  FileText,
  Download,
  Trash2,
  Clock,
  FileSpreadsheet,
  FileCode,
  Image as ImageIcon,
  FileCheck,
  Share2,
} from "lucide-react";
import type { Document, DocumentCategory } from "@features/documents/types/documents.types";
import { documentsService } from "@features/documents/services/documents.service";
import { formatDate } from "@utils/format";

function categoryBadgeColor(cat: DocumentCategory): { bg: string; text: string; border: string } {
  switch (cat) {
    case "FINANCIAL":
      return { bg: "bg-teal-500/15", text: "text-teal-400", border: "border-teal-500/40" };
    case "PERSONAL":
      return { bg: "bg-sky-500/15", text: "text-sky-400", border: "border-sky-500/40" };
    case "INVESTMENT":
      return { bg: "bg-indigo-500/15", text: "text-indigo-400", border: "border-indigo-500/40" };
    case "OTHER":
    default:
      return { bg: "bg-slate-500/15", text: "text-slate-400", border: "border-slate-500/30" };
  }
}

function getFileIconAndExt(filename: string, mimeType: string) {
  const ext = filename.split(".").pop()?.toUpperCase() || "DOC";
  if (mimeType.startsWith("image/")) {
    return { icon: ImageIcon, ext, color: "text-sky-400" };
  }
  if (ext === "XLS" || ext === "XLSX" || ext === "CSV") {
    return { icon: FileSpreadsheet, ext, color: "text-emerald-400" };
  }
  if (ext === "PDF") {
    return { icon: FileText, ext, color: "text-rose-400" };
  }
  if (ext === "JSON" || ext === "TS" || ext === "JS") {
    return { icon: FileCode, ext, color: "text-purple-400" };
  }
  return { icon: FileCheck, ext, color: "text-indigo-400" };
}

function formatBytes(bytes: number, decimals = 1): string {
  if (!bytes) return "0 B";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

interface DocumentCardProps {
  document: Document;
  onDownload: (doc: Document) => void;
  onShare: (doc: Document) => void;
  onDelete: (doc: Document) => void;
}

export default function DocumentCard({
  document,
  onDownload,
  onShare,
  onDelete,
}: DocumentCardProps) {
  const badgeStyle = categoryBadgeColor(document.category);
  const { icon: FileIcon, ext, color: iconColor } = getFileIconAndExt(
    document.originalFilename || document.title,
    document.mimeType
  );

  const [imageUrl, setImageUrl] = useState<string | null>(null);

  // If document is an image, fetch object URL for real background preview
  useEffect(() => {
    let isMounted = true;
    let objectUrl: string | null = null;

    if (document.mimeType.startsWith("image/")) {
      documentsService
        .downloadDocument(document.id)
        .then((blob) => {
          if (isMounted) {
            objectUrl = URL.createObjectURL(blob);
            setImageUrl(objectUrl);
          }
        })
        .catch(() => {
          // Fallback to stylized document background
        });
    }

    return () => {
      isMounted = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [document.id, document.mimeType]);

  return (
    <div className="liquid-glass-card group relative flex flex-col justify-between overflow-hidden rounded-2xl min-h-[220px] p-0 transition-all duration-300 hover:border-sky-400/50 hover:shadow-2xl">
      {/* ── 1. BACKGROUND PEEK LAYER (Sekilas Isi Dokumen) ── */}
      <div className="absolute inset-0 select-none overflow-hidden pointer-events-none">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={document.title}
            className="h-full w-full object-cover opacity-25 transition-transform duration-700 group-hover:scale-110 group-hover:opacity-35"
          />
        ) : (
          /* Stylized Mock Document Structure Backdrop */
          <div className="h-full w-full p-4 opacity-15 transition-opacity duration-300 group-hover:opacity-25">
            {/* Header simulation */}
            <div className="flex items-center justify-between border-b border-white/20 pb-2">
              <div className="h-2.5 w-16 rounded bg-white/40" />
              <div className="h-2 w-10 rounded bg-white/30" />
            </div>

            {/* Paragraph lines simulation */}
            <div className="mt-3 space-y-2">
              <div className="h-2 w-full rounded bg-white/30" />
              <div className="h-2 w-5/6 rounded bg-white/20" />
              <div className="h-2 w-4/6 rounded bg-white/20" />
            </div>

            {/* Table / Ledger structure simulation */}
            <div className="mt-4 grid grid-cols-3 gap-2 rounded border border-white/10 p-2">
              <div className="h-2 rounded bg-white/30" />
              <div className="h-2 rounded bg-white/20" />
              <div className="h-2 rounded bg-white/20" />
            </div>

            {/* Faux watermark seal */}
            <div className="absolute -bottom-4 -right-4 flex h-24 w-24 items-center justify-center rounded-full border-2 border-white/10 opacity-30">
              <FileIcon size={40} className="text-white/30" />
            </div>
          </div>
        )}
      </div>

      {/* ── 2. FROSTED GLASS CONTENT OVERLAY ── */}
      <div className="relative z-10 flex h-full flex-col justify-between p-5 bg-[var(--glass-bg)]/80 backdrop-blur-md transition-all duration-300">
        <div>
          {/* Top Bar: Icon, File Type & Category */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl border border-[var(--glass-border)] bg-[var(--glass-bg)] shadow-md">
                <FileIcon size={18} className={iconColor} />
              </div>
              <span className="rounded-md bg-[var(--glass-bg)] border border-[var(--glass-border)] px-1.5 py-0.5 text-[9px] font-bold uppercase text-[var(--text-h)]">
                .{ext}
              </span>
            </div>

            <span
              className={`rounded-full border px-2.5 py-0.5 text-[9px] font-black uppercase tracking-wider shadow-sm ${badgeStyle.bg} ${badgeStyle.text} ${badgeStyle.border}`}
            >
              {document.category}
            </span>
          </div>

          {/* Title & Description overlaid on frosted blur */}
          <div className="mt-3.5 space-y-1">
            <h3
              className="text-sm font-bold text-[var(--text-h)] line-clamp-1 group-hover:text-sky-400 transition-colors"
              title={document.title}
            >
              {document.title}
            </h3>
            {document.description ? (
              <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                {document.description}
              </p>
            ) : (
              <p className="text-xs text-slate-500 italic">Tidak ada deskripsi tambahan</p>
            )}
          </div>
        </div>

        {/* Footer Info & Actions */}
        <div className="mt-4 border-t border-[var(--glass-border)] pt-3">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span className="flex items-center gap-1 font-medium">
              <Clock size={12} className="text-sky-400" /> {formatDate(document.uploadedAt)}
            </span>
            <span className="font-bold text-[var(--text-h)]">{formatBytes(document.size)}</span>
          </div>

          <div className="mt-3 flex items-center justify-between gap-2">
            <span className="max-w-[110px] truncate text-[10px] text-slate-500 font-medium">
              {document.originalFilename}
            </span>

            <div className="flex items-center gap-1.5">
              {/* Share Button */}
              <button
                onClick={() => onShare(document)}
                className="liquid-glass-btn-secondary flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-slate-300 cursor-pointer"
                title="Bagikan ke WhatsApp, Email, dll"
              >
                <Share2 size={12} /> Kirim
              </button>

              {/* Download Button */}
              <button
                onClick={() => onDownload(document)}
                className="liquid-glass-btn-secondary flex items-center gap-1 px-2 py-1 text-xs font-bold text-slate-300 hover:text-emerald-400 cursor-pointer"
                title="Unduh dokumen"
              >
                <Download size={13} />
              </button>

              {/* Delete Button */}
              <button
                onClick={() => onDelete(document)}
                className="liquid-glass-btn-secondary flex items-center p-1.5 text-xs text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                title="Hapus dokumen"
              >
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
