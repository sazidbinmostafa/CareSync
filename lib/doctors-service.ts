import { apiFetch, API_BASE_URL } from "@/lib/api-fetch";
import type { Doctor } from "@/lib/care-data";

export type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
};

export type DoctorListParams = {
  search?: string;
  keyword?: string;
  department?: string;
  departmentId?: string;
  location?: string;
  city?: string;
  minFee?: number;
  maxFee?: number;
  sort?: string;
  page?: number;
  limit?: number;
  featured?: boolean;
};

type ApiListEnvelope<T> = {
  data?: T[] | null;
  doctors?: T[];
  departments?: T[];
  pagination?: PaginationMeta;
  meta?: PaginationMeta;
};

type RawDoctorDto = Partial<Doctor> & {
  _id?: string;
  id?: string;
  fullName?: string;
  name?: string;
  departmentName?: string;
  departmentSlug?: string;
  specialization?: string;
  specialty?: string;
  consultationFee?: number;
  profileImage?: string;
  imageUrl?: string;
  image?: string;
  experience?: string | number;
  experienceYears?: number;
  practiceLocation?: string;
  location?: string;
  city?: string;
  conditions?: string[];
  verificationStatus?: string;
  isActive?: boolean;
  rating?: number;
  reviews?: number;
  nextAvailable?: string;
  bio?: string;
};

export function normalizeDoctor(raw: RawDoctorDto): Doctor {
  const location =
    (typeof raw.city === "string" && raw.city) ||
    (typeof raw.practiceLocation === "string" && raw.practiceLocation) ||
    (typeof raw.location === "string" && raw.location) ||
    "Location not specified";

  const experienceYearsRaw =
    raw.experienceYears ??
    (typeof raw.experience === "number"
      ? raw.experience
      : typeof raw.experience === "string"
        ? Number(raw.experience.match(/\d+(?:\.\d+)?/)?.[0] ?? 0)
        : 0);

  const specialization =
    (typeof raw.specialty === "string" && raw.specialty) ||
    (typeof raw.specialization === "string" && raw.specialization) ||
    "General Physician";

  const tags = Array.isArray(raw.tags)
    ? raw.tags.map(String)
    : Array.isArray(raw.conditions)
      ? raw.conditions.map(String)
      : [];

  const image =
    (typeof raw.image === "string" && raw.image) ||
    (typeof raw.profileImage === "string" && raw.profileImage) ||
    (typeof raw.imageUrl === "string" && raw.imageUrl) ||
    "/images/doctors/hero-doctor.png";

  const verificationStatus = raw.verificationStatus;
  const verified =
    typeof raw.verified === "boolean"
      ? raw.verified
      : verificationStatus
        ? verificationStatus === "approved" && raw.isActive !== false
        : false;

  return {
    id: String(raw.id ?? raw._id ?? ""),
    name: String(raw.name || raw.fullName || "Specialist"),
    specialty: String(specialization),
    department: String(raw.department || raw.departmentName || raw.departmentSlug || "General Medicine"),
    city: String(location),
    experienceYears: Number.isFinite(Number(experienceYearsRaw)) ? Number(experienceYearsRaw) : 0,
    rating: Number(raw.rating ?? 0),
    reviews: Number(raw.reviews ?? 0),
    fee: Number(raw.fee ?? raw.consultationFee ?? 0),
    image,
    verified,
    nextAvailable: typeof raw.nextAvailable === "string" && raw.nextAvailable ? raw.nextAvailable : "See available slots",
    tags,
    bio: typeof raw.bio === "string" ? raw.bio : undefined,
  };
}

function unwrapDoctors(payload: ApiListEnvelope<RawDoctorDto> | RawDoctorDto[]): RawDoctorDto[] {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.doctors)) return payload.doctors;
  return [];
}

export async function getDoctors(options: { featured?: boolean } = {}): Promise<Doctor[]> {
  if (!API_BASE_URL) return [];
  try {
    const query = options.featured ? "?featured=true&limit=6" : "?limit=50";
    const payload = await apiFetch<ApiListEnvelope<RawDoctorDto> | RawDoctorDto[]>(
      `/doctors${query}`,
      { auth: false, cache: "no-store", signal: AbortSignal.timeout(8000) },
    );
    return unwrapDoctors(payload).map(normalizeDoctor).filter((d) => d.id);
  } catch {
    return [];
  }
}

export async function getFeaturedDoctors(): Promise<Doctor[]> {
  return getDoctors({ featured: true });
}

/** Server-filtered, paginated public doctor search. No demo fallback. */
export async function listDoctors(params: DoctorListParams = {}): Promise<{
  doctors: Doctor[];
  pagination: PaginationMeta | null;
}> {
  const payload = await apiFetch<ApiListEnvelope<RawDoctorDto>>(`/doctors`, {
    auth: false,
    query: {
      search: params.search,
      keyword: params.keyword,
      department: params.department,
      departmentId: params.departmentId,
      location: params.location,
      city: params.city,
      minFee: params.minFee,
      maxFee: params.maxFee,
      sort: params.sort,
      page: params.page,
      limit: params.limit,
      featured: params.featured,
    },
    cache: "no-store",
  });

  return {
    doctors: unwrapDoctors(payload).map(normalizeDoctor).filter((d) => d.id),
    pagination: payload?.pagination ?? payload?.meta ?? null,
  };
}

export async function getDoctorById(id: string): Promise<Doctor | null> {
  try {
    const payload = await apiFetch<{ data: RawDoctorDto } | RawDoctorDto>(`/doctors/${encodeURIComponent(id)}`, {
      auth: false,
      cache: "no-store",
    });
    const raw = payload && typeof payload === "object" && "data" in payload && (payload as { data?: unknown }).data
      ? (payload as { data: RawDoctorDto }).data
      : (payload as RawDoctorDto);
    if (!raw || typeof raw !== "object") return null;
    const doctor = normalizeDoctor(raw);
    return doctor.id ? doctor : null;
  } catch {
    return null;
  }
}
