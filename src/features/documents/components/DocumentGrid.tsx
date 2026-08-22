// src/features/documents/components/DocumentGrid.tsx
import { FileText } from "lucide-react";
import SectionPanel from "@/components/SectionPanel";
import EmptyState from "@/components/EmptyState";
import type { Document, DocumentCategory } from "@features/documents/types/documents.types";
import DocumentCard from "./DocumentCard";
import CategoryFilterTabs from "./CategoryFilterTabs";

interface DocumentGridProps {
  documents: Document[];
  isLoading: boolean;
  searchQuery: string;
  selectedCategory: DocumentCategory | "ALL";
  onSelectCategory: (cat: DocumentCategory | "ALL") => void;
  onDownload: (doc: Document) => void;
  onShare: (doc: Document) => void;
  onDelete: (doc: Document) => void;
  onOpenUpload: () => void;
}

export default function DocumentGrid({
  documents,
  isLoading,
  searchQuery,
  selectedCategory,
  onSelectCategory,
  onDownload,
  onShare,
  onDelete,
  onOpenUpload,
}: DocumentGridProps) {
  return (
    <SectionPanel
      title="Dokumen Tersimpan"
      action={
        <CategoryFilterTabs
          selectedCategory={selectedCategory}
          onSelectCategory={onSelectCategory}
        />
      }
    >
      {isLoading ? (
        <div className="py-16 text-center text-xs text-slate-400">Memuat vault dokumen...</div>
      ) : documents.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="Belum ada dokumen"
          description={
            searchQuery
              ? `Tidak ditemukan dokumen dengan kata kunci "${searchQuery}"`
              : "Mulai simpan paspor, akta, polis asuransi, dan dokumen berharga lainnya."
          }
          action={
            <button
              onClick={onOpenUpload}
              className="liquid-glass-btn-primary mt-2 flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white shadow-md cursor-pointer"
            >
              Unggah Dokumen Pertama
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {documents.map((doc) => (
            <DocumentCard
              key={doc.id}
              document={doc}
              onDownload={onDownload}
              onShare={onShare}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </SectionPanel>
  );
}
