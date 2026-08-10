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
      {/* Clean Top Utility Bar */}
      <div className="flex items-center justify-between gap-4 border-b border-[#2b2119]/50 pb-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#f0c896]">{title}</h1>
          {subtitle && <p className="text-xs text-[#a89a8a] mt-0.5">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-3">
          {action}

          {timeStr && (
            <div className="hidden sm:flex items-center gap-1.5 rounded-lg border border-[#2b2119] bg-[#14100a] px-3 py-1.5 text-xs text-[#a89a8a]">
              <span>{timeStr}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
