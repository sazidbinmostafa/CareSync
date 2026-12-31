"use client";

import { useEffect, useState } from "react";
import { Building2, Pencil, Plus, Power, PowerOff, Save, X } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { departmentService } from "@/lib/department-service";
import type { Department } from "@/types/department";

export default function AdminDepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    departmentService
      .listAdmin()
      .then((list) => {
        if (active) setDepartments(list);
      })
      .catch((e) => {
        if (active) setError(e instanceof Error ? e.message : "Failed to load departments.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Department name is required.");
      return;
    }
    setCreating(true);
    try {
      const created = await departmentService.create({
        name: name.trim(),
        description: description.trim() || undefined,
      });
      setDepartments((prev) => [created, ...prev]);
      setName("");
      setDescription("");
      toast.success("Department created.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create department.");
    } finally {
      setCreating(false);
    }
  };

  const handleSaveEdit = async (id: string) => {
    if (!editName.trim()) {
      toast.error("Department name is required.");
      return;
    }
    setBusyId(id);
    try {
      const updated = await departmentService.update(id, {
        name: editName.trim(),
        description: editDescription.trim(),
      });
      setDepartments((prev) => prev.map((d) => (d.id === id ? updated : d)));
      setEditingId(null);
      toast.success("Department updated.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update department.");
    } finally {
      setBusyId(null);
    }
  };

  const toggleActive = async (dept: Department) => {
    setBusyId(dept.id);
    try {
      const updated = dept.isActive
        ? await departmentService.deactivate(dept.id)
        : await departmentService.activate(dept.id);
      setDepartments((prev) => prev.map((d) => (d.id === dept.id ? updated : d)));
      toast.success(updated.isActive ? "Department activated." : "Department deactivated.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update department status.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">Admin</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink">Department Management</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Create, update, activate, and deactivate CareSync medical departments.
        </p>
      </div>

      <Card className="rounded-2xl border-line bg-card py-0 shadow-sm">
        <CardContent className="p-6">
          <h2 className="text-base font-semibold text-ink">Add new department</h2>
          <form onSubmit={handleCreate} className="mt-4 grid gap-4 md:grid-cols-[1fr_1.4fr_auto] md:items-end">
            <div className="space-y-1.5">
              <Label htmlFor="dept-name">Department name</Label>
              <Input
                id="dept-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Cardiology"
                className="h-10 rounded-xl border-line"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="dept-desc">Description</Label>
              <Input
                id="dept-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short description of this specialty..."
                className="h-10 rounded-xl border-line"
              />
            </div>
            <Button
              type="submit"
              disabled={creating}
              className="h-10 rounded-xl bg-brand px-5 text-white hover:bg-brand-hover"
            >
              <Plus className="mr-1.5 size-4" />
              {creating ? "Creating..." : "Create"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {error ? (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl border border-line bg-card" />
          ))}
        </div>
      ) : departments.length === 0 ? (
        <Card className="rounded-2xl border-dashed border-line-brand bg-surface py-0">
          <CardContent className="p-10 text-center">
            <Building2 className="mx-auto size-8 text-muted-foreground/60" />
            <p className="mt-3 font-semibold text-ink">No departments yet</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {departments.map((dept) => {
            const isEditing = editingId === dept.id;
            return (
              <Card key={dept.id} className="rounded-2xl border-line bg-card py-0 shadow-sm">
                <CardContent className="p-5">
                  {isEditing ? (
                    <div className="space-y-3">
                      <Input
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="h-10 rounded-xl border-line"
                      />
                      <Input
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                        placeholder="Description"
                        className="h-10 rounded-xl border-line"
                      />
                      <div className="flex justify-end gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="rounded-xl"
                          onClick={() => setEditingId(null)}
                        >
                          <X className="mr-1 size-3.5" /> Cancel
                        </Button>
                        <Button
                          size="sm"
                          disabled={busyId === dept.id}
                          className="rounded-xl bg-brand text-white hover:bg-brand-hover"
                          onClick={() => void handleSaveEdit(dept.id)}
                        >
                          <Save className="mr-1 size-3.5" /> Save
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-semibold text-ink">{dept.name}</h3>
                          <Badge
                            variant="outline"
                            className={
                              dept.isActive
                                ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                                : "border-slate-500/25 bg-slate-500/10 text-slate-600 dark:text-slate-300"
                            }
                          >
                            {dept.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">Slug: {dept.slug}</p>
                        <p className="mt-2 text-sm text-ink-body">
                          {dept.description || "No description provided."}
                        </p>
                      </div>
                      <div className="flex shrink-0 gap-1.5">
                        <Button
                          size="sm"
                          variant="outline"
                          className="rounded-lg border-line px-2.5"
                          onClick={() => {
                            setEditingId(dept.id);
                            setEditName(dept.name);
                            setEditDescription(dept.description || "");
                          }}
                        >
                          <Pencil className="size-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={busyId === dept.id}
                          onClick={() => void toggleActive(dept)}
                          className={
                            dept.isActive
                              ? "rounded-lg border-rose-500/30 px-2.5 text-rose-600 hover:bg-rose-500/10"
                              : "rounded-lg border-emerald-500/30 px-2.5 text-emerald-700 hover:bg-emerald-500/10"
                          }
                        >
                          {dept.isActive ? (
                            <PowerOff className="size-3.5" />
                          ) : (
                            <Power className="size-3.5" />
                          )}
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
