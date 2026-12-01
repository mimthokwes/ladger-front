<script lang="ts">
  import { onDestroy, onMount } from "svelte";
  import {
    Chart,
    DoughnutController,
    ArcElement,
    Tooltip,
  } from "chart.js";

  Chart.register(DoughnutController, ArcElement, Tooltip);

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

  // 5-color palette: Blue, Lime, Purple, Red, White (for Others)
  const DEFAULT_COLORS = ["#38bdf8", "#9cf82e", "#a78bfa", "#f87171", "#f4f6f5"];

  let { slices, centerLabel = "Total", centerValue = "" }: Props = $props();

  let canvas: HTMLCanvasElement;
  let chart: Chart | null = null;

  const coloredSlices = $derived.by(() =>
    slices.map((s, idx) => ({
      ...s,
      color: s.color ?? (s.label.toLowerCase().includes("other") || s.label.toLowerCase().includes("lain")
        ? "#f4f6f5"
        : DEFAULT_COLORS[idx % DEFAULT_COLORS.length]),
    }))
  );

  const total = $derived(coloredSlices.reduce((acc, s) => acc + Math.max(0, s.value), 0));

  function renderChart() {
    if (!canvas) return;
    if (chart) chart.destroy();

    chart = new Chart(canvas, {
      type: "doughnut",
      data: {
        labels: coloredSlices.map((s) => s.label),
        datasets: [
          {
            data: coloredSlices.map((s) => Math.max(0, s.value)),
            backgroundColor: coloredSlices.map((s) => s.color),
            borderColor: "#131618",
            borderWidth: 2,
            hoverOffset: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "72%",
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "#1a1e20",
            borderColor: "#24292b",
            borderWidth: 1,
            titleColor: "#f4f6f5",
            bodyColor: "#949c9e",
            padding: 10,
          },
        },
      },
    });
  }

  onMount(() => renderChart());

  $effect(() => {
    coloredSlices;
    renderChart();
  });

  onDestroy(() => {
    if (chart) chart.destroy();
  });
</script>

<div class="flex flex-col gap-4 sm:flex-row sm:items-center">
  <div class="relative mx-auto h-36 w-36 shrink-0 sm:mx-0">
    <canvas bind:this={canvas}></canvas>
    {#if centerValue}
      <div class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
        <span class="text-xs font-semibold tabular-nums text-[var(--text-primary)]">{centerValue}</span>
        <span class="text-[10px] text-[var(--text-muted)]">{centerLabel}</span>
      </div>
    {/if}
  </div>

  <div class="min-w-0 flex-1 space-y-2">
    {#each coloredSlices as slice}
      {@const pct = total > 0 ? ((slice.value / total) * 100).toFixed(1) : "0.0"}
      <div class="flex items-center justify-between gap-2 text-xs">
        <div class="flex min-w-0 items-center gap-2">
          <span class="h-2 w-2 shrink-0 rounded-full" style="background-color: {slice.color}"></span>
          <span class="truncate text-[var(--text-secondary)]">{slice.label}</span>
        </div>
        <span class="shrink-0 font-medium tabular-nums text-[var(--text-primary)]">{pct}%</span>
      </div>
    {/each}
  </div>
</div>
