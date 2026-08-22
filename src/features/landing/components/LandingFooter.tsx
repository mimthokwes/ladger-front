// src/features/landing/components/LandingFooter.tsx
import appLogo from "@/assets/screenshot-20260809-105119.png";

export default function LandingFooter() {
  return (
    <footer className="border-t border-[var(--glass-border)] bg-[var(--bg)] py-9 text-center text-xs text-slate-500">
      <div className="mx-auto max-w-7xl px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="h-6 w-6 overflow-hidden rounded-lg border border-[var(--glass-border)] bg-[var(--glass-bg)]">
            <img src={appLogo} alt="Ladger" className="h-full w-full object-cover scale-[1.6]" />
          </div>
          <span className="font-bold text-[var(--text-h)]">LADGER</span>
          <span>— Personal Wealth, Health & Encrypted Life Assistant</span>
        </div>
        <p className="text-[11px] text-slate-500">
          © 2026 Ladger Platform. All rights reserved. Self-hosted, private & encrypted.
        </p>
      </div>
    </footer>
  );
}
