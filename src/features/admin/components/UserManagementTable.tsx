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
        <span className="text-[10px] text-[#a89a8a]">
          {filteredUsers.length} dari {users.length} Akun
        </span>
      }
    >
      <div className="space-y-4">
        {/* Search Bar */}
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a89a8a]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari pengguna berdasarkan nama atau email..."
            className="w-full rounded-xl border border-[#2b2119] bg-[#14100a] py-2 pl-9 pr-4 text-xs text-[#f0c896] placeholder-[#a89a8a]/50 focus:border-[#e8a33d] focus:outline-none"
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
                <tr className="border-b border-[#2b2119] text-[10px] uppercase tracking-wider text-[#a89a8a]">
                  <th className="pb-3 pl-2">Pengguna</th>
                  <th className="pb-3">Role</th>
                  <th className="pb-3">Data Tersimpan</th>
                  <th className="pb-3">Bergabung</th>
                  <th className="pb-3 pr-2 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2b2119]/40">
                {filteredUsers.map((u) => {
                  const isCurrent = u.id === currentUserId;
                  return (
                    <tr
                      key={u.id}
                      className="group transition-colors hover:bg-[#1c1710]/50"
                    >
                      {/* 1. Name & Email */}
                      <td className="py-3 pl-2">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#2b2119] bg-[#14100a] text-xs font-bold text-[#e8a33d]">
                            {u.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="font-semibold text-[#f0c896]">{u.name}</span>
                              {isCurrent && (
                                <span className="rounded bg-[#e8a33d]/15 px-1.5 py-0.2 text-[9px] font-semibold text-[#e8a33d]">
                                  Anda
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-[#a89a8a]">{u.email}</span>
                          </div>
                        </div>
                      </td>

                      {/* 2. Role Badge */}
                      <td className="py-3">
                        <span
                          className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-semibold ${
                            u.role === "admin"
                              ? "bg-[#e8a33d]/15 text-[#e8a33d]"
                              : "bg-[#5fae9d]/15 text-[#5fae9d]"
                          }`}
                        >
                          {u.role === "admin" ? <Shield size={10} /> : <User size={10} />}
                          {u.role === "admin" ? "Admin" : "User"}
                        </span>
                      </td>

                      {/* 3. Record Counts breakdown */}
                      <td className="py-3">
                        <div className="flex items-center gap-2 text-[10px] text-[#a89a8a]">
                          <span title="Kategori Wealth" className="flex items-center gap-0.5">
                            <Wallet size={11} className="text-[#5fae9d]" />
                            {u._count?.wealthCategories || 0}
                          </span>
                          <span title="Instrumen Investasi" className="flex items-center gap-0.5">
                            <TrendingUp size={11} className="text-[#e8a33d]" />
                            {u._count?.instruments || 0}
                          </span>
                          <span title="Dokumen Vault" className="flex items-center gap-0.5">
                            <FileText size={11} className="text-[#60a5fa]" />
                            {u._count?.documents || 0}
                          </span>
                          <span title="Log Kesehatan" className="flex items-center gap-0.5">
                            <HeartPulse size={11} className="text-[#ef4444]" />
                            {u._count?.healthLogs || 0}
                          </span>
                        </div>
                      </td>

                      {/* 4. Joined Date */}
                      <td className="py-3 text-[11px] text-[#a89a8a]">
                        <span className="flex items-center gap-1">
                          <Calendar size={11} />
                          {formatDate(u.createdAt)}
                        </span>
                      </td>

                      {/* 5. Actions */}
                      <td className="py-3 pr-2 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => onEdit(u)}
                            className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#2b2119] bg-[#14100a] text-[#a89a8a] transition-colors hover:border-[#e8a33d] hover:text-[#f0c896]"
                            title="Edit Pengguna"
                          >
                            <Edit2 size={12} />
                          </button>
                          <button
                            onClick={() => onDelete(u)}
                            disabled={isCurrent}
                            className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#2b2119] bg-[#14100a] text-[#a89a8a] transition-colors hover:border-[#c23417] hover:text-[#c23417] disabled:cursor-not-allowed disabled:opacity-30"
                            title={isCurrent ? "Tidak dapat menghapus diri sendiri" : "Hapus Pengguna"}
                          >
                            <Trash2 size={12} />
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
