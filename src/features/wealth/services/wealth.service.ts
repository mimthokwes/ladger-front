// src/features/wealth/services/wealth.service.ts
import { axiosInstance } from "@lib/axiosInstance";
import { extractErrorMessage } from "@lib/errors";
import type {
  CreateCategoryPayload,
  UpdateCategoryPayload,
  UpdateAmountPayload,
  WealthCategoriesResponse,
  WealthCategoryResponse,
  WealthSnapshot,
  WealthSnapshotsResponse,
  WealthSnapshotResponse,
  CreateSnapshotPayload,
  WealthCategory,
} from "@features/wealth/types/wealth.types";

export const wealthService = {
  // ===== Categories =====
  listCategories: async (): Promise<WealthCategory[]> => {
    try {
      const { data } = await axiosInstance.get<WealthCategoriesResponse>(
        "/wealth/categories"
      );
      return data.categories;
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Failed to fetch categories."), { cause: err });
    }
  },

  createCategory: async (payload: CreateCategoryPayload): Promise<WealthCategory> => {
    try {
      const { data } = await axiosInstance.post<WealthCategoryResponse>(
        "/wealth/categories",
        payload
      );
      return data.category;
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Failed to create category."), { cause: err });
    }
  },

  updateCategory: async (
    id: number,
    payload: UpdateCategoryPayload
  ): Promise<WealthCategory> => {
    try {
      const { data } = await axiosInstance.patch<WealthCategoryResponse>(
        `/wealth/categories/${id}`,
        payload
      );
      return data.category;
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Failed to update category."), { cause: err });
    }
  },

  updateCategoryAmount: async (
    id: number,
    payload: UpdateAmountPayload
  ): Promise<WealthCategory> => {
    try {
      const { data } = await axiosInstance.patch<WealthCategoryResponse>(
        `/wealth/categories/${id}/amount`,
        payload
      );
      return data.category;
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Failed to update category amount."), { cause: err });
    }
  },

  deleteCategory: async (id: number): Promise<void> => {
    try {
      await axiosInstance.delete(`/wealth/categories/${id}`);
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Failed to delete category."), { cause: err });
    }
  },

  // ===== Snapshots =====
  listSnapshots: async (): Promise<WealthSnapshot[]> => {
    try {
      const { data } = await axiosInstance.get<WealthSnapshotsResponse>(
        "/wealth/snapshots"
      );
      return data.snapshots;
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Failed to fetch snapshots."), { cause: err });
    }
  },

  getSnapshot: async (id: number): Promise<WealthSnapshot> => {
    try {
      const { data } = await axiosInstance.get<WealthSnapshotResponse>(
        `/wealth/snapshots/${id}`
      );
      return data.snapshot;
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Failed to fetch snapshot."), { cause: err });
    }
  },

  createSnapshot: async (payload: CreateSnapshotPayload): Promise<WealthSnapshot> => {
    try {
      const { data } = await axiosInstance.post<WealthSnapshotResponse>(
        "/wealth/snapshots",
        payload
      );
      return data.snapshot;
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Failed to create snapshot."), { cause: err });
    }
  },

  deleteSnapshot: async (id: number): Promise<void> => {
    try {
      await axiosInstance.delete(`/wealth/snapshots/${id}`);
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Failed to delete snapshot."), { cause: err });
    }
  },
};