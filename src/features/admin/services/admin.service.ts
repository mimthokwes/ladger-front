// src/features/admin/services/admin.service.ts
import { axiosInstance } from "@lib/axiosInstance";
import { extractErrorMessage } from "@lib/errors";
import type {
  AdminUser,
  AdminStats,
  UpdateUserByAdminPayload,
} from "../types/admin.types";

export const adminService = {
  getUsers: async (): Promise<AdminUser[]> => {
    try {
      const { data } = await axiosInstance.get<{ users: AdminUser[] }>("/admin/users");
      return data.users;
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Gagal memuat daftar pengguna."));
    }
  },

  getStats: async (): Promise<AdminStats> => {
    try {
      const { data } = await axiosInstance.get<{ stats: AdminStats }>("/admin/stats");
      return data.stats;
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Gagal memuat statistik sistem admin."));
    }
  },

  updateUser: async (
    id: number,
    payload: UpdateUserByAdminPayload
  ): Promise<AdminUser> => {
    try {
      const { data } = await axiosInstance.put<{ user: AdminUser }>(
        `/admin/users/${id}`,
        payload
      );
      return data.user;
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Gagal memperbarui data pengguna."));
    }
  },

  deleteUser: async (id: number): Promise<{ id: number; email: string }> => {
    try {
      const { data } = await axiosInstance.delete<{ result: { id: number; email: string } }>(
        `/admin/users/${id}`
      );
      return data.result;
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Gagal menghapus pengguna."));
    }
  },

  downloadBackup: async (): Promise<Blob> => {
    try {
      const response = await axiosInstance.get("/admin/backup", {
        responseType: "blob",
      });
      return response.data;
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Gagal mengunduh backup database."));
    }
  },
};
