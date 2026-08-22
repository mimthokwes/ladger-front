import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient.tsx";
import { AuthProvider } from "./context/AuthContext.tsx";
import { SettingsProvider } from "./context/SettingsContext.tsx";
import { Toaster } from "@components/Toast.tsx";
import { registerSW } from "virtual:pwa-register";
import "lenis/dist/lenis.css";
import "./index.css";
import App from "./App.tsx";

// Register Service Worker for PWA (Mobile & Desktop App Installation)
registerSW({
  immediate: true,
  onNeedRefresh() {
    console.log("[PWA] Update konten aplikasi baru tersedia.");
  },
  onOfflineReady() {
    console.log("[PWA] Ladger siap dijalankan secara offline.");
  },
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <SettingsProvider>
          <App />
        </SettingsProvider>
      </AuthProvider>
    </QueryClientProvider>
    <Toaster />
  </StrictMode>
);