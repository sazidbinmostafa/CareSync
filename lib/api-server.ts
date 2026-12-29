
import "server-only";

import { apiFetch, type ApiFetchOptions } from "./api-fetch";
import { getServerApiToken } from "./server-token";

export async function apiServerFetch<T>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<T> {
  const {
    auth = false,
    token: providedToken,
  } = options;

  const token =
    typeof providedToken === "string" && providedToken.trim()
      ? providedToken.trim()
      : auth
        ? (await getServerApiToken()) ?? undefined
        : undefined;

  return apiFetch<T>(path, {
    ...options,
    token,
    auth: false,
  });
}
