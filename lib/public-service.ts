import { apiFetch } from "@/lib/api-fetch";

export type PublicStats = {
  activeDepartments: number;
  approvedDoctors: number;
  totalAppointments: number;
  completedAppointments: number;
  totalReviews: number;
  averageRating: number;
  currency: string;
};

export type PublicReview = {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  patient: { name: string; image: string };
  doctor: {
    id: string;
    fullName: string;
    specialization: string;
    department: string;
    profileImage: string;
  } | null;
};

export async function getPublicStats(): Promise<PublicStats | null> {
  try {
    const res = await apiFetch<{ data?: PublicStats } & Partial<PublicStats>>("/analytics/public", { auth: false, cache: "no-store" });
    const d = (res && typeof res === "object" && "data" in res ? (res as { data?: PublicStats }).data : res) as PublicStats | undefined;
    if (!d || typeof d !== "object") return null;
    return {
      activeDepartments: Number(d.activeDepartments ?? 0),
      approvedDoctors: Number(d.approvedDoctors ?? 0),
      totalAppointments: Number(d.totalAppointments ?? 0),
      completedAppointments: Number(d.completedAppointments ?? 0),
      totalReviews: Number(d.totalReviews ?? 0),
      averageRating: Number(d.averageRating ?? 0),
      currency: typeof d.currency === "string" ? d.currency : "BDT",
    };
  } catch {
    return null;
  }
}

export async function getRecentPublicReviews(limit = 6): Promise<PublicReview[]> {
  try {
    const res = await apiFetch<{ data?: PublicReview[]; reviews?: PublicReview[] }>(`/reviews`, {
      auth: false,
      cache: "no-store",
      query: { limit, page: 1 },
    });
    const list = Array.isArray(res?.data) ? res.data : Array.isArray(res?.reviews) ? res.reviews : [];
    return list.filter((r): r is PublicReview => !!r && typeof r === "object" && typeof (r as PublicReview).id === "string");
  } catch {
    return [];
  }
}

