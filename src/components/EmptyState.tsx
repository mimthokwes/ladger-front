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
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--glass-border)] bg-[var(--glass-bg)] text-slate-400 shadow-sm">
        <Icon size={24} strokeWidth={1.5} />
      </div>
      <div>
        <p className="text-sm font-bold text-[var(--text-h)]">{title}</p>
        {description && <p className="mt-1 text-xs text-slate-400 font-medium max-w-sm">{description}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}
