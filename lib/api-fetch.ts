export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export type ApiFetchOptions = Omit<RequestInit, "body"> & {
  body?: BodyInit | null;
  /** Explicit API JWT to send as Authorization: Bearer <token>. Overrides auth lookup. */
  token?: string;
  /**
   * Whether to attach the current user's Better Auth API JWT when available:
   * - true (or "optional"): attach JWT if a session exists; send unauthenticated otherwise.
   * - false: never attach Authorization automatically.
   */
  auth?: boolean | "optional";
  /** Optional query string parameters serialized onto the request URL. */
  query?: Record<string, string | number | boolean | undefined | null>;
};

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(message: string, status: number, data: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

export function buildQueryString(
  query?: Record<string, string | number | boolean | undefined | null>,
): string {
  if (!query) return "";
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === "") continue;
    params.set(key, String(value));
  }
  const serialized = params.toString();
  return serialized ? `?${serialized}` : "";
}

async function resolveApiToken(
  authMode: boolean | "optional",
): Promise<string | undefined> {
  if (!authMode) return Promise.resolve(undefined);

  // Client-side: use the Better Auth JWT plugin endpoint (cached, no session token exposure).
  if (typeof window !== "undefined") {
    return import("@/lib/auth-client").then(async ({ getApiToken }) => {
      return (await getApiToken()) ?? undefined;
    });
  }

  // Server Components/services should use `apiServerFetch` (or pass `token`) so this
  // shared module stays safe in client bundles. Returning undefined keeps public calls working.
  return Promise.resolve(undefined);
}

function isFormDataBody(body: BodyInit | null | undefined): boolean {
  return typeof FormData !== "undefined" && body instanceof FormData;
}

function shouldSetJsonContentType(body: BodyInit | null | undefined): boolean {
  if (body === undefined || body === null) return false;
  if (isFormDataBody(body)) return false;
  return typeof body === "string";
}

function buildRequestUrl(path: string, query?: ApiFetchOptions["query"]): string {
  if (/^https?:\/\//i.test(path)) {
    return `${path}${buildQueryString(query)}`;
  }
  const base = (API_BASE_URL ?? "").replace(/\/+$/, "");
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalizedPath}${buildQueryString(query)}`;
}

export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const {
    token: providedToken,
    auth = false,
    headers,
    body,
    query,
    method,
    cache,
    ...rest
  } = options;

  const token =
    typeof providedToken === "string" && providedToken.trim()
      ? providedToken.trim()
      : await resolveApiToken(auth);

  // For explicitly protected client calls, fail early with a clear 401 instead of
  // sending an anonymous request that the backend will reject.
  if (auth === true && !token && typeof window !== "undefined") {
    throw new ApiError("Authentication required", 401, null);
  }

  const mergedHeaders = new Headers(headers);
  if (shouldSetJsonContentType(body) && !mergedHeaders.has("Content-Type")) {
    mergedHeaders.set("Content-Type", "application/json");
  }
  if (token && !mergedHeaders.has("Authorization")) {
    mergedHeaders.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(buildRequestUrl(path, query), {
    ...rest,
    method,
    body,
    headers: mergedHeaders,
    cache: cache ?? "no-store",
  });

  const contentType = response.headers.get("content-type") ?? "";
  const data = contentType.includes("application/json")
    ? await response.json().catch(() => null)
    : await response.text().catch(() => null);

  if (!response.ok) {
    const message =
      typeof data === "object" && data !== null && "message" in data
        ? String((data as { message?: unknown }).message ?? "Request failed")
        : response.statusText || "Request failed";
    throw new ApiError(message, response.status, data);
  }

  return data as T;
}
