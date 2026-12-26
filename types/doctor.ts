export type DoctorVerificationStatus = "pending" | "approved" | "rejected";

export interface DoctorProfile {
  _id: string;
  userId: string;
  fullName: string;
  profileImage?: string;
  qualifications: string[];
  experience: string;
  departmentId: string;
  consultationFee: number;
  bio?: string;
  registrationNumber: string;
  credentials: string[];
  verificationStatus: DoctorVerificationStatus;
  isActive: boolean;
  location?: string;
  address?: string;
  city?: string;
  createdAt: string;
  updatedAt: string;
}