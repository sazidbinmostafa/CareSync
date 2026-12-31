
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Search,
  ShieldBan,
  ShieldCheck,
  Shield,
} from "lucide-react";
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
    const timer = window.setTimeout(() => void load(), 200);
    return () => window.clearTimeout(timer);
  }, [load]);

  const toggleBlock = async (user: AdminUser) => {
    // Admin accounts are protected from admin block/unblock actions.
    if (user.role === "admin") {
      toast.error("Admin accounts cannot be blocked or unblocked.");
      return;
    }

    setBusyId(user.id);

    try {
      const updated = await adminService.updateUserStatus(
        user.id,
        !user.isBlocked,
      );

      setUsers((previous) =>
        previous.map((item) => (item.id === user.id ? updated : item)),
      );

      toast.success(updated.isBlocked ? "User blocked." : "User unblocked.");
    } catch (e) {
      toast.error(
        e instanceof Error ? e.message : "Unable to update user status.",
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">
          Admin
        </p>

        <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink">
          User Management
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          Search users, view account roles, and manage patient and operator
          account access.
        </p>
      </div>

      {/* Filters */}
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
            aria-label="Filter users by role"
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
            aria-label="Filter users by status"
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="blocked">Blocked</option>
          </select>
        </CardContent>
      </Card>

      {/* Error message */}
      {error && (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      {/* Users table */}
      <Card className="overflow-hidden rounded-2xl border-line bg-card py-0 shadow-sm">
        {loading ? (
          <div className="space-y-3 p-6">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="h-14 animate-pulse rounded-xl bg-surface"
              />
            ))}
          </div>
        ) : users.length === 0 ? (
          <div className="p-10 text-center text-sm text-muted-foreground">
            No users found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-190 text-left text-sm">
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
                {users.map((user) => {
                  const isAdmin = user.role === "admin";

                  return (
                    <tr
                      key={user.id}
                      className="transition-colors hover:bg-surface/40"
                    >
                      {/* User information */}
                      <td className="px-5 py-4">
                        <p className="font-semibold text-ink">
                          {user.name || "Unnamed"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {user.email}
                        </p>
                      </td>

                      {/* Read-only role */}
                      <td className="px-4 py-4">
                        <Badge
                          variant="outline"
                          className="border-line bg-surface text-ink capitalize"
                        >
                          {user.role}
                        </Badge>
                      </td>

                      {/* Account status */}
                      <td className="px-4 py-4">
                        <Badge
                          variant="outline"
                          className={
                            user.isBlocked
                              ? "border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300"
                              : "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                          }
                        >
                          {user.isBlocked ? "Blocked" : "Active"}
                        </Badge>
                      </td>

                      {/* Registration date */}
                      <td className="px-4 py-4 text-xs text-muted-foreground">
                        {user.createdAt
                          ? new Date(user.createdAt).toLocaleDateString()
                          : "—"}
                      </td>

                      {/* Admin protection / block action */}
                      <td className="px-5 py-4 text-right">
                        {isAdmin ? (
                          <span
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground"
                            title="Admin accounts cannot be blocked or unblocked by admins."
                          >
                            <Shield className="size-3.5" />
                            Protected account
                          </span>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={busyId === user.id}
                            onClick={() => void toggleBlock(user)}
                            className={
                              user.isBlocked
                                ? "rounded-lg border-emerald-500/30 text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-300"
                                : "rounded-lg border-rose-500/30 text-rose-600 hover:bg-rose-500/10 dark:text-rose-300"
                            }
                          >
                            {user.isBlocked ? (
                              <>
                                <ShieldCheck className="mr-1.5 size-3.5" />
                                Unblock
                              </>
                            ) : (
                              <>
                                <ShieldBan className="mr-1.5 size-3.5" />
                                Block
                              </>
                            )}
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <Button
            variant="outline"
            className="rounded-xl border-line"
            disabled={!pagination.hasPrevPage || loading}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
          >
            <ChevronLeft className="mr-1 size-4" />
            Previous
          </Button>

          <span className="text-sm text-muted-foreground">
            Page {pagination.page} of {pagination.totalPages}
          </span>

          <Button
            variant="outline"
            className="rounded-xl border-line"
            disabled={!pagination.hasNextPage || loading}
            onClick={() => setPage((current) => current + 1)}
          >
            Next
            <ChevronRight className="ml-1 size-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
