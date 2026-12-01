<script lang="ts">
  import { ArrowUpRight } from "lucide-svelte";

  interface Props {
    label: string;
    value: string;
    badge?: string;
    tone?: "gain" | "loss" | "warn" | "lime";
    href?: string;
  }

  let { label, value, badge, tone = "gain", href }: Props = $props();

  const badgeClass = $derived(
    tone === "lime"
      ? "bg-[var(--accent)] text-[var(--accent-ink)]"
      : tone === "loss"
        ? "bg-[var(--danger-subtle)] text-[var(--danger)]"
        : tone === "warn"
          ? "bg-[var(--warning-subtle)] text-[var(--warning)]"
          : "bg-[var(--positive-subtle)] text-[var(--positive)]"
  );
</script>

<div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
  <div class="flex items-center justify-between gap-2">
    <span class="text-xs font-medium text-[var(--text-secondary)]">{label}</span>
    {#if href}
      <a
        {href}
        aria-label={label}
        class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-ink)] transition-transform hover:scale-105"
      >
        <ArrowUpRight size={14} strokeWidth={2} />
      </a>
    {:else}
      <span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-ink)]">
        <ArrowUpRight size={14} strokeWidth={2} />
      </span>
    {/if}
  </div>

  <div class="mt-3 flex flex-wrap items-center gap-2.5">
    <span class="font-mono text-xl font-semibold tabular-nums text-[var(--text-primary)]">{value}</span>
    {#if badge}
      <span class="rounded px-2 py-0.5 font-mono text-[11px] font-medium {badgeClass}">
        {badge}
      </span>
    {/if}
  </div>
</div>
