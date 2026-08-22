// src/features/wealth/components/ExpenseBreakdownTable.tsx
import { TrendingDown, TrendingUp } from "lucide-react";
import SectionPanel from "@/components/SectionPanel";
import { formatIDR } from "@utils/format";

interface ExpenseItem {
  name: string;
  monthly: number;
  pct: string;
  trend: "up" | "down" | "flat";
}

interface ExpenseBreakdownTableProps {
  expenses: ExpenseItem[];
}

export default function ExpenseBreakdownTable({ expenses }: ExpenseBreakdownTableProps) {
  return (
    <SectionPanel title="Expense Breakdown">
      <div data-lenis-prevent className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-[var(--glass-border)] pb-2.5 text-left text-[10px] uppercase font-bold tracking-wider text-slate-400">
              <th className="pb-2.5">Kategori</th>
              <th className="pb-2.5 text-right">Bulanan</th>
              <th className="pb-2.5 text-right">% Income</th>
              <th className="pb-2.5 text-right">Trend</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--glass-border)]/50">
            {expenses.map((exp, idx) => (
              <tr key={idx} className="hover:bg-[var(--glass-bg-hover)] transition-colors">
                <td className="py-2.5 font-bold text-[var(--text-h)]">{exp.name}</td>
                <td className="py-2.5 text-right font-black text-[var(--text-h)]">
                  {formatIDR(exp.monthly)}
                </td>
                <td className="py-2.5 text-right font-bold text-slate-400">{exp.pct}</td>
                <td className="py-2.5 text-right">
                  {exp.trend === "up" ? (
                    <span className="inline-flex items-center text-rose-400">
                      <TrendingUp size={14} />
                    </span>
                  ) : exp.trend === "down" ? (
                    <span className="inline-flex items-center text-emerald-400">
                      <TrendingDown size={14} />
                    </span>
                  ) : (
                    <span className="text-slate-500">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SectionPanel>
  );
}
