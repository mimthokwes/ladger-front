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
          <div className="flex h-full items-center justify-center text-xs text-[#a89a8a]">
            Catat snapshot di menu Wealth untuk melihat grafik tren kekayaan
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} barCategoryGap="25%">
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#a89a8a", fontSize: 10 }}
              />
              <RechartTooltip
                cursor={{ fill: "transparent" }}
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
              <Bar dataKey="value" radius={[4, 4, 0, 0]} fill="#e8a33d" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </SectionPanel>
  );
}
