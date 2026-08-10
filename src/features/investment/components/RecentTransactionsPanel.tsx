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
            <span className="text-[10px] text-[#a89a8a]">
              {page + 1} / {totalPages}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handlePrev}
                disabled={page === 0}
                className="flex h-6 w-6 items-center justify-center rounded border border-[#2b2119] bg-[#14100a] text-[#f0c896] transition-colors hover:border-[#e8a33d] disabled:opacity-30 disabled:hover:border-[#2b2119]"
                title="Halaman sebelumnya"
              >
                <ChevronLeft size={13} />
              </button>
              <button
                type="button"
                onClick={handleNext}
                disabled={page >= totalPages - 1}
                className="flex h-6 w-6 items-center justify-center rounded border border-[#2b2119] bg-[#14100a] text-[#f0c896] transition-colors hover:border-[#e8a33d] disabled:opacity-30 disabled:hover:border-[#2b2119]"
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
        <div className="py-12 text-center text-xs text-[#a89a8a]">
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
                className="flex items-center justify-between rounded-lg border border-[#2b2119]/40 bg-[#14100a] p-2 text-xs transition-colors hover:border-[#2b2119]"
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className={`flex h-7 w-7 items-center justify-center rounded-lg text-[10px] font-bold flex-shrink-0 ${
                      isBuy
                        ? "border border-[#5fae9d]/30 bg-[#5fae9d]/10 text-[#5fae9d]"
                        : "border border-[#e8a33d]/30 bg-[#e8a33d]/10 text-[#e8a33d]"
                    }`}
                  >
                    {isBuy ? "B" : "S"}
                  </div>
                  <div>
                    <p className="font-semibold text-[#f0c896] leading-snug">
                      {isBuy ? "Beli" : "Jual"} {symbol}
                    </p>
                    <p className="text-[10px] text-[#a89a8a]">
                      {formatDate(tx.transactionDate)} · {qty.toLocaleString("id-ID", { maximumFractionDigits: 6 })} unit
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span
                    className={`font-semibold ${
                      !isBuy ? "text-[#5fae9d]" : "text-[#f0c896]"
                    }`}
                  >
                    {!isBuy ? "+" : "-"}
                    {formatIDRCompact(totalValue)}
                  </span>
                  {fee > 0 && (
                    <p className="text-[9px] text-[#a89a8a]">Fee: {formatIDRCompact(fee)}</p>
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
