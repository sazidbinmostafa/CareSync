import type { Department } from "@/types/department";
import { api } from "./api";
import { apiFetch } from "./api-fetch";

type ApiEnvelope<T> = {
  success?: boolean;
  message?: string;
  data: T;
  departments?: Department[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
};

function unwrapList(response: ApiEnvelope<Department[]>): Department[] {
  if (Array.isArray(response.data)) return response.data;
  if (Array.isArray(response.departments)) return response.departments;
  return [];
}

export const departmentService = {
  async listPublic(params: { page?: number; limit?: number; search?: string } = {}) {
    const query = new URLSearchParams();
    if (params.page) query.set("page", String(params.page));
    if (params.limit) query.set("limit", String(params.limit));
    if (params.search) query.set("search", params.search);
    const qs = query.toString();
    const response = await apiFetch<ApiEnvelope<Department[]>>(
      `/departments${qs ? `?${qs}` : ""}`,
      { auth: false },
    );
    return {
      departments: unwrapList(response),
      pagination: response.pagination ?? null,
    };
  },

  async getByIdOrSlug(idOrSlug: string): Promise<Department> {
    const response = await apiFetch<ApiEnvelope<Department>>(
      `/departments/${encodeURIComponent(idOrSlug)}`,
      { auth: false },
    );
    return response.data;
  },

  async listAdmin(): Promise<Department[]> {
    const response = await api.get<ApiEnvelope<Department[]>>("/departments/admin/all");
    return unwrapList(response);
  },

  async create(input: Pick<Department, "name"> & Partial<Pick<Department, "description" | "image" | "slug">>) {
    const response = await api.post<ApiEnvelope<Department>>("/departments", input);
    return response.data;
  },

  async update(id: string, input: Partial<Pick<Department, "name" | "description" | "image" | "isActive">>) {
    const response = await api.patch<ApiEnvelope<Department>>(`/departments/${encodeURIComponent(id)}`, input);
    return response.data;
  },

  async deactivate(id: string) {
    const response = await api.delete<ApiEnvelope<Department>>(`/departments/${encodeURIComponent(id)}`);
    return response.data;
  },

  async activate(id: string) {
    const response = await api.patch<ApiEnvelope<Department>>(`/departments/${encodeURIComponent(id)}/activate`, {});
    return response.data;
  },
};
