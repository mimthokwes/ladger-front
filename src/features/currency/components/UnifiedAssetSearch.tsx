// src/features/currency/components/UnifiedAssetSearch.tsx
import { useState, useMemo, useEffect, useRef } from "react";
import { Search, Plus, X, ArrowUpRight, ArrowDownRight, Sparkles } from "lucide-react";
import {
  useCryptoSymbolsQuery,
  useStockSearchQuery,
  useCryptoPriceQuery,
  useStockPriceQuery,
} from "@features/currency/hooks/useCurrencyQueries";
import { formatPercent, formatCurrencyAuto } from "@utils/format";
import { useSettings } from "@/context/SettingsContext";

interface SelectedAsset {
  symbol: string;
  name: string;
  type: "crypto" | "stock";
}

interface UnifiedAssetSearchProps {
  onAddPositionWithAsset?: (asset: { symbol: string; name: string; type: string }) => void;
}

export default function UnifiedAssetSearch({
  onAddPositionWithAsset,
}: UnifiedAssetSearchProps) {
  const [query, setQuery] = useState("");
  const [filterType, setFilterType] = useState<"all" | "crypto" | "stock">("all");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<SelectedAsset | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  // Queries
  const { data: cryptoSymbolsData } = useCryptoSymbolsQuery();
  const { data: stockMatches = [], isFetching: searchingStock } = useStockSearchQuery(
    filterType === "crypto" ? "" : query
  );

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Filter crypto symbols locally from loaded symbols list
  const cryptoMatches = useMemo(() => {
    if (filterType === "stock" || !query.trim() || query.trim().length < 1) {
      return [];
    }
    const q = query.trim().toLowerCase();
    const list =
      cryptoSymbolsData && cryptoSymbolsData.length > 0
        ? cryptoSymbolsData
        : [
            { symbol: "BTC", name: "Bitcoin" },
            { symbol: "ETH", name: "Ethereum" },
            { symbol: "SOL", name: "Solana" },
            { symbol: "BNB", name: "Binance Coin" },
            { symbol: "XRP", name: "Ripple" },
            { symbol: "DOGE", name: "Dogecoin" },
            { symbol: "ADA", name: "Cardano" },
            { symbol: "AVAX", name: "Avalanche" },
            { symbol: "USDT", name: "Tether" },
          ];

    return list
      .filter(
        (c) =>
          c.symbol.toLowerCase().includes(q) ||
          c.name.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [cryptoSymbolsData, query, filterType]);

  const handleSelectAsset = (asset: SelectedAsset) => {
    setSelectedAsset(asset);
    setIsDropdownOpen(false);
    setQuery("");
  };

  const handleAddPositionClick = (asset: { symbol: string; name: string; type: string }) => {
    if (onAddPositionWithAsset) {
      onAddPositionWithAsset(asset);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Search Input Bar with Filter Pills */}
      <div ref={containerRef} className="relative w-full">
        <div className="relative flex items-center">
          <Search size={16} className="absolute left-3.5 text-slate-400 pointer-events-none" />
          <input
            type="text"
            className="liquid-glass-input w-full rounded-2xl pl-10 pr-24 py-2.5 text-xs focus:outline-none"
            placeholder="Cari nama atau simbol saham / crypto (e.g. BBCA, AAPL, BTC, SOL)..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsDropdownOpen(true);
            }}
            onFocus={() => setIsDropdownOpen(true)}
          />

          {/* Filter Pills right inside the input */}
          <div className="absolute right-2 flex items-center gap-1">
            {(["all", "stock", "crypto"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setFilterType(t)}
                className={`rounded-lg px-2 py-1 text-[10px] font-bold uppercase transition-all cursor-pointer ${
                  filterType === t
                    ? "bg-sky-500/25 border border-sky-500/40 text-sky-300 shadow-sm"
                    : "text-slate-400 hover:text-[var(--text-h)]"
                }`}
              >
                {t === "all" ? "Semua" : t === "stock" ? "Saham" : "Crypto"}
              </button>
            ))}
          </div>
        </div>

        {/* Autocomplete Results Dropdown Popover */}
        {isDropdownOpen && query.trim().length > 0 && (
          <div className="liquid-glass-panel absolute left-0 right-0 top-full z-50 mt-2 max-h-72 overflow-y-auto rounded-2xl p-2 shadow-2xl backdrop-blur-xl">
            {searchingStock && (
              <div className="p-3 text-center text-xs text-slate-400">
                Mencari instrumen saham...
              </div>
            )}

            {/* Crypto Results Group */}
            {filterType !== "stock" && cryptoMatches.length > 0 && (
              <div className="mb-2">
                <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-sky-400 flex items-center gap-1">
                  <Sparkles size={11} /> Cryptocurrency
                </div>
                {cryptoMatches.map((c) => (
                  <button
                    key={`crypto-${c.symbol}`}
                    type="button"
                    onClick={() =>
                      handleSelectAsset({
                        symbol: c.symbol.toUpperCase(),
                        name: c.name,
                        type: "crypto",
                      })
                    }
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition-colors hover:bg-sky-500/15 cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-sky-500/20 text-[9px] font-bold text-sky-400">
                        {c.symbol.slice(0, 1)}
                      </span>
                      <div>
                        <span className="font-black text-[var(--text-h)]">{c.symbol.toUpperCase()}</span>
                        <span className="ml-2 text-[11px] text-slate-400">{c.name}</span>
                      </div>
                    </div>
                    <span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-[9px] font-semibold text-sky-300">
                      CRYPTO
                    </span>
                  </button>
                ))}
              </div>
            )}

            {/* Stock Results Group */}
            {filterType !== "crypto" && stockMatches.length > 0 && (
              <div>
                <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1">
                  <Sparkles size={11} /> Saham & Index
                </div>
                {stockMatches.map((s) => (
                  <button
                    key={`stock-${s.symbol}`}
                    type="button"
                    onClick={() =>
                      handleSelectAsset({
                        symbol: s.symbol,
                        name: s.name || s.symbol,
                        type: "stock",
                      })
                    }
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition-colors hover:bg-indigo-500/15 cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-500/20 text-[9px] font-bold text-indigo-400">
                        {s.symbol.slice(0, 1)}
                      </span>
                      <div>
                        <span className="font-black text-[var(--text-h)]">{s.symbol}</span>
                        <span className="ml-2 text-[11px] text-slate-400">{s.name}</span>
                      </div>
                    </div>
                    <span className="rounded bg-indigo-500/20 px-1.5 py-0.5 text-[9px] font-semibold text-indigo-300">
                      {s.exchange || "STOCK"}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {!searchingStock && cryptoMatches.length === 0 && stockMatches.length === 0 && (
              <div className="p-4 text-center text-xs text-slate-400">
                Tidak ada instrumen ditemukan untuk "{query}".
              </div>
            )}
          </div>
        )}
      </div>

      {/* Selected Asset Live Quote Card & Action */}
      {selectedAsset && (
        <SelectedAssetQuoteCard
          asset={selectedAsset}
          onClose={() => setSelectedAsset(null)}
          onAddPosition={handleAddPositionClick}
        />
      )}
    </div>
  );
}

interface SelectedAssetQuoteCardProps {
  asset: SelectedAsset;
  onClose: () => void;
  onAddPosition?: (asset: { symbol: string; name: string; type: string }) => void;
}

function SelectedAssetQuoteCard({
  asset,
  onClose,
  onAddPosition,
}: SelectedAssetQuoteCardProps) {
  const { primaryCurrency } = useSettings();
  const isUsdMode = primaryCurrency === "USD";
  const isCrypto = asset.type === "crypto";
  const { data: cryptoQuote, isLoading: loadingCrypto } = useCryptoPriceQuery(
    isCrypto ? asset.symbol : "",
    isUsdMode ? "usd" : "idr"
  );
  const { data: stockQuote, isLoading: loadingStock } = useStockPriceQuery(
    isCrypto ? "" : asset.symbol
  );

  const isLoading = isCrypto ? loadingCrypto : loadingStock;
  const price = isCrypto ? cryptoQuote?.price : stockQuote?.price;
  const change24h = isCrypto ? cryptoQuote?.change24h : stockQuote?.changePercent24h;
  const isPositive = change24h !== null && change24h !== undefined && change24h >= 0;
  const isIndoStock = !isCrypto && (asset.symbol.toUpperCase().endsWith(".JK") || stockQuote?.currency === "IDR");
  const isUsd = !isIndoStock && (isCrypto ? isUsdMode : stockQuote?.currency === "USD");

  return (
    <div className="liquid-glass-card flex flex-col gap-3 p-4.5 shadow-2xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className={`rounded-lg px-2 py-0.5 text-[10px] font-extrabold border ${
              isCrypto
                ? "bg-sky-500/20 border-sky-500/30 text-sky-400"
                : "bg-indigo-500/20 border-indigo-500/30 text-indigo-400"
            }`}
          >
            {asset.type.toUpperCase()}
          </span>
          <h4 className="text-sm font-black text-[var(--text-h)]">{asset.symbol}</h4>
          <span className="text-xs text-slate-400">{asset.name}</span>
        </div>

        <button
          onClick={onClose}
          className="rounded-lg p-1 text-slate-400 transition-colors hover:text-[var(--text-h)]"
        >
          <X size={16} />
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Harga Pasar Saat Ini</span>
          <div className="flex items-baseline gap-2 mt-0.5">
            <p className="text-xl sm:text-2xl font-black text-[var(--text-h)]">
              {isLoading ? (
                "Memuat harga..."
              ) : price !== undefined && price !== null ? (
                formatCurrencyAuto(price, isUsd, true)
              ) : (
                "Harga tidak tersedia"
              )}
            </p>
            {change24h !== null && change24h !== undefined && (
              <span
                className={`inline-flex items-center gap-0.5 rounded-lg px-2 py-0.5 text-xs font-bold ${
                  isPositive
                    ? "bg-emerald-500/15 border border-emerald-500/30 text-emerald-400"
                    : "bg-rose-500/15 border border-rose-500/30 text-rose-400"
                }`}
              >
                {isPositive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                {formatPercent(change24h)} (24h)
              </span>
            )}
          </div>
        </div>

        {onAddPosition && (
          <button
            onClick={() => onAddPosition({ symbol: asset.symbol, name: asset.name, type: asset.type })}
            className="liquid-glass-btn-primary flex items-center gap-1.5 px-4.5 py-2 text-xs font-bold text-white shadow-lg"
          >
            <Plus size={14} /> Tambah ke Portofolio
          </button>
        )}
      </div>
    </div>
  );
}
