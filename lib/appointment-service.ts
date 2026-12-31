import { api } from "@/lib/api";

export type AppointmentStatusDto =
  | "pending"
  | "confirmed"
  | "completed"
  | "cancelled"
  | "rejected"
  | "expired"
  | string;

export type AppointmentDto = {
  id: string;
  _id?: string;
  patientId: string;
  doctorId: string;
  slotId?: string | null;
  paymentId?: string | null;
  date: string;
  appointmentDate?: string;
  startTime: string;
  endTime: string;
  appointmentTime?: string | null;
  consultationType: "in-person" | "online" | string | null;
  fee: number;
  consultationFee?: number;
  currency?: string;
  status: AppointmentStatusDto;
  paymentStatus: string;
  reason?: string | null;
  notes?: string | null;
  cancellationReason?: string | null;
  rejectionReason?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  patient?: {
    id: string;
    name: string;
    email: string;
    phone?: string | null;
    image?: string | null;
    isBlocked?: boolean;
  } | null;
  doctor?: {
    id: string;
    userId?: string;
    fullName?: string;
    name?: string;
    specialization: string;
    department: string;
    profileImage?: string;
    practiceLocation?: string;
    consultationFee?: number;
  } | null;
  payment?: {
    id: string;
    status: string;
    amount: number;
    currency: string;
    transactionId?: string;
    paidAt?: string | null;
    invoiceAvailable?: boolean;
  } | null;
};

type Envelope<T> = {
  data?: T;
  appointments?: T[];
  appointment?: T;
  pagination?: PaginationDto | null;
};

export type PaginationDto = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
};

function normalizeAppointment(item: AppointmentDto): AppointmentDto {
  const fee =
    typeof item.consultationFee === "number"
      ? item.consultationFee
      : Number(item.fee ?? 0);
  const date = item.appointmentDate || item.date || "";
  return {
    ...item,
    date,
    appointmentDate: date,
    consultationFee: fee,
    fee,
    startTime: item.startTime || item.appointmentTime || "",
  };
}

function listFrom<T extends AppointmentDto>(res: Envelope<T>): T[] {
  const raw = Array.isArray(res?.data)
    ? res.data
    : Array.isArray(res?.appointments)
      ? res.appointments
      : [];
  return raw.map((item) => normalizeAppointment(item) as T);
}

function oneFrom(res: Envelope<AppointmentDto>): AppointmentDto {
  const raw = res?.data ?? res?.appointment;
  return normalizeAppointment(raw as AppointmentDto);
}

export type AdminAppointmentListParams = {
  status?: string;
  paymentStatus?: string;
  date?: string;
  page?: number;
  limit?: number;
};

export async function getAdminAppointments(
  params: AdminAppointmentListParams = {},
): Promise<{ appointments: AppointmentDto[]; pagination: PaginationDto | null }> {
  const res = await api.get<Envelope<AppointmentDto>>("/appointments", undefined, {
    query: params,
  });
  return {
    appointments: listFrom(res),
    pagination: (res?.pagination as PaginationDto | null | undefined) ?? null,
  };
}

export async function getAppointmentById(id: string): Promise<AppointmentDto> {
  const res = await api.get<Envelope<AppointmentDto>>(
    `/appointments/${encodeURIComponent(id)}`,
  );
  return oneFrom(res);
}

export async function createAppointment(input: {
  slotId: string;
  reason?: string;
}): Promise<AppointmentDto> {
  const res = await api.post<Envelope<AppointmentDto>>("/appointments", input);
  return oneFrom(res);
}

async function listAllPages(path: string): Promise<AppointmentDto[]> {
  const items: AppointmentDto[] = [];
  let page = 1;
  // Bounded pagination: page size 100, up to 50 pages (5000 records).
  while (page <= 50) {
    const res = await api.get<Envelope<AppointmentDto>>(path, undefined, {
      query: { limit: 100, page },
    });
    items.push(...listFrom(res));
    const pagination = res?.pagination;
    if (!pagination || !pagination.hasNextPage) break;
    page += 1;
  }
  return items;
}

export async function getMyAppointments(): Promise<AppointmentDto[]> {
  return listAllPages("/appointments/my");
}

export async function getOperatorAppointments(): Promise<AppointmentDto[]> {
  return listAllPages("/appointments/operator");
}

export async function cancelMyAppointment(
  id: string,
  reason?: string,
): Promise<AppointmentDto> {
  const res = await api.patch<Envelope<AppointmentDto>>(
    `/appointments/${encodeURIComponent(id)}/cancel`,
    reason ? { reason } : {},
  );
  return oneFrom(res);
}

export async function updateOperatorAppointmentStatus(
  id: string,
  status: "confirmed" | "rejected" | "completed",
  payload: { reason?: string; rejectionReason?: string } = {},
): Promise<AppointmentDto> {
  const reasonText = (payload.reason ?? payload.rejectionReason ?? "").trim();
  const body: { status: string; reason?: string } = { status };
  if (reasonText) body.reason = reasonText;
  const res = await api.patch<Envelope<AppointmentDto>>(
    `/appointments/${encodeURIComponent(id)}/status`,
    body,
  );
  return oneFrom(res);
}
