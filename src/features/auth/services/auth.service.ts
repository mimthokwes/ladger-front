// src/features/auth/services/auth.service.ts
import { axiosInstance } from "@lib/axiosInstance";
import { extractErrorMessage } from "@lib/errors";
import type {
  AuthResponse,
  LoginPayload,
  RegisterPayload,
} from "@features/auth/types/auth.types";

export const authService = {
  login: async (payload: LoginPayload): Promise<AuthResponse> => {
    try {
      const { data } = await axiosInstance.post<AuthResponse>(
        "/auth/login",
        payload
      );
      return data;
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Email or password is incorrect."), { cause: err });
    }
  },

  register: async (payload: RegisterPayload): Promise<AuthResponse> => {
    try {
      const { data } = await axiosInstance.post<AuthResponse>(
        "/auth/register",
        payload
      );
      return data;
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Email is already in use."), { cause: err });
    }
  },

  googleLogin: async (payload: { credential?: string; token?: string; email?: string; name?: string }): Promise<AuthResponse> => {
    try {
      const { data } = await axiosInstance.post<AuthResponse>(
        "/auth/google",
        payload
      );
      return data;
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Gagal masuk dengan Google."), { cause: err });
    }
  },

  getMe: async (): Promise<AuthResponse> => {
    try {
      const { data } = await axiosInstance.get<AuthResponse>("/auth/me");
      return data;
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Something went wrong."), { cause: err });
    }
  },

  updateProfile: async (payload: { name?: string; password?: string }): Promise<AuthResponse> => {
    try {
      const { data } = await axiosInstance.patch<AuthResponse>("/auth/profile", payload);
      return data;
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Failed to update profile."), { cause: err });
    }
  },

  logout: async (): Promise<void> => {
    await axiosInstance.post("/auth/logout");
  },
};