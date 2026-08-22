// src/features/currency/components/CryptoQuoteWidget.tsx
import { useState } from "react";
import { useCryptoPriceQuery } from "@features/currency/hooks/useCurrencyQueries";
import { formatCurrencyAuto } from "@utils/format";
import { useSettings } from "@/context/SettingsContext";

export default function CryptoQuoteWidget() {
  const { primaryCurrency } = useSettings();
  const isUsd = primaryCurrency === "USD";
  const [cryptoSymbol, setCryptoSymbol] = useState("BTC");
  const { data: cryptoQuote, isLoading: loadingCrypto } = useCryptoPriceQuery(
    cryptoSymbol,
    isUsd ? "usd" : "idr"
  );

  return (
    <div className="liquid-glass-panel flex flex-col gap-3.5 p-4 sm:p-5 rounded-2xl shadow-md">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-[var(--text-h)]">Cek Harga Crypto</span>
        <span className="text-[10px] text-slate-400 font-medium">CoinGecko ({primaryCurrency})</span>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {["BTC", "ETH", "SOL", "BNB", "USDT"].map((c) => (
          <button
            key={c}
            onClick={() => setCryptoSymbol(c)}
            className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
              cryptoSymbol === c
                ? "border-sky-400/50 bg-sky-500/20 text-sky-400 shadow-sm"
                : "border-[var(--glass-border)] bg-[var(--glass-bg)] text-slate-400 hover:text-[var(--text-h)] hover:bg-[var(--glass-bg-hover)]"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="mt-1 rounded-xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-3.5 shadow-sm">
        {loadingCrypto ? (
          <p className="text-xs text-slate-400">Memuat quote crypto...</p>
        ) : cryptoQuote ? (
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-[var(--text-h)]">
                {cryptoQuote.symbol.toUpperCase()} / {primaryCurrency}
              </span>
              <p className="text-[10px] text-slate-400 font-medium">24 Jam Terakhir</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-black text-[var(--text-h)]">
                {formatCurrencyAuto(cryptoQuote.price, isUsd, true)}
              </p>
              {cryptoQuote.change24h !== null && cryptoQuote.change24h !== undefined && (
                <span
                  className={`text-[10px] font-bold ${
                    cryptoQuote.change24h >= 0 ? "text-emerald-400" : "text-rose-400"
                  }`}
                >
                  {cryptoQuote.change24h >= 0 ? "+" : ""}
                  {cryptoQuote.change24h.toFixed(2)}%
                </span>
              )}
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-400">Data crypto tidak tersedia saat ini.</p>
        )}
      </div>
    </div>
  );
}
