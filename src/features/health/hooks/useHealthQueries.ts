// src/features/health/hooks/useHealthQueries.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { healthService } from "../services/health.service";
import type {
  UpdateHealthProfilePayload,
  CreateHealthLogPayload,
  CreateObligationPayload,
  UpdateObligationPayload,
} from "../types/health.types";

export const HEALTH_PROFILE_KEY = ["health", "profile"] as const;
export const HEALTH_LOGS_KEY = ["health", "logs"] as const;
export const HEALTH_OBLIGATIONS_KEY = ["health", "obligations"] as const;

export function useHealthProfileQuery() {
  return useQuery({
    queryKey: HEALTH_PROFILE_KEY,
    queryFn: healthService.getProfile,
    staleTime: 1000 * 60 * 5,
  });
}

export function useUpdateHealthProfileMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateHealthProfilePayload) => healthService.updateProfile(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["health"] });
    },
  });
}

export function useHealthLogsQuery() {
  return useQuery({
    queryKey: HEALTH_LOGS_KEY,
    queryFn: healthService.getLogs,
    staleTime: 1000 * 60 * 5,
  });
}

export function useCreateHealthLogMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateHealthLogPayload) => healthService.createLog(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["health"] });
    },
  });
}

export function useDeleteHealthLogMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => healthService.deleteLog(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["health"] });
    },
  });
}

export function useHealthObligationsQuery() {
  return useQuery({
    queryKey: HEALTH_OBLIGATIONS_KEY,
    queryFn: healthService.getObligations,
    staleTime: 1000 * 60 * 2,
  });
}

export function useCreateObligationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateObligationPayload) => healthService.createObligation(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["health", "obligations"] });
    },
  });
}

export function useUpdateObligationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateObligationPayload }) =>
      healthService.updateObligation(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["health", "obligations"] });
    },
  });
}

export function useToggleObligationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => healthService.toggleObligation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["health", "obligations"] });
    },
  });
}

export function useDeleteObligationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => healthService.deleteObligation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["health", "obligations"] });
    },
  });
}
