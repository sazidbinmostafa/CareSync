"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Download, Loader2, Search } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { adminService } from "@/lib/admin-service";
import type { PaginationDto } from "@/lib/appointment-service";
import { downloadPaymentInvoicePdf, type PaymentDto } from "@/lib/payment-service";

function statusClass(status: string) {
  const s = status.toLowerCase();
  if (s === "paid")
    return "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
  if (s === "pending" || s === "initiated")
    return "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300";
  if (s === "refunded")
    return "border-blue-500/25 bg-blue-500/10 text-blue-700 dark:text-blue-300";
  return "border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300";
}

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<PaymentDto[]>([]);
  const [pagination, setPagination] = useState<PaginationDto | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminService.listPayments({
        search: search.trim() || undefined,
        status: status === "all" ? undefined : status,
        page,
        limit: 15,
      });
      setPayments(res.payments);
      setPagination(res.pagination);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load payment records.");
    } finally {
      setLoading(false);
    }
  }, [search, status, page]);

  useEffect(() => {
    const t = window.setTimeout(() => void load(), 200);
    return () => window.clearTimeout(t);
  }, [load]);

  const handleInvoice = async (paymentId: string) => {
    setDownloadingId(paymentId);
    try {
      await downloadPaymentInvoicePdf(paymentId);
      toast.success("PDF invoice downloaded.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Unable to download invoice.");
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">Admin</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink">
          Payment Transactions
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Inspect safe payment records and download verified PDF invoices. Raw gateway credentials
          are never exposed.
        </p>
      </div>

      <Card className="rounded-2xl border-line bg-card py-0 shadow-sm">
        <CardContent className="grid gap-3 p-5 sm:grid-cols-[1fr_200px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search transaction ID or appointment ID..."
              className="h-10 rounded-xl border-line pl-9"
            />
          </div>
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-xl border border-line bg-background px-3 text-sm"
          >
            <option value="all">All statuses</option>
            <option value="initiated">Initiated</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
        </CardContent>
      </Card>

      {error ? (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </div>
      ) : null}

      <Card className="overflow-hidden rounded-2xl border-line bg-card py-0 shadow-sm">
        {loading ? (
          <div className="space-y-3 p-6">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-14 animate-pulse rounded-xl bg-surface" />
            ))}
          </div>
        ) : payments.length === 0 ? (
          <div className="p-10 text-center text-sm text-muted-foreground">
            No payment transactions found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-line bg-surface/60 text-xs font-semibold uppercase text-muted-foreground">
                <tr>
                  <th className="px-5 py-3.5">Transaction ID</th>
                  <th className="px-4 py-3.5">Appointment</th>
                  <th className="px-4 py-3.5">Amount</th>
                  <th className="px-4 py-3.5">Provider</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Invoice</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {payments.map((p) => {
                  const isPaid = String(p.status).toLowerCase() === "paid";
                  return (
                    <tr key={p.id} className="hover:bg-surface/40">
                      <td className="px-5 py-4 font-mono text-xs text-ink">
                        {p.transactionId || "—"}
                      </td>
                      <td className="px-4 py-4 font-mono text-xs text-muted-foreground">
                        {p.appointmentId || "—"}
                      </td>
                      <td className="px-4 py-4 font-semibold text-ink">
                        {p.currency || "BDT"} {Number(p.amount || 0).toLocaleString()}
                      </td>
                      <td className="px-4 py-4 capitalize text-muted-foreground">
                        {p.provider || "sslcommerz"}
                      </td>
                      <td className="px-4 py-4">
                        <Badge variant="outline" className={`capitalize ${statusClass(p.status)}`}>
                          {p.status}
                        </Badge>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={!isPaid || downloadingId === p.id}
                          onClick={() => void handleInvoice(p.id)}
                          className="rounded-lg border-line"
                        >
                          {downloadingId === p.id ? (
                            <Loader2 className="mr-1.5 size-3.5 animate-spin" />
                          ) : (
                            <Download className="mr-1.5 size-3.5" />
                          )}
                          PDF
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {pagination && pagination.totalPages > 1 ? (
        <div className="flex items-center justify-center gap-3">
          <Button
            variant="outline"
            className="rounded-xl border-line"
            disabled={!pagination.hasPrevPage}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            <ChevronLeft className="mr-1 size-4" /> Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <Button
            variant="outline"
            className="rounded-xl border-line"
            disabled={!pagination.hasNextPage}
            onClick={() => setPage((p) => p + 1)}
          >
            Next <ChevronRight className="ml-1 size-4" />
          </Button>
        </div>
      ) : null}
    </div>
  );
}
