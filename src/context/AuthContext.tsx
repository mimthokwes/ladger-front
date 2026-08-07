// src/context/AuthContext.tsx
import { createContext, useContext, type ReactNode } from "react";
import {
  useMeQuery,
  useLoginMutation,
  useRegisterMutation,
  useLogoutMutation,
} from "@features/auth/hooks/useAuthQueries";
import type {
  AuthUser,
  LoginPayload,
  RegisterPayload,
} from "@features/auth/types/auth.types";

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
  isLoginPending: boolean;
  isRegisterPending: boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  // isLoading here is true only during the initial "/auth/me" check on app load.
  const { data, isLoading } = useMeQuery();
  const loginMutation = useLoginMutation();
  const registerMutation = useRegisterMutation();
  const logoutMutation = useLogoutMutation();

  const login = async (payload: LoginPayload) => {
    await loginMutation.mutateAsync(payload);
  };

  const register = async (payload: RegisterPayload) => {
    await registerMutation.mutateAsync(payload);
  };

  const logout = async () => {
    await logoutMutation.mutateAsync();
  };

  const value: AuthContextValue = {
    user: data?.user ?? null,
    isAuthenticated: Boolean(data?.user),
    isLoading,
    login,
    register,
    logout,
    isLoginPending: loginMutation.isPending,
    isRegisterPending: registerMutation.isPending,
  };

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

// Consumer hook — throws early if used outside the provider,
// which catches setup mistakes during development instead of silent bugs.
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}