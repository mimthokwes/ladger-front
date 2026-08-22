// src/lib/googleAuth.ts
import { toast } from "./toast";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: any) => void;
          prompt: (notification?: any) => void;
          renderButton: (parent: HTMLElement, options: any) => void;
        };
        oauth2: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (response: { access_token?: string; error?: string }) => void;
            error_callback?: (error: any) => void;
          }) => {
            requestAccessToken: (options?: { prompt?: string }) => void;
          };
        };
      };
    };
  }
}

let scriptLoadingPromise: Promise<void> | null = null;

export function loadGoogleScript(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.google?.accounts) return Promise.resolve();

  if (!scriptLoadingPromise) {
    scriptLoadingPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.onload = () => resolve();
      script.onerror = () => {
        scriptLoadingPromise = null;
        reject(new Error("Gagal memuat Google Sign-In SDK"));
      };
      document.head.appendChild(script);
    });
  }

  return scriptLoadingPromise;
}

export async function initiateGoogleSignIn(
  onSuccess: (payload: { token?: string; credential?: string }) => void,
  onError?: (errMessage: string) => void
) {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  if (!clientId || clientId.trim() === "" || clientId === "your_google_client_id_here") {
    toast.error(
      "Google Client ID belum diatur di .env (VITE_GOOGLE_CLIENT_ID). Silakan isi key Google Anda."
    );
    if (onError) onError("Google Client ID belum diatur di .env.");
    return;
  }

  try {
    await loadGoogleScript();

    if (!window.google?.accounts?.oauth2) {
      toast.error("Google SDK tidak tersedia.");
      return;
    }

    const tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: "email profile openid",
      callback: (tokenResponse) => {
        if (tokenResponse.error) {
          toast.error("Gagal autentikasi Google: " + tokenResponse.error);
          if (onError) onError(tokenResponse.error);
          return;
        }

        if (tokenResponse.access_token) {
          onSuccess({ token: tokenResponse.access_token });
        }
      },
      error_callback: (error) => {
        console.error("Google Auth Error:", error);
        toast.error("Google Sign-In ditutup atau terjadi kesalahan.");
        if (onError) onError("Google Sign-In dibatalkan.");
      },
    });

    tokenClient.requestAccessToken({ prompt: "select_account" });
  } catch (err: any) {
    console.error("Google Init Error:", err);
    toast.error(err?.message || "Terjadi kesalahan saat membuka Google Sign-In.");
    if (onError) onError(err?.message || "Google Init Error");
  }
}
