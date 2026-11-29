<script lang="ts">
  import type { Snippet } from "svelte";
  import { X } from "lucide-svelte";

  interface Props {
    open: boolean;
    title: string;
    onclose: () => void;
    children: Snippet;
    maxWidth?: string;
  }

  let { open, title, onclose, children, maxWidth = "max-w-lg" }: Props = $props();

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === "Escape" && open) {
      onclose();
    }
  }
</script>

<svelte:window onkeydown={handleKeydown} />

{#if open}
  <div
    class="fixed inset-0 z-40 flex items-center justify-center bg-black/65 p-4"
    role="dialog"
    aria-modal="true"
    aria-label={title}
  >
    <div
      class="w-full {maxWidth} rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-xl"
    >
      <div class="flex items-center justify-between border-b border-[var(--border-hairline)] px-5 py-4">
        <h2 class="text-base font-medium text-[var(--text-primary)]">{title}</h2>
        <button
          type="button"
          onclick={onclose}
          class="rounded-md p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] transition-colors"
          aria-label="Tutup"
        >
          <X size={16} strokeWidth={1.5} />
        </button>
      </div>
      <div class="p-5">
        {@render children()}
      </div>
    </div>
  </div>
{/if}
