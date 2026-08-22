// src/pages/LandingPages.tsx
import { ReactLenis } from "lenis/react";
import LandingHeader from "@features/landing/components/LandingHeader";
import LandingHeroSection from "@features/landing/components/LandingHeroSection";
import LandingLiveSearchSection from "@features/landing/components/LandingLiveSearchSection";
import LandingFeaturesSection from "@features/landing/components/LandingFeaturesSection";
import LandingSecuritySection from "@features/landing/components/LandingSecuritySection";
import LandingModulesExplorer from "@features/landing/components/LandingModulesExplorer";
import LandingCtaSection from "@features/landing/components/LandingCtaSection";
import LandingFooter from "@features/landing/components/LandingFooter";

export default function LandingPages() {
  return (
    <ReactLenis
      root
      options={{
        lerp: 0.09,
        duration: 1.2,
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 1.5,
      }}
    >
      <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] selection:bg-[var(--accent)]/30 selection:text-[var(--text-h)]">
        {/* 1. Liquid Glass Sticky Navbar */}
        <LandingHeader />

        {/* 2. Hero Section with Ambient Silk Aurora Glow & Streaming Live Ticker */}
        <LandingHeroSection />

        {/* 3. Interactive Live Stock & Crypto Market Search */}
        <LandingLiveSearchSection />

        {/* 4. Core Ecosystem Features (4 Pillars) */}
        <LandingFeaturesSection />

        {/* 5. Zero-Compromise Security & Architecture Deep Dive */}
        <LandingSecuritySection />

        {/* 6. Interactive User Module Explorer */}
        <LandingModulesExplorer />

        {/* 7. Final Call to Action */}
        <LandingCtaSection />

        {/* 8. App Footer */}
        <LandingFooter />
      </div>
    </ReactLenis>
  );
}
