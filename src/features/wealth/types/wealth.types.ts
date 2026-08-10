// src/features/wealth/types/wealth.types.ts

export type CategoryType = "cash" | "investment" | "property" | "receivable" | "liability";

export interface WealthCategory {
  id: number;
  userId: number;
  name: string;
  type: CategoryType;
  sortOrder: number;
  currentAmount: number;
}

export interface CreateCategoryPayload {
  name: string;
  type: CategoryType;
  sortOrder: number;
}

export interface UpdateCategoryPayload {
  name?: string;
  type?: CategoryType;
  sortOrder?: number;
}

export interface UpdateAmountPayload {
  amount: number;
}

export interface WealthCategoryResponse {
  category: WealthCategory;
}

export interface WealthCategoriesResponse {
  categories: WealthCategory[];
}

// ===== Wealth Snapshots =====

export interface SnapshotItem {
  id: number;
  snapshotId: number;
  categoryId: number;
  amount: number;
  category: WealthCategory;
}

export interface WealthSnapshot {
  id: number;
  userId: number;
  period: string; // YYYY-MM-DD format
  items: SnapshotItem[];
  netWorth: number;
}

export interface CreateSnapshotPayload {
  period: string; // YYYY-MM-DD format
  items: {
    categoryId: number;
    amount: number;
  }[];
}

export interface WealthSnapshotResponse {
  snapshot: WealthSnapshot;
}

export interface WealthSnapshotsResponse {
  snapshots: WealthSnapshot[];
}