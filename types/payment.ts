export type PaymentStatus = "initiated" | "pending" | "paid" | "failed" | "refunded";

export interface PaymentInvoice {
  invoiceNumber: string;
  invoiceUrl?: string;
  generatedAt: string;
}

export interface Payment {
  _id: string;
  appointmentId: string;
  patientId: string;
  doctorId: string;
  amount: number;
  currency: "BDT";
  provider: "sslcommerz";
  transactionId: string;
  providerTransactionId?: string;
  status: PaymentStatus;
  invoice?: PaymentInvoice;
  createdAt: string;
  updatedAt: string;
}