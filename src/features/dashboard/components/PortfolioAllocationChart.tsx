// src/features/dashboard/components/PortfolioAllocationChart.tsx
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { PieChart as PieIcon } from "lucide-react";
import SectionPanel from "@/components/SectionPanel";
import EmptyState from "@/components/EmptyState";
import { formatIDRCompact } from "@utils/format";

const ALLOCATION_COLORS = ["#38bdf8", "#818cf8", "#34d399", "#c084fc", "#f43f5e"];

export interface AllocationItem {
  name: string;
  value: number;
}

interface PortfolioAllocationChartProps {
  data: AllocationItem[];
  totalValue: number;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: AllocationItem }>;
  total: number;
}

function CustomDashboardPieTooltip({ active, payload, total }: CustomTooltipProps) {
  if (active && payload && payload.length) {
    const item = payload[0].payload;
    const pct = total > 0 ? ((item.value / total) * 100).toFixed(1) : "0";
    return (
      <div className="relative z-50 rounded-2xl border border-[var(--glass-border)] bg-slate-900/90 px-3.5 py-2 shadow-2xl text-xs backdrop-blur-md">
        <p className="font-bold text-[var(--text-h)]">{item.name}</p>
        <p className="text-[11px] font-black text-sky-400 mt-0.5">{pct}%</p>
      </div>
    );
  }
  return null;
}

export default function PortfolioAllocationChart({
  data,
  totalValue,
}: PortfolioAllocationChartProps) {
  const filteredData = data.filter((d) => d.value > 0);
  const totalSum = filteredData.reduce((s, i) => s + i.value, 0) || totalValue;

  return (
    <SectionPanel title="Portfolio Allocation">
      {filteredData.length === 0 || totalValue === 0 ? (
        <div className="py-8">
          <EmptyState
            icon={PieIcon}
            title="Belum ada alokasi aset"
            description="Tambahkan kategori aset di menu Wealth untuk melihat proporsi alokasi"
          />
        </div>
      ) : (
        <div className="relative flex flex-col items-center justify-center py-2">
          <div className="relative h-48 w-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Tooltip
                  content={<CustomDashboardPieTooltip total={totalSum} />}
                  wrapperStyle={{ zIndex: 1000, pointerEvents: "none" }}
                  allowEscapeViewBox={{ x: true, y: true }}
                />
                <Pie
                  data={filteredData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {filteredData.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={ALLOCATION_COLORS[index % ALLOCATION_COLORS.length]}
                      stroke="rgba(255,255,255,0.15)"
                      strokeWidth={1.5}
                      className="cursor-pointer transition-opacity hover:opacity-80"
                    />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            {/* Center Total Text */}
            <div className="pointer-events-none absolute inset-0 z-0 flex flex-col items-center justify-center text-center">
              <span className="text-sm font-black text-[var(--text-h)]">
                {formatIDRCompact(totalValue)}
              </span>
              <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Total Aset</span>
            </div>
          </div>

          {/* Allocation Legend with Prominent Badges */}
          <div data-lenis-prevent className="mt-4 flex w-full flex-col gap-2 max-h-[160px] overflow-y-auto pr-1">
            {filteredData.map((item, idx) => {
              const pct = totalSum > 0 ? ((item.value / totalSum) * 100).toFixed(1) : "0";
              return (
                <div key={idx} className="flex items-center justify-between rounded-xl border border-[var(--glass-border)] bg-[var(--glass-bg)] px-3 py-2 text-xs shadow-sm">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-2.5 w-2.5 rounded-full flex-shrink-0"
                      style={{
                        backgroundColor: ALLOCATION_COLORS[idx % ALLOCATION_COLORS.length],
                      }}
                    />
                    <span className="font-bold text-[var(--text-h)]">{item.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[var(--text-h)]">
                      {formatIDRCompact(item.value)}
                    </span>
                    <span className="rounded-md border border-sky-500/30 bg-sky-500/15 px-2 py-0.5 text-[10px] font-black text-sky-400">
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
