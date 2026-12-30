import { API_BASE_URL, apiFetch } from "@/lib/api-fetch";
import { featuredDoctors, type Doctor } from "@/lib/care-data";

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
  fullName?: string;
  departmentName?: string;
  departmentSlug?: string;
  specialization?: string;
  consultationFee?: number;
  profileImage?: string;
  imageUrl?: string;
  experience?: string | number;
  experienceYears?: number;
  practiceLocation?: string;
  location?: string;
  conditions?: string[];
  verificationStatus?: string;
  isActive?: boolean;
};

export function normalizeDoctor(raw: RawDoctorDto): Doctor {
  const fallback = featuredDoctors[0];
  const location =
    (typeof raw.city === "string" && raw.city) ||
    (typeof raw.practiceLocation === "string" && raw.practiceLocation) ||
    (typeof raw.location === "string" && raw.location) ||
    "Dhaka";

  const experienceYearsRaw =
    raw.experienceYears ??
    (typeof raw.experience === "number"
      ? raw.experience
      : typeof raw.experience === "string"
        ? Number(raw.experience.match(/\d+(?:\.\d+)?/)?.[0] ?? 0)
        : 0);

  const specialization =
    (typeof raw.specialty === "string" && raw.specialty) ||
    raw.specialization ||
    fallback.specialty;

  const tags = Array.isArray(raw.tags)
    ? raw.tags.map(String)
    : Array.isArray(raw.conditions)
      ? raw.conditions.map(String)
      : [];

  const image =
    (typeof raw.image === "string" && raw.image) ||
    (typeof raw.profileImage === "string" && raw.profileImage) ||
    (typeof raw.imageUrl === "string" && raw.imageUrl) ||
    fallback.image;

  const verificationStatus = raw.verificationStatus;
  const verified =
    typeof raw.verified === "boolean"
      ? raw.verified
      : verificationStatus
        ? verificationStatus === "approved" && raw.isActive !== false
        : true;

  return {
    id: String(raw.id ?? raw._id ?? "doctor"),
    name: String(raw.name || raw.fullName || "Specialist"),
    specialty: String(specialization),
    department: String(raw.department || raw.departmentName || raw.departmentSlug || fallback.department),
    city: String(location),
    experienceYears: Number.isFinite(Number(experienceYearsRaw)) ? Number(experienceYearsRaw) : 0,
    rating: Number(raw.rating ?? 0),
    reviews: Number(raw.reviews ?? 0),
    fee: Number(raw.fee ?? raw.consultationFee ?? 0),
    image,
    verified,
    nextAvailable: raw.nextAvailable || "See available slots",
    tags,
    bio: raw.bio,
  };
}

function unwrapDoctors(payload: ApiListEnvelope<RawDoctorDto> | RawDoctorDto[]): RawDoctorDto[] {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.doctors)) return payload.doctors;
  return [];
}

/**
 * Public doctor list (unauthenticated). Falls back to the demo catalogue only when
 * the API is unreachable or returns an empty unfiltered catalogue, so the public
 * marketing pages remain usable before production data is seeded.
 */
export async function getDoctors(options: { featured?: boolean } = {}): Promise<Doctor[]> {
  if (!API_BASE_URL) {
    return options.featured ? featuredDoctors.slice(0, 3) : featuredDoctors;
  }

  try {
    const query = options.featured ? "?featured=true" : "?limit=50";
    const payload = await apiFetch<ApiListEnvelope<RawDoctorDto> | RawDoctorDto[]>(
      `/doctors${query}`,
      {
        auth: false,
        cache: "no-store",
        signal: AbortSignal.timeout(4000),
      },
    );
    const list = unwrapDoctors(payload);
    if (list.length === 0) {
      return options.featured ? featuredDoctors.slice(0, 3) : featuredDoctors;
    }
    return list.map(normalizeDoctor);
  } catch {
    return options.featured ? featuredDoctors.slice(0, 3) : featuredDoctors;
  }
}

export async function getFeaturedDoctors(): Promise<Doctor[]> {
  return getDoctors({ featured: true });
}

/**
 * Server-filtered, paginated public doctor search. Never falls back to demo data
 * so filtered results and pagination counts always reflect the backend.
 */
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
    doctors: unwrapDoctors(payload).map(normalizeDoctor),
    pagination: payload?.pagination ?? payload?.meta ?? null,
  };
}

export async function getDoctorById(id: string): Promise<RawDoctorDto> {
  const payload = await apiFetch<{ data: RawDoctorDto } | RawDoctorDto>(`/doctors/${encodeURIComponent(id)}`, {
    auth: false,
    cache: "no-store",
  });
  if (payload && typeof payload === "object" && "data" in payload && payload.data) {
    return payload.data;
  }
  return payload as RawDoctorDto;
}
