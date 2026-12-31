import { api } from "@/lib/api";
import type { AppointmentDto, PaginationDto } from "@/lib/appointment-service";
import type { PaymentDto } from "@/lib/payment-service";

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image: string | null;
  phone: string | null;
  role: "patient" | "operator" | "admin" | string;
  isBlocked: boolean;
  status: "active" | "blocked" | string;
  createdAt: string | null;
  updatedAt: string | null;
};

export type AdminDoctor = {
  id: string;
  userId: string;
  fullName: string;
  name: string;
  profileImage: string;
  qualifications: string[];
  specialization: string;
  department: string;
  departmentId: string;
  registrationNumber: string;
  experience: string;
  experienceYears: number;
  consultationFee: number;
  bio: string;
  location: string;
  city: string;
  consultationModes: string[];
  verificationStatus: "pending" | "approved" | "rejected" | string;
  status: "pending" | "approved" | "rejected" | "suspended" | string;
  isActive: boolean;
  featured: boolean;
  rejectionReason: string | null;
  verifiedAt: string | null;
  createdAt: string | null;
};

export type AdminAnalytics = {
  totalRegisteredUsers: number;
  usersByRole: { patient: number; operator: number; admin: number };
  blockedUsers: number;
  totalApprovedDoctors: number;
  activeApprovedDoctors: number;
  totalDoctors: number;
  pendingDoctors: number;
  totalDepartments: number;
  activeDepartments: number;
  totalAppointments: number;
  totalActiveAppointments: number;
  completedAppointments: number;
  cancelledAppointments: number;
  pendingAppointments: number;
  appointmentStatusCounts: Record<string, number>;
  platformRevenue: number;
  grossPaidRevenue: number;
  platformEarnings: number | null;
  revenueNote: string;
  currency: string;
  topSpecialties: Array<{
    specialty: string;
    department: string | null;
    appointments: number;
  }>;
  paymentTransactionStats: {
    totalTransactions: number;
    paidTransactions: number;
    pendingTransactions: number;
    initiatedTransactions: number;
    failedTransactions: number;
    refundedTransactions: number;
    totalTransactionVolume: number;
    paidAmount: number;
    pendingAmount: number;
    failedAmount: number;
    refundedAmount: number;
    currency: string;
  };
  monthlyBookingTrends: Array<{ month: string; bookings: number; count: number }>;
  monthlyRevenueTrends: Array<{ month: string; revenue: number; amount: number }>;
};

type Envelope<T> = {
  data?: T;
  users?: AdminUser[];
  doctors?: AdminDoctor[];
  appointments?: AppointmentDto[];
  payments?: PaymentDto[];
  pagination?: PaginationDto | null;
};

export const adminService = {
  async getAnalytics(): Promise<AdminAnalytics> {
    const res = await api.get<Envelope<AdminAnalytics>>("/analytics/admin");
    return res.data as AdminAnalytics;
  },

  async listUsers(params: {
    search?: string;
    role?: string;
    status?: string;
    page?: number;
    limit?: number;
  } = {}): Promise<{ users: AdminUser[]; pagination: PaginationDto | null }> {
    const res = await api.get<Envelope<AdminUser[]>>("/admin/users", undefined, {
      query: params,
    });
    return {
      users: Array.isArray(res.data) ? res.data : (res.users ?? []),
      pagination: res.pagination ?? null,
    };
  },

  async updateUserStatus(userId: string, isBlocked: boolean): Promise<AdminUser> {
    const res = await api.patch<Envelope<AdminUser>>(
      `/admin/users/${encodeURIComponent(userId)}/status`,
      { isBlocked },
    );
    return res.data as AdminUser;
  },

  async updateUserRole(
    userId: string,
    role: "patient" | "operator" | "admin",
  ): Promise<AdminUser> {
    const res = await api.patch<Envelope<AdminUser>>(
      `/admin/users/${encodeURIComponent(userId)}/role`,
      { role },
    );
    return res.data as AdminUser;
  },

  async listDoctors(params: {
    status?: string;
    page?: number;
    limit?: number;
  } = {}): Promise<{ doctors: AdminDoctor[]; pagination: PaginationDto | null }> {
    const res = await api.get<Envelope<AdminDoctor[]>>("/admin/doctors", undefined, {
      query: params,
    });
    return {
      doctors: Array.isArray(res.data) ? res.data : (res.doctors ?? []),
      pagination: res.pagination ?? null,
    };
  },

  async verifyDoctor(id: string): Promise<AdminDoctor> {
    const res = await api.patch<Envelope<AdminDoctor>>(
      `/admin/doctors/${encodeURIComponent(id)}/verify`,
      {},
    );
    return res.data as AdminDoctor;
  },

  async rejectDoctor(id: string, reason: string): Promise<AdminDoctor> {
    const res = await api.patch<Envelope<AdminDoctor>>(
      `/admin/doctors/${encodeURIComponent(id)}/reject`,
      { reason },
    );
    return res.data as AdminDoctor;
  },

  async suspendDoctor(id: string): Promise<AdminDoctor> {
    const res = await api.patch<Envelope<AdminDoctor>>(
      `/admin/doctors/${encodeURIComponent(id)}/suspend`,
      {},
    );
    return res.data as AdminDoctor;
  },

  async reactivateDoctor(id: string): Promise<AdminDoctor> {
    const res = await api.patch<Envelope<AdminDoctor>>(
      `/admin/doctors/${encodeURIComponent(id)}/reactivate`,
      {},
    );
    return res.data as AdminDoctor;
  },

  async listAppointments(params: {
    status?: string;
    paymentStatus?: string;
    date?: string;
    page?: number;
    limit?: number;
  } = {}): Promise<{ appointments: AppointmentDto[]; pagination: PaginationDto | null }> {
    const res = await api.get<Envelope<AppointmentDto[]>>(
      "/admin/appointments",
      undefined,
      { query: params },
    );
    return {
      appointments: Array.isArray(res.data) ? res.data : (res.appointments ?? []),
      pagination: res.pagination ?? null,
    };
  },

  async listPayments(params: {
    status?: string;
    search?: string;
    page?: number;
    limit?: number;
  } = {}): Promise<{ payments: PaymentDto[]; pagination: PaginationDto | null }> {
    const res = await api.get<Envelope<PaymentDto[]>>("/admin/payments", undefined, {
      query: params,
    });
    return {
      payments: Array.isArray(res.data) ? res.data : (res.payments ?? []),
      pagination: res.pagination ?? null,
    };
  },
};
