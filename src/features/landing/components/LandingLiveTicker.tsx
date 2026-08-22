// src/features/landing/components/LandingLiveTicker.tsx
import { TrendingUp, ArrowUpRight, ArrowDownRight } from "lucide-react";
import {
  useCryptoPriceQuery,
  useStockPriceQuery,
} from "@features/currency/hooks/useCurrencyQueries";
import { formatCurrencyAuto, formatPercent } from "@utils/format";

export default function LandingLiveTicker() {
  const { data: btcPrice, isLoading: btcLoading } = useCryptoPriceQuery("BTC", "usd");
  const { data: ethPrice, isLoading: ethLoading } = useCryptoPriceQuery("ETH", "usd");
  const { data: solPrice, isLoading: solLoading } = useCryptoPriceQuery("SOL", "usd");
  const { data: bbcaPrice, isLoading: bbcaLoading } = useStockPriceQuery("BBCA.JK");
  const { data: aaplPrice, isLoading: aaplLoading } = useStockPriceQuery("AAPL");
  const { data: nvdaPrice, isLoading: nvdaLoading } = useStockPriceQuery("NVDA");

  const tickerItems = [
    {
      symbol: "BTC",
      currency: "USD",
      color: "text-sky-400",
      loading: btcLoading,
      price: btcPrice ? formatCurrencyAuto(btcPrice.price, "USD") : "$94,200",
      change: btcPrice?.change24h ?? 2.4,
    },
    {
      symbol: "ETH",
      currency: "USD",
      color: "text-indigo-400",
      loading: ethLoading,
      price: ethPrice ? formatCurrencyAuto(ethPrice.price, "USD") : "$2,740",
      change: ethPrice?.change24h ?? 1.8,
    },
    {
      symbol: "SOL",
      currency: "USD",
      color: "text-teal-400",
      loading: solLoading,
      price: solPrice ? formatCurrencyAuto(solPrice.price, "USD") : "$184.50",
      change: solPrice?.change24h ?? 3.1,
    },
    {
      symbol: "BBCA.JK",
      currency: "IDR",
      color: "text-blue-300",
      loading: bbcaLoading,
      price: bbcaPrice ? formatCurrencyAuto(bbcaPrice.price, "IDR") : "Rp 9.850",
      change: bbcaPrice?.changePercent24h ?? 0.8,
    },
    {
      symbol: "AAPL",
      currency: "USD",
      color: "text-slate-300",
      loading: aaplLoading,
      price: aaplPrice ? formatCurrencyAuto(aaplPrice.price, "USD") : "$228.40",
      change: aaplPrice?.changePercent24h ?? 1.2,
    },
    {
      symbol: "NVDA",
      currency: "USD",
      color: "text-emerald-400",
      loading: nvdaLoading,
      price: nvdaPrice ? formatCurrencyAuto(nvdaPrice.price, "USD") : "$128.50",
      change: nvdaPrice?.changePercent24h ?? 2.7,
    },
  ];

  return (
    <div className="mt-14 mx-auto max-w-5xl">
      <div className="flex items-center justify-between px-2 pb-3 text-[10px] uppercase tracking-wider text-slate-400">
        <span className="flex items-center gap-1.5 font-bold text-[var(--accent)]">
          <TrendingUp size={14} /> Live Streaming Ticker (Yahoo Finance & Crypto)
        </span>
        <span className="text-emerald-400 font-bold flex items-center gap-1.5">
          <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
          Real-Time Connected
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-left">
        {tickerItems.map((item) => {
          const isPositive = (item.change ?? 0) >= 0;
          return (
            <div key={item.symbol} className="liquid-glass-card p-3.5 shadow-lg group">
              <div className="flex items-center justify-between">
                <span className={`text-[10.5px] font-extrabold uppercase ${item.color}`}>
                  {item.symbol}
                </span>
                <span className="text-[9px] font-semibold text-slate-400">{item.currency}</span>
              </div>
              <p className="text-xs font-black text-[var(--text-h)] mt-1.5">
                {item.loading ? "Memuat..." : item.price}
              </p>
              <div className="flex items-center gap-0.5 text-[9.5px] font-bold mt-1">
                {isPositive ? (
                  <span className="text-emerald-400 flex items-center">
                    <ArrowUpRight size={12} /> {formatPercent(item.change)}
                  </span>
                ) : (
                  <span className="text-rose-400 flex items-center">
                    <ArrowDownRight size={12} /> {formatPercent(item.change)}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
