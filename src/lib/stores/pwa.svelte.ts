interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
  prompt(): Promise<void>;
}

export type InstallResult =
  | "accepted"
  | "dismissed"
  | "already-installed"
  | "ios-guide"
  | "manual-guide";

class PwaStore {
  deferredPrompt = $state<BeforeInstallPromptEvent | null>(null);
  isInstalled = $state<boolean>(false);
  isIos = $state<boolean>(false);
  isInsecureLan = $state<boolean>(false);
  swReady = $state<boolean>(false);
  installing = $state<boolean>(false);

  private initialized = false;

  get canPrompt(): boolean {
    return !this.isInstalled && this.deferredPrompt !== null;
  }

  init() {
    if (this.initialized || typeof window === "undefined") return;
    this.initialized = true;

    const ua = window.navigator.userAgent;
    const isAppleTouch =
      /iphone|ipad|ipod/i.test(ua) ||
      (window.navigator.platform === "MacIntel" && window.navigator.maxTouchPoints > 1);
    this.isIos = isAppleTouch;

    const standaloneMatch = window.matchMedia("(display-mode: standalone)");
    const isStandaloneIos = Boolean(
      (window.navigator as Navigator & { standalone?: boolean }).standalone
    );
    this.isInstalled = standaloneMatch.matches || isStandaloneIos;

    standaloneMatch.addEventListener?.("change", (e) => {
      if (e.matches) {
        this.isInstalled = true;
        this.deferredPrompt = null;
      }
    });

    const { protocol, hostname } = window.location;
    this.isInsecureLan =
      protocol !== "https:" &&
      hostname !== "localhost" &&
      hostname !== "127.0.0.1" &&
      hostname !== "[::1]";

    window.addEventListener("beforeinstallprompt", (event) => {
      event.preventDefault();
      this.deferredPrompt = event as BeforeInstallPromptEvent;
    });

    window.addEventListener("appinstalled", () => {
      this.isInstalled = true;
      this.deferredPrompt = null;
    });

    if ("caches" in window) {
      window.caches
        .keys()
        .then((keys) => Promise.all(keys.map((key) => window.caches.delete(key))))
        .catch(() => undefined);
    }

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw-v2.js", { scope: "/", updateViaCache: "none" })
        .then((registration) => {
          this.swReady = true;
          registration.update().catch(() => undefined);
        })
        .catch(() => {
          this.swReady = false;
        });
    }
  }

  async triggerInstall(): Promise<InstallResult> {
    if (this.isInstalled) return "already-installed";

    if (this.deferredPrompt) {
      this.installing = true;
      try {
        await this.deferredPrompt.prompt();
        const choice = await this.deferredPrompt.userChoice;
        if (choice.outcome === "accepted") {
          this.isInstalled = true;
          this.deferredPrompt = null;
          return "accepted";
        }
        return "dismissed";
      } finally {
        this.installing = false;
      }
    }

    if (this.isIos) return "ios-guide";
    return "manual-guide";
  }
}

export const pwaStore = new PwaStore();
