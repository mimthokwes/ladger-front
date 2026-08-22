// src/features/investment/components/MarketAlertsPanel.tsx
import { ShieldCheck, Zap, Info } from "lucide-react";
import SectionPanel from "@/components/SectionPanel";

interface MarketAlertsPanelProps {
  cryptoCount?: number;
  stockCount?: number;
}

export default function MarketAlertsPanel({
  cryptoCount = 0,
  stockCount = 0,
}: MarketAlertsPanelProps) {
  return (
    <SectionPanel title="Portfolio Insights">
      <div className="flex flex-col gap-3">
        <div className="flex items-start gap-3 rounded-2xl border border-sky-500/30 bg-sky-500/10 p-3.5 text-xs shadow-sm">
          <Zap size={16} className="mt-0.5 flex-shrink-0 text-sky-400" />
          <div>
            <p className="font-bold text-[var(--text-h)]">Live Price Synchronization</p>
            <p className="mt-1 text-[11px] text-slate-400 leading-relaxed">
              Harga pasar diperbarui otomatis melalui CoinGecko (Crypto) dan Yahoo Finance (Saham).
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-2xl border border-indigo-500/30 bg-indigo-500/10 p-3.5 text-xs shadow-sm">
          <Info size={16} className="mt-0.5 flex-shrink-0 text-indigo-400" />
          <div>
            <p className="font-bold text-[var(--text-h)]">Diversifikasi Aset</p>
            <p className="mt-1 text-[11px] text-slate-400 leading-relaxed">
              {cryptoCount > 0 || stockCount > 0
                ? `Portofolio Anda saat ini memiliki ${cryptoCount} aset crypto dan ${stockCount} saham.`
                : "Gunakan pencarian di atas untuk menambahkan saham atau aset crypto ke portofolio Anda."}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-3.5 text-xs shadow-sm">
          <ShieldCheck size={16} className="mt-0.5 flex-shrink-0 text-emerald-400" />
          <div>
            <p className="font-bold text-[var(--text-h)]">Privasi Nominal Terlindungi</p>
            <p className="mt-1 text-[11px] text-slate-400 leading-relaxed">
              Aktifkan mode privasi di menu Settings atau tombol mata di sidebar untuk menyembunyikan nominal saldo.
            </p>
          </div>
        </div>
      </div>
    </SectionPanel>
  );
}
