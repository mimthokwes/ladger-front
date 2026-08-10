// src/features/admin/hooks/useAdminQueries.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminService } from "../services/admin.service";
import type { UpdateUserByAdminPayload } from "../types/admin.types";

export const ADMIN_USERS_KEY = ["admin", "users"] as const;
export const ADMIN_STATS_KEY = ["admin", "stats"] as const;

export function useAdminUsersQuery() {
  return useQuery({
    queryKey: ADMIN_USERS_KEY,
    queryFn: adminService.getUsers,
    staleTime: 1000 * 60 * 2,
  });
}

export function useAdminStatsQuery() {
  return useQuery({
    queryKey: ADMIN_STATS_KEY,
    queryFn: adminService.getStats,
    staleTime: 1000 * 30, // 30 seconds for live system stats
    refetchInterval: 1000 * 30,
  });
}

export function useUpdateUserByAdminMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateUserByAdminPayload }) =>
      adminService.updateUser(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
  });
}

export function useDeleteUserByAdminMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => adminService.deleteUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
  });
}

export function useDownloadBackupMutation() {
  return useMutation({
    mutationFn: adminService.downloadBackup,
  });
}
