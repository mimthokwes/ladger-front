// src/features/currency/components/LiveMarketTicker.tsx
import { useMemo, useState } from "react";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import {
  useCryptoPriceQuery,
  useStockPriceQuery,
  useCryptoSymbolsQuery,
} from "@features/currency/hooks/useCurrencyQueries";
import { formatIDR, formatPercent, formatCurrencyAuto } from "@utils/format";

interface TickerAsset {
  symbol: string;
  name: string;
  type: "crypto" | "stock";
}

const TICKER_ASSETS: TickerAsset[] = [
  { symbol: "BTC", name: "Bitcoin", type: "crypto" },
  { symbol: "ETH", name: "Ethereum", type: "crypto" },
  { symbol: "SOL", name: "Solana", type: "crypto" },
  { symbol: "BNB", name: "BNB", type: "crypto" },
  { symbol: "XRP", name: "XRP", type: "crypto" },
  { symbol: "DOGE", name: "Dogecoin", type: "crypto" },
  { symbol: "BBCA.JK", name: "Bank BCA", type: "stock" },
  { symbol: "BBRI.JK", name: "Bank BRI", type: "stock" },
  { symbol: "BMRI.JK", name: "Bank Mandiri", type: "stock" },
  { symbol: "TLKM.JK", name: "Telkom", type: "stock" },
  { symbol: "AAPL", name: "Apple", type: "stock" },
  { symbol: "NVDA", name: "Nvidia", type: "stock" },
  { symbol: "TSLA", name: "Tesla", type: "stock" },
  { symbol: "MSFT", name: "Microsoft", type: "stock" },
];

function CryptoTickerItem({ symbol }: { symbol: string }) {
  const [imgError, setImgError] = useState(false);
  const { data: quote } = useCryptoPriceQuery(symbol, "idr");
  const { data: cryptoSymbols = [] } = useCryptoSymbolsQuery();

  const logoUrl = useMemo(() => {
    const match = cryptoSymbols.find((c) => c.symbol.toUpperCase() === symbol.toUpperCase());
    return match?.image || null;
  }, [cryptoSymbols, symbol]);

  const change24h = quote?.change24h;
  const isPositive = change24h !== null && change24h !== undefined && change24h >= 0;
  const isNegative = change24h !== null && change24h !== undefined && change24h < 0;

  const priceColor = isPositive
    ? "text-[#5fae9d]"
    : isNegative
    ? "text-[#c23417]"
    : "text-[#f0c896]";

  return (
    <div className="inline-flex h-full items-center gap-2.5 border-r border-[#2b2119] pl-3.5 pr-6 whitespace-nowrap">
      {/* Logo */}
      <div className="flex h-4 w-4 flex-shrink-0 items-center justify-center">
        {logoUrl && !imgError ? (
          <img
            src={logoUrl}
            alt={symbol}
            onError={() => setImgError(true)}
            className="h-4 w-4 rounded-full object-contain"
          />
        ) : (
          <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#e8a33d]/20 text-[8px] font-bold text-[#e8a33d]">
            {symbol.slice(0, 1)}
          </span>
        )}
      </div>

      {/* Symbol */}
      <span className="text-xs font-bold text-[#f0c896]">{symbol}</span>

      {/* Price (Public market price - always visible) */}
      <span className={`text-xs font-semibold ${priceColor}`}>
        {quote ? formatIDR(quote.price, true) : "..."}
      </span>

      {/* 24h Change with right breathing room */}
      {change24h !== null && change24h !== undefined && (
        <span
          className={`inline-flex items-center gap-0.5 text-[10px] font-semibold ${
            isPositive ? "text-[#5fae9d]" : "text-[#c23417]"
          }`}
        >
          {isPositive ? <ArrowUpRight size={10} /> : <ArrowDownRight size={10} />}
          {formatPercent(change24h)}
        </span>
      )}
    </div>
  );
}

