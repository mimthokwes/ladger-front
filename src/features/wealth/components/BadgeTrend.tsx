// src/features/wealth/components/BadgeTrend.tsx
import { ArrowUpRight, ArrowDownRight } from "lucide-react";

interface BadgeTrendProps {
  value: number;
}

export default function BadgeTrend({ value }: BadgeTrendProps) {
  const positive = value >= 0;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium ${
        positive
          ? "bg-[rgba(95,174,157,0.15)] text-[#5fae9d]"
          : "bg-[rgba(194,52,23,0.15)] text-[#c23417]"
      }`}
    >
      {positive ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />}
      {positive ? "+" : ""}
      {value.toFixed(1)}%
    </span>
  );
}
