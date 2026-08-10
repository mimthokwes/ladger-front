// src/features/currency/components/StockSearchWidget.tsx
import { useState } from "react";
import { Search } from "lucide-react";
import {
  useStockSearchQuery,
  useStockPriceQuery,
} from "@features/currency/hooks/useCurrencyQueries";
import { formatCurrencyAuto } from "@utils/format";

export default function StockSearchWidget() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStock, setSelectedStock] = useState("");

  const { data: searchResults, isFetching: searching } = useStockSearchQuery(searchQuery);
  const { data: stockQuote, isLoading: loadingStock } = useStockPriceQuery(selectedStock);

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-[#2b2119] bg-[#14100a] p-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-[#f0c896]">Cari Saham Global & IDX</span>
        <span className="text-[10px] text-[#a89a8a]">Yahoo Finance</span>
      </div>

      <div className="relative">
        <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a89a8a]" />
        <input
          type="text"
          className="w-full rounded-lg border border-[#2b2119] bg-[#1c1710] pl-8 pr-3 py-1.5 text-xs text-[#f0c896] placeholder-[#a89a8a]/50 outline-none focus:border-[#e8a33d]"
          placeholder="Ketik kode saham / nama (e.g. BBCA, AAPL, Tesla)..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Autocomplete list */}
      {searching && <p className="text-[11px] text-[#a89a8a]">Mencari...</p>}
      {searchResults && searchResults.length > 0 && (
        <div className="flex max-h-32 flex-col gap-1 overflow-y-auto rounded-lg border border-[#2b2119] bg-[#1c1710] p-1.5">
          {searchResults.slice(0, 5).map((match) => (
            <button
              key={match.symbol}
              onClick={() => {
                setSelectedStock(match.symbol);
                setSearchQuery("");
              }}
              className="flex items-center justify-between rounded px-2 py-1 text-left text-xs transition-colors hover:bg-[#2b2119]"
            >
              <span className="font-semibold text-[#e8a33d]">{match.symbol}</span>
              <span className="max-w-[160px] truncate text-[11px] text-[#a89a8a]">
                {match.name}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Stock Quote Card */}
      {selectedStock && (
        <div className="mt-2 rounded-lg border border-[#2b2119] bg-[#1c1710] p-3">
          {loadingStock ? (
            <p className="text-xs text-[#a89a8a]">Memuat quote {selectedStock}...</p>
          ) : stockQuote ? (
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-[#f0c896]">
                  {stockQuote.resolvedTicker}
                </span>
                <p className="text-[10px] text-[#a89a8a]">Valuta: {stockQuote.currency}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-[#f0c896]">
                  {formatCurrencyAuto(
                    stockQuote.price,
                    stockQuote.currency === "USD",
                    true
                  )}
                </p>
                {stockQuote.changePercent24h !== null && stockQuote.changePercent24h !== undefined && (
                  <span
                    className={`text-[10px] font-semibold ${
                      stockQuote.changePercent24h >= 0
                        ? "text-[#5fae9d]"
                        : "text-[#c23417]"
                    }`}
                  >
                    {stockQuote.changePercent24h >= 0 ? "+" : ""}
                    {stockQuote.changePercent24h.toFixed(2)}%
                  </span>
                )}
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#a89a8a]">Harga {selectedStock} tidak ditemukan.</p>
          )}
        </div>
      )}
    </div>
  );
}
