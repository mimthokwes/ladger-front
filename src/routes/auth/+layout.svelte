<script lang="ts">
  import type { Snippet } from "svelte";
  import { goto } from "$app/navigation";
  import { authStore } from "$lib/stores/auth.svelte";

  interface Props {
    children: Snippet;
  }

  let { children }: Props = $props();

  $effect(() => {
    if (!authStore.isLoading && authStore.isAuthenticated) {
      goto(authStore.isAdmin ? "/admin" : "/dashboard", { replaceState: true });
    }
  });
</script>

{#if authStore.isLoading}
  <div class="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] text-sm text-[var(--text-muted)]">
    Loading Ladger...
  </div>
{:else if !authStore.isAuthenticated}
  {@render children()}
{:else}
  <div class="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] text-sm text-[var(--text-muted)]">
    Opening Ladger...
  </div>
{/if}
