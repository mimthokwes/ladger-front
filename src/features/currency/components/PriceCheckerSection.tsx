// src/features/currency/components/PriceCheckerSection.tsx
import SectionPanel from "@/components/SectionPanel";
import StockSearchWidget from "./StockSearchWidget";
import CryptoQuoteWidget from "./CryptoQuoteWidget";

export default function PriceCheckerSection() {
  return (
    <SectionPanel
      title="Live Market Price Checker"
      className="border-[#e8a33d]/20 bg-gradient-to-b from-[#1c1710] to-[#14100a]"
    >
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <StockSearchWidget />
        <CryptoQuoteWidget />
      </div>
    </SectionPanel>
  );
}
