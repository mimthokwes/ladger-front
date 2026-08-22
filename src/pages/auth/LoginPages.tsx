import React, { useState, useEffect } from "react";
import { toast } from "@/lib/toast";
import { useNavigate, NavLink } from "react-router-dom";
import { Eye, EyeClosed, Sparkles, Fingerprint, ShieldCheck } from "lucide-react";
import { useLoginMutation, useGoogleLoginMutation } from "@features/auth/hooks/useAuthQueries";
import { initiateGoogleSignIn } from "@/lib/googleAuth";
import {
  isBiometricAvailable,
  isBiometricEnrolled,
  getEnrolledBiometricUser,
  verifyBiometric,
} from "@/lib/biometricAuth";
import { authService } from "@features/auth/services/auth.service";
import appLogo from "@/assets/screenshot-20260809-105119.png";

function LoginPages() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(true);

  // Biometric state
  const [hasBiometric, setHasBiometric] = useState(false);
  const [biometricUser, setBiometricUser] = useState<{ email: string; name: string } | null>(null);
  const [isVerifyingBiometric, setIsVerifyingBiometric] = useState(false);

  const loginMutation = useLoginMutation();
  const googleLoginMutation = useGoogleLoginMutation();

  useEffect(() => {
    // Check if biometric is available and registered on this device
    async function checkBiometric() {
      const available = await isBiometricAvailable();
      const enrolled = isBiometricEnrolled();
      if (available && enrolled) {
        setHasBiometric(true);
        const info = getEnrolledBiometricUser();
        if (info) {
          setBiometricUser(info);
          if (!email) {
            setEmail(info.email);
          }
        }
      }
    }
    checkBiometric();
  }, []);

  const handleBiometricLogin = async () => {
    setIsVerifyingBiometric(true);
    try {
      const info = await verifyBiometric();
      toast.info(`Verifikasi sidik jari berhasil untuk ${info.name || info.email}`);

      // Try checking existing active session
      try {
        const me = await authService.getMe();
        if (me?.user) {
          if (me.user.role === "admin") {
            navigate("/admin");
            toast.success(`Selamat datang, Admin ${me.user.name}!`);
          } else {
            navigate("/dashboard");
            toast.success(`Selamat datang kembali, ${me.user.name}!`);
          }
          return;
        }
      } catch {
        // If cookie expired, user can fill password or email is auto-filled
        toast.success("Sidik jari diverifikasi. Silakan masukkan kata sandi untuk melanjutkan sesi.");
      }
    } catch (err: any) {
      toast.error(err.message || "Gagal verifikasi sidik jari.");
    } finally {
      setIsVerifyingBiometric(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!agreedToTerms) {
      toast.error("Harap setujui ketentuan pengelolaan data dan kebijakan privasi.");
      return;
    }

    loginMutation.mutate(
      { email, password },
      {
        onSuccess: (data) => {
          if (data?.user?.role === "admin") {
            navigate("/admin");
            toast.success(`Selamat datang, Admin ${data.user.name}!`);
          } else {
            navigate("/dashboard");
            toast.success("Selamat datang kembali!");
          }
        },
      }
    );
  };

  const handleGoogleLogin = () => {
    if (!agreedToTerms) {
      toast.error("Harap setujui ketentuan pengelolaan data dan kebijakan privasi terlebih dahulu.");
      return;
    }

    initiateGoogleSignIn((payload) => {
      googleLoginMutation.mutate(payload, {
        onSuccess: (data) => {
          if (data?.user?.role === "admin") {
            navigate("/admin");
            toast.success(`Selamat datang, Admin ${data.user.name}!`);
          } else {
            navigate("/dashboard");
            toast.success(`Selamat datang, ${data.user.name}!`);
          }
        },
        onError: (err: any) => {
          toast.error(err?.message || "Gagal masuk dengan akun Google.");
        },
      });
    });
  };

  useEffect(() => {
    if (loginMutation.isError) {
      const message =
        loginMutation.error instanceof Error
          ? loginMutation.error.message
          : "Email atau kata sandi tidak sesuai.";
      toast.error(message);
    }
  }, [loginMutation.isError, loginMutation.error]);

  const isLoading = loginMutation.isPending || googleLoginMutation.isPending || isVerifyingBiometric;

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 sm:p-8 bg-[var(--bg)] overflow-hidden">
      {/* ── Ambient Fluid Silk Mesh Glows ── */}
      <div className="pointer-events-none absolute -top-32 left-1/4 h-[500px] w-[600px] rounded-full bg-gradient-to-tr from-sky-500/20 via-indigo-500/15 to-teal-400/10 blur-[140px]" />
      <div className="pointer-events-none absolute -bottom-32 right-1/4 h-[500px] w-[600px] rounded-full bg-gradient-to-br from-purple-600/20 via-sky-600/15 to-transparent blur-[140px]" />

      {/* ── Spacious & Compact Centered Liquid Glass Card (Wider & Longer) ── */}
      <div className="liquid-glass-panel relative z-10 w-full max-w-[490px] rounded-[28px] overflow-hidden shadow-2xl p-7 sm:p-10 flex flex-col justify-center border border-white/15">
        {/* Header Brand (No liquid glass tag) */}
        <div className="flex items-center justify-between mb-6">
          <NavLink to="/" className="flex items-center gap-3 group">
            <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-white/20 bg-white/10 shadow-md group-hover:border-sky-400 transition-all">
              <img
                src={appLogo}
                alt="Ladger"
                className="h-full w-full object-cover object-center scale-[1.5]"
              />
            </div>
            <span className="font-black text-lg text-[var(--text-h)] tracking-wider">
              LADGER
            </span>
          </NavLink>
        </div>

        {/* Title & Subtitle */}
        <div className="text-left mb-6">
          <h1 className="text-2xl sm:text-3xl font-black text-[var(--text-h)] tracking-tight">
            Selamat Datang
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1.5">
            Belum memiliki akun?{" "}
            <NavLink
              to="/auth/register"
              className="text-sky-400 font-bold hover:underline"
            >
              Daftar akun baru
            </NavLink>
          </p>
        </div>

        {/* Biometric Quick Login Banner (If Enrolled on this Device) */}
        {hasBiometric && (
          <div className="mb-5 p-4 rounded-2xl bg-sky-500/10 border border-sky-500/25 flex items-center justify-between gap-3 animate-fadeIn">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/20 text-sky-400 border border-sky-500/30">
                <Fingerprint size={22} className="animate-pulse" />
              </div>
              <div className="text-left">
                <div className="text-xs font-bold text-white">Login Cepat Sidik Jari</div>
                <div className="text-[11px] text-slate-400">
                  {biometricUser?.name || biometricUser?.email || "Perangkat Terverifikasi"}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleBiometricLogin}
              disabled={isLoading}
              className="liquid-glass-btn-primary px-3.5 py-2 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer shadow-md"
            >
              <Fingerprint size={14} />
              Buka
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Email Field */}
          <div className="relative">
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Alamat email Anda..."
              disabled={isLoading}
              className="liquid-glass-input w-full h-11.5 px-4 rounded-xl text-xs sm:text-sm placeholder-slate-400 focus:outline-none disabled:opacity-50"
            />
          </div>

          {/* Password Field */}
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Kata sandi akun Anda..."
              disabled={isLoading}
              className="liquid-glass-input w-full h-11.5 px-4 pr-12 rounded-xl text-xs sm:text-sm placeholder-slate-400 focus:outline-none disabled:opacity-50"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[var(--text-h)] transition-colors cursor-pointer p-1"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeClosed size={17} /> : <Eye size={17} />}
            </button>
          </div>

          {/* Forgot password link */}
          <div className="flex justify-end -mt-1">
            <a
              href="/auth/forgot-password"
              className="text-xs text-sky-400 font-semibold hover:underline"
            >
              Lupa kata sandi?
            </a>
          </div>

          {/* Data Privacy & Terms Agreement Checkbox */}
          <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.08] text-left">
            <label className="flex items-start gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                required
                checked={agreedToTerms}
                onChange={(e) => setAgreedToTerms(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-white/20 bg-slate-900 accent-sky-400 cursor-pointer shrink-0"
              />
              <span className="text-[11.5px] text-slate-300 leading-relaxed">
                Saya menyetujui bahwa data saya dikelola dengan aman, terenkripsi, dan sesuai dengan{" "}
                <span className="text-sky-400 font-semibold inline-flex items-center gap-1">
                  <ShieldCheck size={11} className="inline" /> Kebijakan Privasi Ladger
                </span>.
              </span>
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="liquid-glass-btn-primary w-full h-12 text-xs sm:text-sm font-extrabold text-white flex items-center justify-center gap-2 shadow-xl disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer mt-1"
          >
            <Sparkles size={15} />
            {loginMutation.isPending ? "Memproses Masuk..." : "Masuk ke Akun"}
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3 my-1">
            <div className="flex-1 border-t border-white/10" />
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
              atau masuk dengan
            </span>
            <div className="flex-1 border-t border-white/10" />
          </div>

          {/* Google OAuth (Full Width, No Apple) */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={isLoading}
            className="liquid-glass-btn-secondary w-full h-11 flex items-center justify-center gap-2.5 text-xs sm:text-sm font-bold rounded-xl cursor-pointer hover:border-sky-400/40 transition-all"
          >
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            {googleLoginMutation.isPending ? "Menghubungkan..." : "Masuk dengan Google"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default LoginPages;
