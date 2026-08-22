// src/features/documents/components/DocumentsStatRow.tsx
import { useMemo } from "react";
import { FileText, ShieldCheck, Clock, FolderArchive } from "lucide-react";
import StatCard from "@/components/StatCard";
import { formatBytes, formatRelativeTime } from "@utils/format";
import type { Document } from "../types/documents.types";

interface DocumentsStatRowProps {
  documents: Document[];
}

export default function DocumentsStatRow({ documents }: DocumentsStatRowProps) {
  const stats = useMemo(() => {
    const total = documents.length;
    const totalBytes = documents.reduce((sum, d) => sum + (d.size || 0), 0);

    // Category breakdown
    const categoryCounts: Record<string, number> = {};
    for (const d of documents) {
      categoryCounts[d.category] = (categoryCounts[d.category] || 0) + 1;
    }
    const distinctCategoriesCount = Object.keys(categoryCounts).length;
    const financialCount = categoryCounts["FINANCIAL"] || 0;

    // Find most recent upload
    const sortedDocs = [...documents].sort(
      (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
    );
    const latestDoc = sortedDocs[0] || null;

    return {
      total,
      totalBytes,
      distinctCategoriesCount,
      financialCount,
      latestDoc,
    };
  }, [documents]);

  const { total, totalBytes, distinctCategoriesCount, financialCount, latestDoc } = stats;

  return (
    <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
      {/* 1. Total Documents */}
      <StatCard
        label="Total Dokumen"
        value={`${total} Berkas`}
        badge={
          <span className="flex items-center gap-1 rounded bg-[#5fae9d]/10 px-2 py-0.5 text-[10px] font-semibold text-[#5fae9d]">
            <FolderArchive size={10} /> {distinctCategoriesCount} Kategori
          </span>
        }
        sub="Dokumen tersimpan di vault"
      />

      {/* 2. Total Storage Vault */}
      <StatCard
        label="Storage Terpakai"
        value={formatBytes(totalBytes)}
        badge={
          <span className="flex items-center gap-1 rounded bg-[#5fae9d]/10 px-2 py-0.5 text-[10px] font-semibold text-[#5fae9d]">
            <ShieldCheck size={10} /> Vault Aman
          </span>
        }
        sub="Total ukuran file terenkripsi"
      />

      {/* 3. Dokumen Finansial */}
      <StatCard
        label="Arsip Finansial"
        value={`${financialCount} Berkas`}
        badge={
          <span className="flex items-center gap-1 rounded-full border border-sky-500/30 bg-sky-500/15 px-2.5 py-0.5 text-[10px] font-bold text-sky-400">
            <FileText size={11} /> {total > 0 ? `${Math.round((financialCount / total) * 100)}% Arsip` : "Prioritas"}
          </span>
        }
        sub="Bukti transaksi, polis & pajak"
      />

      {/* 4. Unggahan Terakhir (Real Last Upload) */}
      <StatCard
        label="Unggahan Terakhir"
        value={latestDoc ? formatRelativeTime(latestDoc.uploadedAt) : "—"}
        badge={
          latestDoc ? (
            <span className="flex items-center gap-1 rounded-full border border-[var(--glass-border)] bg-[var(--glass-bg)] px-2.5 py-0.5 text-[10px] font-bold text-[var(--text-h)] max-w-[130px] truncate">
              <Clock size={11} className="text-sky-400 flex-shrink-0" />
              <span className="truncate">{latestDoc.category}</span>
            </span>
          ) : (
            <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-slate-400">
              Belum ada file
            </span>
          )
        }
        sub={
          latestDoc
            ? latestDoc.title || latestDoc.originalFilename
            : "Unggah dokumen pertama Anda"
        }
      />
    </div>
  );
}

