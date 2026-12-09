<script lang="ts">
  import { onDestroy, onMount } from "svelte";
  import { settingsStore } from "$lib/stores/settings.svelte";
  import {
    Chart,
    BarController,
    BarElement,
    LinearScale,
    CategoryScale,
    Tooltip,
  } from "chart.js";

  Chart.register(BarController, BarElement, LinearScale, CategoryScale, Tooltip);

  export interface BarSeries {
    label: string;
    values: number[];
    color?: string;
  }

  interface Props {
    labels: string[];
    series: BarSeries[];
    heightClass?: string;
  }

  let { labels, series, heightClass = "h-56" }: Props = $props();

  const chartTheme = $derived(settingsStore.activeTheme.chart);

  let canvas: HTMLCanvasElement;
  let chart: Chart | null = null;

  function renderChart() {
    if (!canvas) return;
    if (chart) chart.destroy();

    const theme = chartTheme;

    chart = new Chart(canvas, {
      type: "bar",
      data: {
        labels,
        datasets: series.map((s, idx) => ({
          label: s.label,
          data: s.values,
          backgroundColor: s.color ?? (idx === 0 ? theme.barPrimary : theme.barMuted),
          borderRadius: 6,
          barPercentage: 0.7,
          categoryPercentage: 0.72,
        })),
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: theme.tooltipBg,
            borderColor: theme.tooltipBorder,
            borderWidth: 1,
            titleColor: theme.tooltipTitle,
            bodyColor: theme.tooltipBody,
            padding: 10,
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: theme.tickColor, font: { size: 11 } },
            border: { color: theme.axisBorder },
          },
          y: {
            grid: { color: theme.gridColor },
            ticks: { color: theme.tickColor, font: { size: 11 } },
            border: { display: false },
          },
        },
      },
    });
  }

  onMount(() => renderChart());

  $effect(() => {
    labels;
    series;
    chartTheme;
    renderChart();
  });

  onDestroy(() => {
    if (chart) chart.destroy();
  });
</script>

<div class="w-full {heightClass}">
  <canvas bind:this={canvas}></canvas>
</div>
