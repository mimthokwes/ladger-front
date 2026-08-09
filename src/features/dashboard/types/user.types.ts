export type UserRole = "user" | "admin";

export interface User {
    id: number;
    name: string;
    email: string;
    role: UserRole;
}

export interface UpdateProfilePayload {
    name: string;
    password: string;
}

export interface UserResponse {
    user: User
}