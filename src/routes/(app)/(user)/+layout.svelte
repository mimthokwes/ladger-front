<script lang="ts">
  import type { Snippet } from "svelte";
  import { goto } from "$app/navigation";
  import { authStore } from "$lib/stores/auth.svelte";

  interface Props {
    children: Snippet;
  }

  let { children }: Props = $props();

  $effect(() => {
    if (!authStore.isLoading && authStore.isAdmin) {
      goto("/admin", { replaceState: true });
    }
  });
</script>

{#if !authStore.isAdmin}
  {@render children()}
{:else}
  <div class="flex min-h-[50vh] items-center justify-center text-sm text-[var(--text-muted)]">
    Redirecting to admin portal...
  </div>
{/if}
