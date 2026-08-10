// src/features/investment/components/InstrumentAllocationChart.tsx
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { PieChart as PieIcon } from "lucide-react";
import SectionPanel from "@/components/SectionPanel";
import EmptyState from "@/components/EmptyState";
import { formatIDRCompact } from "@utils/format";

const INSTRUMENT_COLORS = [
  "#e8a33d",
  "#5fae9d",
  "#60a5fa",
  "#a78bfa",
  "#f43f5e",
  "#10b981",
  "#3b82f6",
  "#f59e0b",
];

export interface InstrumentAllocationItem {
  symbol: string;
  name: string;
  type: string;
  value: number;
}

interface InstrumentAllocationChartProps {
  data: InstrumentAllocationItem[];
  totalValue: number;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: InstrumentAllocationItem }>;
  total: number;
}

function CustomPieTooltip({ active, payload, total }: CustomTooltipProps) {
  if (active && payload && payload.length) {
    const item = payload[0].payload;
    const pct = total > 0 ? ((item.value / total) * 100).toFixed(1) : "0";
    return (
      <div className="relative z-50 rounded-xl border border-[#e8a33d]/40 bg-[#1c1710] px-3 py-1.5 shadow-2xl text-xs backdrop-blur-md">
        <p className="font-bold text-[#f0c896]">
          {item.symbol} {item.name ? `· ${item.name}` : ""}
        </p>
        <p className="text-[11px] font-semibold text-[#e8a33d]">{pct}%</p>
      </div>
    );
  }
  return null;
}

export default function InstrumentAllocationChart({
  data,
  totalValue,
}: InstrumentAllocationChartProps) {
  const filteredData = data.filter((d) => d.value > 0);
  const totalSum = filteredData.reduce((s, i) => s + i.value, 0) || totalValue;

  return (
    <SectionPanel title="Instrument Allocation">
      {filteredData.length === 0 || totalValue === 0 ? (
        <div className="py-8">
          <EmptyState
            icon={PieIcon}
            title="Belum ada alokasi instrumen"
            description="Tambahkan transaksi posisi untuk melihat pembagian portofolio per instrumen"
          />
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row items-center justify-around gap-4 py-2">
          {/* Clean Donut Chart with Hover Tooltip */}
          <div className="relative h-48 w-48 flex-shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Tooltip
                  content={<CustomPieTooltip total={totalSum} />}
                  wrapperStyle={{ zIndex: 1000, pointerEvents: "none" }}
                  allowEscapeViewBox={{ x: true, y: true }}
                />
                <Pie
                  data={filteredData}
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={76}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {filteredData.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={INSTRUMENT_COLORS[index % INSTRUMENT_COLORS.length]}
                      stroke="#1c1710"
                      strokeWidth={2}
                      className="cursor-pointer transition-opacity hover:opacity-80"
                    />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            {/* Center Total Text */}
            <div className="pointer-events-none absolute inset-0 z-0 flex flex-col items-center justify-center text-center">
              <span className="text-xs font-bold text-[#f0c896]">
                {formatIDRCompact(totalValue)}
              </span>
              <span className="text-[9px] uppercase tracking-wider text-[#a89a8a]">Portofolio</span>
            </div>
          </div>

          {/* Allocation Legend List with High-Contrast Percentage Badges */}
          <div data-lenis-prevent className="flex w-full flex-col gap-2 max-h-[240px] overflow-y-auto pr-1">
            {filteredData.map((item, idx) => {
              const pct = totalSum > 0 ? ((item.value / totalSum) * 100).toFixed(1) : "0";
              return (
                <div
                  key={item.symbol}
                  className="flex items-center justify-between rounded-lg border border-[#2b2119]/40 bg-[#14100a] px-2.5 py-2 text-xs transition-colors hover:border-[#2b2119]"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full flex-shrink-0"
                      style={{
                        backgroundColor: INSTRUMENT_COLORS[idx % INSTRUMENT_COLORS.length],
                      }}
                    />
                    <div>
                      <p className="font-bold text-[#f0c896] leading-none">{item.symbol}</p>
                      <p className="text-[10px] text-[#a89a8a] truncate max-w-[110px]">
                        {item.name}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-[#f0c896] text-xs">
                      {formatIDRCompact(item.value)}
                    </span>
                    <span className="rounded-md border border-[#e8a33d]/30 bg-[#e8a33d]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#e8a33d]">
                      {pct}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </SectionPanel>
  );
}
