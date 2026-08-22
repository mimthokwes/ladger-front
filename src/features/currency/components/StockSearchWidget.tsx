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
    <div className="liquid-glass-panel flex flex-col gap-3.5 p-4 sm:p-5 rounded-2xl shadow-md">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-[var(--text-h)]">Cari Saham Global & IDX</span>
        <span className="text-[10px] text-slate-400 font-medium">Yahoo Finance</span>
      </div>

      <div className="relative">
        <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          className="liquid-glass-input w-full rounded-xl pl-9 pr-3.5 py-2 text-xs focus:outline-none"
          placeholder="Ketik kode saham / nama (e.g. BBCA, AAPL, Tesla)..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Autocomplete list */}
      {searching && <p className="text-[11px] text-slate-400">Mencari...</p>}
      {searchResults && searchResults.length > 0 && (
        <div className="flex max-h-36 flex-col gap-1 overflow-y-auto rounded-xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-1.5 shadow-sm">
          {searchResults.slice(0, 5).map((match) => (
            <button
              key={match.symbol}
              onClick={() => {
                setSelectedStock(match.symbol);
                setSearchQuery("");
              }}
              className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors hover:bg-[var(--glass-bg-hover)] cursor-pointer"
            >
              <span className="font-bold text-sky-400">{match.symbol}</span>
              <span className="max-w-[160px] truncate text-[11px] text-slate-400 font-medium">
                {match.name}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Stock Quote Card */}
      {selectedStock && (
        <div className="mt-2 rounded-xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-3.5 shadow-sm">
          {loadingStock ? (
            <p className="text-xs text-slate-400">Memuat quote {selectedStock}...</p>
          ) : stockQuote ? (
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-[var(--text-h)]">
                  {stockQuote.resolvedTicker}
                </span>
                <p className="text-[10px] text-slate-400">Valuta: {stockQuote.currency}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-black text-[var(--text-h)]">
                  {formatCurrencyAuto(
                    stockQuote.price,
                    stockQuote.currency === "USD",
                    true
                  )}
                </p>
                {stockQuote.changePercent24h !== null && stockQuote.changePercent24h !== undefined && (
                  <span
                    className={`text-[10px] font-bold ${
                      stockQuote.changePercent24h >= 0
                        ? "text-emerald-400"
                        : "text-rose-400"
                    }`}
                  >
                    {stockQuote.changePercent24h >= 0 ? "+" : ""}
                    {stockQuote.changePercent24h.toFixed(2)}%
                  </span>
                )}
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-400">Harga {selectedStock} tidak ditemukan.</p>
          )}
        </div>
      )}
    </div>
  );
}
