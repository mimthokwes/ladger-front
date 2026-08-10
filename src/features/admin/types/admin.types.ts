// src/features/admin/types/admin.types.ts

export type UserRole = "user" | "admin";

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
  _count: {
    wealthCategories: number;
    instruments: number;
    documents: number;
    healthLogs: number;
  };
}

export interface AdminStats {
  users: {
    total: number;
    admins: number;
    standard: number;
  };
  platform: {
    wealthCategories: number;
    instruments: number;
    transactions: number;
    documents: number;
    totalStorageBytes: number;
    healthProfiles: number;
    healthLogs: number;
  };
  system: {
    uptimeSeconds: number;
    nodeVersion: string;
    platform: string;
    memoryUsageMB: number;
    totalMemoryMB: number;
    freeMemoryMB: number;
  };
}

export interface UpdateUserByAdminPayload {
  name?: string;
  password?: string;
  role?: UserRole;
}
