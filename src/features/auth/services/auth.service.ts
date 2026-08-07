// src/services/auth.service.ts
import { axiosInstance } from "@lib/axiosInstance";
import { extractErrorMessage } from "@lib/errors";
import type {
  AuthResponse,
  LoginPayload,
  RegisterPayload,
} from "@features/auth/types/auth.types";

// Service layer only talks to the backend and returns typed data.
// It knows nothing about React Query or component state.
export const authService = {
  login: async (payload: LoginPayload): Promise<AuthResponse> => {
  try {
    const { data } = await axiosInstance.post<AuthResponse>("/auth/login", payload);
    return data;
  } catch (err) {
    throw new Error(extractErrorMessage(err, "Email or password is incorrect."));
  }
},

  register: async (payload: RegisterPayload): Promise<AuthResponse> => {
    try {
      const { data } = await axiosInstance.post<AuthResponse>(
        "/auth/register",
        payload,
      );
      return data;
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Email is already in use."));
    }
  },

  // Called on app load to check whether the "token-ledger" cookie
  // still represents a valid session.
  getMe: async (): Promise<AuthResponse> => {
    try {
      const { data } = await axiosInstance.get<AuthResponse>("/auth/me");
      return data;
    } catch (err){
      throw new Error(extractErrorMessage(err, "Something went wrong."));
    }
  },

  logout: async (): Promise<void> => {
    await axiosInstance.post("/auth/logout");
  },
};

