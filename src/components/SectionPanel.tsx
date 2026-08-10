// src/components/SectionPanel.tsx
import React from "react";

interface SectionPanelProps {
  title?: string;
  badge?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export default function SectionPanel({
  title,
  badge,
  action,
  children,
  className = "",
}: SectionPanelProps) {
  return (
    <div className={`rounded-xl border border-[#2b2119] bg-[#1c1710] overflow-hidden ${className}`}>
      {(title || badge || action) && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 sm:px-5 pt-3.5 sm:pt-4 pb-2.5 sm:pb-3">
          <div className="flex items-center gap-2">
            {title && (
              <span className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider text-[#a89a8a]">
                {title}
              </span>
            )}
            {badge}
          </div>
          {action && <div className="flex items-center ml-auto max-w-full">{action}</div>}
        </div>
      )}
      <div className="px-3.5 sm:px-5 pb-3.5 sm:pb-5">{children}</div>
    </div>
  );
}
