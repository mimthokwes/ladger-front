// src/features/landing/components/LandingModulesExplorer.tsx
import { useState } from "react";
import { Wallet, TrendingUp, HeartPulse, FileText } from "lucide-react";

export default function LandingModulesExplorer() {
  const [activeTab, setActiveTab] = useState<"wealth" | "invest" | "health" | "vault">("wealth");

  const tabs = [
    { id: "wealth", label: "Wealth & Saldo", icon: Wallet },
    { id: "invest", label: "Investasi & Saham", icon: TrendingUp },
    { id: "health", label: "Kesehatan & BMI", icon: HeartPulse },
    { id: "vault", label: "Vault Dokumen", icon: FileText },
  ];

  return (
    <section id="modul" className="py-20 sm:py-28 border-t border-[var(--glass-border)] bg-[var(--bg)] relative overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-[10.5px] font-extrabold uppercase tracking-widest text-[var(--accent)]">
            Eksplorasi Modul Pengguna
          </span>
          <h2 className="text-2xl sm:text-4xl font-black text-[var(--text-h)] mt-2">
            Pilih & Pelajari Modul Favorit Anda
          </h2>
        </div>

        {/* Tabs Selector with Pill Capsule Styling */}
        <div className="flex items-center justify-center gap-2.5 flex-wrap mb-9">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold transition-all ${
                  isActive
                    ? "liquid-glass-btn-primary text-white shadow-lg scale-105"
                    : "liquid-glass-btn-secondary text-slate-400 hover:text-[var(--text-h)]"
                }`}
              >
                <Icon size={15} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content Preview Card */}
        <div className="liquid-glass-panel mx-auto max-w-3xl rounded-3xl p-8 shadow-2xl">
          {activeTab === "wealth" && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-[var(--text-h)] flex items-center gap-2">
                <Wallet size={20} className="text-sky-400" /> Modul Wealth & Net Worth Tracker
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Lacak total kepemilikan aset riil Anda: tabungan bank, dana darurat, deposito, properti, dan kurangi dengan beban utang/kredit secara otomatis. Anda bisa mengedit saldo instan dengan modal khusus atau menyimpan arsip snapshot bulanan untuk melihat histori pertumbuhan kekayaan bersih Anda dari tahun ke tahun.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs text-sky-400 font-semibold">
                <span className="flex items-center gap-1.5">✓ Update nominal saldo instan</span>
                <span className="flex items-center gap-1.5">✓ Arsip snapshot kekayaan bulanan</span>
                <span className="flex items-center gap-1.5">✓ Grafik breakdown alokasi aset</span>
                <span className="flex items-center gap-1.5">✓ Catatan riwayat arus kas (Cashflow)</span>
              </div>
            </div>
          )}

          {activeTab === "invest" && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-[var(--text-h)] flex items-center gap-2">
                <TrendingUp size={20} className="text-indigo-400" /> Modul Investasi & Live Market Ticker
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Pantau portofolio saham IHSG (contoh: BBCA.JK, BBRI.JK), saham global Wall Street (AAPL, NVDA, TSLA), hingga aset kripto (BTC, ETH, SOL). Terhubung ke Yahoo Finance API secara live untuk kalkulasi nilai portofolio dan status untung/rugi secara real-time.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs text-indigo-400 font-semibold">
                <span className="flex items-center gap-1.5">✓ Live ticker harga pasar real-time</span>
                <span className="flex items-center gap-1.5">✓ Autocomplete pencarian simbol instrumen</span>
                <span className="flex items-center gap-1.5">✓ Hitung rata-rata harga beli (Average Price)</span>
                <span className="flex items-center gap-1.5">✓ Riwayat transaksi jual/beli & fee</span>
              </div>
            </div>
          )}

          {activeTab === "health" && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-[var(--text-h)] flex items-center gap-2">
                <HeartPulse size={20} className="text-rose-400" /> Modul Health & Life Habits
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Kesehatan adalah aset paling berharga. Modul ini menghitung skor Indeks Massa Tubuh (BMI) Anda secara otomatis, menghitung rentang berat ideal (min-max kg), mencatat riwayat timbangan & tensi, serta menyediakan checklist rutinitas harian (minum obat, olahraga, pemeriksaan medis).
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs text-rose-400 font-semibold">
                <span className="flex items-center gap-1.5">✓ Kalkulator BMI klinis otomatis</span>
                <span className="flex items-center gap-1.5">✓ Rekomendasi rentang berat badan ideal</span>
                <span className="flex items-center gap-1.5">✓ Countdown hari menuju ulang tahun</span>
                <span className="flex items-center gap-1.5">✓ Checklist kebiasaan & kewajiban sehat</span>
              </div>
            </div>
          )}

          {activeTab === "vault" && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-[var(--text-h)] flex items-center gap-2">
                <FileText size={20} className="text-teal-400" /> Modul Vault Dokumen Terenkripsi
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Simpan dokumen krusial Anda dalam format PDF, PNG, atau JPEG. Seluruh berkas otomatis dienkripsi dengan algoritma AES-256-GCM sebelum ditulis ke disk server, dan hanya didekripsi saat diunduh oleh pemilik akun sah. Dilengkapi fitur berbagi ringkasan langsung ke WhatsApp dan Email.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs text-teal-400 font-semibold">
                <span className="flex items-center gap-1.5">✓ Enkripsi militer AES-256-GCM at-rest</span>
                <span className="flex items-center gap-1.5">✓ Masking nama file dengan safe UUID</span>
                <span className="flex items-center gap-1.5">✓ Filter kategori (Finansial, Pajak, Personal)</span>
                <span className="flex items-center gap-1.5">✓ Bagikan ringkasan instan ke WhatsApp</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
