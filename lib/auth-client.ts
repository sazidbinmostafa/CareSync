"use client";

import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import type { auth } from "./auth";

type CachedToken = {
  token: string;
  expiresAtMs: number;
};

let cachedToken: CachedToken | null = null;
let inFlightTokenRequest: Promise<string | null> | null = null;

export function clearApiTokenCache(): void {
  cachedToken = null;
  inFlightTokenRequest = null;
}

function decodeJwtExpMs(jwt: string): number | null {
  try {
    const parts = jwt.split(".");
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(base64)) as { exp?: unknown };
    return typeof payload.exp === "number" && Number.isFinite(payload.exp)
      ? payload.exp * 1000
      : null;
  } catch {
    return null;
  }
}

function isUsableJwt(value: unknown): value is string {
  if (typeof value !== "string") return false;
  if (value.split(".").length !== 3) return false;
  const expMs = decodeJwtExpMs(value);
  return expMs !== null && expMs > Date.now() + 5_000;
}

const tokenCachePlugin = {
  id: "caresync-api-token-cache",
  name: "CareSync API Token Cache",
  hooks: {
    onSuccess(context: { request?: unknown }) {
      try {
        const raw =
          context.request instanceof Request
            ? context.request.url
            : typeof context.request === "string"
              ? context.request
              : String(context.request ?? "");
        if (
          raw.includes("/sign-in") ||
          raw.includes("/sign-up") ||
          raw.includes("/sign-out") ||
          raw.includes("/revoke-sessions")
        ) {
          clearApiTokenCache();
        }
      } catch {
        // Ignore malformed request descriptors.
      }
    },
  },
};

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL ?? process.env.BETTER_AUTH_URL,
  plugins: [inferAdditionalFields<typeof auth>(), jwtClient()],
  fetchOptions: {
    plugins: [tokenCachePlugin],
  },
});

const baseSignOut = authClient.signOut;
export const signIn = authClient.signIn;
export const signUp = authClient.signUp;
export const useSession = authClient.useSession;

export const signOut: typeof baseSignOut = async (...args) => {
  clearApiTokenCache();
  return baseSignOut(...args);
};

/**
 * Obtain a signed Better Auth API JWT from GET /api/auth/token (EdDSA JWT).
 * Never returns the Better Auth session token or session cookie value.
 * Cached in memory until shortly before JWT expiry and shared across parallel requests.
 */
export async function getApiToken(): Promise<string | null> {
  if (typeof window === "undefined") return null;

  const now = Date.now();
  if (cachedToken && cachedToken.expiresAtMs - 30_000 > now) {
    return cachedToken.token;
  }

  if (inFlightTokenRequest) {
    return inFlightTokenRequest;
  }

  inFlightTokenRequest = (async () => {
    try {
      const result: unknown = await authClient.$fetch("/token", {
        method: "GET",
        throw: true,
      });

      // Handle both `throw: true` (raw body) and wrapped `{ data, error }` shapes defensively.
      const root =
        result && typeof result === "object" ? (result as Record<string, unknown>) : null;
      const directToken = root?.token;
      const nested =
        root?.data && typeof root.data === "object"
          ? (root.data as Record<string, unknown>).token
          : undefined;
      const candidate = directToken ?? nested;

      if (!isUsableJwt(candidate)) return null;
      const expMs = decodeJwtExpMs(candidate) ?? now + 5 * 60_000;
      cachedToken = { token: candidate, expiresAtMs: expMs };
      return candidate;
    } catch {
      return null;
    } finally {
      inFlightTokenRequest = null;
    }
  })();

  return inFlightTokenRequest;
}