function StockTickerItem({ symbol }: { symbol: string }) {
  const [imgError, setImgError] = useState(false);
  const { data: quote } = useStockPriceQuery(symbol);

  const change24h = quote?.changePercent24h;
  const isPositive = change24h !== null && change24h !== undefined && change24h >= 0;
  const isNegative = change24h !== null && change24h !== undefined && change24h < 0;
  const isUsd = quote?.currency === "USD";

  const logoUrl =
    quote?.logoUrl ||
    `https://assets.parqet.com/logos/symbol/${symbol.replace(".JK", "")}?format=png`;

  const priceColor = isPositive
    ? "text-[#5fae9d]"
    : isNegative
    ? "text-[#c23417]"
    : "text-[#f0c896]";

  return (
    <div className="inline-flex h-full items-center gap-2.5 border-r border-[#2b2119] pl-3.5 pr-6 whitespace-nowrap">
      {/* Logo */}
      <div className="flex h-4 w-4 flex-shrink-0 items-center justify-center">
        {logoUrl && !imgError ? (
          <img
            src={logoUrl}
            alt={symbol}
            onError={() => setImgError(true)}
            className="h-4 w-4 rounded-full object-contain bg-white/10"
          />
        ) : (
          <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#60a5fa]/20 text-[8px] font-bold text-[#60a5fa]">
            {symbol.slice(0, 1)}
          </span>
        )}
      </div>

      {/* Symbol */}
      <span className="text-xs font-bold text-[#f0c896]">{symbol}</span>

      {/* Price (Public market price - always visible) */}
      <span className={`text-xs font-semibold ${priceColor}`}>
        {quote ? formatCurrencyAuto(quote.price, isUsd, true) : "..."}
      </span>

      {/* 24h Change with right breathing room */}
      {change24h !== null && change24h !== undefined && (
        <span
          className={`inline-flex items-center gap-0.5 text-[10px] font-semibold ${
            isPositive ? "text-[#5fae9d]" : "text-[#c23417]"
          }`}
        >
          {isPositive ? <ArrowUpRight size={10} /> : <ArrowDownRight size={10} />}
          {formatPercent(change24h)}
        </span>
      )}
    </div>
  );
}

export default function LiveMarketTicker() {
  return (
    <div className="relative flex h-10 w-full items-center overflow-hidden rounded-xl border border-[#2b2119] bg-[#14100a]">
      {/* Left Fixed Badge */}
      <div className="z-20 flex h-full items-center gap-1.5 border-r border-[#2b2119] bg-[#1c1710] px-3 shadow-md flex-shrink-0">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#5fae9d] opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-[#5fae9d]" />
        </span>
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#f0c896] whitespace-nowrap">
          Live 24h
        </span>
      </div>

      {/* Left/Right Gradient Fades */}
      <div className="pointer-events-none absolute left-20 top-0 bottom-0 z-10 w-6 bg-gradient-to-r from-[#14100a] to-transparent" />
      <div className="pointer-events-none absolute right-0 top-0 bottom-0 z-10 w-10 bg-gradient-to-l from-[#14100a] to-transparent" />

      {/* Seamless Infinite Continuous Marquee Track */}
      <div className="flex h-full items-center overflow-hidden w-full select-none">
        <div className="animate-marquee flex h-full items-center">
          {/* Set 1 */}
          {TICKER_ASSETS.map((asset) =>
            asset.type === "crypto" ? (
              <CryptoTickerItem key={`1-${asset.symbol}`} symbol={asset.symbol} />
            ) : (
              <StockTickerItem key={`1-${asset.symbol}`} symbol={asset.symbol} />
            )
          )}

          {/* Set 2 (Seamless loop duplicate) */}
          {TICKER_ASSETS.map((asset) =>
            asset.type === "crypto" ? (
              <CryptoTickerItem key={`2-${asset.symbol}`} symbol={asset.symbol} />
            ) : (
              <StockTickerItem key={`2-${asset.symbol}`} symbol={asset.symbol} />
            )
          )}
        </div>
      </div>
    </div>
  );
}
