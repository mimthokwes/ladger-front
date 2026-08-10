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
      <Filter size={11} className="text-[#a89a8a] flex-shrink-0 hidden xs:block" />
      <div data-lenis-prevent className="flex items-center gap-0.5 sm:gap-1 rounded-lg border border-[#2b2119] bg-[#14100a] p-0.5 sm:p-1 flex-nowrap overflow-x-auto">
        {DOCUMENT_CATEGORIES.map((cat) => (
          <button
            key={cat.value}
            onClick={() => onSelectCategory(cat.value)}
            className={`whitespace-nowrap rounded-md px-1.5 sm:px-2.5 py-0.5 sm:py-1 text-[10px] sm:text-xs font-semibold transition-colors flex-shrink-0 ${
              selectedCategory === cat.value
                ? "bg-[#e8a33d] text-black"
                : "text-[#a89a8a] hover:text-[#f0c896]"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>
    </div>
  );
}
