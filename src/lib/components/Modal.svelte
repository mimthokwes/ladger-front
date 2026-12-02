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
      class="w-full {maxWidth} max-h-[90dvh] overflow-y-auto rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-xl"
    >
      <div class="sticky top-0 z-10 flex items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3.5 sm:px-5 sm:py-4">
        <h2 class="text-base font-medium text-[var(--text-primary)]">{title}</h2>
        <button
          type="button"
          onclick={onclose}
          class="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] transition-colors"
          aria-label="Tutup"
        >
          <X size={16} strokeWidth={1.5} />
        </button>
      </div>
      <div class="p-4 sm:p-5">
        {@render children()}
      </div>
    </div>
  </div>
{/if}
