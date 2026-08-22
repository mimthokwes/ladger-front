// src/features/admin/components/AdminStatRow.tsx
import { Users, HardDrive, TrendingUp, Cpu } from "lucide-react";
import StatCard from "@/components/StatCard";
import { formatBytes } from "@utils/format";
import type { AdminStats } from "../types/admin.types";

interface AdminStatRowProps {
  stats: AdminStats | undefined;
  isLoading: boolean;
}

export default function AdminStatRow({ stats, isLoading }: AdminStatRowProps) {
  if (isLoading || !stats) {
    return (
      <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-28 animate-pulse rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)]"
          />
        ))}
      </div>
    );
  }

  const { users, platform, system } = stats;

  const formatUptime = (seconds: number) => {
    const days = Math.floor(seconds / (3600 * 24));
    const hours = Math.floor((seconds % (3600 * 24)) / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    if (days > 0) return `${days}h ${hours}j aktif`;
    if (hours > 0) return `${hours}j ${mins}m aktif`;
    return `${mins}m aktif`;
  };

  return (
    <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
      {/* 1. Total Users */}
      <StatCard
        label="Total Pengguna"
        value={`${users.total} Akun`}
        badge={
          <span className="flex items-center gap-1 rounded-full border border-sky-500/30 bg-sky-500/15 px-2.5 py-0.5 text-[10px] font-bold text-sky-400">
            <Users size={11} /> {users.admins} Admin
          </span>
        }
        sub={`${users.standard} Pengguna reguler terdaftar`}
      />

      {/* 2. Storage & Documents Vault */}
      <StatCard
        label="Storage & Vault"
        value={formatBytes(platform.totalStorageBytes)}
        badge={
          <span className="flex items-center gap-1 rounded-full border border-teal-500/30 bg-teal-500/15 px-2.5 py-0.5 text-[10px] font-bold text-teal-400">
            <HardDrive size={11} /> {platform.documents} Berkas
          </span>
        }
        sub="Terenkripsi AES-256-GCM"
      />

      {/* 3. Wealth & Investments */}
      <StatCard
        label="Aktivitas Platform"
        value={`${platform.wealthCategories + platform.instruments} Item`}
        badge={
          <span className="flex items-center gap-1 rounded-full border border-indigo-500/30 bg-indigo-500/15 px-2.5 py-0.5 text-[10px] font-bold text-indigo-400">
            <TrendingUp size={11} /> {platform.transactions} Transaksi
          </span>
        }
        sub={`${platform.healthProfiles} Profil & ${platform.healthLogs} Log Sehat`}
      />

      {/* 4. Server & System Health */}
      <StatCard
        label="Kesehatan Server"
        value={`${system.memoryUsageMB} MB`}
        badge={
          <span className="flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-400">
            <Cpu size={11} /> Node {system.nodeVersion}
          </span>
        }
        sub={formatUptime(system.uptimeSeconds)}
      />
    </div>
  );
}
