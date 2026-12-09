<script lang="ts">
  import KpiCard from "$lib/components/KpiCard.svelte";
  import { ArrowUpRight } from "lucide-svelte";

  export interface KpiItem {
    label: string;
    shortLabel?: string;
    value: string;
    badge?: string;
    tone?: "gain" | "loss" | "warn" | "lime";
    href?: string;
  }

  interface Props {
    items: KpiItem[];
    mobileVariant?: "spotlight" | "switcher";
  }

  let { items, mobileVariant = "switcher" }: Props = $props();
  let activeIdx = $state(0);

  const activeItem = $derived(items[activeIdx] ?? items[0]);
  const heroItem = $derived(items[0]);
  const pillItems = $derived(items.slice(1));

  function getBadgeClass(tone: KpiItem["tone"] = "gain"): string {
    if (tone === "lime") return "bg-[var(--accent)] text-[var(--accent-ink)]";
    if (tone === "loss") return "bg-[var(--danger-subtle)] text-[var(--danger)]";
    if (tone === "warn") return "bg-[var(--warning-subtle)] text-[var(--warning)]";
    return "bg-[var(--positive-subtle)] text-[var(--positive)]";
  }

  function getValueToneClass(tone: KpiItem["tone"] = "gain"): string {
    if (tone === "lime") return "text-[var(--accent-text)]";
    if (tone === "loss") return "text-[var(--danger)]";
    if (tone === "warn") return "text-[var(--warning)]";
    return "text-[var(--text-primary)]";
  }
</script>

<!-- Desktop & Tablet: Standard 4-column KpiCard Grid -->
<div class="hidden gap-4 sm:grid sm:grid-cols-2 lg:grid-cols-4">
  {#each items as item}
    <KpiCard
      label={item.label}
      value={item.value}
      badge={item.badge}
      tone={item.tone}
      href={item.href}
    />
  {/each}
</div>

<!-- Mobile Layout (< 640px) -->
{#if items.length > 0}
  <div class="sm:hidden">
    {#if mobileVariant === "spotlight" && heroItem}
      <!-- Ide A: Hero Spotlight + 3 Mini Pills -->
      <div class="space-y-2">
        <div class="rounded-2xl border border-[var(--border-hairline)] bg-gradient-to-br from-[var(--bg-elevated)] to-[var(--bg-surface)] p-3.5">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-medium text-[var(--text-secondary)]">{heroItem.label}</span>
            <div class="flex items-center gap-2">
              {#if heroItem.badge}
                <span class="rounded-full px-2 py-0.5 font-mono text-[11px] font-medium {getBadgeClass(heroItem.tone)}">
                  {heroItem.badge}
                </span>
              {/if}
              {#if heroItem.href}
                <a
                  href={heroItem.href}
                  aria-label={heroItem.label}
                  class="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-ink)]"
                >
                  <ArrowUpRight size={13} strokeWidth={2} />
                </a>
              {/if}
            </div>
          </div>
          <p class="mt-1.5 font-mono text-2xl font-bold tracking-tight tabular-nums text-[var(--text-primary)]">
            {heroItem.value}
          </p>
        </div>

        {#if pillItems.length > 0}
          <div class="grid gap-2" style="grid-template-columns: repeat({pillItems.length}, minmax(0, 1fr));">
            {#each pillItems as item}
              {#if item.href}
                <a
                  href={item.href}
                  class="min-w-0 rounded-xl border px-2.5 py-2 transition-colors {item.tone === 'lime'
                    ? 'border-[var(--accent-text)]/40 bg-[var(--accent-subtle)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)]'}"
                >
                  <p class="truncate text-[11px] {item.tone === 'lime' ? 'text-[var(--accent-text)]' : 'text-[var(--text-muted)]'}">
                    {item.shortLabel ?? item.label}
                  </p>
                  <p class="mt-0.5 truncate font-mono text-xs font-semibold tabular-nums {getValueToneClass(item.tone)}">
                    {item.value}
                  </p>
                </a>
              {:else}
                <div
                  class="min-w-0 rounded-xl border px-2.5 py-2 {item.tone === 'lime'
                    ? 'border-[var(--accent-text)]/40 bg-[var(--accent-subtle)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface)]'}"
                >
                  <p class="truncate text-[11px] {item.tone === 'lime' ? 'text-[var(--accent-text)]' : 'text-[var(--text-muted)]'}">
                    {item.shortLabel ?? item.label}
                  </p>
                  <p class="mt-0.5 truncate font-mono text-xs font-semibold tabular-nums {getValueToneClass(item.tone)}">
                    {item.value}
                  </p>
                </div>
              {/if}
            {/each}
          </div>
        {/if}
      </div>
    {:else if activeItem}
      <!-- Ide B: Interactive Metric Switcher -->
      <div class="space-y-2.5">
        <div
          class="grid gap-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1"
          style="grid-template-columns: repeat({items.length}, minmax(0, 1fr));"
          role="tablist"
        >
          {#each items as item, idx}
            <button
              type="button"
              role="tab"
              aria-selected={activeIdx === idx}
              onclick={() => (activeIdx = idx)}
              class="min-h-[38px] truncate rounded-lg px-1.5 py-1.5 text-center text-xs transition-colors {activeIdx === idx
                ? 'bg-[var(--accent)] font-semibold text-[var(--accent-ink)]'
                : 'font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}"
            >
              {item.shortLabel ?? item.label}
            </button>
          {/each}
        </div>

        <div class="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-medium text-[var(--text-secondary)]">{activeItem.label}</span>
            {#if activeItem.href}
              <a
                href={activeItem.href}
                aria-label={activeItem.label}
                class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-ink)]"
              >
                <ArrowUpRight size={14} strokeWidth={2} />
              </a>
            {:else}
              <span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-ink)]">
                <ArrowUpRight size={14} strokeWidth={2} />
              </span>
            {/if}
          </div>
          <div class="mt-2 flex flex-wrap items-center gap-2.5">
            <span class="font-mono text-2xl font-bold tabular-nums text-[var(--text-primary)]">
              {activeItem.value}
            </span>
            {#if activeItem.badge}
              <span class="rounded px-2 py-0.5 font-mono text-[11px] font-medium {getBadgeClass(activeItem.tone)}">
                {activeItem.badge}
              </span>
            {/if}
          </div>
        </div>
      </div>
    {/if}
  </div>
{/if}
