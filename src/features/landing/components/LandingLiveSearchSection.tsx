// src/features/landing/components/LandingLiveSearchSection.tsx
import { useState } from "react";
import { Search, RefreshCw, ArrowUpRight, ArrowDownRight } from "lucide-react";
import {
  useStockPriceQuery,
  useStockSearchQuery,
} from "@features/currency/hooks/useCurrencyQueries";
import { formatCurrencyAuto, formatPercent } from "@utils/format";

export default function LandingLiveSearchSection() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStockSymbol, setSelectedStockSymbol] = useState("BBCA.JK");

  const { data: searchResults, isFetching: isSearching } = useStockSearchQuery(searchQuery);
  const { data: activeQueriedStock, isFetching: isQueryingStock } = useStockPriceQuery(selectedStockSymbol);

  const handleSelectSymbol = (symbol: string) => {
    setSelectedStockSymbol(symbol);
    setSearchQuery("");
  };

  const POPULAR_SYMBOLS = [
    "BBCA.JK",
    "BBRI.JK",
    "TLKM.JK",
    "AAPL",
    "NVDA",
    "TSLA",
    "BTC-USD",
    "ETH-USD",
    "SOL-USD",
  ];

  return (
    <section id="live-search" className="py-18 sm:py-26 border-t border-[var(--glass-border)] bg-[var(--glass-bg)] backdrop-blur-2xl relative">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
        <span className="text-[10.5px] font-extrabold uppercase tracking-widest text-[var(--accent)]">
          Interactive Live Market Engine
        </span>
        <h2 className="text-2xl sm:text-4xl font-black text-[var(--text-h)] mt-2">
          Cek Harga Pasar Saham & Kripto Real-Time
        </h2>
        <p className="text-xs sm:text-sm text-slate-400 mt-2.5 max-w-xl mx-auto leading-relaxed">
          Ketik simbol emiten saham (contoh: <code>BBRI.JK</code>, <code>TLKM.JK</code>, <code>NVDA</code>, <code>TSLA</code>) atau kripto (<code>BTC-USD</code>, <code>ETH-USD</code>) untuk melihat quote harga live tanpa login.
        </p>

        {/* Search Input Bar */}
        <div className="relative mt-7 max-w-xl mx-auto">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari simbol saham / crypto (cth: BBRI, TLKM, TSLA, BTC, ETH)..."
            className="liquid-glass-input w-full rounded-2xl py-3.5 pl-11 pr-11 text-xs placeholder-slate-500 shadow-2xl focus:outline-none"
          />
          {isSearching && (
            <RefreshCw size={15} className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--accent)] animate-spin" />
          )}

          {/* Autocomplete Dropdown */}
          {searchQuery.trim().length >= 2 && searchResults && (
            <div
              className="liquid-glass-panel absolute left-0 right-0 top-full z-30 mt-2 max-h-60 overflow-y-auto rounded-2xl p-2 shadow-2xl text-left"
              data-lenis-prevent
            >
              {searchResults.length === 0 ? (
                <div className="p-3 text-center text-xs text-slate-400">
                  Tidak ditemukan simbol untuk "{searchQuery}"
                </div>
              ) : (
                searchResults.map((item) => (
                  <button
                    key={item.symbol}
                    type="button"
                    onClick={() => handleSelectSymbol(item.symbol)}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-xs transition-colors hover:bg-[var(--glass-bg-hover)]"
                  >
                    <div>
                      <span className="font-bold text-[var(--text-h)]">{item.symbol}</span>
                      <p className="text-[10px] text-slate-400 truncate max-w-[240px]">{item.name}</p>
                    </div>
                    <span className="rounded-lg bg-[var(--accent-bg)] border border-[var(--accent-border)] px-2 py-0.5 text-[9px] font-bold text-[var(--accent)]">
                      {item.exchange || "Market"}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* Quick Symbol Pills */}
        <div className="flex items-center justify-center gap-1.5 flex-wrap mt-4 text-xs">
          <span className="text-[11px] text-slate-400">Simbol Populer:</span>
          {POPULAR_SYMBOLS.map((sym) => (
            <button
              key={sym}
              type="button"
              onClick={() => handleSelectSymbol(sym)}
              className={`rounded-full px-3 py-1 text-[10.5px] font-bold transition-all ${
                selectedStockSymbol === sym
                  ? "liquid-glass-btn-primary text-white shadow-md scale-105"
                  : "liquid-glass-btn-secondary text-slate-400 hover:text-[var(--text-h)]"
              }`}
            >
              {sym}
            </button>
          ))}
        </div>

        {/* Active Queried Stock Result Card */}
        <div className="liquid-glass-card mt-7 mx-auto max-w-xl p-6 text-left shadow-2xl">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-lg bg-[var(--accent-bg)] border border-[var(--accent-border)] px-2.5 py-0.5 text-[9px] font-extrabold text-[var(--accent)]">
                  {activeQueriedStock?.exchange || "MARKET QUOTE"}
                </span>
                <span className="rounded-lg bg-[var(--glass-bg)] border border-[var(--glass-border)] px-2.5 py-0.5 text-[9px] font-bold text-slate-300">
                  Mata Uang: {activeQueriedStock?.currency || (selectedStockSymbol.endsWith(".JK") ? "IDR" : "USD")}
                </span>
              </div>
              <h3 className="text-lg font-black text-[var(--text-h)] mt-2">
                {activeQueriedStock?.name || selectedStockSymbol}
              </h3>
              <p className="text-[11px] text-slate-400">Simbol Pasar: {selectedStockSymbol}</p>
            </div>

            <div className="text-right">
              <div className="text-xl sm:text-2xl font-black text-[var(--accent)]">
                {isQueryingStock
                  ? "Mengambil harga..."
                  : activeQueriedStock
                  ? formatCurrencyAuto(activeQueriedStock.price, activeQueriedStock.currency)
                  : "Rp 9.850"}
              </div>
              <div className="flex items-center justify-end gap-1 text-xs font-bold mt-1">
                {activeQueriedStock && (activeQueriedStock.changePercent24h ?? 0) >= 0 ? (
                  <span className="text-emerald-400 flex items-center gap-0.5">
                    <ArrowUpRight size={14} />
                    {activeQueriedStock.changePercent24h !== null && activeQueriedStock.changePercent24h !== undefined
                      ? formatPercent(activeQueriedStock.changePercent24h)
                      : "+0.0%"}
                  </span>
                ) : (
                  <span className="text-rose-400 flex items-center gap-0.5">
                    <ArrowDownRight size={14} />
                    {activeQueriedStock?.changePercent24h !== null && activeQueriedStock?.changePercent24h !== undefined
                      ? formatPercent(activeQueriedStock.changePercent24h)
                      : "-0.0%"}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
