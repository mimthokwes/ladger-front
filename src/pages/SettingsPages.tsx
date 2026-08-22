// src/pages/SettingsPages.tsx
import React, { useState, useEffect } from "react";
import {
  User,
  Shield,
  Eye,
  EyeOff,
  Lock,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Palette,
  Sliders,
  RotateCcw,
  Droplets,
  Layers,
  Smartphone,
  Coins,
  Fingerprint,
  Trash2,
  ShieldCheck,
} from "lucide-react";
import PageHeader from "@/components/PageHeader";
import SectionPanel from "@/components/SectionPanel";
import OnboardingTourModal from "@/components/OnboardingTourModal";
import { useAuth } from "@/context/AuthContext";
import {
  useSettings,
  type GlassIntensity,
  type AccentTheme,
  type NavAnimationType,
} from "@/context/SettingsContext";
import { useUpdateProfileMutation } from "@features/auth/hooks/useAuthQueries";
import { toast } from "@lib/toast";
import { formatIDR, formatIDRCompact } from "@utils/format";
import {
  isBiometricAvailable,
  isBiometricEnrolled,
  getEnrolledBiometricUser,
  registerBiometric,
  removeBiometric,
  type BiometricUserInfo,
} from "@/lib/biometricAuth";

const ACCENT_OPTIONS: {
  id: AccentTheme;
  name: string;
  color: string;
  bgGrad: string;
  tag: string;
}[] = [
  {
    id: "sapphire",
    name: "Electric Sapphire & Cyan",
    color: "#38bdf8",
    bgGrad: "from-[#38bdf8] to-[#2563eb]",
    tag: "Liquid Blue & Cyan Glass",
  },
  {
    id: "emerald",
    name: "Emerald Aurora",
    color: "#10b981",
    bgGrad: "from-[#10b981] to-[#059669]",
    tag: "Fresh Botanical Green",
  },
  {
    id: "violet",
    name: "Cyber Violet",
    color: "#a855f7",
    bgGrad: "from-[#a855f7] to-[#7c3aed]",
    tag: "Futuristic Purple Neon",
  },
  {
    id: "ruby",
    name: "Ruby Rose",
    color: "#f43f5e",
    bgGrad: "from-[#f43f5e] to-[#e11d48]",
    tag: "Vibrant Crimson Neon",
  },
  {
    id: "amber",
    name: "Liquid Gold & Amber",
    color: "#f59e0b",
    bgGrad: "from-[#f59e0b] to-[#d97706]",
    tag: "Warm Luxury Gold",
  },
];

const INTENSITY_OPTIONS: {
  id: GlassIntensity;
  label: string;
  blur: string;
  desc: string;
}[] = [
  { id: "subtle", label: "Subtle Glass", blur: "8px blur", desc: "Ringan & minimalis, render super cepat." },
  { id: "balanced", label: "Balanced (Default)", blur: "14px blur", desc: "Keseimbangan ideal antara transparansi & kilau kaca." },
  { id: "deep", label: "Deep Gloss", blur: "24px blur", desc: "Kilau kaca ultra-reflektif dengan saturasi maksimal." },
];

const NAV_ANIMATION_OPTIONS: {
  id: NavAnimationType;
  label: string;
  desc: string;
}[] = [
  { id: "droplet", label: "Liquid Gooey Droplet", desc: "Efek tetesan air lengket yang membal & mengalir saat pindah tab." },
  { id: "smooth", label: "Smooth Glass Pill", desc: "Transisi pill kaca lembut tanpa deformasi tetesan." },
  { id: "simple", label: "Minimal Outline", desc: "Indikator ringkas tanpa animasi berat." },
];

