// src/features/dashboard/components/NetWorthTrendChart.tsx
import { BarChart, Bar, XAxis, Tooltip as RechartTooltip, ResponsiveContainer } from "recharts";
import SectionPanel from "@/components/SectionPanel";
import { formatIDRCompact } from "@utils/format";

export interface TrendPoint {
  month: string;
  value: number;
}

interface NetWorthTrendChartProps {
  data: TrendPoint[];
}

export default function NetWorthTrendChart({ data }: NetWorthTrendChartProps) {
  return (
    <SectionPanel title="Net Worth Trend">
      <div className="h-40 w-full pt-2">
        {data.length === 0 ? (
          <div className="flex h-full items-center justify-center text-xs text-slate-400">
            Catat snapshot di menu Wealth untuk melihat grafik tren kekayaan
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} barCategoryGap="25%">
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#94a3b8", fontSize: 10 }}
              />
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
                formatter={(v: any) => [
                  typeof v === "number" ? formatIDRCompact(v) : "—",
                  "Net Worth",
                ]}
              />
              <Bar dataKey="value" radius={[6, 6, 0, 0]} fill="#38bdf8" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </SectionPanel>
  );
}
