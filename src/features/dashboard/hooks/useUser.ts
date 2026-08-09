import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { userService } from "@features/dashboard/services/user.service";
import type { UpdateProfilePayload, User } from "@features/dashboard/types/user.types";

export const AUTH_QUERY_KEY = ["auth", "me"] as const;

export function useMeQuery() {
  return useQuery({
    queryKey: AUTH_QUERY_KEY,
    queryFn: userService.getMe,
    // A failed "me" check (401) just means "not logged in" — not a real error.
    retry: false,
  });
}

export function useUpdateProfileMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateProfilePayload) => userService.updateProfile(payload),
    onSuccess: (updatedUser: User) => {
      // Sync cache immediately so components using useMeQuery reflect the change
      // without waiting for a refetch.
      queryClient.setQueryData(AUTH_QUERY_KEY, updatedUser);
    },
  });
}

export function useLogoutMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: userService.logout,
    onSuccess: () => {
      // Clear cached user data so isAuthenticated becomes false immediately.
      queryClient.setQueryData(AUTH_QUERY_KEY, null);
    },
  });
}