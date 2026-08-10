// src/pages/AdminPages.tsx
import { useState } from "react";
import { Download, Shield } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import ConfirmDeleteModal from "@/components/ConfirmDeleteModal";
import { toast } from "@lib/toast";
import { useAuth } from "@/context/AuthContext";
import {
  useAdminUsersQuery,
  useAdminStatsQuery,
  useUpdateUserByAdminMutation,
  useDeleteUserByAdminMutation,
  useDownloadBackupMutation,
} from "@features/admin/hooks/useAdminQueries";
import type { AdminUser, UpdateUserByAdminPayload } from "@features/admin/types/admin.types";

import AdminStatRow from "@features/admin/components/AdminStatRow";
import UserManagementTable from "@features/admin/components/UserManagementTable";
import EditUserModal from "@features/admin/components/EditUserModal";
import SystemHealthPanel from "@features/admin/components/SystemHealthPanel";

export default function AdminPages() {
  const { user: currentUser } = useAuth();

  const { data: users = [], isLoading: usersLoading } = useAdminUsersQuery();
  const { data: stats, isLoading: statsLoading } = useAdminStatsQuery();

  const updateUserMutation = useUpdateUserByAdminMutation();
  const deleteUserMutation = useDeleteUserByAdminMutation();
  const downloadBackupMutation = useDownloadBackupMutation();

  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [deletingUser, setDeletingUser] = useState<AdminUser | null>(null);

  const handleDownloadBackup = () => {
    downloadBackupMutation.mutate(undefined, {
      onSuccess: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `ladger-backup-${new Date().toISOString().split("T")[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        toast.success("File backup database berhasil diunduh!");
      },
      onError: (err) => toast.error(err.message),
    });
  };

  const handleSaveUser = (id: number, payload: UpdateUserByAdminPayload) => {
    updateUserMutation.mutate(
      { id, payload },
      {
        onSuccess: () => {
          toast.success("Data pengguna berhasil diperbarui");
          setEditingUser(null);
        },
        onError: (err) => toast.error(err.message),
      }
    );
  };

  const handleConfirmDelete = () => {
    if (!deletingUser) return;
    deleteUserMutation.mutate(deletingUser.id, {
      onSuccess: () => {
        toast.success(`Pengguna ${deletingUser.name} (${deletingUser.email}) berhasil dihapus`);
        setDeletingUser(null);
      },
      onError: (err) => toast.error(err.message),
    });
  };

  return (
    <div className="min-h-full space-y-4 sm:space-y-6 bg-[#0d0a08] p-3.5 sm:p-6 lg:p-8">
      {/* Header */}
      <PageHeader
        title="Admin Portal"
        subtitle="Pusat Kontrol, Manajemen Pengguna & Pemeliharaan Sistem Ladger"
        action={
          <button
            onClick={handleDownloadBackup}
            disabled={downloadBackupMutation.isPending}
            className="flex items-center gap-1.5 rounded-lg bg-[#e8a33d] px-3.5 py-1.5 text-xs font-semibold text-black transition-colors hover:bg-[#d4922c] disabled:opacity-50 shadow-md"
          >
            <Download size={13} />
            {downloadBackupMutation.isPending ? "Mengekspor..." : "Backup Data (.json)"}
          </button>
        }
      />

      {/* Stats Overview */}
      <AdminStatRow stats={stats} isLoading={statsLoading} />

      {/* System Health & Backup Panel */}
      <SystemHealthPanel
        stats={stats}
        onDownloadBackup={handleDownloadBackup}
        isDownloadingBackup={downloadBackupMutation.isPending}
      />

      {/* User Management Table */}
      <UserManagementTable
        users={users}
        currentUserId={currentUser?.id}
        onEdit={(user) => setEditingUser(user)}
        onDelete={(user) => setDeletingUser(user)}
      />

      {/* Edit User Modal */}
      <EditUserModal
        open={!!editingUser}
        onClose={() => setEditingUser(null)}
        user={editingUser}
        onSave={handleSaveUser}
        isLoading={updateUserMutation.isPending}
      />

      {/* Delete User Confirmation Modal */}
      <ConfirmDeleteModal
        open={!!deletingUser}
        onClose={() => setDeletingUser(null)}
        onConfirm={handleConfirmDelete}
        title="Hapus Akun Pengguna"
        itemName={deletingUser?.name}
        description={`Apakah Anda yakin ingin menghapus akun "${deletingUser?.name} (${deletingUser?.email})" secara permanen? Seluruh data aset, transaksi, dokumen vault, dan riwayat kesehatan pengguna ini akan dihapus dari server.`}
        isLoading={deleteUserMutation.isPending}
      />
    </div>
  );
}
