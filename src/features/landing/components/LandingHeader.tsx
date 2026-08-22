// src/features/landing/components/LandingHeader.tsx
import { NavLink } from "react-router-dom";
import appLogo from "@/assets/screenshot-20260809-105119.png";
import { ArrowRight } from "lucide-react";

export default function LandingHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-[var(--glass-border)] bg-[var(--glass-bg)] backdrop-blur-2xl shadow-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8 py-3.5">
        {/* Brand Logo with Liquid Specular Badge */}
        <NavLink to="/" className="flex items-center gap-3 group">
          <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] shadow-md transition-all group-hover:border-[var(--accent)] group-hover:shadow-[0_0_20px_-2px_var(--accent-glow)]">
            <img
              src={appLogo}
              alt="Ladger Logo"
              className="h-full w-full object-cover object-center scale-[1.6] transition-transform duration-300 group-hover:scale-125"
            />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-black tracking-wider text-[var(--text-h)]">LADGER</span>
            <span className="text-[9px] uppercase tracking-widest text-[var(--accent)] font-bold">
              Liquid Life Suite
            </span>
          </div>
        </NavLink>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-7 text-xs font-semibold text-slate-400">
          <a href="#fitur" className="transition-colors hover:text-[var(--text-h)]">
            Fitur Platform
          </a>
          <a href="#live-search" className="transition-colors hover:text-[var(--text-h)]">
            Live Market Engine
          </a>
          <a href="#keamanan" className="transition-colors hover:text-[var(--text-h)]">
            Keamanan Vault
          </a>
          <a href="#modul" className="transition-colors hover:text-[var(--text-h)]">
            Eksplorasi Modul
          </a>
        </nav>

        {/* CTA Auth Buttons */}
        <div className="flex items-center gap-2.5">
          <NavLink
            to="/auth/login"
            className="liquid-glass-btn-secondary px-4 py-2 text-xs font-bold transition-all"
          >
            Masuk
          </NavLink>
          <NavLink
            to="/auth/register"
            className="liquid-glass-btn-primary flex items-center gap-1.5 px-4.5 py-2 text-xs font-bold text-white shadow-lg"
          >
            Daftar Akun
            <ArrowRight size={13} />
          </NavLink>
        </div>
      </div>
    </header>
  );
}
