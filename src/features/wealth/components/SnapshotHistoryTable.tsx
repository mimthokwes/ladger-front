// src/features/wealth/components/SnapshotHistoryTable.tsx
import SectionPanel from "@/components/SectionPanel";
import type { WealthSnapshot } from "@features/wealth/types/wealth.types";
import { formatIDRCompact, formatDate } from "@utils/format";

interface SnapshotHistoryTableProps {
  snapshots: WealthSnapshot[];
}

export default function SnapshotHistoryTable({ snapshots }: SnapshotHistoryTableProps) {
  if (snapshots.length === 0) return null;

  return (
    <SectionPanel title="Riwayat Snapshot Kekayaan">
      <div data-lenis-prevent className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-[var(--glass-border)] pb-2 text-left text-[10px] uppercase font-bold tracking-wider text-slate-400">
              <th className="pb-2.5 font-bold">Periode</th>
              <th className="pb-2.5 text-right font-bold">Net Worth</th>
              <th className="pb-2.5 text-right font-bold">Total Aset</th>
              <th className="pb-2.5 text-right font-bold">Total Utang</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--glass-border)]/50">
            {snapshots.slice(0, 10).map((snap) => {
              const snapAssets = snap.items
                .filter((i) => i.category.type !== "liability")
                .reduce((s, i) => s + Number(i.amount), 0);
              const snapLiab = snap.items
                .filter((i) => i.category.type === "liability")
                .reduce((s, i) => s + Number(i.amount), 0);
              return (
                <tr key={snap.id} className="hover:bg-[var(--glass-bg-hover)] transition-colors">
                  <td className="py-2.5 font-bold text-[var(--text-h)]">{formatDate(snap.period)}</td>
                  <td className="py-2.5 text-right font-black text-emerald-400">
                    {formatIDRCompact(snap.netWorth)}
                  </td>
                  <td className="py-2.5 text-right font-semibold text-slate-400">
                    {formatIDRCompact(snapAssets)}
                  </td>
                  <td className="py-2.5 text-right font-semibold text-rose-400">{formatIDRCompact(snapLiab)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </SectionPanel>
  );
}
