<script lang="ts">
  import { fly } from "svelte/transition";
  import { flip } from "svelte/animate";
  import { cubicIn, cubicOut } from "svelte/easing";
  import { toast } from "$lib/stores/toast.svelte";
  import { CheckCircle2, AlertCircle, Info, X } from "lucide-svelte";
</script>

{#if toast.items.length > 0}
  <div class="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
    {#each toast.items as item (item.id)}
      <div
        animate:flip={{ duration: 220, easing: cubicOut }}
        in:fly={{ x: 48, duration: 320, easing: cubicOut }}
        out:fly={{ x: 64, duration: 280, easing: cubicIn }}
        class="pointer-events-auto flex items-center gap-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-3 text-sm text-[var(--text-primary)] shadow-lg"
        role="status"
      >
        {#if item.type === "success"}
          <CheckCircle2 size={16} strokeWidth={1.5} class="shrink-0 text-[var(--positive)]" />
        {:else if item.type === "error"}
          <AlertCircle size={16} strokeWidth={1.5} class="shrink-0 text-[var(--danger)]" />
        {:else}
          <Info size={16} strokeWidth={1.5} class="shrink-0 text-[var(--accent)]" />
        {/if}

        <span class="flex-1 leading-snug">{item.message}</span>

        <button
          type="button"
          onclick={() => toast.dismiss(item.id)}
          class="rounded p-1 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] transition-colors"
          aria-label="Tutup notifikasi"
        >
          <X size={14} strokeWidth={1.5} />
        </button>
      </div>
    {/each}
  </div>
{/if}
