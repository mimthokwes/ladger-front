<script lang="ts">
  import { ShieldCheck } from "lucide-svelte";

  interface Props {
    size?: "sm" | "md";
  }

  let { size = "md" }: Props = $props();
</script>

<div class="flex items-center gap-2.5">
  <div
    class="flex items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] {size === 'sm'
      ? 'h-7 w-7'
      : 'h-8 w-8'}"
  >
    <ShieldCheck size={size === "sm" ? 16 : 18} strokeWidth={1.75} class="text-[var(--accent-text)]" />
  </div>
  <span class="font-semibold tracking-tight text-[var(--text-primary)] {size === 'sm' ? 'text-sm' : 'text-base'}">
    Ladger
  </span>
</div>
