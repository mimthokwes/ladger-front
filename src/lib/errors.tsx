// src/lib/errors.ts
import { isAxiosError } from "axios";

export function extractErrorMessage(err: unknown, fallback = "Something went wrong"): string {
  if (isAxiosError<{ error?: string }>(err) && err.response?.data?.error) {
    return err.response.data.error;
  }
  return fallback;
}