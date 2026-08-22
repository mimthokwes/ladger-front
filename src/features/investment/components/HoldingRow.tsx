// src/features/investment/components/HoldingRow.tsx
import { useState, useMemo } from "react";
import { ArrowUpRight, ArrowDownRight, Plus, Trash2 } from "lucide-react";
import type { Instrument } from "@features/investment/types/investment.types";
import { useInstrumentTxsQuery } from "@features/investment/hooks/useInvestmentQueries";
import {
  useStockPriceQuery,
  useCryptoPriceQuery,
  useCryptoSymbolsQuery,
} from "@features/currency/hooks/useCurrencyQueries";
import { formatPercent, formatCurrencyAuto, formatIDR } from "@utils/format";
import { useSettings } from "@/context/SettingsContext";

interface HoldingRowProps {
  instrument: Instrument;
  totalPortfolioValue: number;
  onAddTx: (instrument: Instrument) => void;
  onDelete: (instrument: Instrument) => void;
}

export default function HoldingRow({
  instrument,
  totalPortfolioValue,
  onAddTx,
  onDelete,
}: HoldingRowProps) {
  const [imgError, setImgError] = useState(false);
  const { primaryCurrency } = useSettings();
  const isUsdMode = primaryCurrency === "USD";
  const isCrypto = instrument.type === "crypto";
  // Indonesian stocks (.JK) always stay in IDR
  const isIndoStock = !isCrypto && instrument.symbol.toUpperCase().endsWith(".JK");

  const { data: stockData } = useStockPriceQuery(isCrypto ? "" : instrument.symbol);
  const { data: cryptoData } = useCryptoPriceQuery(
    isCrypto ? instrument.symbol : "",
    isUsdMode ? "usd" : "idr"
  );
  const { data: cryptoSymbols = [] } = useCryptoSymbolsQuery();
  const { data: txs = [] } = useInstrumentTxsQuery(instrument.id);

  // Find logo URL for crypto or stock
  const logoUrl = useMemo(() => {
    if (isCrypto) {
      const match = cryptoSymbols.find(
        (c) => c.symbol.toUpperCase() === instrument.symbol.toUpperCase()
      );
      if (match?.image) return match.image;
    } else {
      if (stockData?.logoUrl) return stockData.logoUrl;
      const cleanSym = instrument.symbol.replace(/\.JK$/i, "").toUpperCase();
      return `https://assets.parqet.com/logos/symbol/${cleanSym}?format=png`;
    }
    return null;
  }, [isCrypto, cryptoSymbols, instrument.symbol, stockData]);

  // Compute total quantity, net cost (buy - sell), and avg buy price from transactions
  const { totalQty, netInvestedCost, avgBuyPrice } = useMemo(() => {
    let buyQty = 0;
    let sellQty = 0;
    let buyCost = 0;
    let sellVal = 0;

    for (const tx of txs) {
      const q = parseFloat(tx.quantity) || 0;
      const p = parseFloat(tx.price) || 0;
      const f = parseFloat(tx.fee) || 0;

      if (tx.type === "buy") {
        buyQty += q;
        buyCost += q * p + f;
      } else {
        sellQty += q;
        sellVal += q * p - f;
      }
    }

    const remainingQty = Math.max(0, buyQty - sellQty);
    const netCost = Math.max(0, buyCost - sellVal);
    const avgBuy = buyQty > 0 ? buyCost / buyQty : 0;

    return {
      totalQty: remainingQty,
      netInvestedCost: netCost,
      avgBuyPrice: avgBuy,
    };
  }, [txs]);

  // Current unit price
  const currentUnitPrice = useMemo(() => {
    if (isCrypto && cryptoData) return cryptoData.price;
    if (!isCrypto && stockData) return stockData.price;
    return avgBuyPrice > 0 ? avgBuyPrice : 0;
  }, [isCrypto, cryptoData, stockData, avgBuyPrice]);

  const change24h = isCrypto ? cryptoData?.change24h : stockData?.changePercent24h;

  // For formatting: IDX stocks always IDR; foreign stocks use their native currency;
  // crypto follows the user's currency setting
  const isUsd = isIndoStock
    ? false
    : isCrypto
    ? isUsdMode
    : stockData?.currency === "USD";

  const currentValue = totalQty * currentUnitPrice;
  const pnl = currentValue - netInvestedCost;
  const allocationPct = totalPortfolioValue > 0 ? (currentValue / totalPortfolioValue) * 100 : 0;

  const symbolInitials = instrument.symbol.slice(0, 2).toUpperCase();

  return (
    <tr className="group border-b border-[var(--glass-border)] text-xs transition-colors hover:bg-[var(--glass-bg-hover)]">
      {/* 1. Asset */}
      <td className="py-3 pl-2 pr-4">
        <div className="flex items-center gap-3">
          {logoUrl && !imgError ? (
            <img
              src={logoUrl}
              alt={instrument.symbol}
              onError={() => setImgError(true)}
              className="h-8 w-8 flex-shrink-0 rounded-xl border border-[var(--glass-border)] bg-[var(--glass-bg)] object-contain p-1 shadow-sm"
            />
          ) : (
            <div
              className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl border border-[var(--glass-border)] bg-[var(--glass-bg)] text-[11px] font-black ${
                isCrypto ? "text-sky-400" : "text-indigo-400"
              }`}
            >
              {symbolInitials}
            </div>
          )}
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-[var(--text-h)]">{instrument.symbol}</span>
              <span
                className={`rounded-md border px-1 py-0.2 text-[9px] font-bold uppercase ${
                  isCrypto
                    ? "bg-sky-500/20 border-sky-500/30 text-sky-400"
                    : "bg-indigo-500/20 border-indigo-500/30 text-indigo-400"
                }`}
              >
                {instrument.type}
              </span>
            </div>
            <span className="text-[11px] text-slate-400 line-clamp-1">{instrument.name}</span>
          </div>
        </div>
      </td>

      {/* 2. Current Price (Public Market Price - Always visible) */}
      <td className="py-3 px-3 text-right font-medium text-[var(--text-h)]">
        {currentUnitPrice > 0
          ? isIndoStock
            ? formatIDR(currentUnitPrice, true, "IDR")
            : formatCurrencyAuto(currentUnitPrice, isUsd, true)
          : "—"}
      </td>

      {/* 3. Nominal / Current Value (Personal - Masked in privacy mode) */}
      <td className="py-3 px-3 text-right font-black text-[var(--text-h)]">
        {currentValue > 0
          ? isIndoStock
            ? formatIDR(currentValue, false, "IDR")
            : formatCurrencyAuto(currentValue, isUsd, false)
          : "—"}
      </td>

      {/* 4. Price Saat Buy (Personal - Masked in privacy mode) */}
      <td className="py-3 px-3 text-right text-slate-400 font-medium">
        {avgBuyPrice > 0
          ? isIndoStock
            ? formatIDR(avgBuyPrice, false, "IDR")
            : formatCurrencyAuto(avgBuyPrice, isUsd, false)
          : "—"}
      </td>

      {/* 5. Quantity */}
      <td className="py-3 px-3 text-right text-[var(--text-h)] font-medium">
        {totalQty.toLocaleString("id-ID", { maximumFractionDigits: 6 })}
      </td>

      {/* 6. 24h Change */}
      <td className="py-3 px-3 text-right">
        {change24h !== null && change24h !== undefined ? (
          <span
            className={`inline-flex items-center gap-0.5 rounded-lg px-2 py-0.5 text-[10px] font-bold ${
              change24h >= 0
                ? "bg-emerald-500/15 border border-emerald-500/30 text-emerald-400"
                : "bg-rose-500/15 border border-rose-500/30 text-rose-400"
            }`}
          >
            {change24h >= 0 ? <ArrowUpRight size={10} /> : <ArrowDownRight size={10} />}
            {formatPercent(change24h)}
          </span>
        ) : (
          <span className="text-slate-500">—</span>
        )}
      </td>

      {/* 7. P&L (Personal - Masked in privacy mode) */}
      <td className="py-3 px-3 text-right font-bold">
        <span className={pnl >= 0 ? "text-emerald-400" : "text-rose-400"}>
          {pnl >= 0 ? "+" : ""}
          {isIndoStock
            ? formatIDR(pnl, false, "IDR")
            : formatCurrencyAuto(pnl, isUsd, false)}
        </span>
      </td>

      {/* 8. Allocation % */}
      <td className="py-3 px-3 text-right font-black text-[var(--text-h)]">
        {allocationPct > 0 ? `${allocationPct.toFixed(1)}%` : "—"}
      </td>

      {/* 9. Actions */}
      <td className="py-3 pl-3 pr-2 text-right">
        <div className="flex items-center justify-end gap-1.5 opacity-0 transition-opacity group-hover:opacity-100">
          <button
            onClick={() => onAddTx(instrument)}
            className="liquid-glass-btn-secondary flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold text-sky-400 cursor-pointer"
            title="Tambah Transaksi"
          >
            <Plus size={11} /> Tx
          </button>
          <button
            onClick={() => onDelete(instrument)}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-500/10 hover:text-rose-400 cursor-pointer"
            title="Hapus Instrument"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </td>
    </tr>
  );
}
