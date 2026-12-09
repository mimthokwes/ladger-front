<script lang="ts">
  import { settingsStore } from "$lib/stores/settings.svelte";

  export interface DonutSlice {
    label: string;
    value: number;
    color?: string;
  }

  interface Props {
    slices: DonutSlice[];
    centerLabel?: string;
    centerValue?: string;
  }

  let { slices, centerLabel = "Total", centerValue = "" }: Props = $props();

  let hoveredIdx = $state<number | null>(null);

  const palette = $derived([
    settingsStore.activeTheme.chart.donutPrimary,
    settingsStore.activeTheme.vars["--chart-blue"],
    settingsStore.activeTheme.vars["--chart-purple"],
    settingsStore.activeTheme.vars["--positive"],
    settingsStore.activeTheme.vars["--warning"],
    settingsStore.activeTheme.vars["--chart-red"],
  ]);

  const coloredSlices = $derived.by(() =>
    slices
      .filter((s) => s.value > 0)
      .map((s, idx) => ({
        ...s,
        color:
          s.color ??
          (s.label.toLowerCase().includes("other") || s.label.toLowerCase().includes("lain")
            ? settingsStore.activeTheme.chart.othersSlice
            : palette[idx % palette.length]),
      }))
  );

  const total = $derived(coloredSlices.reduce((acc, s) => acc + Math.max(0, s.value), 0));

  const SVG_SIZE = 160;
  const CX = 80;
  const CY = 80;
  const RADIUS = 64;
  const STROKE_WIDTH = 12;
  const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

  const centerValueSizeClass = $derived.by(() => {
    const len = centerValue.length;
    if (len > 16) return "text-[10px]";
    if (len > 12) return "text-[11px]";
    if (len > 8) return "text-xs";
    return "text-sm";
  });

  interface SegmentArc {
    label: string;
    value: number;
    pct: number;
    color: string;
    dashArray: string;
    dashOffset: number;
  }

  const segments = $derived.by<SegmentArc[]>(() => {
    if (total <= 0 || coloredSlices.length === 0) return [];

    // With stroke-linecap="round", each cap extends STROKE_WIDTH / 2 past the arc end.
    // Reserve cap + visual gap so adjacent rounded segments never touch or overlap.
    const capGapPx = coloredSlices.length > 1 ? STROKE_WIDTH + 6 : 0;
    let cumulativePx = 0;

    return coloredSlices.map((s) => {
      const pct = (s.value / total) * 100;
      const rawLen = (s.value / total) * CIRCUMFERENCE;
      const visibleLen = Math.max(4, rawLen - capGapPx);
      const offset = -cumulativePx - capGapPx / 2;
      cumulativePx += rawLen;

      return {
        label: s.label,
        value: s.value,
        pct,
        color: s.color,
        dashArray: `${visibleLen} ${CIRCUMFERENCE - visibleLen}`,
        dashOffset: offset,
      };
    });
  });
</script>

<div class="flex flex-col gap-5 sm:flex-row sm:items-center">
  <div class="relative mx-auto h-44 w-44 shrink-0 sm:mx-0">
    <svg viewBox="0 0 {SVG_SIZE} {SVG_SIZE}" class="h-full w-full -rotate-90 overflow-visible">
      <!-- Subtle inner ring border matching FigCraft -->
      <circle
        cx={CX}
        cy={CY}
        r={RADIUS - STROKE_WIDTH / 2 - 6}
        fill="none"
        stroke="var(--border-hairline)"
        stroke-width="1"
      />

      {#if segments.length === 0}
        <circle
          cx={CX}
          cy={CY}
          r={RADIUS}
          fill="none"
          stroke="var(--border-hairline)"
          stroke-width={STROKE_WIDTH}
        />
      {:else}
        {#each segments as seg, idx}
          <!-- svelte-ignore a11y_no_static_element_interactions -->
          <circle
            cx={CX}
            cy={CY}
            r={RADIUS}
            fill="none"
            stroke={seg.color}
            stroke-width={hoveredIdx === idx ? STROKE_WIDTH + 2 : STROKE_WIDTH}
            stroke-linecap="round"
            stroke-dasharray={seg.dashArray}
            stroke-dashoffset={seg.dashOffset}
            class="cursor-pointer transition-all duration-150"
            style:opacity={hoveredIdx !== null && hoveredIdx !== idx ? 0.45 : 1}
            onmouseenter={() => (hoveredIdx = idx)}
            onmouseleave={() => (hoveredIdx = null)}
          />
        {/each}
      {/if}
    </svg>

    <div class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
      {#if hoveredIdx !== null && segments[hoveredIdx]}
        <span class="text-[10px] font-medium text-[var(--text-muted)] truncate max-w-[92px]">
          {segments[hoveredIdx].label}
        </span>
        <span class="text-sm font-bold tabular-nums text-[var(--text-primary)]">
          {segments[hoveredIdx].pct.toFixed(1)}%
        </span>
      {:else if centerValue}
        <span class="text-[11px] text-[var(--text-muted)]">{centerLabel}</span>
        <span
          class="mt-0.5 max-w-[104px] truncate font-bold leading-tight tabular-nums text-[var(--text-primary)] {centerValueSizeClass}"
          title={centerValue}
        >
          {centerValue}
        </span>
      {/if}
    </div>
  </div>

  <div class="min-w-0 flex-1 space-y-2.5">
    {#each coloredSlices as slice, idx}
      {@const pct = total > 0 ? ((slice.value / total) * 100).toFixed(1) : "0.0"}
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <div
        class="flex items-center justify-between gap-2 rounded-md px-1.5 py-0.5 text-xs transition-colors"
        class:bg-[var(--bg-hover)]={hoveredIdx === idx}
        onmouseenter={() => (hoveredIdx = idx)}
        onmouseleave={() => (hoveredIdx = null)}
      >
        <div class="flex min-w-0 items-center gap-2.5">
          <span class="h-2.5 w-2.5 shrink-0 rounded-full" style="background-color: {slice.color}"></span>
          <span class="truncate text-[var(--text-secondary)]">{slice.label}</span>
        </div>
        <span class="shrink-0 font-semibold tabular-nums text-[var(--text-primary)]">{pct}%</span>
      </div>
    {/each}
  </div>
</div>
