// src/lib/axiosInstance.ts
import axios from "axios";

export const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5000/api",
  // Required so the browser sends the httpOnly "token-ledger" cookie
  // with every request automatically.
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});