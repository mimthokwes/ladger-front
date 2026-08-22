// src/components/PageHeader.tsx
import React, { useState, useEffect } from "react";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}

export default function PageHeader({
  title,
  subtitle,
  action,
}: PageHeaderProps) {
  const [timeStr, setTimeStr] = useState<string>("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const options: Intl.DateTimeFormatOptions = {
        weekday: "short",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      };
      setTimeStr(new Intl.DateTimeFormat("id-ID", options).format(now));
    };
    updateTime();
    const timer = setInterval(updateTime, 1000 * 60);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex flex-col gap-4">
      {/* Clean Top Utility Bar with Glass Accent */}
      <div className="flex items-center justify-between gap-4 border-b border-[var(--glass-border)] pb-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-[var(--text-h)]">{title}</h1>
          {subtitle && <p className="text-xs text-neutral-400 mt-0.5">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-3">
          {action}

          {timeStr && (
            <div className="hidden sm:flex items-center gap-1.5 rounded-xl border border-[var(--glass-border)] bg-[var(--glass-bg)] px-3.5 py-1.5 text-xs font-medium text-[var(--accent)] shadow-sm backdrop-blur-md">
              <span>{timeStr}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

