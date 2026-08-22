// src/features/landing/components/LandingHeroSection.tsx
import { NavLink } from "react-router-dom";
import { ArrowRight, Droplets } from "lucide-react";
import LandingLiveTicker from "./LandingLiveTicker";

export default function LandingHeroSection() {
  return (
    <section className="relative overflow-hidden pt-16 pb-20 sm:pt-28 sm:pb-32">
      {/* ── Ambient Fluid Silk Waves Glows (Matching web-design aesthetics) ── */}
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 h-[550px] w-[900px] rounded-full bg-gradient-to-tr from-sky-500/20 via-indigo-600/15 to-teal-400/10 blur-[120px] opacity-80" />
      <div className="pointer-events-none absolute top-1/3 -right-20 h-96 w-96 rounded-full bg-sky-500/15 blur-[100px]" />
      <div className="pointer-events-none absolute bottom-0 -left-20 h-80 w-80 rounded-full bg-purple-600/15 blur-[90px]" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10 text-center">
        {/* Pill Badge with Liquid Glass Refraction */}
        <div className="liquid-glass-pill inline-flex items-center gap-2 px-4 py-1.5 text-[11px] font-bold text-[var(--accent)] mb-6 shadow-xl">
          <Droplets size={13} className="text-sky-400 animate-pulse" />
          <span className="tracking-wide">Ultra-Realistic Liquid Glassmorphism & Life Suite</span>
        </div>

        {/* Main Headline with Smooth Silk Gradients */}
        <h1 className="mx-auto max-w-4xl text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-[var(--text-h)] leading-[1.15]">
          Satu Ekosistem untuk{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-indigo-200 to-teal-300">
            Kekayaan Finansial
          </span>
          , Dokumen Rahasia & Kesehatan Anda.
        </h1>

        {/* Subtitle */}
        <p className="mx-auto mt-5 max-w-2xl text-xs sm:text-base leading-relaxed text-slate-300/85">
          Ladger menggabungkan pelacak kekayaan bersih, portofolio live market Yahoo Finance & CoinGecko, vault dokumen terenkripsi server-side AES-256-GCM, dan asisten kesehatan fisik dalam estetika Liquid Glass yang menawan.
        </p>

        {/* Action Buttons */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <NavLink
            to="/auth/register"
            className="liquid-glass-btn-primary flex items-center gap-2 px-7 py-3.5 text-sm font-black text-white shadow-2xl"
          >
            Mulai Sekarang — Gratis
            <ArrowRight size={16} />
          </NavLink>
          <a
            href="#live-search"
            className="liquid-glass-btn-secondary flex items-center gap-2 px-6 py-3.5 text-sm font-bold text-[var(--text-h)]"
          >
            Cek Live Harga Pasar
          </a>
        </div>

        {/* Live Streaming Ticker Strip */}
        <LandingLiveTicker />
      </div>
    </section>
  );
}
