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
      className={`flex flex-col justify-between gap-1.5 sm:gap-2.5 rounded-xl border border-[#2b2119] bg-[#1c1710] p-3 sm:p-4 lg:p-5 transition-colors hover:border-[#2b2119]/80 ${className}`}
    >
      <div className="space-y-1">
        <span className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider text-[#a89a8a] line-clamp-1">
          {label}
        </span>
        <div className="text-sm sm:text-xl lg:text-2xl font-bold text-[#f0c896] leading-tight truncate">
          {value}
        </div>
      </div>

      <div className="flex flex-col gap-1 pt-0.5">
        {badge && (
          <div className="flex items-center gap-1.5 overflow-hidden">
            {badge}
          </div>
        )}
        {sub && <span className="text-[10px] sm:text-xs text-[#a89a8a] line-clamp-1 leading-snug">{sub}</span>}
      </div>
    </div>
  );
}
