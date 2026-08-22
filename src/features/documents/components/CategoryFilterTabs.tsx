// src/features/documents/components/CategoryFilterTabs.tsx
import { Filter } from "lucide-react";
import type { DocumentCategory } from "@features/documents/types/documents.types";

export const DOCUMENT_CATEGORIES: { label: string; value: DocumentCategory | "ALL" }[] = [
  { label: "Semua", value: "ALL" },
  { label: "Finance", value: "FINANCIAL" },
  { label: "Personal", value: "PERSONAL" },
  { label: "Invest", value: "INVESTMENT" },
  { label: "Lainnya", value: "OTHER" },
];

interface CategoryFilterTabsProps {
  selectedCategory: DocumentCategory | "ALL";
  onSelectCategory: (cat: DocumentCategory | "ALL") => void;
}

export default function CategoryFilterTabs({
  selectedCategory,
  onSelectCategory,
}: CategoryFilterTabsProps) {
  return (
    <div data-lenis-prevent className="flex items-center gap-1.5 max-w-full overflow-x-auto pb-0.5 sm:pb-0">
      <Filter size={12} className="text-slate-400 flex-shrink-0 hidden xs:block" />
      <div data-lenis-prevent className="flex items-center gap-1 rounded-full border border-[var(--glass-border)] bg-[var(--glass-bg)] p-1 flex-nowrap overflow-x-auto">
        {DOCUMENT_CATEGORIES.map((cat) => (
          <button
            key={cat.value}
            onClick={() => onSelectCategory(cat.value)}
            className={`whitespace-nowrap rounded-full px-3 py-1 text-[10px] sm:text-xs font-bold transition-all flex-shrink-0 cursor-pointer ${
              selectedCategory === cat.value
                ? "liquid-glass-btn-primary text-white shadow-sm"
                : "text-slate-400 hover:text-[var(--text-h)]"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>
    </div>
  );
}
