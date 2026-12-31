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

export type InitiatePaymentResult = {
  paymentId: string;
  appointmentId: string;
  transactionId: string;
  amount: number;
  currency: string;
  status: string;
  gatewayPageUrl: string;
};

export async function initiatePayment(
  appointmentId: string,
): Promise<InitiatePaymentResult> {
  const res = await api.post<Envelope<InitiatePaymentResult>>("/payments/initiate", {
    appointmentId,
  });
  return res.data as InitiatePaymentResult;
}

/**
 * Downloads a real server-generated PDFKit invoice for a verified paid payment.
 * Never fabricates client-side HTML invoices.
 */
export async function downloadPaymentInvoicePdf(
  paymentId: string,
  fallbackFilename = `CareSync-Invoice-${paymentId}.pdf`,
): Promise<void> {
  const { getApiToken } = await import("@/lib/auth-client");
  const { API_BASE_URL } = await import("@/lib/api-fetch");
  const token = await getApiToken();
  if (!token) {
    throw new Error("Please sign in to download your invoice.");
  }

  const base = (API_BASE_URL ?? "").replace(/\/+$/, "");
  const response = await fetch(
    `${base}/payments/${encodeURIComponent(paymentId)}/invoice`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/pdf",
      },
      cache: "no-store",
    },
  );

  if (!response.ok) {
    const errJson = (await response.json().catch(() => null)) as { message?: string } | null;
    throw new Error(errJson?.message || "Unable to download PDF invoice.");
  }

  const blob = await response.blob();
  const disposition = response.headers.get("content-disposition") ?? "";
  const match = disposition.match(/filename="?([^";]+)"?/i);
  const filename = match?.[1] || fallbackFilename;

  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 10_000);
}
