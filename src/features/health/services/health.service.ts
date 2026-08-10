// src/features/health/services/health.service.ts
import { axiosInstance } from "@lib/axiosInstance";
import { extractErrorMessage } from "@lib/errors";
import type {
  HealthProfile,
  UpdateHealthProfilePayload,
  HealthLog,
  CreateHealthLogPayload,
  HealthObligation,
  CreateObligationPayload,
  UpdateObligationPayload,
} from "../types/health.types";

export const healthService = {
  getProfile: async (): Promise<HealthProfile> => {
    try {
      const { data } = await axiosInstance.get<{ profile: HealthProfile }>("/health/profile");
      return data.profile;
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Gagal memuat profil kesehatan."));
    }
  },

  updateProfile: async (payload: UpdateHealthProfilePayload): Promise<HealthProfile> => {
    try {
      const { data } = await axiosInstance.put<{ profile: HealthProfile }>(
        "/health/profile",
        payload
      );
      return data.profile;
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Gagal memperbarui profil kesehatan."));
    }
  },

  getLogs: async (): Promise<HealthLog[]> => {
    try {
      const { data } = await axiosInstance.get<{ logs: HealthLog[] }>("/health/logs");
      return data.logs;
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Gagal memuat riwayat log kesehatan."));
    }
  },

  createLog: async (payload: CreateHealthLogPayload): Promise<HealthLog> => {
    try {
      const { data } = await axiosInstance.post<{ log: HealthLog }>("/health/logs", payload);
      return data.log;
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Gagal mencatat log kesehatan."));
    }
  },

  deleteLog: async (id: number): Promise<void> => {
    try {
      await axiosInstance.delete(`/health/logs/${id}`);
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Gagal menghapus log kesehatan."));
    }
  },

  getObligations: async (): Promise<HealthObligation[]> => {
    try {
      const { data } = await axiosInstance.get<{ obligations: HealthObligation[] }>(
        "/health/obligations"
      );
      return data.obligations;
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Gagal memuat kewajiban kesehatan."));
    }
  },

  createObligation: async (payload: CreateObligationPayload): Promise<HealthObligation> => {
    try {
      const { data } = await axiosInstance.post<{ obligation: HealthObligation }>(
        "/health/obligations",
        payload
      );
      return data.obligation;
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Gagal menambah kewajiban kesehatan."));
    }
  },

  updateObligation: async (
    id: number,
    payload: UpdateObligationPayload
  ): Promise<HealthObligation> => {
    try {
      const { data } = await axiosInstance.put<{ obligation: HealthObligation }>(
        `/health/obligations/${id}`,
        payload
      );
      return data.obligation;
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Gagal memperbarui kewajiban kesehatan."));
    }
  },

  toggleObligation: async (id: number): Promise<HealthObligation> => {
    try {
      const { data } = await axiosInstance.patch<{ obligation: HealthObligation }>(
        `/health/obligations/${id}/toggle`
      );
      return data.obligation;
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Gagal mengubah status kewajiban."));
    }
  },

  deleteObligation: async (id: number): Promise<void> => {
    try {
      await axiosInstance.delete(`/health/obligations/${id}`);
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Gagal menghapus kewajiban kesehatan."));
    }
  },
};
