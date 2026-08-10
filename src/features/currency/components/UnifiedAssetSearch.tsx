// src/features/currency/components/UnifiedAssetSearch.tsx
import { useState, useMemo, useEffect, useRef } from "react";
import { Search, Plus, X, ArrowUpRight, ArrowDownRight, Sparkles } from "lucide-react";
import {
  useCryptoSymbolsQuery,
  useStockSearchQuery,
  useCryptoPriceQuery,
  useStockPriceQuery,
} from "@features/currency/hooks/useCurrencyQueries";
import { formatIDR, formatPercent, formatCurrencyAuto } from "@utils/format";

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
      .filter((c) => c.symbol.toLowerCase().includes(q) || c.name.toLowerCase().includes(q))
      .slice(0, 6);
  }, [cryptoSymbolsData, query, filterType]);

  const hasResults =
    (cryptoMatches.length > 0 && filterType !== "stock") ||
    (stockMatches.length > 0 && filterType !== "crypto");

  const handleSelectCrypto = (symbol: string, name: string) => {
    setSelectedAsset({ symbol, name, type: "crypto" });
    setIsDropdownOpen(false);
    setQuery("");
  };

  const handleSelectStock = (symbol: string, name: string) => {
    setSelectedAsset({ symbol, name, type: "stock" });
    setIsDropdownOpen(false);
    setQuery("");
  };

  return (
    <div ref={containerRef} className="relative space-y-3">
      {/* Search Input Bar & Filters */}
      <div className="flex flex-col gap-2 rounded-2xl border border-[#2b2119] bg-[#14100a] p-3 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles size={14} className="text-[#e8a33d]" />
            <span className="text-xs font-semibold text-[#f0c896]">
              Cari & Cek Harga Aset (Crypto & Saham)
            </span>
          </div>

          {/* Quick Filter Badges */}
          <div className="flex items-center gap-1.5 text-[10px]">
            <button
              onClick={() => setFilterType("all")}
              className={`rounded-lg px-2.5 py-1 font-semibold transition-colors ${
                filterType === "all"
                  ? "bg-[#e8a33d] text-black"
                  : "bg-[#1c1710] text-[#a89a8a] hover:text-[#f0c896]"
              }`}
            >
              Semua
            </button>
            <button
              onClick={() => setFilterType("crypto")}
              className={`rounded-lg px-2.5 py-1 font-semibold transition-colors ${
                filterType === "crypto"
                  ? "bg-[#e8a33d] text-black"
                  : "bg-[#1c1710] text-[#a89a8a] hover:text-[#f0c896]"
              }`}
            >
              Crypto
            </button>
            <button
              onClick={() => setFilterType("stock")}
              className={`rounded-lg px-2.5 py-1 font-semibold transition-colors ${
                filterType === "stock"
                  ? "bg-[#60a5fa] text-black"
                  : "bg-[#1c1710] text-[#a89a8a] hover:text-[#f0c896]"
              }`}
            >
              Saham / ETF
            </button>
          </div>
        </div>

        {/* Search Bar Input */}
        <div className="relative">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a89a8a]" />
          <input
            type="text"
            value={query}
            onFocus={() => setIsDropdownOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsDropdownOpen(true);
            }}
            placeholder="Ketik nama crypto atau kode saham (misal: BTC, Ethereum, BBCA.JK, AAPL, NVDA)..."
            className="w-full rounded-xl border border-[#2b2119] bg-[#1c1710] py-2.5 pl-10 pr-9 text-xs text-[#f0c896] placeholder-[#a89a8a]/50 outline-none transition-colors focus:border-[#e8a33d]"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#a89a8a] hover:text-[#f0c896]"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Autocomplete Dropdown */}
      {isDropdownOpen && query.trim().length >= 1 && (
        <div
          data-lenis-prevent
          className="absolute left-0 right-0 top-full z-50 mt-1 max-h-72 overflow-y-auto rounded-xl border border-[#2b2119] bg-[#1c1710] p-2 shadow-2xl backdrop-blur-md"
        >
          {searchingStock && (
            <div className="p-2 text-center text-[11px] text-[#a89a8a]">
              Mencari data pasar...
            </div>
          )}

          {!hasResults && !searchingStock ? (
            <div className="p-3 text-center text-xs text-[#a89a8a]">
              Tidak ditemukan aset untuk "{query}". Coba simbol lain (contoh: BTC, BBCA.JK, AAPL).
            </div>
          ) : (
            <div className="space-y-2">
              {/* Crypto Group */}
              {cryptoMatches.length > 0 && filterType !== "stock" && (
                <div>
                  <span className="px-2 text-[10px] font-bold uppercase tracking-wider text-[#e8a33d]">
                    Crypto Coins ({cryptoMatches.length})
                  </span>
                  <div className="mt-1 space-y-1">
                    {cryptoMatches.map((c) => (
                      <button
                        key={`crypto-${c.symbol}`}
                        onClick={() => handleSelectCrypto(c.symbol, c.name)}
                        className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors hover:bg-[#2b2119]"
                      >
                        <div className="flex items-center gap-2">
                          <span className="rounded bg-[#e8a33d]/20 px-1.5 py-0.5 text-[9px] font-bold text-[#e8a33d]">
                            CRYPTO
                          </span>
                          <span className="font-semibold text-[#f0c896]">{c.symbol}</span>
                          <span className="text-[#a89a8a]">{c.name}</span>
                        </div>
                        <span className="text-[10px] text-[#a89a8a]">CoinGecko</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Stock Group */}
              {stockMatches.length > 0 && filterType !== "crypto" && (
                <div>
                  <span className="px-2 text-[10px] font-bold uppercase tracking-wider text-[#60a5fa]">
                    Saham & ETF ({stockMatches.length})
                  </span>
                  <div className="mt-1 space-y-1">
                    {stockMatches.slice(0, 6).map((s) => (
                      <button
                        key={`stock-${s.symbol}`}
                        onClick={() => handleSelectStock(s.symbol, s.name)}
                        className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors hover:bg-[#2b2119]"
                      >
                        <div className="flex items-center gap-2">
                          <span className="rounded bg-[#60a5fa]/20 px-1.5 py-0.5 text-[9px] font-bold text-[#60a5fa]">
                            STOCK
                          </span>
                          <span className="font-semibold text-[#f0c896]">{s.symbol}</span>
                          <span className="max-w-[200px] truncate text-[#a89a8a]">{s.name}</span>
                        </div>
                        <span className="text-[10px] text-[#a89a8a]">Yahoo Finance</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Selected Asset Live Quote Card */}
      {selectedAsset && (
        <SelectedAssetQuoteCard
          asset={selectedAsset}
          onClose={() => setSelectedAsset(null)}
          onAddPosition={onAddPositionWithAsset}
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
  const isCrypto = asset.type === "crypto";
  const { data: cryptoQuote, isLoading: loadingCrypto } = useCryptoPriceQuery(
    isCrypto ? asset.symbol : "",
    "idr"
  );
  const { data: stockQuote, isLoading: loadingStock } = useStockPriceQuery(
    isCrypto ? "" : asset.symbol
  );

  const isLoading = isCrypto ? loadingCrypto : loadingStock;
  const price = isCrypto ? cryptoQuote?.price : stockQuote?.price;
  const change24h = isCrypto ? cryptoQuote?.change24h : stockQuote?.changePercent24h;
  const isPositive = change24h !== null && change24h !== undefined && change24h >= 0;
  const isUsd = !isCrypto && stockQuote?.currency === "USD";

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-[#e8a33d]/30 bg-gradient-to-r from-[#1c1710] to-[#14100a] p-4 shadow-xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className={`rounded px-2 py-0.5 text-[10px] font-bold ${
              isCrypto
                ? "bg-[#e8a33d]/20 text-[#e8a33d]"
                : "bg-[#60a5fa]/20 text-[#60a5fa]"
            }`}
          >
            {asset.type.toUpperCase()}
          </span>
          <h4 className="text-sm font-bold text-[#f0c896]">{asset.symbol}</h4>
          <span className="text-xs text-[#a89a8a]">{asset.name}</span>
        </div>

        <button
          onClick={onClose}
          className="rounded p-1 text-[#a89a8a] transition-colors hover:text-[#f0c896]"
        >
          <X size={16} />
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase text-[#a89a8a]">Harga Pasar Saat Ini</span>
          <div className="flex items-baseline gap-2">
            <p className="text-xl font-bold text-[#f0c896]">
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
                className={`inline-flex items-center gap-0.5 rounded px-2 py-0.5 text-xs font-semibold ${
                  isPositive
                    ? "bg-[#5fae9d]/15 text-[#5fae9d]"
                    : "bg-[#c23417]/15 text-[#c23417]"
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
            className="flex items-center gap-1.5 rounded-xl bg-[#e8a33d] px-4 py-2 text-xs font-semibold text-black shadow-md transition-colors hover:bg-[#d4922c]"
          >
            <Plus size={14} /> Tambah ke Portofolio
          </button>
        )}
      </div>
    </div>
  );
}
