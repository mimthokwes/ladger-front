<script lang="ts">
  import { fly } from "svelte/transition";
  import { flip } from "svelte/animate";
  import { cubicIn, cubicOut } from "svelte/easing";
  import { toast } from "$lib/stores/toast.svelte";
  import { CheckCircle2, AlertCircle, Info, X } from "lucide-svelte";
</script>

{#if toast.items.length > 0}
  <div class="fixed top-3 right-3 z-50 flex max-w-[calc(100vw-1.5rem)] flex-col items-end gap-2 pointer-events-none sm:top-4 sm:right-4 sm:max-w-sm">
    {#each toast.items as item (item.id)}
      <div
        animate:flip={{ duration: 220, easing: cubicOut }}
        in:fly={{ x: 48, duration: 320, easing: cubicOut }}
        out:fly={{ x: 64, duration: 280, easing: cubicIn }}
        class="pointer-events-auto flex w-fit max-w-full min-w-0 items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)] shadow-lg sm:gap-2.5 sm:px-3.5 sm:py-2.5 sm:text-sm"
        role="status"
      >
        {#if item.type === "success"}
          <CheckCircle2 size={15} strokeWidth={1.5} class="shrink-0 text-[var(--positive)]" />
        {:else if item.type === "error"}
          <AlertCircle size={15} strokeWidth={1.5} class="shrink-0 text-[var(--danger)]" />
        {:else}
          <Info size={15} strokeWidth={1.5} class="shrink-0 text-[var(--accent-text)]" />
        {/if}

        <span class="min-w-0 break-words leading-snug">{item.message}</span>

        <button
          type="button"
          onclick={() => toast.dismiss(item.id)}
          class="shrink-0 rounded p-0.5 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] transition-colors"
          aria-label="Tutup notifikasi"
        >
          <X size={13} strokeWidth={1.5} />
        </button>
      </div>
    {/each}
  </div>
{/if}
