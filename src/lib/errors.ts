import { isAxiosError } from "axios";

export function extractErrorMessage(err: unknown, fallback = "Something went wrong"): string {
  if (isAxiosError<{ error?: unknown }>(err) && err.response?.data?.error) {
    const raw = err.response.data.error;
    if (typeof raw === "string") return raw;
    return JSON.stringify(raw);
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return fallback;
}
