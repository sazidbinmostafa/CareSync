"use client";

import { useMemo } from "react";
import { CreditCard, Download, ReceiptText } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { usePatientDashboard } from "@/features/dashboards/patient/context/patient-dashboard-context";

function formatDate(value: string) {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value : d.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
}
function statusClass(status: string) {
  const s = status.toLowerCase();
  if (s === "paid") return "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
  if (s === "pending" || s === "initiated") return "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300";
  if (s === "failed" || s === "cancelled") return "border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-300";
  if (s === "refunded") return "border-blue-500/20 bg-blue-500/10 text-blue-700 dark:text-blue-300";
  return "border-line bg-muted text-muted-foreground";
}

function downloadInvoice(payment: { id: string; transactionId?: string; amount: number; currency: string; doctorName: string; specialty: string; paidAt?: string | null; paymentDate: string; appointmentId: string }) {
  const html = `<!doctype html><html><head><meta charset="utf-8"/><title>CareSync Invoice</title>
  <style>body{font-family:Arial,sans-serif;padding:40px;color:#0f172a} .box{max-width:760px;margin:0 auto;border:1px solid #dbe4f0;border-radius:16px;padding:28px} h1{margin:0;color:#0875F9} .muted{color:#64748b} table{width:100%;border-collapse:collapse;margin-top:24px} td{padding:10px 0;border-bottom:1px solid #e5edf5} .total{font-size:20px;font-weight:700}</style></head>
  <body><div class="box"><h1>CareSync Invoice</h1><p class="muted">Payment confirmation (verified record)</p>
  <table>
    <tr><td>Invoice / Payment ID</td><td>${payment.id}</td></tr>
    <tr><td>Transaction ID</td><td>${payment.transactionId || "—"}</td></tr>
    <tr><td>Appointment ID</td><td>${payment.appointmentId}</td></tr>
    <tr><td>Doctor</td><td>${payment.doctorName} (${payment.specialty})</td></tr>
    <tr><td>Paid at</td><td>${formatDate(payment.paidAt || payment.paymentDate)}</td></tr>
    <tr><td class="total">Amount paid</td><td class="total">${payment.currency} ${Number(payment.amount).toLocaleString()}</td></tr>
  </table>
  <p class="muted" style="margin-top:24px">This invoice is generated from a verified CareSync payment record. For gateway-verified online payments, the transaction ID is issued by the payment provider.</p>
  </div><script>window.print()</script></body></html>`;
  const w = window.open("", "_blank", "noopener,noreferrer,width=900,height=700");
  if (!w) return;
  w.document.write(html);
  w.document.close();
}

export default function PatientPaymentsPage() {
  const { payments, loading, error, refreshDashboard } = usePatientDashboard();
  const sorted = useMemo(() => [...payments].sort((a, b) => String(b.paymentDate).localeCompare(String(a.paymentDate))), [payments]);

  return (
    <div>
      <div className="space-y-2">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">Patient Dashboard</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink">Payments & Invoices</h1>
            <p className="mt-2 text-sm text-muted-foreground">Only real payment records are shown here. Online gateway checkout is unavailable until SSLCommerz is configured.</p>
          </div>
          <Button variant="outline" className="rounded-xl border-line" onClick={() => void refreshDashboard()}>Refresh</Button>
        </div>

        <div className="mt-6 rounded-2xl border border-line-brand/60 bg-brand-soft/40 p-4 text-sm leading-7 text-muted-foreground">
          <p className="font-medium text-ink">Payment note</p>
          <p className="mt-1">Invoices can be downloaded only when a verified paid payment record exists. Unpaid appointment requests do not generate fake invoices.</p>
        </div>

        {error ? <div className="mt-6 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">{error}</div> : null}
        {loading ? <div className="mt-6 space-y-3">{Array.from({length:4}).map((_,i)=><div key={i} className="h-24 animate-pulse rounded-2xl border border-line bg-card" />)}</div> : null}

        {!loading && sorted.length === 0 ? (
          <Card className="mt-6 rounded-2xl border-dashed border-line-brand bg-surface py-0"><CardContent className="p-10 text-center"><CreditCard className="mx-auto size-8 text-muted-foreground/60" /><p className="mt-3 font-semibold text-ink">No payment records yet</p><p className="mt-1 text-sm text-muted-foreground">When a real payment is recorded, it will appear here with its verification status.</p></CardContent></Card>
        ) : null}

        <div className="mt-6 space-y-4">
          {sorted.map((payment) => (
            <Card key={payment.id} className="rounded-2xl border-line bg-card py-0 shadow-sm">
              <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-base font-semibold text-ink">{payment.doctorName || "Doctor"}</p>
                    <Badge variant="outline" className={`rounded-full capitalize ${statusClass(String(payment.status))}`}>{String(payment.status)}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{payment.specialty || "Consultation"} • {payment.paymentMethod}</p>
                  <div className="mt-3 flex flex-wrap gap-4 text-sm text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5"><ReceiptText className="size-4 text-brand" />{formatDate(payment.paymentDate)}</span>
                    <span className="font-medium text-ink">{payment.currency} {Number(payment.amount || 0).toLocaleString()}</span>
                    {payment.transactionId ? <span className="font-mono text-xs">TX: {payment.transactionId}</span> : <span className="text-xs">No gateway transaction</span>}
                  </div>
                </div>
                <div>
                  <Button variant="outline" className="rounded-xl border-line" disabled={!payment.invoiceAvailable || String(payment.status).toLowerCase() !== "paid"} onClick={() => downloadInvoice(payment)}>
                    <Download className="mr-2 size-4" />Invoice
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
