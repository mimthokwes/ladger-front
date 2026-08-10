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
        <div className="flex items-start gap-2.5 rounded-lg border border-[#5fae9d]/20 bg-[#5fae9d]/5 p-3 text-xs">
          <Zap size={15} className="mt-0.5 flex-shrink-0 text-[#5fae9d]" />
          <div>
            <p className="font-semibold text-[#f0c896]">Live Price Synchronization</p>
            <p className="mt-0.5 text-[11px] text-[#a89a8a]">
              Harga pasar diperbarui otomatis melalui CoinGecko (Crypto) dan Yahoo Finance (Saham).
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2.5 rounded-lg border border-[#e8a33d]/20 bg-[#e8a33d]/5 p-3 text-xs">
          <Info size={15} className="mt-0.5 flex-shrink-0 text-[#e8a33d]" />
          <div>
            <p className="font-semibold text-[#f0c896]">Diversifikasi Aset</p>
            <p className="mt-0.5 text-[11px] text-[#a89a8a]">
              {cryptoCount > 0 || stockCount > 0
                ? `Portofolio Anda saat ini memiliki ${cryptoCount} aset crypto dan ${stockCount} saham.`
                : "Gunakan pencarian di atas untuk menambahkan saham atau aset crypto ke portofolio Anda."}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2.5 rounded-lg border border-[#2b2119] bg-[#14100a] p-3 text-xs">
          <ShieldCheck size={15} className="mt-0.5 flex-shrink-0 text-[#a89a8a]" />
          <div>
            <p className="font-semibold text-[#f0c896]">Privasi Nominal Aktif</p>
            <p className="mt-0.5 text-[11px] text-[#a89a8a]">
              Aktifkan mode privasi di menu Settings atau tombol mata di sidebar untuk menyembunyikan nominal saldo.
            </p>
          </div>
        </div>
      </div>
    </SectionPanel>
  );
}
