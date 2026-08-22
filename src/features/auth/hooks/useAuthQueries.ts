// src/hooks/useAuthQueries.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authService } from "@features/auth/services/auth.service";
import type { AuthResponse } from "@features/auth/types/auth.types";

// Single shared key so login/register/logout can all update
// the exact same cache entry that "me" reads from.
export const AUTH_QUERY_KEY = ["auth", "me"] as const;

// Runs once per app load (or on manual invalidate) to check session validity.
// staleTime: Infinity (set globally in queryClient.ts) means this will not
// refetch on its own afterwards.
export function useMeQuery() {
  return useQuery({
    queryKey: AUTH_QUERY_KEY,
    queryFn: authService.getMe,
    // A failed "me" check (401) just means "not logged in" — not a real error.
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
}

export function useLoginMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authService.login,
    onSuccess: (data: AuthResponse) => {
      // Inject the response directly into the cache instead of refetching
      // "/auth/me" right after — saves one network round trip.
      queryClient.setQueryData(AUTH_QUERY_KEY, data);
    },
  });
}

export function useRegisterMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authService.register,
    onSuccess: (data: AuthResponse) => {
      queryClient.setQueryData(AUTH_QUERY_KEY, data);
    },
  });
}

export function useGoogleLoginMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authService.googleLogin,
    onSuccess: (data: AuthResponse) => {
      queryClient.setQueryData(AUTH_QUERY_KEY, data);
    },
  });
}

export function useUpdateProfileMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authService.updateProfile,
    onSuccess: (data: AuthResponse) => {
      queryClient.setQueryData(AUTH_QUERY_KEY, data);
    },
  });
}

export function useLogoutMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authService.logout,
    onSuccess: () => {
      // Clear cached user data so isAuthenticated becomes false immediately.
      queryClient.setQueryData(AUTH_QUERY_KEY, null);
    },
  });
}