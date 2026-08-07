// src/lib/queryClient.ts
import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Data is considered fresh forever until we manually invalidate it.
      // This prevents React Query from silently refetching on every mount.
      staleTime: Infinity,
      // Keep unused data in cache for 30 minutes before garbage collection.
      gcTime: 1000 * 60 * 30,
      // Do not refetch just because the browser tab regained focus.
      refetchOnWindowFocus: false,
      // Do not refetch just because the network reconnected.
      refetchOnReconnect: false,
      // Do not retry auth checks endlessly on failure (e.g. 401 = not logged in).
      retry: false,
    },
  },
});