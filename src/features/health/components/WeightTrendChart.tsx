// src/features/health/components/WeightTrendChart.tsx
import { AreaChart, Area, XAxis, YAxis, Tooltip as RechartTooltip, ResponsiveContainer } from "recharts";
import { Plus, TrendingDown, TrendingUp, Minus } from "lucide-react";
import SectionPanel from "@/components/SectionPanel";
import type { HealthLog } from "../types/health.types";
import { formatDate } from "@utils/format";

interface WeightTrendChartProps {
  logs: HealthLog[];
  onOpenLogModal: () => void;
}

export default function WeightTrendChart({ logs, onOpenLogModal }: WeightTrendChartProps) {
  const chartData = logs.map((l) => ({
    date: formatDate(l.loggedAt),
    weight: l.weightKg,
    bmi: l.bmi,
  }));

  // Delta calculation from last 2 logs
  let deltaValue: number | null = null;
  if (logs.length >= 2) {
    const latest = logs[logs.length - 1];
    const prev = logs[logs.length - 2];
    deltaValue = Math.round((latest.weightKg - prev.weightKg) * 10) / 10;
  }

  return (
    <SectionPanel
      title="Grafik Tren Berat Badan & BMI"
      action={
        <div className="flex items-center gap-3">
          {deltaValue !== null && (
            <span
              className={`flex items-center gap-1 text-[11px] font-semibold ${
                deltaValue === 0
                  ? "text-[#a89a8a]"
                  : deltaValue < 0
                  ? "text-[#5fae9d]"
                  : "text-[#e8a33d]"
              }`}
            >
              {deltaValue > 0 ? (
                <TrendingUp size={12} />
              ) : deltaValue < 0 ? (
                <TrendingDown size={12} />
              ) : (
                <Minus size={12} />
              )}
              {deltaValue > 0 ? `+${deltaValue}` : deltaValue} kg vs rekam lalu
            </span>
          )}

          <button
            onClick={onOpenLogModal}
            className="flex items-center gap-1 rounded-lg bg-[#e8a33d] px-3 py-1 text-xs font-semibold text-black transition-colors hover:bg-[#d4922c]"
          >
            <Plus size={13} /> Catat Timbangan
          </button>
        </div>
      }
    >
      <div className="h-48 w-full pt-2">
        {chartData.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-xs text-[#a89a8a]">
            <span>Belum ada riwayat timbangan.</span>
            <button
              onClick={onOpenLogModal}
              className="text-[#e8a33d] hover:underline"
            >
              Catat berat badan pertama Anda
            </button>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="weightGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="date"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#94a3b8", fontSize: 10 }}
              />
              <YAxis
                domain={["dataMin - 2", "dataMax + 2"]}
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#94a3b8", fontSize: 10 }}
              />
              <RechartTooltip
                cursor={{ stroke: "#38bdf8", strokeWidth: 1, strokeDasharray: "3 3" }}
                contentStyle={{
                  background: "rgba(15, 23, 42, 0.95)",
                  border: "1px solid rgba(255, 255, 255, 0.15)",
                  borderRadius: 12,
                  color: "#ffffff",
                  fontSize: 12,
                  backdropFilter: "blur(12px)",
                }}
                formatter={(val: any, name: any) => [
                  name === "weight" ? `${val} kg` : `${val} kg/m²`,
                  name === "weight" ? "Berat Badan" : "BMI",
                ]}
              />
              <Area
                type="monotone"
                dataKey="weight"
                stroke="#38bdf8"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#weightGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </SectionPanel>
  );
}
