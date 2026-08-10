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
          <span className="flex items-center gap-1 text-[10px] font-semibold text-[#22c55e]">
            <Database size={11} /> Ready
          </span>
        }
      >
        <div className="flex flex-col justify-between h-full space-y-3">
          <p className="text-xs text-[#a89a8a]">
            Ekspor seluruh salinan data platform Ladger (pengguna, kategori aset, instrumen, riwayat transaksi, metadata vault, dan log kesehatan) dalam format terstruktur JSON.
          </p>
          <div className="pt-2">
            <button
              onClick={onDownloadBackup}
              disabled={isDownloadingBackup}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#e8a33d] py-2.5 px-4 text-xs font-semibold text-black transition-all hover:bg-[#d4922c] disabled:opacity-50 shadow-md"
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
          <span className="flex items-center gap-1 text-[10px] font-semibold text-[#5fae9d]">
            <ShieldCheck size={11} /> 100% Protected
          </span>
        }
      >
        <div className="space-y-2.5 text-xs">
          <div className="flex items-center justify-between rounded-lg border border-[#2b2119] bg-[#14100a] p-2.5">
            <span className="flex items-center gap-1.5 text-[#f0c896]">
              <Lock size={12} className="text-[#5fae9d]" /> Vault At-Rest
            </span>
            <span className="rounded bg-[#5fae9d]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#5fae9d]">
              AES-256-GCM Active
            </span>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-[#2b2119] bg-[#14100a] p-2.5">
            <span className="flex items-center gap-1.5 text-[#f0c896]">
              <ShieldCheck size={12} className="text-[#e8a33d]" /> Auth Session
            </span>
            <span className="rounded bg-[#e8a33d]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#e8a33d]">
              HTTP-Only JWT Cookie
            </span>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-[#2b2119] bg-[#14100a] p-2.5">
            <span className="flex items-center gap-1.5 text-[#f0c896]">
              <Server size={12} className="text-[#60a5fa]" /> Cache Engine
            </span>
            <span className="rounded bg-[#60a5fa]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#60a5fa]">
              Redis In-Memory
            </span>
          </div>
        </div>
      </SectionPanel>

      {/* 3. Server Specs & Environment */}
      <SectionPanel
        title="Spesifikasi Runtime"
        badge={
          <span className="text-[10px] text-[#a89a8a]">
            {stats?.system.platform || "Linux"}
          </span>
        }
      >
        <div className="space-y-2 text-xs">
          <div className="flex justify-between border-b border-[#2b2119]/40 pb-1.5">
            <span className="text-[#a89a8a]">Node Runtime</span>
            <span className="font-semibold text-[#f0c896]">{stats?.system.nodeVersion || "Node.js"}</span>
          </div>
          <div className="flex justify-between border-b border-[#2b2119]/40 pb-1.5">
            <span className="text-[#a89a8a]">Heap Memory Terpakai</span>
            <span className="font-semibold text-[#f0c896]">{stats?.system.memoryUsageMB || 0} MB</span>
          </div>
          <div className="flex justify-between border-b border-[#2b2119]/40 pb-1.5">
            <span className="text-[#a89a8a]">RAM Server Bebas</span>
            <span className="font-semibold text-[#5fae9d]">{stats?.system.freeMemoryMB || 0} MB</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#a89a8a]">Total RAM Server</span>
            <span className="font-semibold text-[#f0c896]">{stats?.system.totalMemoryMB || 0} MB</span>
          </div>
        </div>
      </SectionPanel>
    </div>
  );
}
