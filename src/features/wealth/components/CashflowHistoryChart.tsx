// src/features/wealth/components/CashflowHistoryChart.tsx
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as RechartTooltip,
  ResponsiveContainer,
} from "recharts";
import { Camera, Plus } from "lucide-react";
import SectionPanel from "@/components/SectionPanel";
import EmptyState from "@/components/EmptyState";
import { formatIDRCompact } from "@utils/format";

export interface CashflowChartItem {
  month: string;
  income: number;
  expense: number;
  netWorth?: number;
}

interface CashflowHistoryChartProps {
  data: CashflowChartItem[];
  onOpenAddSnapshot?: () => void;
}

export default function CashflowHistoryChart({
  data,
  onOpenAddSnapshot,
}: CashflowHistoryChartProps) {
  return (
    <SectionPanel
      title="Monthly Cashflow History"
      action={
        onOpenAddSnapshot && (
          <button
            onClick={onOpenAddSnapshot}
            className="flex items-center gap-1 text-[11px] font-medium text-[#e8a33d] transition-opacity hover:opacity-80"
          >
            <Plus size={12} /> Catat Snapshot
          </button>
        )
      }
    >
      {data.length === 0 ? (
        <div className="py-6">
          <EmptyState
            icon={Camera}
            title="Belum ada riwayat snapshot cashflow"
            description="Catat snapshot kekayaan bulanan untuk melacak riwayat aset dan liabilitas secara akurat dari waktu ke waktu"
            action={
              onOpenAddSnapshot && (
                <button
                  onClick={onOpenAddSnapshot}
                  className="mt-2 rounded-lg bg-[#e8a33d] px-3.5 py-1.5 text-xs font-semibold text-black"
                >
                  Catat Snapshot Pertama
                </button>
              )
            }
          />
        </div>
      ) : (
        <>
          <div className="mb-3 flex items-center justify-end gap-4 text-xs">
            <span className="flex items-center gap-1.5 font-bold text-sky-400">
              <span className="h-2.5 w-2.5 rounded-full bg-sky-400" /> Total Aset
            </span>
            <span className="flex items-center gap-1.5 font-bold text-rose-400">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400" /> Total Liabilitas
            </span>
          </div>
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={data} barCategoryGap="25%">
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#94a3b8", fontSize: 11 }}
              />
              <YAxis hide />
              <RechartTooltip
                cursor={{ fill: "rgba(255,255,255,0.05)" }}
                contentStyle={{
                  background: "rgba(15, 23, 42, 0.95)",
                  border: "1px solid rgba(255, 255, 255, 0.15)",
                  borderRadius: 12,
                  color: "#ffffff",
                  fontSize: 12,
                  backdropFilter: "blur(12px)",
                }}
                formatter={(v: any, name: any) => [
                  typeof v === "number" ? formatIDRCompact(v) : "Rp —",
                  name || "Nominal",
                ]}
              />
              <Bar name="Total Aset" dataKey="income" radius={[6, 6, 0, 0]} fill="#38bdf8" />
              <Bar name="Total Liabilitas" dataKey="expense" radius={[6, 6, 0, 0]} fill="#f43f5e" />
            </BarChart>
          </ResponsiveContainer>
        </>
      )}
    </SectionPanel>
  );
}
