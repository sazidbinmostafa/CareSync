"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, CreditCard, Download, Loader2, ReceiptText, XCircle } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { usePatientDashboard } from "@/features/dashboards/patient/context/patient-dashboard-context";
import { downloadPaymentInvoicePdf } from "@/lib/payment-service";

function formatDate(value: string) {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? value
    : d.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
}

function statusClass(status: string) {
  const s = status.toLowerCase();
  if (s === "paid")
    return "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
  if (s === "pending" || s === "initiated")
    return "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300";
  if (s === "failed" || s === "cancelled")
    return "border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-300";
  if (s === "refunded")
    return "border-blue-500/20 bg-blue-500/10 text-blue-700 dark:text-blue-300";
  return "border-line bg-muted text-muted-foreground";
}

function PaymentsContent() {
  const searchParams = useSearchParams();
  const { payments, loading, error, refreshDashboard } = usePatientDashboard();
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const callbackOutcome = searchParams.get("payment");
  const callbackTranId = searchParams.get("tran_id");

  useEffect(() => {
    if (callbackOutcome === "paid") {
      toast.success("Payment verified successfully! Your PDF invoice is ready.");
      void refreshDashboard();
    } else if (callbackOutcome === "failed") {
      toast.error("Payment could not be verified or failed.");
    } else if (callbackOutcome === "cancelled") {
      toast.info("Payment was cancelled. You can try again from My Appointments.");
    }
    // Only trigger when query outcome changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [callbackOutcome]);

  const sorted = useMemo(
    () =>
      [...payments].sort((a, b) =>
        String(b.paymentDate).localeCompare(String(a.paymentDate)),
      ),
    [payments],
  );

  const handleDownloadInvoice = async (paymentId: string) => {
    setDownloadingId(paymentId);
    try {
      await downloadPaymentInvoicePdf(paymentId);
      toast.success("PDF invoice downloaded.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to download PDF invoice.");
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">
            Patient Dashboard
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink">
            Payments &amp; Invoices
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Server-verified payment records and downloadable PDFKit invoices.
          </p>
        </div>
        <Button
          variant="outline"
          className="rounded-xl border-line"
          onClick={() => void refreshDashboard()}
        >
          Refresh
        </Button>
      </div>

      {callbackOutcome === "paid" ? (
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-800 dark:text-emerald-200">
          <CheckCircle2 className="mt-0.5 size-5 shrink-0" />
          <div>
            <p className="font-semibold">Payment verified by server</p>
            <p className="mt-0.5">
              Transaction {callbackTranId || ""} has been confirmed via SSLCommerz validation.
              Your PDF invoice is available below.
            </p>
          </div>
        </div>
      ) : callbackOutcome === "failed" || callbackOutcome === "invalid" ? (
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-800 dark:text-rose-200">
          <XCircle className="mt-0.5 size-5 shrink-0" />
          <div>
            <p className="font-semibold">Payment not completed</p>
            <p className="mt-0.5">
              No verified payment was recorded{callbackTranId ? ` for ${callbackTranId}` : ""}.
              You can retry payment from My Appointments.
            </p>
          </div>
        </div>
      ) : callbackOutcome === "cancelled" ? (
        <div className="mt-6 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-800 dark:text-amber-200">
          Payment was cancelled before completion. Your slot remains unpaid and can be paid or
          cancelled from My Appointments.
        </div>
      ) : null}

      <div className="mt-6 rounded-2xl border border-line-brand/60 bg-brand-soft/40 p-4 text-sm leading-7 text-muted-foreground">
        <p className="font-medium text-ink">Invoice verification policy</p>
        <p className="mt-1">
          PDF invoices are generated directly by the CareSync server using PDFKit only after
          verified payment confirmation. Unpaid, pending, failed, or refunded transactions never
          issue an invoice.
        </p>
      </div>

      {error ? (
        <div className="mt-6 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </div>
      ) : null}
      {loading ? (
        <div className="mt-6 space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl border border-line bg-card" />
          ))}
        </div>
      ) : null}

      {!loading && sorted.length === 0 ? (
        <Card className="mt-6 rounded-2xl border-dashed border-line-brand bg-surface py-0">
          <CardContent className="p-10 text-center">
            <CreditCard className="mx-auto size-8 text-muted-foreground/60" />
            <p className="mt-3 font-semibold text-ink">No payment records yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              When a real payment is initiated or verified, it will appear here.
            </p>
          </CardContent>
        </Card>
      ) : null}

      <div className="mt-6 space-y-4">
        {sorted.map((payment) => {
          const invoiceReady =
            payment.invoiceAvailable && String(payment.status).toLowerCase() === "paid";
          return (
            <Card key={payment.id} className="rounded-2xl border-line bg-card py-0 shadow-sm">
              <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-base font-semibold text-ink">
                      {payment.doctorName || "Doctor"}
                    </p>
                    <Badge
                      variant="outline"
                      className={`rounded-full capitalize ${statusClass(String(payment.status))}`}
                    >
                      {String(payment.status)}
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {payment.specialty || "Consultation"} • {payment.paymentMethod}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-4 text-sm text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <ReceiptText className="size-4 text-brand" />
                      {formatDate(payment.paymentDate)}
                    </span>
                    <span className="font-medium text-ink">
                      {payment.currency} {Number(payment.amount || 0).toLocaleString()}
                    </span>
                    {payment.transactionId ? (
                      <span className="font-mono text-xs">TX: {payment.transactionId}</span>
                    ) : (
                      <span className="text-xs">No gateway transaction</span>
                    )}
                  </div>
                </div>
                <div>
                  <Button
                    variant="outline"
                    className="rounded-xl border-line"
                    disabled={!invoiceReady || downloadingId === payment.id}
                    onClick={() => void handleDownloadInvoice(payment.id)}
                  >
                    {downloadingId === payment.id ? (
                      <Loader2 className="mr-2 size-4 animate-spin" />
                    ) : (
                      <Download className="mr-2 size-4" />
                    )}
                    {downloadingId === payment.id ? "Generating..." : "PDF Invoice"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export default function PatientPaymentsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl border border-line bg-card" />
          ))}
        </div>
      }
    >
      <PaymentsContent />
    </Suspense>
  );
}
