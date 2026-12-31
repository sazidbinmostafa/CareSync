import { api } from "@/lib/api";
import type { PaginationDto } from "@/lib/appointment-service";

export type PaymentConfig = {
  provider: string;
  gatewayConfigured: boolean;
  onlinePaymentEnabled: boolean;
  pdfInvoiceGenerationEnabled: boolean;
  currency: string;
  message: string;
};

export type PaymentDto = {
  id: string;
  _id?: string;
  transactionId: string;
  appointmentId: string;
  patientId?: string;
  doctorId?: string;
  amount: number;
  currency: string;
  status: string;
  paymentStatus?: string;
  provider: string;
  verifiedPaid?: boolean;
  paidAt?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  invoiceAvailable?: boolean;
  invoice?: {
    invoiceNumber: string;
    invoiceUrl: string | null;
    generatedAt: string | null;
  } | null;
  appointment?: {
    id: string;
    status: string;
    appointmentDate: string | null;
    startTime: string | null;
    endTime: string | null;
    consultationFee: number;
  } | null;
  doctor?: {
    id: string;
    fullName: string;
    specialization: string;
    department: string;
  } | null;
};

type Envelope<T> = {
  data?: T;
  payments?: PaymentDto[];
  pagination?: PaginationDto | null;
};

export async function getPaymentConfig(): Promise<PaymentConfig> {
  const res = await api.get<Envelope<PaymentConfig> & Partial<PaymentConfig>>(
    "/payments/config",
    undefined,
    { auth: false },
  );
  const data = (res && "data" in res && res.data ? res.data : res) as Partial<PaymentConfig>;
  return {
    provider: data.provider || "sslcommerz",
    gatewayConfigured: Boolean(data.gatewayConfigured),
    onlinePaymentEnabled: Boolean(data.onlinePaymentEnabled),
    pdfInvoiceGenerationEnabled: Boolean(data.pdfInvoiceGenerationEnabled),
    currency: data.currency || "BDT",
    message: data.message || "Payment gateway status unavailable.",
  };
}

function unwrapPayments(res: Envelope<PaymentDto> | null | undefined): PaymentDto[] {
  if (!res) return [];
  if (Array.isArray(res.data)) return res.data;
  if (Array.isArray(res.payments)) return res.payments;
  return [];
}

async function listAllPaymentPages(path: string): Promise<PaymentDto[]> {
  const items: PaymentDto[] = [];
  let page = 1;
  while (page <= 50) {
    const res = await api.get<Envelope<PaymentDto>>(path, undefined, {
      query: { limit: 100, page },
    });
    items.push(...unwrapPayments(res));
    const pagination = res?.pagination;
    if (!pagination || !pagination.hasNextPage) break;
    page += 1;
  }
  return items;
}

export async function getMyPayments(): Promise<PaymentDto[]> {
  return listAllPaymentPages("/payments/my");
}

export async function getOperatorPayments(): Promise<PaymentDto[]> {
  return listAllPaymentPages("/payments/operator");
}

export function isVerifiedPaidPayment(payment: PaymentDto): boolean {
  if (typeof payment.verifiedPaid === "boolean") return payment.verifiedPaid;
  return (
    (payment.status === "paid" || payment.paymentStatus === "paid") &&
    payment.status !== "refunded" &&
    payment.paymentStatus !== "refunded"
  );
}

export async function getAdminPayments(
  params: { status?: string; page?: number; limit?: number } = {},
): Promise<{ payments: PaymentDto[]; pagination: PaginationDto | null }> {
  const res = await api.get<Envelope<PaymentDto>>("/payments", undefined, {
    query: params,
  });
  return {
    payments: Array.isArray(res?.data)
      ? res.data
      : Array.isArray(res?.payments)
        ? res.payments
        : [],
    pagination: res?.pagination ?? null,
  };
}
