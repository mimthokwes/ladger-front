import { axiosInstance } from "@lib/axiosInstance";
import type {
  UpdateProfilePayload,
  User,
  UserResponse,
} from "@features/dashboard/types/user.types";
import { extractErrorMessage } from "@lib/errors";

export const userService = {
  getMe: async (): Promise<UserResponse> => {
    try {
      const { data } = await axiosInstance.get<UserResponse>("/auth/me");
      return data;
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Something went wrong."), { cause: err });
    }
  },

  updateProfile: async (payload: UpdateProfilePayload): Promise<User> => {
    try {
      const { data } = await axiosInstance.patch<User>(
        "/auth/profile",
        payload
      );
      return data;
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Failed to update profile."), { cause: err });
    }
  },

  logout: async (): Promise<void> => {
    try {
      await axiosInstance.post("/auth/logout");
    } catch (err) {
      throw new Error(extractErrorMessage(err, "Failed to logout."), { cause: err });
    }
  },
};