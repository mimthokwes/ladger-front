// src/components/StatCard.tsx
import React from "react";

interface StatCardProps {
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  badge?: React.ReactNode;
  className?: string;
}

export default function StatCard({ label, value, sub, badge, className = "" }: StatCardProps) {
  return (
    <div
      className={`liquid-glass-card flex flex-col justify-between gap-2 p-3.5 sm:p-4 lg:p-5 transition-all duration-200 hover:scale-[1.01] ${className}`}
    >
      <div className="space-y-1">
        <span className="text-[9.5px] sm:text-[10.5px] font-semibold uppercase tracking-wider text-neutral-400 line-clamp-1">
          {label}
        </span>
        <div className="text-base sm:text-xl lg:text-2xl font-black text-[var(--text-h)] leading-tight truncate">
          {value}
        </div>
      </div>

      <div className="flex flex-col gap-1 pt-1">
        {badge && (
          <div className="flex items-center gap-1.5 overflow-hidden">
            {badge}
          </div>
        )}
        {sub && <span className="text-[10px] sm:text-xs text-neutral-400 line-clamp-1 leading-snug">{sub}</span>}
      </div>
    </div>
  );
}

