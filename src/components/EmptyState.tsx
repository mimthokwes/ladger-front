// src/components/EmptyState.tsx
import React from "react";
import type { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export default function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-14 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#2b2119] bg-[#14100a] text-[#a89a8a]">
        <Icon size={24} strokeWidth={1.5} />
      </div>
      <div>
        <p className="text-sm font-medium text-[#f0c896]">{title}</p>
        {description && <p className="mt-1 text-xs text-[#a89a8a]">{description}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}
