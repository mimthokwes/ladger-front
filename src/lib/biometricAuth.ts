// src/lib/biometricAuth.ts

const BIOMETRIC_KEY = "ladger_biometric_enrolled";
const BIOMETRIC_USER_KEY = "ladger_biometric_user";

export interface BiometricUserInfo {
  email: string;
  name: string;
  enrolledAt: string;
  credentialId?: string;
}

/**
 * Check if the browser and OS support platform biometrics (Touch ID, Windows Hello, Android Fingerprint).
 */
export async function isBiometricAvailable(): Promise<boolean> {
  if (
    typeof window === "undefined" ||
    !window.PublicKeyCredential ||
    !navigator.credentials
  ) {
    return false;
  }

  try {
    const available =
      await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
    return Boolean(available);
  } catch (err) {
    console.warn("[Biometric] Availability check failed:", err);
    return false;
  }
}

/**
 * Check if running in PWA standalone mode.
 */
export function isPWA(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as any).standalone === true ||
    document.referrer.includes("android-app://")
  );
}

/**
 * Check if biometrics has been enrolled on this device.
 */
export function isBiometricEnrolled(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(BIOMETRIC_KEY) === "true";
}

/**
 * Get enrolled biometric user info.
 */
export function getEnrolledBiometricUser(): BiometricUserInfo | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(BIOMETRIC_USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/**
 * Register/Enroll platform biometrics for the current logged-in user.
 */
export async function registerBiometric(user: { email: string; name: string }): Promise<boolean> {
  const supported = await isBiometricAvailable();
  if (!supported) {
    throw new Error("Sensor biometrik tidak tersedia atau tidak didukung di perangkat ini.");
  }

  try {
    const challenge = new Uint8Array(32);
    window.crypto.getRandomValues(challenge);

    const encoder = new TextEncoder();
    const userIdBuffer = encoder.encode(user.email);

    const credential = (await navigator.credentials.create({
      publicKey: {
        challenge,
        rp: {
          name: "Ladger App",
          id: window.location.hostname,
        },
        user: {
          id: userIdBuffer,
          name: user.email,
          displayName: user.name || user.email,
        },
        pubKeyCredParams: [
          { alg: -7, type: "public-key" },  // ES256
          { alg: -257, type: "public-key" }, // RS256
        ],
        authenticatorSelection: {
          authenticatorAttachment: "platform",
          userVerification: "required",
          residentKey: "preferred",
        },
        timeout: 60000,
        attestation: "none",
      },
    })) as PublicKeyCredential | null;

    if (!credential) {
      throw new Error("Verifikasi biometrik dibatalkan.");
    }

    const info: BiometricUserInfo = {
      email: user.email,
      name: user.name,
      enrolledAt: new Date().toISOString(),
      credentialId: credential.id,
    };

    localStorage.setItem(BIOMETRIC_KEY, "true");
    localStorage.setItem(BIOMETRIC_USER_KEY, JSON.stringify(info));
    return true;
  } catch (err: any) {
    if (err.name === "NotAllowedError") {
      throw new Error("Pendaftaran biometrik dibatalkan oleh pengguna.");
    }
    throw new Error(err.message || "Gagal mendaftarkan sidik jari.");
  }
}

/**
 * Verify platform biometric to log in.
 */
export async function verifyBiometric(): Promise<BiometricUserInfo> {
  const enrolledUser = getEnrolledBiometricUser();
  if (!enrolledUser) {
    throw new Error("Belum ada sidik jari yang didaftarkan pada perangkat ini.");
  }

  const supported = await isBiometricAvailable();
  if (!supported) {
    throw new Error("Sensor biometrik tidak tersedia di perangkat ini.");
  }

  try {
    const challenge = new Uint8Array(32);
    window.crypto.getRandomValues(challenge);

    const assertion = await navigator.credentials.get({
      publicKey: {
        challenge,
        timeout: 60000,
        userVerification: "required",
        rpId: window.location.hostname,
      },
    });

    if (!assertion) {
      throw new Error("Autentikasi sidik jari dibatalkan.");
    }

    return enrolledUser;
  } catch (err: any) {
    if (err.name === "NotAllowedError") {
      throw new Error("Verifikasi sidik jari dibatalkan oleh pengguna.");
    }
    throw new Error(err.message || "Verifikasi sidik jari gagal.");
  }
}

/**
 * Disable/Remove biometrics on this device.
 */
export function removeBiometric(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(BIOMETRIC_KEY);
  localStorage.removeItem(BIOMETRIC_USER_KEY);
}
