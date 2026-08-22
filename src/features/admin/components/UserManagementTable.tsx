// src/features/admin/components/UserManagementTable.tsx
import { useState, useMemo } from "react";
import { Search, Shield, User, Edit2, Trash2, Calendar, FileText, TrendingUp, HeartPulse, Wallet } from "lucide-react";
import SectionPanel from "@/components/SectionPanel";
import EmptyState from "@/components/EmptyState";
import { formatDate } from "@utils/format";
import type { AdminUser } from "../types/admin.types";

interface UserManagementTableProps {
  users: AdminUser[];
  currentUserId: number | undefined;
  onEdit: (user: AdminUser) => void;
  onDelete: (user: AdminUser) => void;
}

export default function UserManagementTable({
  users,
  currentUserId,
  onEdit,
  onDelete,
}: UserManagementTableProps) {
  const [search, setSearch] = useState("");

  const filteredUsers = useMemo(() => {
    if (!search.trim()) return users;
    const q = search.toLowerCase();
    return users.filter(
      (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    );
  }, [users, search]);

  return (
    <SectionPanel
      title="Manajemen Pengguna"
      badge={
        <span className="text-[10.5px] text-slate-400 font-bold">
          {filteredUsers.length} dari {users.length} Akun
        </span>
      }
    >
      <div className="space-y-4">
        {/* Search Bar */}
        <div className="relative">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari pengguna berdasarkan nama atau email..."
            className="liquid-glass-input w-full rounded-2xl py-2.5 pl-10 pr-4 text-xs placeholder-slate-500 focus:outline-none"
          />
        </div>

        {filteredUsers.length === 0 ? (
          <div className="py-8">
            <EmptyState
              icon={User}
              title="Pengguna tidak ditemukan"
              description="Tidak ada data akun yang cocok dengan kata kunci pencarian Anda"
            />
          </div>
        ) : (
          <div data-lenis-prevent className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--glass-border)] text-[10px] uppercase font-bold tracking-wider text-slate-400">
                  <th className="pb-3 pl-2">Pengguna</th>
                  <th className="pb-3">Role</th>
                  <th className="pb-3">Data Tersimpan</th>
                  <th className="pb-3">Bergabung</th>
                  <th className="pb-3 pr-2 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--glass-border)]/50">
                {filteredUsers.map((u) => {
                  const isCurrent = u.id === currentUserId;
                  return (
                    <tr
                      key={u.id}
                      className="group transition-colors hover:bg-[var(--glass-bg-hover)]"
                    >
                      {/* 1. Name & Email */}
                      <td className="py-3 pl-2">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--glass-border)] bg-[var(--glass-bg)] text-xs font-black text-sky-400 shadow-sm">
                            {u.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-[var(--text-h)]">{u.name}</span>
                              {isCurrent && (
                                <span className="rounded-md border border-sky-500/30 bg-sky-500/15 px-1.5 py-0.2 text-[9px] font-bold text-sky-400">
                                  Anda
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-slate-400">{u.email}</span>
                          </div>
                        </div>
                      </td>

                      {/* 2. Role Badge */}
                      <td className="py-3">
                        <span
                          className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-bold ${
                            u.role === "admin"
                              ? "border-indigo-500/30 bg-indigo-500/15 text-indigo-400"
                              : "border-emerald-500/30 bg-emerald-500/15 text-emerald-400"
                          }`}
                        >
                          {u.role === "admin" ? <Shield size={10} /> : <User size={10} />}
                          {u.role === "admin" ? "Admin" : "User"}
                        </span>
                      </td>

                      {/* 3. Record Counts breakdown */}
                      <td className="py-3">
                        <div className="flex items-center gap-2.5 text-[10.5px] text-slate-400">
                          <span title="Kategori Wealth" className="flex items-center gap-0.5">
                            <Wallet size={12} className="text-sky-400" />
                            {u._count?.wealthCategories || 0}
                          </span>
                          <span title="Instrumen Investasi" className="flex items-center gap-0.5">
                            <TrendingUp size={12} className="text-indigo-400" />
                            {u._count?.instruments || 0}
                          </span>
                          <span title="Dokumen Vault" className="flex items-center gap-0.5">
                            <FileText size={12} className="text-teal-400" />
                            {u._count?.documents || 0}
                          </span>
                          <span title="Log Kesehatan" className="flex items-center gap-0.5">
                            <HeartPulse size={12} className="text-rose-400" />
                            {u._count?.healthLogs || 0}
                          </span>
                        </div>
                      </td>

                      {/* 4. Joined Date */}
                      <td className="py-3 text-[11px] text-slate-400">
                        <span className="flex items-center gap-1 font-medium">
                          <Calendar size={12} />
                          {formatDate(u.createdAt)}
                        </span>
                      </td>

                      {/* 5. Actions */}
                      <td className="py-3 pr-2 text-right">
                        <div className="flex items-center justify-end gap-1.5 opacity-0 transition-opacity group-hover:opacity-100">
                          <button
                            onClick={() => onEdit(u)}
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-[var(--glass-bg-hover)] hover:text-sky-400 cursor-pointer"
                            title="Edit Role & Nama"
                          >
                            <Edit2 size={13} />
                          </button>
                          <button
                            onClick={() => onDelete(u)}
                            disabled={isCurrent}
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-500/10 hover:text-rose-400 disabled:opacity-20 cursor-pointer"
                            title={isCurrent ? "Tidak bisa menghapus akun sendiri" : "Hapus Akun"}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </SectionPanel>
  );
}
