// src/features/admin/components/SystemHealthPanel.tsx
import { Download, ShieldCheck, Server, Database, Lock } from "lucide-react";
import SectionPanel from "@/components/SectionPanel";
import type { AdminStats } from "../types/admin.types";

interface SystemHealthPanelProps {
  stats: AdminStats | undefined;
  onDownloadBackup: () => void;
  isDownloadingBackup: boolean;
}

export default function SystemHealthPanel({
  stats,
  onDownloadBackup,
  isDownloadingBackup,
}: SystemHealthPanelProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
      {/* 1. Database & Backup Center */}
      <SectionPanel
        title="Backup & Ekspor Database"
        badge={
          <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-400">
            <Database size={11} /> Ready
          </span>
        }
      >
        <div className="flex flex-col justify-between h-full space-y-3">
          <p className="text-xs text-slate-400 leading-relaxed">
            Ekspor seluruh salinan data platform Ladger (pengguna, kategori aset, instrumen, riwayat transaksi, metadata vault, dan log kesehatan) dalam format terstruktur JSON.
          </p>
          <div className="pt-2">
            <button
              onClick={onDownloadBackup}
              disabled={isDownloadingBackup}
              className="liquid-glass-btn-primary flex w-full items-center justify-center gap-2 py-2.5 px-4 text-xs font-black text-white shadow-lg disabled:opacity-50 cursor-pointer"
            >
              <Download size={14} />
              {isDownloadingBackup ? "Membuat file backup..." : "Unduh Backup Database (.json)"}
            </button>
          </div>
        </div>
      </SectionPanel>

      {/* 2. Security Engine Status */}
      <SectionPanel
        title="Keamanan & Enkripsi"
        badge={
          <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-400">
            <ShieldCheck size={11} /> 100% Protected
          </span>
        }
      >
        <div className="space-y-2.5 text-xs">
          <div className="flex items-center justify-between rounded-xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-2.5 shadow-sm">
            <span className="flex items-center gap-1.5 font-bold text-[var(--text-h)]">
              <Lock size={13} className="text-teal-400" /> Vault At-Rest
            </span>
            <span className="rounded-md border border-teal-500/30 bg-teal-500/15 px-2 py-0.5 text-[9.5px] font-bold text-teal-400">
              AES-256-GCM Active
            </span>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-2.5 shadow-sm">
            <span className="flex items-center gap-1.5 font-bold text-[var(--text-h)]">
              <ShieldCheck size={13} className="text-sky-400" /> Auth Session
            </span>
            <span className="rounded-md border border-sky-500/30 bg-sky-500/15 px-2 py-0.5 text-[9.5px] font-bold text-sky-400">
              HTTP-Only JWT Cookie
            </span>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-2.5 shadow-sm">
            <span className="flex items-center gap-1.5 font-bold text-[var(--text-h)]">
              <Server size={13} className="text-indigo-400" /> Cache Engine
            </span>
            <span className="rounded-md border border-indigo-500/30 bg-indigo-500/15 px-2 py-0.5 text-[9.5px] font-bold text-indigo-400">
              In-Memory Cache
            </span>
          </div>
        </div>
      </SectionPanel>

      {/* 3. Server Specs & Environment */}
      <SectionPanel
        title="Spesifikasi Runtime"
        badge={
          <span className="text-[10.5px] font-bold text-slate-400">
            {stats?.system.platform || "Linux"}
          </span>
        }
      >
        <div className="space-y-2 text-xs">
          <div className="flex justify-between border-b border-[var(--glass-border)] pb-1.5">
            <span className="text-slate-400">Node Runtime</span>
            <span className="font-bold text-[var(--text-h)]">{stats?.system.nodeVersion || "Node.js"}</span>
          </div>
          <div className="flex justify-between border-b border-[var(--glass-border)] pb-1.5">
            <span className="text-slate-400">Heap Memory Terpakai</span>
            <span className="font-bold text-[var(--text-h)]">{stats?.system.memoryUsageMB || 0} MB</span>
          </div>
          <div className="flex justify-between border-b border-[var(--glass-border)] pb-1.5">
            <span className="text-slate-400">RAM Server Bebas</span>
            <span className="font-black text-emerald-400">{stats?.system.freeMemoryMB || 0} MB</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Total RAM Server</span>
            <span className="font-bold text-[var(--text-h)]">{stats?.system.totalMemoryMB || 0} MB</span>
          </div>
        </div>
      </SectionPanel>
    </div>
  );
}
