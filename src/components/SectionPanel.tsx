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
    <div className={`liquid-glass-panel rounded-2xl overflow-hidden ${className}`}>
      {(title || badge || action) && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 pt-3.5 sm:pt-4 pb-2.5 sm:pb-3 border-b border-[var(--glass-border)]/50">
          <div className="flex items-center gap-2">
            {title && (
              <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-[var(--accent)]">
                {title}
              </span>
            )}
            {badge}
          </div>
          {action && <div className="flex items-center ml-auto max-w-full">{action}</div>}
        </div>
      )}
      <div className="px-4 sm:px-5 py-3.5 sm:py-5">{children}</div>
    </div>
  );
}

