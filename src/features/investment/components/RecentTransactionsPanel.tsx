// src/features/investment/components/RecentTransactionsPanel.tsx
import { useState } from "react";
import { History, ChevronLeft, ChevronRight } from "lucide-react";
import SectionPanel from "@/components/SectionPanel";
import EmptyState from "@/components/EmptyState";
import { useRecentTransactionsQuery } from "@features/investment/hooks/useInvestmentQueries";
import { formatIDRCompact, formatDate } from "@utils/format";

const ITEMS_PER_PAGE = 5;

export default function RecentTransactionsPanel() {
  const { data: transactions = [], isLoading } = useRecentTransactionsQuery();
  const [currentPage, setCurrentPage] = useState(0);

  const totalPages = Math.ceil(transactions.length / ITEMS_PER_PAGE);
  const page = Math.min(currentPage, Math.max(0, totalPages - 1));
  const displayedTxs = transactions.slice(
    page * ITEMS_PER_PAGE,
    (page + 1) * ITEMS_PER_PAGE
  );

  const handlePrev = () => {
    setCurrentPage((p) => Math.max(0, p - 1));
  };

  const handleNext = () => {
    setCurrentPage((p) => Math.min(totalPages - 1, p + 1));
  };

  return (
    <SectionPanel
      title="Recent Transactions"
      action={
        totalPages > 1 ? (
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] text-slate-400 font-medium">
              {page + 1} / {totalPages}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handlePrev}
                disabled={page === 0}
                className="liquid-glass-btn-secondary flex h-6 w-6 items-center justify-center rounded-lg text-slate-300 transition-colors disabled:opacity-30 cursor-pointer"
                title="Halaman sebelumnya"
              >
                <ChevronLeft size={13} />
              </button>
              <button
                type="button"
                onClick={handleNext}
                disabled={page >= totalPages - 1}
                className="liquid-glass-btn-secondary flex h-6 w-6 items-center justify-center rounded-lg text-slate-300 transition-colors disabled:opacity-30 cursor-pointer"
                title="Halaman berikutnya"
              >
                <ChevronRight size={13} />
              </button>
            </div>
          </div>
        ) : undefined
      }
    >
      {isLoading ? (
        <div className="py-12 text-center text-xs text-slate-400">
          Memuat riwayat transaksi...
        </div>
      ) : transactions.length === 0 ? (
        <div className="py-8">
          <EmptyState
            icon={History}
            title="Belum ada transaksi"
            description="Tambahkan transaksi beli atau jual pada instrumen aset Anda"
          />
        </div>
      ) : (
        <div className="flex flex-col gap-2 min-h-[240px]">
          {displayedTxs.map((tx) => {
            const isBuy = tx.type === "buy";
            const qty = Number(tx.quantity);
            const price = Number(tx.price);
            const fee = Number(tx.fee);
            const totalValue = qty * price + (isBuy ? fee : -fee);
            const symbol = tx.instrument?.symbol || "ASSET";

            return (
              <div
                key={tx.id}
                className="flex items-center justify-between rounded-xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-2.5 text-xs transition-colors hover:bg-[var(--glass-bg-hover)]"
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className={`flex h-7 w-7 items-center justify-center rounded-lg text-[10px] font-extrabold flex-shrink-0 border ${
                      isBuy
                        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                        : "border-rose-500/30 bg-rose-500/10 text-rose-400"
                    }`}
                  >
                    {isBuy ? "B" : "S"}
                  </div>
                  <div>
                    <p className="font-bold text-[var(--text-h)] leading-snug">
                      {isBuy ? "Beli" : "Jual"} {symbol}
                    </p>
                    <p className="text-[10px] text-slate-400 font-medium">
                      {formatDate(tx.transactionDate)} · {qty.toLocaleString("id-ID", { maximumFractionDigits: 6 })} unit
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span
                    className={`font-black ${
                      !isBuy ? "text-emerald-400" : "text-[var(--text-h)]"
                    }`}
                  >
                    {!isBuy ? "+" : "-"}
                    {formatIDRCompact(totalValue)}
                  </span>
                  {fee > 0 && (
                    <p className="text-[9px] text-slate-500 font-medium">Fee: {formatIDRCompact(fee)}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </SectionPanel>
  );
}
