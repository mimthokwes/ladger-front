// src/features/landing/components/LandingFeaturesSection.tsx
import { Wallet, TrendingUp, Lock, HeartPulse, CheckCircle2 } from "lucide-react";

export default function LandingFeaturesSection() {
  const features = [
    {
      icon: Wallet,
      iconColor: "text-sky-400",
      iconBg: "bg-sky-500/15 border-sky-500/30",
      title: "Wealth & Net Worth",
      description:
        "Pantau kas, tabungan, deposito, properti, dan utang. Dilengkapi modal Update Saldo Cepat dan arsip snapshot kekayaan bulanan.",
      bulletPoints: ["Distribusi alokasi visual dinamis", "Catatan arus kas bulanan otomatis"],
      bulletColor: "text-sky-400",
    },
    {
      icon: TrendingUp,
      iconColor: "text-indigo-400",
      iconBg: "bg-indigo-500/15 border-indigo-500/30",
      title: "Live Portofolio Investasi",
      description:
        "Integrasi live Yahoo Finance & CoinGecko untuk memantau saham IHSG, bursa AS, dan kripto dengan kalkulasi otomatis P&L.",
      bulletPoints: ["Auto-calculate Avg Buy Price", "Riwayat transaksi Beli/Jual & Fee"],
      bulletColor: "text-indigo-400",
    },
    {
      icon: HeartPulse,
      iconColor: "text-rose-400",
      iconBg: "bg-rose-500/15 border-rose-500/30",
      title: "Health & Life Habits",
      description:
        "Asisten kesehatan fisik dengan kalkulator BMI otomatis, rekomendasi batas berat ideal (kg), dan checklist rutinitas sehat.",
      bulletPoints: ["Evaluasi klinis BMI otomatis", "Countdown hari ulang tahun personal"],
      bulletColor: "text-rose-400",
    },
    {
      icon: Lock,
      iconColor: "text-teal-400",
      iconBg: "bg-teal-500/15 border-teal-500/30",
      title: "AES-256-GCM Vault",
      description:
        "Simpan dokumen sensitif (KTP, Polis, Sertifikat, Pajak) dengan enkripsi at-rest di server sebelum ditulis ke media disk fisik.",
      bulletPoints: ["Anti-theft ciphertext on disk", "Bagikan ke WhatsApp & Email aman"],
      bulletColor: "text-teal-400",
    },
  ];

  return (
    <section id="fitur" className="py-20 sm:py-28 border-t border-[var(--glass-border)] bg-[var(--bg)] relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="pointer-events-none absolute top-1/2 left-1/4 h-80 w-80 rounded-full bg-indigo-500/10 blur-[100px]" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-[10.5px] font-extrabold uppercase tracking-widest text-[var(--accent)]">
            4 Pilar Ekosistem Ladger
          </span>
          <h2 className="text-2xl sm:text-4xl font-black text-[var(--text-h)] mt-2">
            Segala yang Anda Butuhkan untuk Hidup Lebih Tertata
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-3">
            Dirancang khusus tanpa iklan, tanpa pelacak pihak ketiga, dan dengan proteksi privasi maksimal.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="liquid-glass-card p-6 group transition-all">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl ${item.iconBg} border ${item.iconColor} mb-4 group-hover:scale-110 transition-transform shadow-md`}
                >
                  <Icon size={24} />
                </div>
                <h3 className="text-base font-bold text-[var(--text-h)]">{item.title}</h3>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed">{item.description}</p>
                <ul className="mt-4 space-y-1.5 text-xs text-[var(--text-h)]">
                  {item.bulletPoints.map((bp) => (
                    <li key={bp} className="flex items-center gap-1.5 font-medium">
                      <CheckCircle2 size={13} className={item.bulletColor} />
                      {bp}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
