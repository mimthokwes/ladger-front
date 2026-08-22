// src/pages/DocumentPages.tsx
import { useState, useMemo } from "react";
import { Upload } from "lucide-react";

import PageHeader from "@/components/PageHeader";
import ConfirmDeleteModal from "@/components/ConfirmDeleteModal";
import {
  useDocumentsQuery,
  useDeleteDocumentMutation,
  useDownloadDocumentMutation,
} from "@features/documents/hooks/useDocumentsQueries";
import { documentsService } from "@features/documents/services/documents.service";
import type { Document, DocumentCategory } from "@features/documents/types/documents.types";
import { toast } from "@lib/toast";

import DocumentsStatRow from "@features/documents/components/DocumentsStatRow";
import DocumentGrid from "@features/documents/components/DocumentGrid";
import UploadDocumentModal from "@features/documents/components/UploadDocumentModal";
import ShareDocumentModal from "@features/documents/components/ShareDocumentModal";

export default function DocumentsPages() {
  const [selectedCategory, setSelectedCategory] = useState<DocumentCategory | "ALL">("ALL");
  const [searchQuery] = useState("");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [docToDelete, setDocToDelete] = useState<Document | null>(null);
  const [docToShare, setDocToShare] = useState<Document | null>(null);

  const queryParam = selectedCategory === "ALL" ? undefined : { category: selectedCategory };
  const { data, isLoading } = useDocumentsQuery(queryParam);
  const deleteDocument = useDeleteDocumentMutation();
  const downloadDocument = useDownloadDocumentMutation();

  const documents = data?.items || [];

  // Filter by local search query
  const filteredDocuments = useMemo(() => {
    if (!searchQuery.trim()) return documents;
    const q = searchQuery.toLowerCase();
    return documents.filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        d.description?.toLowerCase().includes(q) ||
        d.originalFilename.toLowerCase().includes(q)
    );
  }, [documents, searchQuery]);

  const handleConfirmDelete = () => {
    if (!docToDelete) return;
    deleteDocument.mutate(docToDelete.id, {
      onSuccess: () => {
        toast.success(`Dokumen "${docToDelete.title}" berhasil dihapus`);
        setDocToDelete(null);
      },
      onError: (err) => toast.error(err.message),
    });
  };

  const handleDownload = (doc: Document) => {
    downloadDocument.mutate(doc.id, {
      onSuccess: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = window.document.createElement("a");
        a.href = url;
        a.download = doc.originalFilename || doc.title;
        window.document.body.appendChild(a);
        a.click();
        window.document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        toast.success(`Mengunduh ${doc.title}`);
      },
      onError: (err) => toast.error(err.message),
    });
  };

  // Direct native app share (opens native phone share drawer directly)
  const handleShare = async (doc: Document) => {
    try {
      const blob = await documentsService.downloadDocument(doc.id);
      const file = new File([blob], doc.originalFilename || `${doc.title}.pdf`, {
        type: doc.mimeType || "application/octet-stream",
      });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: doc.title,
          text: doc.description || doc.title,
        });
        return;
      } else if (navigator.share) {
        await navigator.share({
          title: doc.title,
          text: `${doc.title}\n${doc.description || ""}`,
        });
        return;
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "AbortError") {
        return; // User cancelled share sheet
      }
    }

    // Fallback if native Web Share is not supported
    setDocToShare(doc);
  };

  return (
    <div className="min-h-full space-y-4 sm:space-y-6 bg-transparent p-3.5 sm:p-6 lg:p-8 text-[var(--text)]">
      {/* Page Header */}
      <PageHeader
        title="Documents"
        subtitle="Vault & status dokumen berharga Anda"
        action={
          <button
            onClick={() => setUploadOpen(true)}
            className="liquid-glass-btn-primary flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold text-black shadow-md"
          >
            <Upload size={13} />
            Unggah Dokumen
          </button>
        }
      />

      {/* Stat Row */}
      <DocumentsStatRow documents={documents} />

      {/* Document Grid */}
      <DocumentGrid
        documents={filteredDocuments}
        isLoading={isLoading}
        searchQuery={searchQuery}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        onDownload={handleDownload}
        onShare={handleShare}
        onDelete={(doc) => setDocToDelete(doc)}
        onOpenUpload={() => setUploadOpen(true)}
      />

      {/* Upload Modal */}
      <UploadDocumentModal open={uploadOpen} onClose={() => setUploadOpen(false)} />

      {/* Fallback Share Document Modal */}
      <ShareDocumentModal
        open={!!docToShare}
        document={docToShare}
        onClose={() => setDocToShare(null)}
      />

      {/* Custom Delete Confirmation Modal */}
      <ConfirmDeleteModal
        open={!!docToDelete}
        onClose={() => setDocToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Hapus Dokumen Vault"
        itemName={docToDelete?.title}
        description={`Apakah Anda yakin ingin menghapus file "${docToDelete?.originalFilename || docToDelete?.title}" secara permanen dari vault?`}
        isLoading={deleteDocument.isPending}
      />
    </div>
  );
}