export default function SettingsPages() {
  const { user } = useAuth();
  const {
    primaryCurrency,
    setPrimaryCurrency,
    exchangeRateUSD,
    hideNominal,
    setHideNominal,
    liquidGlassEnabled,
    setLiquidGlassEnabled,
    glassIntensity,
    setGlassIntensity,
    accentTheme,
    setAccentTheme,
    navAnimationType,
    setNavAnimationType,
    compactMode,
    setCompactMode,
    reducedMotion,
    setReducedMotion,
    resetToDefaults,
  } = useSettings();

  const updateProfileMutation = useUpdateProfileMutation();

  // Profile Form State
  const [name, setName] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [showTour, setShowTour] = useState(false);

  // Biometrics State
  const [biometricSupported, setBiometricSupported] = useState(false);
  const [biometricEnrolled, setBiometricEnrolled] = useState(false);
  const [enrolledInfo, setEnrolledInfo] = useState<BiometricUserInfo | null>(null);
  const [isRegisteringBiometric, setIsRegisteringBiometric] = useState(false);

  useEffect(() => {
    if (user?.name) {
      setName(user.name);
    }
  }, [user]);

  useEffect(() => {
    async function checkBiometrics() {
      const supported = await isBiometricAvailable();
      setBiometricSupported(supported);
      const enrolled = isBiometricEnrolled();
      setBiometricEnrolled(enrolled);
      if (enrolled) {
        setEnrolledInfo(getEnrolledBiometricUser());
      }
    }
    checkBiometrics();
  }, []);

  const handleRegisterBiometric = async () => {
    if (!user) {
      toast.error("Anda harus login terlebih dahulu.");
      return;
    }

    setIsRegisteringBiometric(true);
    try {
      await registerBiometric({ email: user.email, name: user.name });
      setBiometricEnrolled(true);
      setEnrolledInfo(getEnrolledBiometricUser());
      toast.success("Sidik jari berhasil didaftarkan untuk perangkat ini!");
    } catch (err: any) {
      toast.error(err.message || "Gagal mendaftarkan sidik jari.");
    } finally {
      setIsRegisteringBiometric(false);
    }
  };

  const handleRemoveBiometric = () => {
    removeBiometric();
    setBiometricEnrolled(false);
    setEnrolledInfo(null);
    toast.success("Pendaftaran sidik jari berhasil dihapus dari perangkat ini.");
  };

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
      toast.error("Kata sandi baru minimal 8 karakter");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Konfirmasi kata sandi tidak cocok");
      return;
    }

    try {
      await updateProfileMutation.mutateAsync({ password: newPassword });
      toast.success("Kata sandi berhasil diubah!");
      setNewPassword("");
      setConfirmPassword("");
      setIsChangingPassword(false);
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : "Gagal mengubah kata sandi";
      toast.error(errorMsg);
    }
  };

  const handleResetDefaults = () => {
    resetToDefaults();
    toast.success("Semua pengaturan visual berhasil direset ke standar.");
  };

  return (
    <div className="min-h-full space-y-7 bg-transparent p-3.5 sm:p-6 lg:p-8 max-w-5xl mx-auto text-[var(--text)] transition-colors duration-300">
      {/* Page Header */}
      <PageHeader
        title="Pengaturan & Personalisasi"
        subtitle="Kelola keamanan biometrik, privasi sensor saldo, tema visual liquid glass, dan profil akun"
        action={
          <button
            type="button"
            onClick={handleResetDefaults}
            className="liquid-glass-btn-secondary flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
          >
            <RotateCcw size={13} />
            <span>Reset ke Default</span>
          </button>
        }
      />

      {/* ── 1. FITUR UTAMA: PRIVASI SALDO & SENSOR ANGKA (CLOSE NUMBER) ── */}
      <SectionPanel
        title="1. Fitur Utama: Privasi Saldo & Sensor Nominal"
        badge={
          <span className="flex items-center gap-1.5 text-[10.5px] text-[var(--accent)] font-extrabold uppercase tracking-wider bg-[var(--accent-bg)] px-2.5 py-0.5 rounded-full border border-[var(--accent-border)]">
            <Shield size={12} /> Fitur Utama
          </span>
        }
      >
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-4 rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-4 sm:p-5 transition-all">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                {hideNominal ? (
                  <EyeOff size={18} className="text-[var(--accent)]" />
                ) : (
                  <Eye size={18} className="text-[var(--secondary)]" />
                )}
                <h4 className="text-sm font-bold text-[var(--text-h)]">
                  Mode Sensor Angka / Tutup Saldo (Close Number Privacy)
                </h4>
              </div>
              <p className="text-xs leading-relaxed text-slate-400 max-w-2xl">
                Menyamarkan seluruh nominal kas, saldo bank, keuntungan investasi, dan nilai aset menjadi{" "}
                <strong className="text-[var(--text-h)] font-mono">••••••••</strong> untuk menjaga kerahasiaan saat membuka aplikasi di tempat umum atau merekam layar.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setHideNominal(!hideNominal);
                toast.success(hideNominal ? "Sensor saldo dinonaktifkan." : "Sensor saldo diaktifkan!");
              }}
              className={`relative inline-flex h-7 w-12 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                hideNominal ? "bg-[var(--accent)]" : "bg-neutral-800"
              }`}
            >
              <span
                className={`inline-block h-6 w-6 transform rounded-full bg-black shadow-md transition duration-200 ease-in-out ${
                  hideNominal ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          <div className="flex items-center gap-2.5 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-bg)] p-3 text-xs text-[var(--text-h)]">
            <AlertCircle size={16} className="flex-shrink-0 text-[var(--accent)]" />
            <p className="text-xs text-slate-300">
              💡 <strong>Tips Cepat:</strong> Anda juga dapat menekan ikon mata di panel atas navigasi untuk mengaktifkan sensor saldo secara instan.
            </p>
          </div>
        </div>
      </SectionPanel>

      {/* ── 2. KEAMANAN & AUTENTIKASI (SIDIK JARI / BIOMETRIK PWA & PASSWORD) ── */}
      <SectionPanel
        title="2. Keamanan & Sistem Autentikasi Akun"
        action={
          <span className="flex items-center gap-1 text-[11px] text-teal-400 font-bold">
            <ShieldCheck size={14} /> AES-256 Protected
          </span>
        }
      >
        <div className="space-y-5">
          {/* Biometric Fingerprint Enrollment */}
          <div className="rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-4 sm:p-5 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Fingerprint size={20} className="text-sky-400" />
                  <h4 className="text-sm font-bold text-[var(--text-h)]">
                    Autentikasi Sidik Jari / Biometrik (PWA WebAuthn)
                  </h4>
                  {biometricEnrolled && (
                    <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                      Aktif
                    </span>
                  )}
                </div>
                <p className="text-xs leading-relaxed text-slate-400 max-w-2xl">
                  Daftarkan sidik jari perangkat ini untuk login kilat tanpa mengetik ulang kata sandi saat membuka aplikasi Ladger.
                </p>
              </div>

              {biometricEnrolled ? (
                <button
                  type="button"
                  onClick={handleRemoveBiometric}
                  className="liquid-glass-btn-secondary flex items-center gap-1.5 px-3 py-1.5 text-xs text-rose-400 hover:text-rose-300 hover:border-rose-500/40 cursor-pointer"
                >
                  <Trash2 size={13} />
                  <span>Hapus</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleRegisterBiometric}
                  disabled={isRegisteringBiometric || !biometricSupported}
                  className="liquid-glass-btn-primary flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white cursor-pointer shadow-md disabled:opacity-50"
                >
                  <Fingerprint size={14} />
                  <span>{isRegisteringBiometric ? "Memproses..." : "Daftarkan Sidik Jari"}</span>
                </button>
              )}
            </div>

            {biometricEnrolled && enrolledInfo && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-slate-300 flex items-center justify-between">
                <span>
                  ✓ Sidik jari terdaftar untuk akun: <strong>{enrolledInfo.name || enrolledInfo.email}</strong>
                </span>
                <span className="text-[10.5px] text-slate-400">
                  {new Date(enrolledInfo.enrolledAt).toLocaleDateString("id-ID")}
                </span>
              </div>
            )}

            {!biometricSupported && (
              <div className="text-[11px] text-amber-400/90 bg-amber-500/10 p-2.5 rounded-xl border border-amber-500/20">
                ⚠️ Sensor biometrik WebAuthn tidak terdeteksi atau tidak diizinkan pada browser ini. Pastikan Anda mengakses via HTTPS / localhost atau menginstal PWA di ponsel.
              </div>
            )}
          </div>

          {/* Change Password Block */}
          <div className="rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Lock size={18} className="text-[var(--accent)]" />
                <h4 className="text-sm font-bold text-[var(--text-h)]">
                  Kata Sandi Akun
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setIsChangingPassword(!isChangingPassword)}
                className="text-xs font-bold text-[var(--accent)] hover:underline cursor-pointer"
              >
                {isChangingPassword ? "Tutup Form" : "Ubah Kata Sandi"}
              </button>
            </div>

            {isChangingPassword ? (
              <form onSubmit={handleUpdatePassword} className="space-y-3.5 pt-2 max-w-lg">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300">Kata Sandi Baru</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimal 8 karakter..."
                    className="liquid-glass-input w-full rounded-xl px-3.5 py-2 text-xs placeholder-slate-500 outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300">Konfirmasi Kata Sandi Baru</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Ketik ulang kata sandi baru..."
                    className="liquid-glass-input w-full rounded-xl px-3.5 py-2 text-xs placeholder-slate-500 outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={updateProfileMutation.isPending}
                  className="liquid-glass-btn-primary flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white disabled:opacity-50 cursor-pointer shadow-md"
                >
                  <Lock size={13} />
                  {updateProfileMutation.isPending ? "Menyimpan..." : "Perbarui Kata Sandi"}
                </button>
              </form>
            ) : (
              <p className="text-xs text-slate-400">
                Kata sandi Anda dilindungi dengan hashing salt satu arah berstandar industri perbankan.
              </p>
            )}
          </div>
        </div>
      </SectionPanel>

      {/* ── 3. TAMPILAN & TEMA VISUAL (LIQUID GLASS ENGINE) ── */}
      <SectionPanel
        title="3. Personalisasi & Tema Visual Liquid Glass"
        action={
          <span className="text-[11px] text-[var(--accent)] font-semibold flex items-center gap-1">
            <Palette size={13} /> {ACCENT_OPTIONS.find((a) => a.id === accentTheme)?.name}
          </span>
        }
      >
        <div className="space-y-6">
          {/* Master Liquid Glass Toggle */}
          <div className="flex items-start justify-between gap-4 rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-4 sm:p-5 transition-all">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Droplets size={18} className="text-[var(--accent)]" />
                <h4 className="text-xs sm:text-sm font-bold text-[var(--text-h)]">
                  Aktifkan Efek Transparansi Liquid Glass
                </h4>
              </div>
              <p className="text-xs leading-relaxed text-slate-400 max-w-2xl">
                Menghadirkan transparansi multi-layer, kilau specular, refleksi cahaya, dan kedalaman bayangan realistis. Jika dimatikan, antarmuka akan beralih ke tampilan <em>Modern Solid Flat</em> yang super cepat dan hemat baterai.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setLiquidGlassEnabled(!liquidGlassEnabled)}
              className={`relative inline-flex h-7 w-12 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                liquidGlassEnabled ? "bg-[var(--accent)]" : "bg-neutral-800"
              }`}
            >
              <span
                className={`inline-block h-6 w-6 transform rounded-full bg-black shadow-md transition duration-200 ease-in-out ${
                  liquidGlassEnabled ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          {/* Glass Intensity (If enabled) */}
          {liquidGlassEnabled && (
            <div className="space-y-2.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent)] flex items-center gap-1.5">
                <Sliders size={13} /> Intensitas Transparansi Kaca
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {INTENSITY_OPTIONS.map((option) => {
                  const isSelected = glassIntensity === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setGlassIntensity(option.id)}
                      className={`flex flex-col text-left p-3.5 rounded-2xl border transition-all cursor-pointer ${
                        isSelected
                          ? "border-[var(--accent)] bg-[var(--accent-bg)] shadow-[0_0_15px_-3px_var(--accent-glow)]"
                          : "border-[var(--glass-border)] bg-[var(--glass-bg)] hover:bg-[var(--glass-bg-hover)]"
                      }`}
                    >
                      <span className={`text-xs font-bold ${isSelected ? "text-[var(--text-h)]" : "text-slate-300"}`}>
                        {option.label}
                      </span>
                      <span className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                        {option.desc}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Accent Color Palettes */}
          <div className="space-y-2.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent)] flex items-center gap-1.5">
              <Palette size={13} /> Palet Warna Aksen Utama
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {ACCENT_OPTIONS.map((item) => {
                const isSelected = accentTheme === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setAccentTheme(item.id)}
                    className={`flex items-center gap-3 p-3.5 rounded-2xl border transition-all text-left group cursor-pointer ${
                      isSelected
                        ? "border-[var(--accent)] bg-[var(--accent-bg)] shadow-[0_0_20px_-4px_var(--accent-glow)] scale-[1.01]"
                        : "border-[var(--glass-border)] bg-[var(--glass-bg)] hover:bg-[var(--glass-bg-hover)]"
                    }`}
                  >
                    <div
                      className="h-8 w-8 rounded-xl shadow-inner flex-shrink-0 flex items-center justify-center transition-transform group-hover:scale-110"
                      style={{ backgroundColor: item.color }}
                    >
                      {isSelected && <CheckCircle2 size={16} className="text-black stroke-[3]" />}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-xs font-bold text-[var(--text-h)] truncate">
                        {item.name}
                      </span>
                      <span className="text-[10px] text-slate-400 truncate">
                        {item.tag}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mobile Navbar Droplet Animation Style */}
          <div className="space-y-2.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent)] flex items-center gap-1.5">
              <Smartphone size={13} /> Efek Tab Mobile Bottom Nav
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {NAV_ANIMATION_OPTIONS.map((item) => {
                const isSelected = navAnimationType === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setNavAnimationType(item.id)}
                    className={`flex flex-col text-left p-3.5 rounded-2xl border transition-all cursor-pointer ${
                      isSelected
                        ? "border-[var(--accent)] bg-[var(--accent-bg)] shadow-[0_0_15px_-3px_var(--accent-glow)]"
                        : "border-[var(--glass-border)] bg-[var(--glass-bg)] hover:bg-[var(--glass-bg-hover)]"
                    }`}
                  >
                    <span className={`text-xs font-bold ${isSelected ? "text-[var(--text-h)]" : "text-slate-300"}`}>
                      {item.label}
                    </span>
                    <span className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                      {item.desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Performance & Accessibility Toggles */}
          <div className="divide-y divide-[var(--glass-border)] text-xs pt-2">
            <div className="flex items-center justify-between py-3">
              <div className="space-y-0.5 pr-4">
                <span className="font-semibold text-[var(--text-h)] block">Mode Tampilan Rapat (Compact UI)</span>
                <span className="text-[11px] text-slate-400 block">
                  Mengoptimalkan jarak spasi dan ukuran font untuk melihat lebih banyak baris data di layar.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setCompactMode(!compactMode)}
                className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                  compactMode ? "bg-[var(--accent)]" : "bg-neutral-800"
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-black shadow transition duration-200 ${
                    compactMode ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between py-3">
              <div className="space-y-0.5 pr-4">
                <span className="font-semibold text-[var(--text-h)] block">Kurangi Animasi (Reduced Motion)</span>
                <span className="text-[11px] text-slate-400 block">
                  Mematikan animasi transisi untuk performa instan pada perangkat spesifikasi ringan.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setReducedMotion(!reducedMotion)}
                className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                  reducedMotion ? "bg-[var(--accent)]" : "bg-neutral-800"
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-black shadow transition duration-200 ${
                    reducedMotion ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Live Component Preview */}
          <div className="rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[var(--text-h)] flex items-center gap-1.5">
                <Sparkles size={13} className="text-[var(--accent)]" /> Pratinjau Tampilan Komponen Aktif
              </span>
              <span className="text-[10px] font-bold text-[var(--accent)] uppercase">
                {accentTheme}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="rounded-xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-3 space-y-1">
                <span className="text-[10px] uppercase tracking-wider text-slate-400">Total Kekayaan Bersih</span>
                <p className="text-base font-extrabold text-[var(--text-h)]">
                  {hideNominal ? "••••••••" : formatIDR(482500000)}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-3 space-y-1">
                <span className="text-[10px] uppercase tracking-wider text-slate-400">Kas & Deposito</span>
                <p className="text-base font-extrabold text-[var(--text-h)]">
                  {hideNominal ? "••••••••" : formatIDRCompact(168000000)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </SectionPanel>

      {/* ── 4. PROFIL PENGGUNA & PREFERENSI FINANSIAL ── */}
      <SectionPanel
        title="4. Profil Pengguna & Preferensi Mata Uang"
        action={
          <span className="flex items-center gap-1 text-[11px] text-sky-400 font-bold">
            <Coins size={13} /> {primaryCurrency === "USD" ? "USD ($)" : "IDR (Rp)"}
          </span>
        }
      >
        <div className="space-y-6">
          {/* User Profile Form */}
          <form onSubmit={handleUpdateName} className="space-y-4 rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-4 sm:p-5">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--accent-border)] bg-[var(--accent-bg)] text-xl font-black text-[var(--accent)] shadow-md">
                {user?.name ? user.name.slice(0, 2).toUpperCase() : <User size={24} />}
              </div>
              <div>
                <h3 className="text-sm font-bold text-[var(--text-h)]">
                  {user?.name || "Nama Pengguna"}
                </h3>
                <p className="text-xs text-slate-400">{user?.email || "email@example.com"}</p>
                <span className="mt-1 inline-block rounded-lg bg-[var(--glass-bg)] border border-[var(--glass-border)] px-2.5 py-0.5 text-[10px] uppercase font-bold tracking-wider text-[var(--accent)]">
                  Role: {user?.role || "user"}
                </span>
              </div>
            </div>

            <div className="space-y-1.5 pt-2 max-w-lg">
              <label className="text-xs font-medium text-slate-300">Nama Lengkap Akun</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Masukkan nama lengkap Anda..."
                  className="liquid-glass-input flex-1 rounded-xl px-3.5 py-2 text-xs placeholder-slate-500 outline-none focus:border-[var(--accent)]"
                />
                <button
                  type="submit"
                  disabled={updateProfileMutation.isPending}
                  className="liquid-glass-btn-primary rounded-xl px-4 py-2 text-xs font-bold text-white transition-colors disabled:opacity-50 cursor-pointer shadow-md"
                >
                  {updateProfileMutation.isPending ? "Menyimpan..." : "Simpan Nama"}
                </button>
              </div>
            </div>
          </form>

          {/* Primary Display Currency */}
          <div className="space-y-3">
            <div className="space-y-1">
              <h4 className="text-xs sm:text-sm font-bold text-[var(--text-h)]">
                Mata Uang Tampilan Utama (Display Currency)
              </h4>
              <p className="text-xs text-slate-400">
                Pilih mata uang tampilan utama. Seluruh total saldo, kekayaan bersih, dan portofolio akan otomatis dikonversi secara real-time.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* IDR Option */}
              <button
                type="button"
                onClick={() => {
                  setPrimaryCurrency("IDR");
                  toast.success("Mata uang diubah ke Rupiah (IDR)");
                }}
                className={`flex items-start gap-3 p-3.5 rounded-2xl border transition-all text-left cursor-pointer ${
                  primaryCurrency === "IDR"
                    ? "border-sky-400 bg-sky-500/15 shadow-[0_0_20px_-4px_rgba(56,189,248,0.4)] scale-[1.01]"
                    : "border-[var(--glass-border)] bg-[var(--glass-bg)] hover:bg-[var(--glass-bg-hover)]"
                }`}
              >
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 font-black text-xs">
                  Rp
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[var(--text-h)]">Rupiah Indonesia (IDR)</span>
                    {primaryCurrency === "IDR" && <CheckCircle2 size={15} className="text-sky-400" />}
                  </div>
                  <span className="text-[11px] text-slate-400 mt-0.5 block">Format standar: Rp 1.000.000</span>
                </div>
              </button>

              {/* USD Option */}
              <button
                type="button"
                onClick={() => {
                  setPrimaryCurrency("USD");
                  toast.success("Mata uang diubah ke US Dollar (USD)");
                }}
                className={`flex items-start gap-3 p-3.5 rounded-2xl border transition-all text-left cursor-pointer ${
                  primaryCurrency === "USD"
                    ? "border-sky-400 bg-sky-500/15 shadow-[0_0_20px_-4px_rgba(56,189,248,0.4)] scale-[1.01]"
                    : "border-[var(--glass-border)] bg-[var(--glass-bg)] hover:bg-[var(--glass-bg-hover)]"
                }`}
              >
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-sky-500/20 border border-sky-500/30 text-sky-400 font-black text-xs">
                  $
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[var(--text-h)]">US Dollar (USD)</span>
                    {primaryCurrency === "USD" && <CheckCircle2 size={15} className="text-sky-400" />}
                  </div>
                  <span className="text-[11px] text-slate-400 mt-0.5 block">
                    Konversi live: ${(1000000 / exchangeRateUSD).toFixed(2)} (dari Rp 1 Jt)
                  </span>
                </div>
              </button>
            </div>
          </div>
        </div>
      </SectionPanel>

      {/* ── 5. PANDUAN APLIKASI & KEBIJAKAN DATA ── */}
      <div className="liquid-glass-panel rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h4 className="text-xs sm:text-sm font-bold text-[var(--text-h)] flex items-center gap-1.5">
            <Layers size={16} className="text-[var(--accent)]" /> Panduan & Tour Fitur Aplikasi
          </h4>
          <p className="text-xs text-slate-400 max-w-xl">
            Buka kembali tur interaktif pengenalan modul kekayaan, portofolio live, brankas terenkripsi, dan habit tracker.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowTour(true)}
          className="liquid-glass-btn-secondary rounded-xl py-2 px-4 text-xs font-bold text-[var(--text-h)] whitespace-nowrap shadow-sm cursor-pointer"
        >
          Mulai Tour Fitur
        </button>
      </div>

      <OnboardingTourModal open={showTour} onClose={() => setShowTour(false)} />
    </div>
  );
}
