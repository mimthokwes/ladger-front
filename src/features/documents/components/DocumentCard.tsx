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
      return { bg: "bg-[#5fae9d]/15", text: "text-[#5fae9d]", border: "border-[#5fae9d]/40" };
    case "PERSONAL":
      return { bg: "bg-[#e8a33d]/15", text: "text-[#e8a33d]", border: "border-[#e8a33d]/40" };
    case "INVESTMENT":
      return { bg: "bg-[#a78bfa]/15", text: "text-[#a78bfa]", border: "border-[#a78bfa]/40" };
    case "OTHER":
    default:
      return { bg: "bg-[#14100a]", text: "text-[#a89a8a]", border: "border-[#2b2119]" };
  }
}

function getFileIconAndExt(filename: string, mimeType: string) {
  const ext = filename.split(".").pop()?.toUpperCase() || "DOC";
  if (mimeType.startsWith("image/")) {
    return { icon: ImageIcon, ext, color: "text-[#60a5fa]" };
  }
  if (ext === "XLS" || ext === "XLSX" || ext === "CSV") {
    return { icon: FileSpreadsheet, ext, color: "text-[#5fae9d]" };
  }
  if (ext === "PDF") {
    return { icon: FileText, ext, color: "text-[#c23417]" };
  }
  if (ext === "JSON" || ext === "TS" || ext === "JS") {
    return { icon: FileCode, ext, color: "text-[#a78bfa]" };
  }
  return { icon: FileCheck, ext, color: "text-[#e8a33d]" };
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
    <div className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#2b2119] bg-[#14100a] min-h-[220px] transition-all duration-300 hover:border-[#e8a33d]/50 hover:shadow-2xl">
      {/* ── 1. BACKGROUND PEEK LAYER (Sekilas Isi Dokumen) ── */}
      <div className="absolute inset-0 select-none overflow-hidden">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={document.title}
            className="h-full w-full object-cover opacity-30 transition-transform duration-700 group-hover:scale-110 group-hover:opacity-40"
          />
        ) : (
          /* Stylized Mock Document Structure Backdrop */
          <div className="h-full w-full p-4 opacity-20 transition-opacity duration-300 group-hover:opacity-30">
            {/* Header simulation */}
            <div className="flex items-center justify-between border-b border-[#f0c896]/20 pb-2">
              <div className="h-2.5 w-16 rounded bg-[#f0c896]/40" />
              <div className="h-2 w-10 rounded bg-[#a89a8a]/40" />
            </div>

            {/* Paragraph lines simulation */}
            <div className="mt-3 space-y-2">
              <div className="h-2 w-full rounded bg-[#f0c896]/30" />
              <div className="h-2 w-5/6 rounded bg-[#a89a8a]/30" />
              <div className="h-2 w-4/6 rounded bg-[#f0c896]/20" />
            </div>

            {/* Table / Ledger structure simulation */}
            <div className="mt-4 grid grid-cols-3 gap-2 rounded border border-[#f0c896]/10 p-2">
              <div className="h-2 rounded bg-[#f0c896]/30" />
              <div className="h-2 rounded bg-[#a89a8a]/30" />
              <div className="h-2 rounded bg-[#f0c896]/30" />
              <div className="h-2 rounded bg-[#a89a8a]/20" />
              <div className="h-2 rounded bg-[#f0c896]/20" />
              <div className="h-2 rounded bg-[#a89a8a]/20" />
            </div>

            {/* Faux watermark seal */}
            <div className="absolute -bottom-4 -right-4 flex h-24 w-24 items-center justify-center rounded-full border-2 border-[#e8a33d]/20 opacity-40">
              <FileIcon size={40} className="text-[#e8a33d]/30" />
            </div>
          </div>
        )}
      </div>

      {/* ── 2. FROSTED GLASS OVERLAY WITH BLUR ── */}
      <div className="relative z-10 flex h-full flex-col justify-between p-4 bg-gradient-to-b from-[#1c1710]/75 via-[#14100a]/85 to-[#14100a] backdrop-blur-[6px] transition-all duration-300">
        <div>
          {/* Top Bar: Icon, File Type & Category */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl border border-[#2b2119] bg-[#14100a]/80 shadow-md">
                <FileIcon size={18} className={iconColor} />
              </div>
              <span className="rounded bg-[#1c1710]/90 border border-[#2b2119] px-1.5 py-0.5 text-[9px] font-bold uppercase text-[#f0c896]">
                .{ext}
              </span>
            </div>

            <span
              className={`rounded-md border px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider shadow-sm ${badgeStyle.bg} ${badgeStyle.text} ${badgeStyle.border}`}
            >
              {document.category}
            </span>
          </div>

          {/* Title & Description overlaid on frosted blur */}
          <div className="mt-3.5 space-y-1">
            <h3
              className="text-sm font-bold text-[#f0c896] line-clamp-1 group-hover:text-[#e8a33d] transition-colors"
              title={document.title}
            >
              {document.title}
            </h3>
            {document.description ? (
              <p className="text-xs text-[#a89a8a] line-clamp-2 leading-relaxed">
                {document.description}
              </p>
            ) : (
              <p className="text-xs text-[#a89a8a]/50 italic">Tidak ada deskripsi tambahan</p>
            )}
          </div>
        </div>

        {/* Footer Info & Actions */}
        <div className="mt-4 border-t border-[#2b2119]/60 pt-3">
          <div className="flex items-center justify-between text-[11px] text-[#a89a8a]">
            <span className="flex items-center gap-1">
              <Clock size={11} className="text-[#e8a33d]" /> {formatDate(document.uploadedAt)}
            </span>
            <span className="font-medium text-[#f0c896]">{formatBytes(document.size)}</span>
          </div>

          <div className="mt-3 flex items-center justify-between gap-2">
            <span className="max-w-[110px] truncate text-[10px] text-[#a89a8a]/70">
              {document.originalFilename}
            </span>

            <div className="flex items-center gap-1.5">
              {/* Share Button */}
              <button
                onClick={() => onShare(document)}
                className="flex items-center gap-1 rounded-lg border border-[#2b2119] bg-[#14100a] px-2 py-1 text-xs font-medium text-[#f0c896] transition-colors hover:border-[#e8a33d] hover:text-[#e8a33d] hover:bg-[#e8a33d]/10"
                title="Bagikan ke WhatsApp, Email, dll"
              >
                <Share2 size={12} /> Kirim
              </button>

              {/* Download Button */}
              <button
                onClick={() => onDownload(document)}
                className="flex items-center gap-1 rounded-lg border border-[#2b2119] bg-[#14100a] px-2 py-1 text-xs font-medium text-[#a89a8a] transition-colors hover:border-[#5fae9d] hover:text-[#5fae9d] hover:bg-[#5fae9d]/10"
                title="Unduh dokumen"
              >
                <Download size={12} />
              </button>

              {/* Delete Button */}
              <button
                onClick={() => onDelete(document)}
                className="flex items-center rounded-lg border border-[#2b2119] bg-[#14100a] p-1 text-xs text-[#a89a8a] transition-colors hover:border-[#c23417] hover:text-[#c23417] hover:bg-[#c23417]/10"
                title="Hapus dokumen"
              >
                <Trash2 size={12} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
