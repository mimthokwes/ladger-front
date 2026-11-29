<script lang="ts">
  import type { Snippet } from "svelte";
  import { goto } from "$app/navigation";
  import { authStore } from "$lib/stores/auth.svelte";

  interface Props {
    children: Snippet;
  }

  let { children }: Props = $props();

  $effect(() => {
    if (!authStore.isLoading && !authStore.isAdmin) {
      goto("/dashboard", { replaceState: true });
    }
  });
</script>

{#if authStore.isAdmin}
  {@render children()}
{/if}
