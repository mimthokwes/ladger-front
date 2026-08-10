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
            <tr className="border-b border-[#2b2119] pb-2 text-left text-[10px] uppercase tracking-wider text-[#a89a8a]">
              <th className="pb-2 font-normal">Kategori</th>
              <th className="pb-2 text-right font-normal">Bulanan</th>
              <th className="pb-2 text-right font-normal">% Income</th>
              <th className="pb-2 text-right font-normal">Trend</th>
            </tr>
          </thead>
          <tbody>
            {expenses.map((exp, idx) => (
              <tr key={idx} className="border-b border-[#2b2119]/40 last:border-0">
                <td className="py-2.5 text-[#f0c896]">{exp.name}</td>
                <td className="py-2.5 text-right font-medium text-[#f0c896]">
                  {formatIDR(exp.monthly)}
                </td>
                <td className="py-2.5 text-right text-[#a89a8a]">{exp.pct}</td>
                <td className="py-2.5 text-right">
                  {exp.trend === "up" ? (
                    <span className="inline-flex items-center text-[#c23417]">
                      <TrendingUp size={13} />
                    </span>
                  ) : exp.trend === "down" ? (
                    <span className="inline-flex items-center text-[#5fae9d]">
                      <TrendingDown size={13} />
                    </span>
                  ) : (
                    <span className="text-[#a89a8a]">—</span>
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
