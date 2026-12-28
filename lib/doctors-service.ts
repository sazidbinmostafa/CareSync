import { API_BASE_URL, apiFetch } from "@/lib/api-fetch";
import { featuredDoctors, type Doctor } from "@/lib/care-data";

/**
 * Backend-ready doctor catalogue loader.
 *
 * When NEXT_PUBLIC_API_URL is configured, doctors are loaded from the Express/MongoDB
 * API. Until that backend exists, the UI falls back to the demo catalogue so every
 * page remains fully interactive.
 */
export async function getDoctors(options: { featured?: boolean } = {}): Promise<Doctor[]> {
  if (!API_BASE_URL) {
    return options.featured ? featuredDoctors.slice(0, 3) : featuredDoctors;
  }

  try {
    const query = options.featured ? "?featured=true" : "";
    const payload = await apiFetch<Doctor[] | { data?: Doctor[]; doctors?: Doctor[] }>(
      `/doctors${query}`,
      {
        cache: "no-store",
        signal: AbortSignal.timeout(4000),
      },
    );
    const list = Array.isArray(payload)
      ? payload
      : (payload?.data ?? payload?.doctors ?? []);
    if (!Array.isArray(list) || list.length === 0) {
      throw new Error("Empty doctor catalogue");
    }
    return list.map(normalizeDoctor);
  } catch {
    return options.featured ? featuredDoctors.slice(0, 3) : featuredDoctors;
  }
}

export async function getFeaturedDoctors(): Promise<Doctor[]> {
  return getDoctors({ featured: true });
}

function normalizeDoctor(raw: Partial<Doctor> & { _id?: string }): Doctor {
  const fallback = featuredDoctors[0];
  return {
    id: String(raw.id ?? raw._id ?? "doctor"),
    name: raw.name ?? "Specialist",
    specialty: raw.specialty ?? fallback.specialty,
    department: raw.department ?? fallback.department,
    city: raw.city ?? "Dhaka",
    experienceYears: Number(raw.experienceYears ?? 0),
    rating: Number(raw.rating ?? 4.8),
    reviews: Number(raw.reviews ?? 0),
    fee: Number(raw.fee ?? 0),
    image: raw.image ?? fallback.image,
    verified: raw.verified ?? true,
    nextAvailable: raw.nextAvailable ?? "Contact for availability",
    tags: Array.isArray(raw.tags) ? raw.tags : [],
    bio: raw.bio,
  };
}
