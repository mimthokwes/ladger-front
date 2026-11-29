import { api } from "$lib/api";

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: "user" | "admin";
}

class AuthState {
  user = $state<AuthUser | null>(null);
  isLoading = $state<boolean>(true);

  get isAuthenticated(): boolean {
    return this.user !== null;
  }

  get isAdmin(): boolean {
    return this.user?.role === "admin";
  }

  async fetchMe(): Promise<AuthUser | null> {
    this.isLoading = true;
    try {
      const { data } = await api.get<{ user: AuthUser }>("/auth/me");
      this.user = data.user;
      return data.user;
    } catch {
      this.user = null;
      return null;
    } finally {
      this.isLoading = false;
    }
  }

  setUser(user: AuthUser | null) {
    this.user = user;
    this.isLoading = false;
  }

  async logout() {
    try {
      await api.post("/auth/logout");
    } finally {
      this.user = null;
    }
  }
}

export const authStore = new AuthState();
