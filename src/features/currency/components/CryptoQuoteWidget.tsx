// src/features/currency/components/CryptoQuoteWidget.tsx
import { useState } from "react";
import { useCryptoPriceQuery } from "@features/currency/hooks/useCurrencyQueries";
import { formatIDR } from "@utils/format";

export default function CryptoQuoteWidget() {
  const [cryptoSymbol, setCryptoSymbol] = useState("BTC");
  const { data: cryptoQuote, isLoading: loadingCrypto } = useCryptoPriceQuery(cryptoSymbol, "idr");

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-[#2b2119] bg-[#14100a] p-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-[#f0c896]">Cek Harga Crypto</span>
        <span className="text-[10px] text-[#a89a8a]">CoinGecko</span>
      </div>

      <div className="flex items-center gap-2">
        {["BTC", "ETH", "SOL", "BNB", "USDT"].map((c) => (
          <button
            key={c}
            onClick={() => setCryptoSymbol(c)}
            className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
              cryptoSymbol === c
                ? "border-[#e8a33d] bg-[#e8a33d]/10 text-[#e8a33d]"
                : "border-[#2b2119] bg-[#1c1710] text-[#a89a8a] hover:text-[#f0c896]"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="mt-2 rounded-lg border border-[#2b2119] bg-[#1c1710] p-3">
        {loadingCrypto ? (
          <p className="text-xs text-[#a89a8a]">Memuat quote crypto...</p>
        ) : cryptoQuote ? (
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-[#f0c896]">
                {cryptoQuote.symbol.toUpperCase()} / IDR
              </span>
              <p className="text-[10px] text-[#a89a8a]">24 Jam Terakhir</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold text-[#f0c896]">
                {formatIDR(cryptoQuote.price, true)}
              </p>
              {cryptoQuote.change24h !== null && cryptoQuote.change24h !== undefined && (
                <span
                  className={`text-[10px] font-semibold ${
                    cryptoQuote.change24h >= 0 ? "text-[#5fae9d]" : "text-[#c23417]"
                  }`}
                >
                  {cryptoQuote.change24h >= 0 ? "+" : ""}
                  {cryptoQuote.change24h.toFixed(2)}%
                </span>
              )}
            </div>
          </div>
        ) : (
          <p className="text-xs text-[#a89a8a]">Data crypto tidak tersedia saat ini.</p>
        )}
      </div>
    </div>
  );
}
