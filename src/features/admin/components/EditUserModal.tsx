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
            className="flex items-center gap-1 rounded-lg border border-[#2b2119] px-3.5 py-1.5 text-xs text-[#a89a8a] transition-colors hover:bg-[#2b2119] hover:text-[#f0c896]"
          >
            <X size={13} /> Batal
          </button>
          <button
            type="submit"
            form="edit-user-form"
            disabled={isLoading || !name.trim()}
            className="flex items-center gap-1.5 rounded-lg bg-[#e8a33d] px-4 py-1.5 text-xs font-semibold text-black transition-colors hover:bg-[#d4922c] disabled:opacity-50"
          >
            <Check size={13} />
            {isLoading ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </div>
      }
    >
      <form id="edit-user-form" onSubmit={handleSubmit} className="space-y-4 text-xs">
        {/* User Info Header */}
        <div className="flex items-center gap-3 rounded-xl border border-[#2b2119] bg-[#14100a] p-3">
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg border border-[#2b2119] bg-[#1c1710] text-[#e8a33d]">
            <UserCog size={20} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-[#f0c896] truncate">{user.name}</p>
            <p className="text-[11px] text-[#a89a8a] truncate">{user.email}</p>
          </div>
        </div>

        {/* Name Input */}
        <div>
          <label className="mb-1 block font-medium text-[#f0c896]">Nama Lengkap</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-lg border border-[#2b2119] bg-[#14100a] px-3 py-2 text-xs text-[#f0c896] focus:border-[#e8a33d] focus:outline-none"
            required
          />
        </div>

        {/* Role Selection */}
        <div>
          <label className="mb-1 block font-medium text-[#f0c896]">Hak Akses / Role</label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setRole("user")}
              className={`flex items-center justify-center gap-1.5 rounded-lg border p-2.5 transition-all ${
                role === "user"
                  ? "border-[#5fae9d] bg-[#5fae9d]/10 text-[#5fae9d] font-semibold"
                  : "border-[#2b2119] bg-[#14100a] text-[#a89a8a] hover:border-[#2b2119]/80"
              }`}
            >
              Standard User
            </button>
            <button
              type="button"
              onClick={() => setRole("admin")}
              className={`flex items-center justify-center gap-1.5 rounded-lg border p-2.5 transition-all ${
                role === "admin"
                  ? "border-[#e8a33d] bg-[#e8a33d]/10 text-[#e8a33d] font-semibold"
                  : "border-[#2b2119] bg-[#14100a] text-[#a89a8a] hover:border-[#2b2119]/80"
              }`}
            >
              <Shield size={12} />
              Admin
            </button>
          </div>
        </div>

        {/* Password Reset (Optional) */}
        <div className="rounded-xl border border-[#2b2119]/60 bg-[#14100a]/60 p-3 space-y-1.5">
          <label className="flex items-center gap-1.5 font-medium text-[#f0c896]">
            <KeyRound size={13} className="text-[#e8a33d]" />
            Reset Password (Opsional)
          </label>
          <p className="text-[10px] text-[#a89a8a]">
            Kosongkan jika tidak ingin mengubah password akun pengguna ini.
          </p>
          <input
            type="password"
            placeholder="Ketik password baru (min. 6 karakter)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            className="w-full rounded-lg border border-[#2b2119] bg-[#1c1710] px-3 py-2 text-xs text-[#f0c896] placeholder-[#a89a8a]/40 focus:border-[#e8a33d] focus:outline-none"
          />
        </div>
      </form>
    </Modal>
  );
}
