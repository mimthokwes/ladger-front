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
            <tr className="border-b border-[#2b2119] pb-2 text-left text-[10px] uppercase tracking-wider text-[#a89a8a]">
              <th className="pb-2 font-normal">Periode</th>
              <th className="pb-2 text-right font-normal">Net Worth</th>
              <th className="pb-2 text-right font-normal">Total Aset</th>
              <th className="pb-2 text-right font-normal">Total Utang</th>
            </tr>
          </thead>
          <tbody>
            {snapshots.slice(0, 10).map((snap) => {
              const snapAssets = snap.items
                .filter((i) => i.category.type !== "liability")
                .reduce((s, i) => s + Number(i.amount), 0);
              const snapLiab = snap.items
                .filter((i) => i.category.type === "liability")
                .reduce((s, i) => s + Number(i.amount), 0);
              return (
                <tr key={snap.id} className="border-b border-[#2b2119]/40 last:border-0">
                  <td className="py-2.5 font-medium text-[#f0c896]">{formatDate(snap.period)}</td>
                  <td className="py-2.5 text-right font-semibold text-[#5fae9d]">
                    {formatIDRCompact(snap.netWorth)}
                  </td>
                  <td className="py-2.5 text-right text-[#a89a8a]">
                    {formatIDRCompact(snapAssets)}
                  </td>
                  <td className="py-2.5 text-right text-[#c23417]">{formatIDRCompact(snapLiab)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </SectionPanel>
  );
}
