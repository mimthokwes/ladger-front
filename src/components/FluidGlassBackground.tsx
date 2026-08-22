// src/components/FluidGlassBackground.tsx
import { memo } from "react";

/**
 * FluidGlassBackground renders vibrant, continuously floating & morphing
 * fluid mesh orbs / silk liquid ribbons behind all surfaces.
 * When physical liquid glass components overlay it, the backdrop-blur & refraction
 * create the realistic "ReactBits Fluid Glass" distortion effect.
 */
function FluidGlassBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none">
      {/* Dynamic Base Gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900/60 via-[var(--bg)] to-[var(--bg)] opacity-95" />

      {/* ── Animated Floating Fluid Orbs (Hardware Accelerated) ── */}
      {/* Orb 1: Electric Cyan / Sapphire Ribbon */}
      <div
        className="absolute -top-24 -left-24 h-[550px] w-[550px] rounded-full bg-gradient-to-tr from-cyan-400/35 via-sky-500/25 to-blue-600/20 blur-[100px] animate-fluid-orb-1"
        style={{ transform: "translateZ(0)" }}
      />

      {/* Orb 2: Deep Violet / Purple Silk Wave */}
      <div
        className="absolute top-1/4 -right-32 h-[600px] w-[600px] rounded-full bg-gradient-to-bl from-purple-500/30 via-indigo-600/25 to-pink-500/15 blur-[120px] animate-fluid-orb-2"
        style={{ transform: "translateZ(0)" }}
      />

      {/* Orb 3: Emerald Mint / Aurora Splash */}
      <div
        className="absolute -bottom-32 left-1/3 h-[520px] w-[520px] rounded-full bg-gradient-to-r from-emerald-400/25 via-teal-500/20 to-cyan-600/15 blur-[110px] animate-fluid-orb-3"
        style={{ transform: "translateZ(0)" }}
      />

      {/* Orb 4: Ruby / Coral Specular Flare */}
      <div
        className="absolute top-2/3 -left-20 h-[480px] w-[480px] rounded-full bg-gradient-to-tr from-rose-500/20 via-pink-600/15 to-purple-500/10 blur-[105px] animate-fluid-orb-4"
        style={{ transform: "translateZ(0)" }}
      />

      {/* Center Ambient Pulsing Mesh Light */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[750px] w-[950px] rounded-full bg-gradient-to-r from-sky-400/10 via-indigo-500/10 to-teal-400/10 blur-[140px] animate-fluid-pulse"
        style={{ transform: "translateZ(0)" }}
      />
    </div>
  );
}

export default memo(FluidGlassBackground);
