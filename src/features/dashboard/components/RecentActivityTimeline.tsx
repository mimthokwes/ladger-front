// src/features/dashboard/components/RecentActivityTimeline.tsx
import { useMemo } from "react";
import { TrendingUp, ArrowDownRight, FileText, Camera, Activity, HeartPulse } from "lucide-react";
import SectionPanel from "@/components/SectionPanel";
import EmptyState from "@/components/EmptyState";
import { useRecentTransactionsQuery } from "@features/investment/hooks/useInvestmentQueries";
import { useDocumentsQuery } from "@features/documents/hooks/useDocumentsQueries";
import { useWealthSnapshotsQuery } from "@features/wealth/hooks/useWealthQueries";
import { useHealthLogsQuery } from "@features/health/hooks/useHealthQueries";
import { formatIDRCompact, formatDate } from "@utils/format";

interface TimelineEvent {
  id: string;
  icon: typeof TrendingUp;
  color: string;
  title: string;
  time: string;
  badge: string;
  badgeColor: string;
  dateObj: Date;
}

export default function RecentActivityTimeline() {
  const { data: txs = [] } = useRecentTransactionsQuery();
  const { data: docsData } = useDocumentsQuery();
  const { data: snapshots = [] } = useWealthSnapshotsQuery();
  const { data: healthLogs = [] } = useHealthLogsQuery();

  const documents = docsData?.items || [];

  const activities: TimelineEvent[] = useMemo(() => {
    const list: TimelineEvent[] = [];

    // Map investment transactions
    for (const tx of txs.slice(0, 5)) {
      const isBuy = tx.type === "buy";
      const total = Number(tx.quantity) * Number(tx.price);
      list.push({
        id: `tx-${tx.id}`,
        icon: isBuy ? TrendingUp : ArrowDownRight,
        color: isBuy
          ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/30"
          : "text-rose-400 bg-rose-500/10 border-rose-500/30",
        title: `${isBuy ? "Beli" : "Jual"} ${tx.instrument?.symbol || "Aset"} (${tx.quantity} unit)`,
        time: formatDate(tx.transactionDate),
        badge: `${isBuy ? "-" : "+"}${formatIDRCompact(total)}`,
        badgeColor: isBuy ? "text-[var(--text-h)] font-bold" : "text-emerald-400 font-bold",
        dateObj: new Date(tx.transactionDate),
      });
    }

    // Map uploaded documents
    for (const doc of documents.slice(0, 3)) {
      list.push({
        id: `doc-${doc.id}`,
        icon: FileText,
        color: "text-sky-400 bg-sky-500/10 border-sky-500/30",
        title: `Upload: ${doc.title}`,
        time: formatDate(doc.uploadedAt),
        badge: doc.category,
        badgeColor: "text-sky-400 font-bold",
        dateObj: new Date(doc.uploadedAt),
      });
    }

    // Map wealth snapshots
    for (const snap of snapshots.slice(0, 3)) {
      list.push({
        id: `snap-${snap.id}`,
        icon: Camera,
        color: "text-purple-400 bg-purple-500/10 border-purple-500/30",
        title: "Catatan Snapshot Kekayaan",
        time: formatDate(snap.period),
        badge: formatIDRCompact(Number(snap.netWorth)),
        badgeColor: "text-purple-400 font-bold",
        dateObj: new Date(snap.period),
      });
    }

    // Map health logs (timbangan & BMI)
    for (const log of healthLogs.slice(-3)) {
      list.push({
        id: `health-${log.id}`,
        icon: HeartPulse,
        color: "text-rose-400 bg-rose-500/10 border-rose-500/30",
        title: `Log Timbangan: ${log.weightKg} kg`,
        time: formatDate(log.loggedAt),
        badge: `${log.bmi} BMI`,
        badgeColor: "text-rose-400 font-bold",
        dateObj: new Date(log.loggedAt),
      });
    }

    // Sort by date descending
    return list.sort((a, b) => b.dateObj.getTime() - a.dateObj.getTime()).slice(0, 5);
  }, [txs, documents, snapshots, healthLogs]);

  return (
    <SectionPanel title="Recent Activity">
      {activities.length === 0 ? (
        <div className="py-8">
          <EmptyState
            icon={Activity}
            title="Belum ada aktivitas tercatat"
            description="Aktivitas transaksi instrumen, upload dokumen, dan snapshot kekayaan akan muncul di sini"
          />
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {activities.map((act) => {
            const Icon = act.icon;
            return (
              <div
                key={act.id}
                className="flex items-center justify-between rounded-xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-3 text-xs transition-colors hover:bg-[var(--glass-bg-hover)]"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-xl border ${act.color} shadow-sm`}
                  >
                    <Icon size={15} />
                  </div>
                  <div>
                    <p className="font-bold text-[var(--text-h)] line-clamp-1">{act.title}</p>
                    <p className="text-[10.5px] text-slate-400 font-medium">{act.time}</p>
                  </div>
                </div>
                <span className={`text-xs flex-shrink-0 ${act.badgeColor}`}>
                  {act.badge}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </SectionPanel>
  );
}
