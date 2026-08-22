// src/features/landing/components/LandingCtaSection.tsx
import { NavLink } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export default function LandingCtaSection() {
  return (
    <section className="py-20 sm:py-28 border-t border-[var(--glass-border)] relative overflow-hidden bg-gradient-to-b from-[var(--glass-bg)] to-[var(--bg)]">
      {/* Ambient background refraction */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-96 w-[600px] rounded-full bg-sky-500/10 blur-[110px]" />

      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center relative z-10">
        <h2 className="text-3xl sm:text-5xl font-black text-[var(--text-h)] tracking-tight">
          Siap Mengendalikan Aset & Hidup Anda?
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-xs sm:text-sm text-slate-300/80 leading-relaxed">
          Bergabunglah sekarang dan rasakan pengalaman mengelola kekayaan finansial, berkas dokumen berharga, dan kesehatan dalam antarmuka Liquid Glass yang modern.
        </p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <NavLink
            to="/auth/register"
            className="liquid-glass-btn-primary flex items-center gap-2 px-8 py-3.5 text-sm font-black text-white shadow-2xl"
          >
            Buat Akun Gratis Sekarang
            <ArrowRight size={16} />
          </NavLink>
          <NavLink
            to="/auth/login"
            className="liquid-glass-btn-secondary px-7 py-3.5 text-sm font-bold text-[var(--text-h)]"
          >
            Masuk ke Akun
          </NavLink>
        </div>
      </div>
    </section>
  );
}
