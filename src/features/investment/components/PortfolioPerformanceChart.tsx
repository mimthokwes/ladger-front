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
          <span className="flex items-center gap-1 text-[11px] font-semibold text-[#e8a33d]">
            <TrendingUp size={12} /> {formatIDRCompact(currentValue)} saat ini
          </span>
        )
      }
    >
      <div className="h-32 w-full pt-1">
        {data.length === 0 ? (
          <div className="flex h-full items-center justify-center text-xs text-[#a89a8a]">
            Tambahkan aset investasi untuk melihat grafik pergerakan portofolio
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 5, right: 5, left: 5, bottom: 0 }}>
              <defs>
                <linearGradient id="amberGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#e8a33d" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#e8a33d" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#a89a8a", fontSize: 10 }}
              />
              <YAxis hide domain={["auto", "auto"]} />
              <RechartTooltip
                contentStyle={{
                  background: "#1c1710",
                  border: "1px solid #2b2119",
                  borderRadius: 8,
                  color: "#f0c896",
                  fontSize: 11,
                }}
                formatter={(v: number | string | undefined) =>
                  typeof v === "number" ? formatIDRCompact(v) : "—"
                }
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#e8a33d"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#amberGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </SectionPanel>
  );
}
