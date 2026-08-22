// src/features/investment/components/PortfolioPerformanceChart.tsx
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip as RechartTooltip,
  ResponsiveContainer,
} from "recharts";
import { TrendingUp } from "lucide-react";
import SectionPanel from "@/components/SectionPanel";
import { formatIDRCompact } from "@utils/format";

export interface PerformancePoint {
  month: string;
  value: number;
}

interface PortfolioPerformanceChartProps {
  data: PerformancePoint[];
  currentValue?: number;
}

export default function PortfolioPerformanceChart({
  data,
  currentValue,
}: PortfolioPerformanceChartProps) {
  return (
    <SectionPanel
      title="Portfolio Trend"
      action={
        currentValue !== undefined && currentValue > 0 && (
          <span className="flex items-center gap-1 text-[11px] font-bold text-sky-400">
            <TrendingUp size={13} /> {formatIDRCompact(currentValue)} saat ini
          </span>
        )
      }
    >
      <div className="h-32 w-full pt-1">
        {data.length === 0 ? (
          <div className="flex h-full items-center justify-center text-xs text-slate-400">
            Tambahkan aset investasi untuk melihat grafik pergerakan portofolio
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 5, right: 5, left: 5, bottom: 0 }}>
              <defs>
                <linearGradient id="cyanGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#94a3b8", fontSize: 10 }}
              />
              <YAxis hide domain={["auto", "auto"]} />
              <RechartTooltip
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
                  "Portfolio Value",
                ]}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#38bdf8"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#cyanGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </SectionPanel>
  );
}
