import "server-only";
import { cookies } from "next/headers";
import { auth } from "./auth";

function isJwt(value: unknown): value is string {
  return typeof value === "string" && value.split(".").length === 3;
}

function shouldRethrowFrameworkSignal(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const digest = (error as { digest?: unknown }).digest;
  if (typeof digest === "string" && digest.startsWith("NEXT_")) return true;
  const message = (error as { message?: unknown }).message;
  if (typeof message === "string") {
    return (
      message.includes("NEXT_HTTP_ERROR_FALLBACK") ||
      message.includes("Dynamic server usage") ||
      message.includes("blocking-prerender") ||
      message.includes("prerendering")
    );
  }
  return false;
}

/**
 * Server-side helper: mints a signed API JWT from the caller's Better Auth session cookie.
 * Never exposes or reuses the session token itself. Returns null when unauthenticated.
 */
export async function getServerApiToken(cookieHeader?: string): Promise<string | null> {
  let resolvedCookieHeader = cookieHeader;

  if (!resolvedCookieHeader) {
    try {
      const store = await cookies();
      resolvedCookieHeader = store.toString();
    } catch (error) {
      if (shouldRethrowFrameworkSignal(error)) throw error;
      return null;
    }
  }

  if (!resolvedCookieHeader.trim()) return null;

  try {
    const result = await auth.api.getToken({
      headers: new Headers({ cookie: resolvedCookieHeader }),
    });
    return result && isJwt(result.token) ? result.token : null;
  } catch (error) {
    if (shouldRethrowFrameworkSignal(error)) throw error;
    return null;
  }
}
