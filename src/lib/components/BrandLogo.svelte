<script lang="ts">
  interface Props {
    size?: "sm" | "md" | "lg";
    iconOnly?: boolean;
  }

  let { size = "md", iconOnly = false }: Props = $props();

  const boxClass = $derived(
    size === "sm"
      ? "h-7 w-7 rounded-lg"
      : size === "lg"
        ? "h-10 w-10 rounded-xl"
        : "h-9 w-9 rounded-lg"
  );

  const svgSize = $derived(size === "sm" ? 16 : size === "lg" ? 24 : 20);
</script>

<div class="inline-flex items-center {iconOnly ? '' : 'gap-2.5'}">
  <div
    class="flex shrink-0 items-center justify-center border border-[var(--border-strong)] bg-[var(--bg-elevated)] {boxClass}"
  >
    <svg
      width={svgSize}
      height={svgSize}
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
    >
      <path d="M16 14H30V72H86V86H16V14Z" fill="var(--text-primary)" />
      <rect x="40" y="48" width="12" height="16" fill="var(--text-muted)" />
      <rect x="57" y="34" width="12" height="30" fill="var(--text-secondary)" />
      <rect x="74" y="16" width="12" height="48" fill="var(--accent)" />
    </svg>
  </div>
  {#if !iconOnly}
    <span
      class="font-semibold tracking-tight text-[var(--text-primary)] {size === 'sm'
        ? 'text-sm'
        : size === 'lg'
          ? 'text-lg'
          : 'text-base'}"
    >
      Ladger
    </span>
  {/if}
</div>
