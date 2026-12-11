<script lang="ts">
  import "../app.css";
  import type { Snippet } from "svelte";
  import { onMount } from "svelte";
  import { QueryClient, QueryClientProvider } from "@tanstack/svelte-query";
  import { authStore } from "$lib/stores/auth.svelte";
  import { settingsStore } from "$lib/stores/settings.svelte";
  import { pwaStore } from "$lib/stores/pwa.svelte";
  import ToastContainer from "$lib/components/ToastContainer.svelte";

  interface Props {
    children: Snippet;
  }

  let { children }: Props = $props();

  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        retry: 1,
      },
    },
  });

  onMount(() => {
    (window as Window & { __LADGER_MOUNTED__?: boolean }).__LADGER_MOUNTED__ = true;
    document.getElementById("ladger-boot-recovery")?.remove();
    try {
      sessionStorage.removeItem("ladger_preload_reload");
    } catch {
      // Ignore storage restrictions
    }
    pwaStore.init();
    authStore.fetchMe();
    settingsStore.fetchLiveRate(false);
  });
</script>

<QueryClientProvider client={queryClient}>
  {@render children()}
  <ToastContainer />
</QueryClientProvider>
