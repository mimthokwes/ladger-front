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
import { formatPercent, formatCurrencyAuto } from "@utils/format";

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
  const isCrypto = instrument.type === "crypto";

  const { data: stockData } = useStockPriceQuery(isCrypto ? "" : instrument.symbol);
  const { data: cryptoData } = useCryptoPriceQuery(isCrypto ? instrument.symbol : "", "idr");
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
  const isUsd = !isCrypto && stockData?.currency === "USD";

  const currentValue = totalQty * currentUnitPrice;
  const pnl = currentValue - netInvestedCost;
  const allocationPct = totalPortfolioValue > 0 ? (currentValue / totalPortfolioValue) * 100 : 0;

  const symbolInitials = instrument.symbol.slice(0, 2).toUpperCase();

  return (
    <tr className="group border-b border-[#2b2119]/50 text-xs transition-colors hover:bg-[#14100a]/40">
      {/* 1. Asset */}
      <td className="py-3 pl-2 pr-4">
        <div className="flex items-center gap-3">
          {logoUrl && !imgError ? (
            <img
              src={logoUrl}
              alt={instrument.symbol}
              onError={() => setImgError(true)}
              className="h-8 w-8 flex-shrink-0 rounded-lg border border-[#2b2119] bg-[#14100a] object-contain p-1"
            />
          ) : (
            <div
              className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg border border-[#2b2119] bg-[#14100a] text-[11px] font-bold ${
                isCrypto ? "text-[#e8a33d]" : "text-[#60a5fa]"
              }`}
            >
              {symbolInitials}
            </div>
          )}
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-[#f0c896]">{instrument.symbol}</span>
              <span
                className={`rounded border border-[#2b2119] bg-[#14100a] px-1 py-0.5 text-[9px] uppercase ${
                  isCrypto ? "text-[#e8a33d]" : "text-[#60a5fa]"
                }`}
              >
                {instrument.type}
              </span>
            </div>
            <span className="text-[11px] text-[#a89a8a] line-clamp-1">{instrument.name}</span>
          </div>
        </div>
      </td>

      {/* 2. Current Price (Public Market Price - Always visible) */}
      <td className="py-3 px-3 text-right font-medium text-[#f0c896]">
        {currentUnitPrice > 0 ? formatCurrencyAuto(currentUnitPrice, isUsd, true) : "—"}
      </td>

      {/* 3. Nominal / Current Value (Personal - Masked in privacy mode) */}
      <td className="py-3 px-3 text-right font-bold text-[#f0c896]">
        {currentValue > 0 ? formatCurrencyAuto(currentValue, isUsd, false) : "—"}
      </td>

      {/* 4. Price Saat Buy (Personal - Masked in privacy mode) */}
      <td className="py-3 px-3 text-right text-[#a89a8a]">
        {avgBuyPrice > 0 ? formatCurrencyAuto(avgBuyPrice, isUsd, false) : "—"}
      </td>

      {/* 5. Quantity */}
      <td className="py-3 px-3 text-right text-[#f0c896] font-medium">
        {totalQty.toLocaleString("id-ID", { maximumFractionDigits: 6 })}
      </td>

      {/* 6. 24h Change */}
      <td className="py-3 px-3 text-right">
        {change24h !== null && change24h !== undefined ? (
          <span
            className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-semibold ${
              change24h >= 0
                ? "bg-[#5fae9d]/10 text-[#5fae9d]"
                : "bg-[#c23417]/10 text-[#c23417]"
            }`}
          >
            {change24h >= 0 ? <ArrowUpRight size={10} /> : <ArrowDownRight size={10} />}
            {formatPercent(change24h)}
          </span>
        ) : (
          <span className="text-[#a89a8a]">—</span>
        )}
      </td>

      {/* 7. P&L (Personal - Masked in privacy mode) */}
      <td className="py-3 px-3 text-right font-medium">
        <span className={pnl >= 0 ? "text-[#5fae9d]" : "text-[#c23417]"}>
          {pnl >= 0 ? "+" : ""}
          {formatCurrencyAuto(pnl, isUsd, false)}
        </span>
      </td>

      {/* 8. Allocation % */}
      <td className="py-3 px-3 text-right font-semibold text-[#f0c896]">
        {allocationPct > 0 ? `${allocationPct.toFixed(1)}%` : "—"}
      </td>

      {/* 9. Actions */}
      <td className="py-3 pl-3 pr-2 text-right">
        <div className="flex items-center justify-end gap-1.5 opacity-0 transition-opacity group-hover:opacity-100">
          <button
            onClick={() => onAddTx(instrument)}
            className="flex items-center gap-1 rounded border border-[#2b2119] bg-[#14100a] px-2 py-1 text-[10px] font-medium text-[#e8a33d] transition-colors hover:border-[#e8a33d]"
            title="Tambah Transaksi"
          >
            <Plus size={10} /> Tx
          </button>
          <button
            onClick={() => onDelete(instrument)}
            className="rounded p-1 text-[#a89a8a] transition-colors hover:text-[#c23417]"
            title="Hapus Instrument"
          >
            <Trash2 size={12} />
          </button>
        </div>
      </td>
    </tr>
  );
}
