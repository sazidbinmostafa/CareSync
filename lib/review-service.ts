import { api } from "@/lib/api";
import { apiFetch } from "@/lib/api-fetch";

export type DoctorReviewItem = {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  patient?: { name: string; image?: string } | null;
};

export type DoctorRatingSummary = {
  average: number;
  total: number;
  distribution: Record<string, number>;
};

type ReviewsEnvelope = {
  data?: DoctorReviewItem[];
  reviews?: DoctorReviewItem[];
  ratingSummary?: DoctorRatingSummary | null;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  } | null;
};

export const reviewService = {
  async listForDoctor(
    doctorId: string,
    params: { page?: number; limit?: number } = {},
  ): Promise<{
    reviews: DoctorReviewItem[];
    ratingSummary: DoctorRatingSummary | null;
    pagination: ReviewsEnvelope["pagination"];
  }> {
    const res = await apiFetch<ReviewsEnvelope>(
      `/doctors/${encodeURIComponent(doctorId)}/reviews`,
      { auth: false, query: params, cache: "no-store" },
    );
    const reviews = Array.isArray(res?.data)
      ? res.data
      : Array.isArray(res?.reviews)
        ? res.reviews
        : [];
    return {
      reviews,
      ratingSummary: res?.ratingSummary ?? null,
      pagination: res?.pagination ?? null,
    };
  },

  async createForAppointment(
    appointmentId: string,
    input: { rating: number; comment: string },
  ) {
    const res = await api.post<{ data: DoctorReviewItem }>(
      `/appointments/${encodeURIComponent(appointmentId)}/reviews`,
      input,
    );
    return res.data;
  },
};
