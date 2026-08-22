// src/features/currency/components/PriceCheckerSection.tsx
import SectionPanel from "@/components/SectionPanel";
import StockSearchWidget from "./StockSearchWidget";
import CryptoQuoteWidget from "./CryptoQuoteWidget";

export default function PriceCheckerSection() {
  return (
    <SectionPanel
      title="Live Market Price Checker"
    >
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <StockSearchWidget />
        <CryptoQuoteWidget />
      </div>
    </SectionPanel>
  );
}
