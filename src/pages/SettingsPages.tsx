// src/pages/SettingsPages.tsx
import { useState, useEffect } from "react";
import { User, Shield, Eye, EyeOff, Lock, CheckCircle2, AlertCircle, Sparkles } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import SectionPanel from "@/components/SectionPanel";
import OnboardingTourModal from "@/components/OnboardingTourModal";
import { useAuth } from "@/context/AuthContext";
import { useSettings } from "@/context/SettingsContext";
import { useUpdateProfileMutation } from "@features/auth/hooks/useAuthQueries";
import { toast } from "@lib/toast";
import { formatIDR, formatIDRCompact } from "@utils/format";

export default function SettingsPages() {
  const { user } = useAuth();
  const { hideNominal, setHideNominal } = useSettings();
  const updateProfileMutation = useUpdateProfileMutation();

  // Profile Form State
  const [name, setName] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [showTour, setShowTour] = useState(false);

  useEffect(() => {
    if (user?.name) {
      setName(user.name);
    }
  }, [user]);

  const handleUpdateName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || name.trim().length < 2) {
      toast.error("Nama harus minimal 2 karakter");
      return;
    }

    try {
      await updateProfileMutation.mutateAsync({ name: name.trim() });
      toast.success("Nama profil berhasil diperbarui!");
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : "Gagal memperbarui profil";
      toast.error(errorMsg);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      toast.error("Password baru minimal 8 karakter");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Konfirmasi password tidak cocok");
      return;
    }

    try {
      await updateProfileMutation.mutateAsync({ password: newPassword });
      toast.success("Password berhasil diperbarui!");
      setNewPassword("");
      setConfirmPassword("");
      setIsChangingPassword(false);
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : "Gagal memperbarui password";
      toast.error(errorMsg);
    }
  };

  return (
    <div className="min-h-full space-y-4 sm:space-y-6 bg-[#0d0a08] p-3.5 sm:p-6 lg:p-8">
      {/* Page Header */}
      <PageHeader
        title="Settings"
        subtitle="Kelola profil akun, keamanan & preferensi privasi nominal"
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Left Column: Profile & Security */}
        <div className="flex flex-col gap-6">
          {/* Profile Details Panel */}
          <SectionPanel
            title="Profil Pengguna"
            action={
              <span className="flex items-center gap-1 text-[11px] text-[#5fae9d]">
                <CheckCircle2 size={12} /> Akun Aktif
              </span>
            }
          >
            <form onSubmit={handleUpdateName} className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#e8a33d]/30 bg-[#e8a33d]/10 text-xl font-bold text-[#e8a33d]">
                  {user?.name ? user.name.slice(0, 2).toUpperCase() : <User size={24} />}
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#f0c896]">
                    {user?.name || "Nama Pengguna"}
                  </h3>
                  <p className="text-xs text-[#a89a8a]">{user?.email || "email@example.com"}</p>
                  <span className="mt-1 inline-block rounded bg-[#2b2119] px-2 py-0.5 text-[10px] uppercase font-semibold tracking-wider text-[#e8a33d]">
                    Role: {user?.role || "user"}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5 pt-2">
                <label className="text-xs font-medium text-[#a89a8a]">Nama Lengkap</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Masukkan nama Anda"
                    className="flex-1 rounded-lg border border-[#2b2119] bg-[#14100a] px-3.5 py-2 text-xs text-[#f0c896] placeholder-[#a89a8a]/40 outline-none focus:border-[#e8a33d]"
                  />
                  <button
                    type="submit"
                    disabled={updateProfileMutation.isPending}
                    className="rounded-lg bg-[#e8a33d] px-4 py-2 text-xs font-semibold text-black transition-colors hover:bg-[#d4922c] disabled:opacity-50"
                  >
                    {updateProfileMutation.isPending ? "Menyimpan..." : "Simpan Nama"}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#a89a8a]">Email Akun</label>
                <input
                  type="email"
                  disabled
                  value={user?.email || ""}
                  className="w-full cursor-not-allowed rounded-lg border border-[#2b2119] bg-[#14100a]/50 px-3.5 py-2 text-xs text-[#a89a8a] outline-none"
                />
                <p className="text-[10px] text-[#a89a8a]">
                  Email terdaftar tidak dapat diubah secara langsung.
                </p>
              </div>
            </form>
          </SectionPanel>

          {/* Password Security Panel */}
          <SectionPanel
            title="Keamanan Akun"
            action={
              <button
                type="button"
                onClick={() => setIsChangingPassword(!isChangingPassword)}
                className="text-[11px] font-medium text-[#e8a33d] hover:underline"
              >
                {isChangingPassword ? "Batal" : "Ganti Password"}
              </button>
            }
          >
            {isChangingPassword ? (
              <form onSubmit={handleUpdatePassword} className="space-y-3.5">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#a89a8a]">Password Baru</label>
                  <div className="relative">
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Minimal 8 karakter..."
                      className="w-full rounded-lg border border-[#2b2119] bg-[#14100a] px-3.5 py-2 text-xs text-[#f0c896] placeholder-[#a89a8a]/40 outline-none focus:border-[#e8a33d]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#a89a8a]">
                    Konfirmasi Password Baru
                  </label>
                  <div className="relative">
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Ketik ulang password baru..."
                      className="w-full rounded-lg border border-[#2b2119] bg-[#14100a] px-3.5 py-2 text-xs text-[#f0c896] placeholder-[#a89a8a]/40 outline-none focus:border-[#e8a33d]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={updateProfileMutation.isPending}
                  className="flex items-center gap-1.5 rounded-lg bg-[#e8a33d] px-4 py-2 text-xs font-semibold text-black transition-colors hover:bg-[#d4922c] disabled:opacity-50"
                >
                  <Lock size={12} />
                  {updateProfileMutation.isPending ? "Menyimpan..." : "Update Password"}
                </button>
              </form>
            ) : (
              <div className="flex items-center justify-between text-xs text-[#a89a8a]">
                <div className="flex items-center gap-2">
                  <Shield size={16} className="text-[#5fae9d]" />
                  <span>Password terlindungi dengan enkripsi hash bcrypt.</span>
                </div>
              </div>
            )}
          </SectionPanel>
        </div>

        {/* Right Column: Privacy Mode & Display Preferences */}
        <div className="flex flex-col gap-6">
          {/* Privacy Mode Panel */}
          <SectionPanel
            title="Privasi & Tampilan Nominal"
            action={
              <span className="flex items-center gap-1 text-[11px] text-[#e8a33d]">
                <Sparkles size={12} /> Mode Cerdas
              </span>
            }
          >
            <div className="space-y-5">
              {/* Toggle Switch */}
              <div className="flex items-start justify-between gap-4 rounded-xl border border-[#2b2119] bg-[#14100a] p-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    {hideNominal ? (
                      <EyeOff size={16} className="text-[#e8a33d]" />
                    ) : (
                      <Eye size={16} className="text-[#5fae9d]" />
                    )}
                    <h4 className="text-xs font-semibold text-[#f0c896]">
                      Sembunyikan Nominal (Privacy Mode)
                    </h4>
                  </div>
                  <p className="text-[11px] leading-relaxed text-[#a89a8a]">
                    Mengubah semua angka saldo rekening, total kekayaan, nilai investasi, dan harga
                    aset menjadi <strong className="text-[#f0c896]">****</strong>. Cocok saat Anda
                    membuka aplikasi di tempat umum atau berbagi layar.
                  </p>
                </div>

                {/* Custom Toggle Switch */}
                <button
                  type="button"
                  onClick={() => setHideNominal(!hideNominal)}
                  className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    hideNominal ? "bg-[#e8a33d]" : "bg-[#2b2119]"
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-black shadow-md transition duration-200 ease-in-out ${
                      hideNominal ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              {/* Live Interactive Preview Box */}
              <div className="space-y-2">
                <span className="text-[11px] font-semibold text-[#a89a8a]">
                  Pratinjau Tampilan (Live Preview)
                </span>
                <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#2b2119]/80 bg-[#14100a] p-3.5">
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase tracking-wider text-[#a89a8a]">
                      Net Worth
                    </span>
                    <p className="text-sm font-bold text-[#f0c896]">
                      {formatIDR(1845000000)}
                    </p>
                    <span className="text-[10px] text-[#5fae9d]">+Rp 25 Jt bulan ini</span>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase tracking-wider text-[#a89a8a]">
                      Liquid Cash
                    </span>
                    <p className="text-sm font-bold text-[#f0c896]">
                      {formatIDRCompact(64500000)}
                    </p>
                    <span className="text-[10px] text-[#a89a8a]">3 Rekening Kas</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 rounded-lg border border-[#e8a33d]/20 bg-[#e8a33d]/5 p-3 text-xs text-[#f0c896]">
                <AlertCircle size={15} className="flex-shrink-0 text-[#e8a33d]" />
                <p className="text-[11px] leading-relaxed text-[#a89a8a]">
                  Tips: Anda juga dapat menggunakan tombol mata (<Eye size={12} className="inline mx-0.5 text-[#e8a33d]" />/<EyeOff size={12} className="inline mx-0.5 text-[#e8a33d]" />) di sudut kiri bawah sidebar kapan saja untuk menyembunyikan atau menampilkan saldo secara instan!
                </p>
              </div>
            </div>
          </SectionPanel>

          {/* Preferences & System Info Panel */}
          <SectionPanel title="Preferensi & Info Sistem">
            <div className="divide-y divide-[#2b2119]/40 text-xs">
              <div className="flex items-center justify-between py-2.5">
                <span className="text-[#a89a8a]">Mata Uang Default</span>
                <span className="font-semibold text-[#f0c896]">IDR (Indonesian Rupiah)</span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="text-[#a89a8a]">Live Market Feeds</span>
                <span className="font-semibold text-[#5fae9d]">CoinGecko & Yahoo Finance</span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="text-[#a89a8a]">Versi Aplikasi</span>
                <span className="text-[#a89a8a]">Ladger v1.0.0</span>
              </div>
              <div className="pt-3">
                <button
                  type="button"
                  onClick={() => setShowTour(true)}
                  className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#e8a33d]/40 bg-[#e8a33d]/10 py-2 px-3 text-xs font-semibold text-[#e8a33d] transition-all hover:bg-[#e8a33d]/20"
                >
                  <Sparkles size={13} />
                  Buka Kembali Panduan & Tour Fitur
                </button>
              </div>
            </div>
          </SectionPanel>
        </div>
      </div>

      <OnboardingTourModal open={showTour} onClose={() => setShowTour(false)} />
    </div>
  );
}
