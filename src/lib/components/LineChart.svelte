<script lang="ts">
  import { onDestroy, onMount } from "svelte";
  import { settingsStore } from "$lib/stores/settings.svelte";
  import {
    Chart,
    LineController,
    LineElement,
    PointElement,
    LinearScale,
    CategoryScale,
    Tooltip,
    Filler,
  } from "chart.js";

  Chart.register(
    LineController,
    LineElement,
    PointElement,
    LinearScale,
    CategoryScale,
    Tooltip,
    Filler
  );

  interface Props {
    labels: string[];
    values: number[];
    label?: string;
    accentColor?: string;
    heightClass?: string;
  }

  let {
    labels,
    values,
    label = "Value",
    accentColor,
    heightClass = "h-64",
  }: Props = $props();

  const chartTheme = $derived(settingsStore.activeTheme.chart);
  const resolvedColor = $derived(accentColor ?? chartTheme.lineColor);
  const resolvedFill = $derived(accentColor ? `${accentColor}1f` : chartTheme.lineFill);

  let canvas: HTMLCanvasElement;
  let chart: Chart | null = null;

  function renderChart() {
    if (!canvas) return;
    if (chart) {
      chart.destroy();
    }

    const theme = chartTheme;

    chart = new Chart(canvas, {
      type: "line",
      data: {
        labels,
        datasets: [
          {
            label,
            data: values,
            borderColor: resolvedColor,
            backgroundColor: resolvedFill,
            borderWidth: 2,
            pointRadius: 3,
            pointHoverRadius: 5,
            pointBackgroundColor: resolvedColor,
            fill: true,
            tension: 0.25,
          },
        ],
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

  onMount(() => {
    renderChart();
  });

  $effect(() => {
    labels;
    values;
    chartTheme;
    resolvedColor;
    resolvedFill;
    if (canvas) renderChart();
  });

  onDestroy(() => {
    chart?.destroy();
  });
</script>

<div class="w-full {heightClass}">
  <canvas bind:this={canvas}></canvas>
</div>
