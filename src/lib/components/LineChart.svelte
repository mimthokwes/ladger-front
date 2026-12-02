<script lang="ts">
  import { onDestroy, onMount } from "svelte";
  import { ACCENT_THEMES, settingsStore } from "$lib/stores/settings.svelte";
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

  const resolvedColor = $derived(accentColor ?? settingsStore.accentHex);
  const resolvedFill = $derived(
    accentColor ? "rgba(156, 248, 46, 0.08)" : ACCENT_THEMES[settingsStore.accentTheme].subtle
  );

  let canvas: HTMLCanvasElement;
  let chart: Chart | null = null;

  function renderChart() {
    if (!canvas) return;
    if (chart) {
      chart.destroy();
    }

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
            backgroundColor: "#1b1e25",
            borderColor: "rgba(236, 238, 242, 0.14)",
            borderWidth: 1,
            titleColor: "#eceef2",
            bodyColor: "#9ba3b0",
            padding: 10,
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: "#666f7d", font: { size: 11 } },
            border: { color: "rgba(236, 238, 242, 0.08)" },
          },
          y: {
            grid: { color: "rgba(236, 238, 242, 0.06)" },
            ticks: { color: "#666f7d", font: { size: 11 } },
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
