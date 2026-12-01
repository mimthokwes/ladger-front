<script lang="ts">
  import { onDestroy, onMount } from "svelte";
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

  let canvas: HTMLCanvasElement;
  let chart: Chart | null = null;

  function renderChart() {
    if (!canvas) return;
    if (chart) chart.destroy();

    chart = new Chart(canvas, {
      type: "bar",
      data: {
        labels,
        datasets: series.map((s, idx) => ({
          label: s.label,
          data: s.values,
          backgroundColor: s.color ?? (idx === 0 ? "#9cf82e" : "#24292b"),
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
            backgroundColor: "#1a1e20",
            borderColor: "#24292b",
            borderWidth: 1,
            titleColor: "#f4f6f5",
            bodyColor: "#949c9e",
            padding: 10,
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: "#5e6668", font: { size: 11 } },
            border: { color: "#24292b" },
          },
          y: {
            grid: { color: "rgba(244, 246, 245, 0.06)" },
            ticks: { color: "#5e6668", font: { size: 11 } },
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
    renderChart();
  });

  onDestroy(() => {
    if (chart) chart.destroy();
  });
</script>

<div class="w-full {heightClass}">
  <canvas bind:this={canvas}></canvas>
</div>
