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
          <div className="mb-4 flex items-center justify-end gap-4 text-xs text-[#a89a8a]">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#5fae9d]" /> Total Aset
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#c23417]" /> Total Liabilitas
            </span>
          </div>
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={data} barCategoryGap="25%">
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#a89a8a", fontSize: 11 }}
              />
              <YAxis hide />
              <RechartTooltip
                cursor={{ fill: "transparent" }}
                contentStyle={{
                  background: "#1c1710",
                  border: "1px solid #2b2119",
                  borderRadius: 8,
                  color: "#f0c896",
                  fontSize: 12,
                }}
                formatter={(v: number | string | undefined) =>
                  typeof v === "number" ? formatIDRCompact(v) : "Rp —"
                }
              />
              <Bar name="Total Aset" dataKey="income" radius={[4, 4, 0, 0]} fill="#5fae9d" />
              <Bar name="Total Liabilitas" dataKey="expense" radius={[4, 4, 0, 0]} fill="#c23417" />
            </BarChart>
          </ResponsiveContainer>
        </>
      )}
    </SectionPanel>
  );
}
