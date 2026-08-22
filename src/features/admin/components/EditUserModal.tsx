// src/features/admin/components/EditUserModal.tsx
import { useState, useEffect } from "react";
import { UserCog, KeyRound, Shield, Check, X } from "lucide-react";
import Modal from "@/components/Modal";
import type { AdminUser, UpdateUserByAdminPayload, UserRole } from "../types/admin.types";

interface EditUserModalProps {
  open: boolean;
  onClose: () => void;
  user: AdminUser | null;
  onSave: (id: number, payload: UpdateUserByAdminPayload) => void;
  isLoading: boolean;
}

export default function EditUserModal({
  open,
  onClose,
  user,
  onSave,
  isLoading,
}: EditUserModalProps) {
  const [name, setName] = useState("");
  const [role, setRole] = useState<UserRole>("user");
  const [password, setPassword] = useState("");

  useEffect(() => {
    if (user) {
      setName(user.name);
      setRole(user.role);
      setPassword("");
    }
  }, [user]);

  if (!user) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: UpdateUserByAdminPayload = {
      name: name.trim(),
      role,
      ...(password.trim() ? { password: password.trim() } : {}),
    };
    onSave(user.id, payload);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Kelola Data Pengguna"
      width="max-w-md"
      footer={
        <div className="flex w-full items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="liquid-glass-btn-secondary flex items-center gap-1 px-3.5 py-1.5 text-xs font-bold text-slate-300 cursor-pointer"
          >
            <X size={13} /> Batal
          </button>
          <button
            type="submit"
            form="edit-user-form"
            disabled={isLoading || !name.trim()}
            className="liquid-glass-btn-primary flex items-center gap-1.5 px-4 py-1.5 text-xs font-black text-white shadow-md disabled:opacity-50 cursor-pointer"
          >
            <Check size={13} />
            {isLoading ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </div>
      }
    >
      <form id="edit-user-form" onSubmit={handleSubmit} className="space-y-4 text-xs">
        {/* User Info Header */}
        <div className="flex items-center gap-3 rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-3.5 shadow-sm">
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl border border-sky-500/30 bg-sky-500/15 text-sky-400">
            <UserCog size={20} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-[var(--text-h)] truncate">{user.name}</p>
            <p className="text-[11px] text-slate-400 truncate">{user.email}</p>
          </div>
        </div>

        {/* Name Input */}
        <div>
          <label className="mb-1 block font-bold text-slate-400">Nama Lengkap</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="liquid-glass-input w-full rounded-xl px-3.5 py-2.5 text-xs focus:outline-none"
            required
          />
        </div>

        {/* Role Selection */}
        <div>
          <label className="mb-1 block font-bold text-slate-400">Hak Akses / Role</label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setRole("user")}
              className={`flex items-center justify-center gap-1.5 rounded-xl border p-2.5 transition-all cursor-pointer ${
                role === "user"
                  ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-400 font-bold shadow-sm"
                  : "border-[var(--glass-border)] bg-[var(--glass-bg)] text-slate-400 hover:text-[var(--text-h)]"
              }`}
            >
              Standard User
            </button>
            <button
              type="button"
              onClick={() => setRole("admin")}
              className={`flex items-center justify-center gap-1.5 rounded-xl border p-2.5 transition-all cursor-pointer ${
                role === "admin"
                  ? "border-indigo-500/50 bg-indigo-500/15 text-indigo-400 font-bold shadow-sm"
                  : "border-[var(--glass-border)] bg-[var(--glass-bg)] text-slate-400 hover:text-[var(--text-h)]"
              }`}
            >
              <Shield size={13} />
              Admin
            </button>
          </div>
        </div>

        {/* Password Reset (Optional) */}
        <div className="rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-3.5 space-y-2 shadow-sm">
          <label className="flex items-center gap-1.5 font-bold text-[var(--text-h)]">
            <KeyRound size={14} className="text-sky-400" />
            Reset Password (Opsional)
          </label>
          <p className="text-[10.5px] text-slate-400 leading-relaxed">
            Kosongkan jika tidak ingin mengubah password akun pengguna ini.
          </p>
          <input
            type="password"
            placeholder="Ketik password baru (min. 6 karakter)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            className="liquid-glass-input w-full rounded-xl px-3.5 py-2 text-xs focus:outline-none"
          />
        </div>
      </form>
    </Modal>
  );
}
