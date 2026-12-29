import { apiFetch, type ApiFetchOptions } from "./api-fetch";

type ApiRequestOptions = Omit<ApiFetchOptions, "method" | "body" | "token">;

function withAuth(token: string | undefined, options: ApiRequestOptions = {}): ApiFetchOptions {
  return {
    ...options,
    auth: options.auth !== undefined ? options.auth : true,
    token,
  };
}

export const api = {
  get: <T>(path: string, token?: string, options?: ApiRequestOptions) =>
    apiFetch<T>(path, { ...withAuth(token, options), method: "GET" }),

  post: <T>(path: string, body: unknown, token?: string, options?: ApiRequestOptions) =>
    apiFetch<T>(path, {
      ...withAuth(token, options),
      method: "POST",
      body: body instanceof FormData ? body : JSON.stringify(body),
    }),

  put: <T>(path: string, body: unknown, token?: string, options?: ApiRequestOptions) =>
    apiFetch<T>(path, {
      ...withAuth(token, options),
      method: "PUT",
      body: body instanceof FormData ? body : JSON.stringify(body),
    }),

  patch: <T>(path: string, body: unknown, token?: string, options?: ApiRequestOptions) =>
    apiFetch<T>(path, {
      ...withAuth(token, options),
      method: "PATCH",
      body: body instanceof FormData ? body : JSON.stringify(body),
    }),

  delete: <T>(path: string, token?: string, options?: ApiRequestOptions) =>
    apiFetch<T>(path, { ...withAuth(token, options), method: "DELETE" }),
};
