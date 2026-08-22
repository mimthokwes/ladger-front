// src/features/landing/components/LandingSecuritySection.tsx
import { Lock, ShieldCheck, Server, Cpu } from "lucide-react";

export default function LandingSecuritySection() {
  const securityItems = [
    {
      icon: Lock,
      color: "text-teal-400",
      bg: "bg-teal-500/15 border-teal-500/30",
      title: "Server-Side At-Rest Encryption (AES-256-GCM)",
      description:
        "Dokumen dienkripsi menjadi ciphertext acak sebelum disimpan di storage. Jika server atau harddisk dicuri, isi berkas tidak bisa dibaca.",
    },
    {
      icon: ShieldCheck,
      color: "text-sky-400",
      bg: "bg-sky-500/15 border-sky-500/30",
      title: "Cloudflare Tunnel & Zero Open Ports",
      description:
        "Server tidak membuka port publik router (No Port Forwarding), terproteksi secara otomatis dari bot scanner dan serangan DDoS edge.",
    },
    {
      icon: Server,
      color: "text-indigo-400",
      bg: "bg-indigo-500/15 border-indigo-500/30",
      title: "HTTP-Only JWT Cookie & In-Memory Cache",
      description:
        "Token otentikasi disimpan di cookie HTTP-Only yang kebal terhadap serangan script injection (XSS), dengan cache in-memory berkecepatan tinggi.",
    },
  ];

  return (
    <section id="keamanan" className="py-20 sm:py-28 border-t border-[var(--glass-border)] bg-[var(--glass-bg)] backdrop-blur-2xl relative overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="text-[10.5px] font-extrabold uppercase tracking-widest text-teal-400">
              Zero Compromise Security
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-[var(--text-h)] mt-2">
              Bagaimana Data & Berkas Anda Dilindungi?
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-4 leading-relaxed">
              Privasi adalah prinsip dasar Ladger. Kami mengamankan setiap lapisan mulai dari transmisi data internet hingga penyimpanan fisik server.
            </p>

            <div className="mt-7 space-y-4">
              {securityItems.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="liquid-glass-card p-4 flex items-start gap-4">
                    <div
                      className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-2xl ${item.bg} border ${item.color} shadow-sm`}
                    >
                      <Icon size={20} />
                    </div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-[var(--text-h)]">{item.title}</h4>
                      <p className="text-[11.5px] text-slate-400 mt-1 leading-relaxed">{item.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Architecture Comparison Box */}
          <div className="liquid-glass-panel rounded-3xl p-7 shadow-2xl space-y-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--accent)] flex items-center gap-2">
              <Cpu size={16} /> Standar Privasi Ladger Architecture
            </h3>

            <div className="space-y-3.5 text-xs">
              <div className="rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-4 space-y-1">
                <div className="flex items-center justify-between font-bold">
                  <span className="text-[var(--text-h)]">Penyimpanan Berkas Vault</span>
                  <span className="text-teal-400 font-extrabold">🔒 Terenkripsi AES-256-GCM</span>
                </div>
                <p className="text-[10.5px] text-slate-400">Bukan plaintext, file aman dari pencurian fisik / backup leak.</p>
              </div>

              <div className="rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-4 space-y-1">
                <div className="flex items-center justify-between font-bold">
                  <span className="text-[var(--text-h)]">Jalur Transmisi Internet</span>
                  <span className="text-sky-400 font-extrabold">🛡️ Cloudflare Tunnel TLS 1.3</span>
                </div>
                <p className="text-[10.5px] text-slate-400">Tanpa buka port router publik, terlindungi dari sniffing WiFi.</p>
              </div>

              <div className="rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-4 space-y-1">
                <div className="flex items-center justify-between font-bold">
                  <span className="text-[var(--text-h)]">Pelacak & Iklan Pihak Ketiga</span>
                  <span className="text-emerald-400 font-extrabold">🚫 0 Pelacak / 100% Bebas Iklan</span>
                </div>
                <p className="text-[10.5px] text-slate-400">Tanpa Google Analytics / Facebook Pixel / telemetry pihak ketiga.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
