import { api } from "./api";

export type DoctorProfileDto = Record<string, unknown> & {
  id: string;
  userId: string;
  verificationStatus: "pending" | "approved" | "rejected";
  status: string;
  isActive: boolean;
};

export type DoctorProfileInput = {
  fullName?: string;
  name?: string;
  specialization?: string;
  specialty?: string;
  department?: string;
  departmentId?: string;
  qualifications?: string | string[];
  registrationNumber?: string;
  experience?: string | number;
  experienceYears?: number;
  consultationFee?: number;
  bio?: string;
  practiceLocation?: string;
  location?: string;
  city?: string;
  consultationModes?: string[] | string;
  credentials?: string[] | string;
  conditions?: string[];
  profileImage?: string;
  image?: string;
};

type ApiEnvelope<T> = { data: T };

export const doctorProfileService = {
  async create(input: DoctorProfileInput): Promise<DoctorProfileDto> {
    const response = await api.post<ApiEnvelope<DoctorProfileDto>>("/doctors/profile", input);
    return response.data;
  },

  async getMyProfile(): Promise<DoctorProfileDto> {
    const response = await api.get<ApiEnvelope<DoctorProfileDto>>("/doctors/me");
    return response.data;
  },

  async updateMyProfile(input: DoctorProfileInput): Promise<DoctorProfileDto> {
    const response = await api.patch<ApiEnvelope<DoctorProfileDto>>("/doctors/me", input);
    return response.data;
  },

  async verify(id: string): Promise<DoctorProfileDto> {
    const response = await api.patch<ApiEnvelope<DoctorProfileDto>>(`/doctors/${encodeURIComponent(id)}/verify`, {});
    return response.data;
  },

  async reject(id: string, reason: string): Promise<DoctorProfileDto> {
    const response = await api.patch<ApiEnvelope<DoctorProfileDto>>(`/doctors/${encodeURIComponent(id)}/reject`, {
      reason,
    });
    return response.data;
  },

  async suspend(id: string): Promise<DoctorProfileDto> {
    const response = await api.patch<ApiEnvelope<DoctorProfileDto>>(`/doctors/${encodeURIComponent(id)}/suspend`, {});
    return response.data;
  },

  async reactivate(id: string): Promise<DoctorProfileDto> {
    const response = await api.patch<ApiEnvelope<DoctorProfileDto>>(`/doctors/${encodeURIComponent(id)}/reactivate`, {});
    return response.data;
  },
};
