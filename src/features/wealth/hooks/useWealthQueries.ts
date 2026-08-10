// src/features/wealth/hooks/useWealthQueries.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { wealthService } from "@features/wealth/services/wealth.service";
import type {
  CreateCategoryPayload,
  UpdateCategoryPayload,
  UpdateAmountPayload,
  CreateSnapshotPayload,
} from "@features/wealth/types/wealth.types";

// ===== Query Keys =====
export const WEALTH_CATEGORIES_KEY = ["wealth", "categories"] as const;
export const WEALTH_SNAPSHOTS_KEY = ["wealth", "snapshots"] as const;
export const WEALTH_SNAPSHOT_KEY = (id: number) => ["wealth", "snapshot", id] as const;

// ===== Categories Hooks =====
export function useWealthCategoriesQuery() {
  return useQuery({
    queryKey: WEALTH_CATEGORIES_KEY,
    queryFn: wealthService.listCategories,
  });
}

export function useCreateCategoryMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateCategoryPayload) => wealthService.createCategory(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: WEALTH_CATEGORIES_KEY });
    },
  });
}

export function useUpdateCategoryMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateCategoryPayload }) =>
      wealthService.updateCategory(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: WEALTH_CATEGORIES_KEY });
    },
  });
}

export function useUpdateCategoryAmountMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateAmountPayload }) =>
      wealthService.updateCategoryAmount(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: WEALTH_CATEGORIES_KEY });
    },
  });
}

export function useDeleteCategoryMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => wealthService.deleteCategory(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: WEALTH_CATEGORIES_KEY });
    },
  });
}

// ===== Snapshots Hooks =====
export function useWealthSnapshotsQuery() {
  return useQuery({
    queryKey: WEALTH_SNAPSHOTS_KEY,
    queryFn: wealthService.listSnapshots,
  });
}

export function useWealthSnapshotQuery(id: number) {
  return useQuery({
    queryKey: WEALTH_SNAPSHOT_KEY(id),
    queryFn: () => wealthService.getSnapshot(id),
    enabled: !!id,
  });
}

export function useCreateSnapshotMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateSnapshotPayload) => wealthService.createSnapshot(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: WEALTH_SNAPSHOTS_KEY });
    },
  });
}

export function useDeleteSnapshotMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => wealthService.deleteSnapshot(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: WEALTH_SNAPSHOTS_KEY });
    },
  });
}