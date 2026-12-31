"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Search, ShieldBan, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { adminService, type AdminUser } from "@/lib/admin-service";
import type { PaginationDto } from "@/lib/appointment-service";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [pagination, setPagination] = useState<PaginationDto | null>(null);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("all");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminService.listUsers({
        search: search.trim() || undefined,
        role: role === "all" ? undefined : role,
        status: status === "all" ? undefined : status,
        page,
        limit: 15,
      });
      setUsers(res.users);
      setPagination(res.pagination);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load users.");
    } finally {
      setLoading(false);
    }
  }, [search, role, status, page]);

  useEffect(() => {
    const t = window.setTimeout(() => void load(), 200);
    return () => window.clearTimeout(t);
  }, [load]);

  const toggleBlock = async (user: AdminUser) => {
    setBusyId(user.id);
    try {
      const updated = await adminService.updateUserStatus(user.id, !user.isBlocked);
      setUsers((prev) => prev.map((u) => (u.id === user.id ? updated : u)));
      toast.success(updated.isBlocked ? "User blocked." : "User unblocked.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Unable to update user status.");
    } finally {
      setBusyId(null);
    }
  };

  const changeRole = async (user: AdminUser, nextRole: "patient" | "operator" | "admin") => {
    if (user.role === nextRole) return;
    setBusyId(user.id);
    try {
      const updated = await adminService.updateUserRole(user.id, nextRole);
      setUsers((prev) => prev.map((u) => (u.id === user.id ? updated : u)));
      toast.success(`Role updated to ${nextRole}.`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Unable to update user role.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">Admin</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink">User Management</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Search users, manage roles, and block or reactivate accounts in real time.
        </p>
      </div>

      <Card className="rounded-2xl border-line bg-card py-0 shadow-sm">
        <CardContent className="grid gap-3 p-5 sm:grid-cols-[1fr_170px_170px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search name or email..."
              className="h-10 rounded-xl border-line pl-9"
            />
          </div>
          <select
            value={role}
            onChange={(e) => {
              setRole(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-xl border border-line bg-background px-3 text-sm"
          >
            <option value="all">All roles</option>
            <option value="patient">Patient</option>
            <option value="operator">Operator / Doctor</option>
            <option value="admin">Admin</option>
          </select>
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-xl border border-line bg-background px-3 text-sm"
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="blocked">Blocked</option>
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
        ) : users.length === 0 ? (
          <div className="p-10 text-center text-sm text-muted-foreground">No users found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-line bg-surface/60 text-xs font-semibold uppercase text-muted-foreground">
                <tr>
                  <th className="px-5 py-3.5">User</th>
                  <th className="px-4 py-3.5">Role</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Joined</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-surface/40">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-ink">{u.name || "Unnamed"}</p>
                      <p className="text-xs text-muted-foreground">{u.email}</p>
                    </td>
                    <td className="px-4 py-4">
                      <select
                        value={u.role}
                        disabled={busyId === u.id}
                        onChange={(e) =>
                          void changeRole(
                            u,
                            e.target.value as "patient" | "operator" | "admin",
                          )
                        }
                        className="h-9 rounded-lg border border-line bg-background px-2.5 text-xs font-medium capitalize"
                      >
                        <option value="patient">patient</option>
                        <option value="operator">operator</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="px-4 py-4">
                      <Badge
                        variant="outline"
                        className={
                          u.isBlocked
                            ? "border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300"
                            : "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                        }
                      >
                        {u.isBlocked ? "Blocked" : "Active"}
                      </Badge>
                    </td>
                    <td className="px-4 py-4 text-xs text-muted-foreground">
                      {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—"}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busyId === u.id}
                        onClick={() => void toggleBlock(u)}
                        className={
                          u.isBlocked
                            ? "rounded-lg border-emerald-500/30 text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-300"
                            : "rounded-lg border-rose-500/30 text-rose-600 hover:bg-rose-500/10 dark:text-rose-300"
                        }
                      >
                        {u.isBlocked ? (
                          <>
                            <ShieldCheck className="mr-1.5 size-3.5" /> Unblock
                          </>
                        ) : (
                          <>
                            <ShieldBan className="mr-1.5 size-3.5" /> Block
                          </>
                        )}
                      </Button>
                    </td>
                  </tr>
                ))}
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
