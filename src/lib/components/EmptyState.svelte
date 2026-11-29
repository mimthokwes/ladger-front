<script lang="ts">
  import type { Snippet } from "svelte";

  interface Props {
    title: string;
    description: string;
    action?: Snippet;
  }

  let { title, description, action }: Props = $props();
</script>

<div class="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] px-6 py-12 text-center">
  <h3 class="text-sm font-medium text-[var(--text-primary)]">{title}</h3>
  <p class="mt-1.5 max-w-sm text-sm text-[var(--text-muted)]">{description}</p>
  {#if action}
    <div class="mt-4">
      {@render action()}
    </div>
  {/if}
</div>
