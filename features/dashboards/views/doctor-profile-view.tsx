"use client";

import Image from "next/image";
import { useState } from "react";
import {
  BadgeCheck,
  Briefcase,
  Camera,
  CheckCircle2,
  Clock3,
  GraduationCap,
  Loader2,
  MapPin,
  Pencil,
  Phone,
  Save,
  ShieldCheck,
  Star,
  Stethoscope,
  Wallet,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSession } from "@/lib/auth-client";
import type { DoctorProfile, ProfileUpdateInput } from "@/types/dashboard";
import { useDoctorDashboard } from "@/features/dashboards/context/doctor-dashboard-context";
import { validateProfileInput } from "@/features/dashboards/services/dashboard-service";
import { DashboardPageHeader, VerifiedBadge } from "@/features/dashboards/components/page-header";
import { cn } from "@/lib/utils";

const DEPARTMENT_OPTIONS = [
  "Cardiology",
  "Neurology",
  "Pediatrics",
  "Dermatology",
  "Orthopedics",
  "Psychiatry",
  "General Medicine",
];

const inputClass =
  "h-11 rounded-xl border-line bg-background/70 text-sm";

function toInput(profile: DoctorProfile): ProfileUpdateInput {
  return {
    name: profile.name,
    phone: profile.phone,
    image: profile.image,
    specialization: profile.specialization,
    department: profile.department,
    qualifications: profile.qualifications,
    experienceYears: profile.experienceYears,
    consultationFee: profile.consultationFee,
    bio: profile.bio,
    practiceLocation: profile.practiceLocation,
    city: profile.city,
  };
}

function getInitials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "DR"
  );
}

export function DoctorProfileView() {
  const { profile, updateProfile } = useDoctorDashboard();
  const { data: session } = useSession();
  const sessionUser = session?.user as { email?: string | null } | undefined;

  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<ProfileUpdateInput>(() => toInput(profile));
  const [errors, setErrors] = useState<Partial<Record<keyof ProfileUpdateInput, string>>>({});
  const [isUploading, setIsUploading] = useState(false);

  const displayedImage = isEditing ? draft.image : profile.image;

  const startEdit = () => {
    setDraft(toInput(profile));
    setErrors({});
    setIsEditing(true);
  };

  const cancelEdit = () => {
    setDraft(toInput(profile));
    setErrors({});
    setIsEditing(false);
  };

  const update = <K extends keyof ProfileUpdateInput>(field: K, value: ProfileUpdateInput[K]) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validateProfileInput(draft);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      toast.error("Please fix the highlighted fields.");
      return;
    }
    const result = updateProfile(draft);
    if (result.ok) {
      setIsEditing(false);
      setErrors({});
    }
  };

  const handlePhotoChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    event.target.value = "";

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file.");
      return;
    }

    setIsUploading(true);
    try {
      const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
      let nextUrl: string;

      if (apiKey) {
        const body = new FormData();
        body.append("image", file);
        const response = await fetch(
          `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
          { method: "POST", body },
        );
        const data = (await response.json()) as {
          success?: boolean;
          data?: { display_url?: string; url?: string };
          error?: { message?: string };
        };
        const url = data.data?.display_url ?? data.data?.url;
        if (!response.ok || !data.success || !url) {
          throw new Error(data.error?.message ?? "Photo upload failed.");
        }
        nextUrl = url;
        toast.success("Photo uploaded to ImgBB", {
          description: "Click Save Changes to apply it to the demo profile.",
        });
      } else {
        nextUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(new Error("Could not read image file."));
          reader.readAsDataURL(file);
        });
        toast.success("Photo preview ready", {
          description: "Stored locally for this demo session. Click Save Changes to apply.",
        });
      }

      setDraft((prev) => ({ ...prev, image: nextUrl }));
      if (!isEditing) setIsEditing(true);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to upload photo.");
    } finally {
      setIsUploading(false);
    }
  };

  const viewFields: { label: string; value: string; icon: typeof Stethoscope }[] = [
    { label: "Full Name", value: profile.name, icon: Stethoscope },
    { label: "Specialization", value: profile.specialization, icon: Stethoscope },
    { label: "Department", value: profile.department, icon: Briefcase },
    { label: "Qualifications", value: profile.qualifications, icon: GraduationCap },
    { label: "Experience", value: `${profile.experienceYears}+ Years`, icon: Clock3 },
    { label: "Consultation Fee", value: `৳${profile.consultationFee.toLocaleString()}`, icon: Wallet },
    { label: "Phone Number", value: profile.phone || "Not provided", icon: Phone },
    { label: "City", value: profile.city, icon: MapPin },
    { label: "Practice Location", value: profile.practiceLocation, icon: MapPin },
  ];

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Doctor Profile"
        title="Professional Profile"
        description="View and manage your public professional details, consultation fee, and practice location."
        badge={profile.verified ? <VerifiedBadge /> : undefined}
      />

      <div className="grid items-start gap-6 lg:grid-cols-3">
        <div className="space-y-6">
          <Card className="rounded-2xl border-line bg-card py-0 text-center shadow-sm dark:shadow-black/10">
            <CardContent className="p-6 sm:p-8">
              <div className="relative mx-auto size-32 overflow-hidden rounded-full bg-linear-to-br from-[#0875F9] to-[#08BFAF] ring-4 ring-brand-soft">
                {displayedImage ? (
                  <Image
                    key={displayedImage}
                    src={displayedImage}
                    alt={profile.name}
                    fill
                    sizes="128px"
                    className="object-cover object-top"
                  />
                ) : (
                  <span className="flex size-full items-center justify-center text-3xl font-bold text-white">
                    {getInitials(isEditing ? draft.name : profile.name)}
                  </span>
                )}
              </div>

              <h2 className="mt-5 flex items-center justify-center gap-1.5 text-xl font-bold text-[#09265C] dark:text-foreground">
                {isEditing ? draft.name || "Doctor name" : profile.name}
                {profile.verified ? <BadgeCheck className="size-5 text-[#0875F9]" /> : null}
              </h2>
              <p className="mt-1 text-sm font-medium text-brand">
                {isEditing ? draft.specialization : profile.specialization}
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                {isEditing ? draft.qualifications : profile.qualifications}
              </p>

              <div className="mt-5 flex items-center justify-center gap-4 rounded-xl border border-line bg-surface/50 px-4 py-3 text-xs">
                <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                  <Star className="size-3.5 fill-amber-400 text-amber-400" />
                  {profile.rating.toFixed(1)}
                </span>
                <span className="text-muted-foreground">{profile.reviews} reviews</span>
              </div>

              <div className="mt-5">
                <label
                  className={cn(
                    "inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition",
                    isEditing
                      ? "cursor-pointer border-line-brand bg-brand-soft/50 text-brand hover:bg-brand-soft"
                      : "cursor-not-allowed border-line bg-muted/40 text-muted-foreground",
                  )}
                >
                  {isUploading ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Camera className="size-4" />
                  )}
                  {isUploading ? "Uploading..." : "Upload new photo"}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handlePhotoChange}
                    disabled={!isEditing || isUploading}
                    className="sr-only"
                  />
                </label>
                <p className="mt-2 text-[11px] leading-5 text-muted-foreground">
                  {isEditing
                    ? "Uploads via ImgBB when configured, otherwise uses a local preview."
                    : "Enable Edit Profile to change your photo."}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-line bg-card py-0 shadow-sm dark:shadow-black/10">
            <CardContent className="flex items-start gap-3.5 p-5">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-teal-soft text-teal-ink">
                <ShieldCheck className="size-5" />
              </span>
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Verification status: {profile.verified ? "Verified" : "Pending"}
                </p>
                <p className="mt-1 text-xs leading-6 text-muted-foreground">
                  Credentials are reviewed by CareSync administration. Verification status cannot be
                  edited by the doctor.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="rounded-2xl border-line bg-card py-0 shadow-sm dark:shadow-black/10 lg:col-span-2">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4 border-b border-line p-6">
            <div>
              <CardTitle className="text-lg font-semibold text-[#09265C] dark:text-foreground">
                Professional Information
              </CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">
                {isEditing
                  ? "Edit your details below. Changes stay in local demo state."
                  : "Information shown to patients on your public profile."}
              </p>
            </div>
            {!isEditing ? (
              <Button
                type="button"
                variant="outline"
                onClick={startEdit}
                className="h-10 rounded-xl border-line-brand bg-card px-4 text-sm font-semibold text-brand hover:bg-brand-soft"
              >
                <Pencil className="mr-2 size-4" />
                Edit Profile
              </Button>
            ) : null}
          </CardHeader>

          <CardContent className="p-6 sm:p-7">
            <form onSubmit={handleSubmit} className="space-y-6">
              {!isEditing ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {viewFields.map((field) => {
                    const Icon = field.icon;
                    return (
                      <div
                        key={field.label}
                        className={cn(
                          "rounded-2xl border border-line bg-surface/40 p-4",
                          field.label === "Practice Location" && "sm:col-span-2",
                        )}
                      >
                        <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                          <Icon className="size-3.5 text-brand" />
                          {field.label}
                        </p>
                        <p className="mt-2 text-sm font-semibold text-foreground">{field.value}</p>
                      </div>
                    );
                  })}
                  <div className="rounded-2xl border border-line bg-surface/40 p-4 sm:col-span-2">
                    <p className="text-xs font-medium text-muted-foreground">Professional Bio</p>
                    <p className="mt-2 text-sm leading-7 text-ink-body">{profile.bio || "No bio added."}</p>
                  </div>
                  {sessionUser?.email ? (
                    <p className="text-xs text-muted-foreground sm:col-span-2">
                      Signed in account email:{" "}
                      <span className="font-medium text-foreground">{sessionUser.email}</span> (managed by
                      authentication)
                    </p>
                  ) : null}
                </div>
              ) : (
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="doc-name" className="text-xs font-semibold text-foreground">
                      Full name
                    </Label>
                    <Input
                      id="doc-name"
                      value={draft.name}
                      onChange={(e) => update("name", e.target.value)}
                      aria-invalid={!!errors.name}
                      className={inputClass}
                    />
                    {errors.name ? <p className="text-xs text-destructive">{errors.name}</p> : null}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="doc-phone" className="text-xs font-semibold text-foreground">
                      Phone number
                    </Label>
                    <Input
                      id="doc-phone"
                      value={draft.phone}
                      onChange={(e) => update("phone", e.target.value)}
                      aria-invalid={!!errors.phone}
                      className={inputClass}
                    />
                    {errors.phone ? <p className="text-xs text-destructive">{errors.phone}</p> : null}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="doc-spec" className="text-xs font-semibold text-foreground">
                      Specialization
                    </Label>
                    <Input
                      id="doc-spec"
                      value={draft.specialization}
                      onChange={(e) => update("specialization", e.target.value)}
                      aria-invalid={!!errors.specialization}
                      className={inputClass}
                    />
                    {errors.specialization ? (
                      <p className="text-xs text-destructive">{errors.specialization}</p>
                    ) : null}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="doc-dept" className="text-xs font-semibold text-foreground">
                      Department
                    </Label>
                    <select
                      id="doc-dept"
                      value={draft.department}
                      onChange={(e) => update("department", e.target.value)}
                      className="h-11 w-full rounded-xl border border-line bg-background/70 px-3 text-sm text-foreground outline-none focus:border-brand focus:ring-3 focus:ring-brand/15"
                    >
                      {DEPARTMENT_OPTIONS.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="doc-qual" className="text-xs font-semibold text-foreground">
                      Qualifications
                    </Label>
                    <Input
                      id="doc-qual"
                      value={draft.qualifications}
                      onChange={(e) => update("qualifications", e.target.value)}
                      aria-invalid={!!errors.qualifications}
                      placeholder="e.g. MBBS, FCPS (Cardiology)"
                      className={inputClass}
                    />
                    {errors.qualifications ? (
                      <p className="text-xs text-destructive">{errors.qualifications}</p>
                    ) : null}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="doc-exp" className="text-xs font-semibold text-foreground">
                      Experience (years)
                    </Label>
                    <Input
                      id="doc-exp"
                      type="number"
                      min={0}
                      max={60}
                      value={Number.isNaN(draft.experienceYears) ? "" : draft.experienceYears}
                      onChange={(e) =>
                        update("experienceYears", e.target.value === "" ? Number.NaN : Number(e.target.value))
                      }
                      aria-invalid={!!errors.experienceYears}
                      className={inputClass}
                    />
                    {errors.experienceYears ? (
                      <p className="text-xs text-destructive">{errors.experienceYears}</p>
                    ) : null}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="doc-fee" className="text-xs font-semibold text-foreground">
                      Consultation fee (৳)
                    </Label>
                    <Input
                      id="doc-fee"
                      type="number"
                      min={1}
                      value={Number.isNaN(draft.consultationFee) ? "" : draft.consultationFee}
                      onChange={(e) =>
                        update("consultationFee", e.target.value === "" ? Number.NaN : Number(e.target.value))
                      }
                      aria-invalid={!!errors.consultationFee}
                      className={inputClass}
                    />
                    {errors.consultationFee ? (
                      <p className="text-xs text-destructive">{errors.consultationFee}</p>
                    ) : null}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="doc-city" className="text-xs font-semibold text-foreground">
                      City
                    </Label>
                    <Input
                      id="doc-city"
                      value={draft.city}
                      onChange={(e) => update("city", e.target.value)}
                      aria-invalid={!!errors.city}
                      className={inputClass}
                    />
                    {errors.city ? <p className="text-xs text-destructive">{errors.city}</p> : null}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="doc-loc" className="text-xs font-semibold text-foreground">
                      Practice location
                    </Label>
                    <Input
                      id="doc-loc"
                      value={draft.practiceLocation}
                      onChange={(e) => update("practiceLocation", e.target.value)}
                      aria-invalid={!!errors.practiceLocation}
                      className={inputClass}
                    />
                    {errors.practiceLocation ? (
                      <p className="text-xs text-destructive">{errors.practiceLocation}</p>
                    ) : null}
                  </div>

                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="doc-bio" className="text-xs font-semibold text-foreground">
                      Bio
                    </Label>
                    <textarea
                      id="doc-bio"
                      rows={5}
                      value={draft.bio}
                      onChange={(e) => update("bio", e.target.value)}
                      className="w-full rounded-xl border border-line bg-background/70 px-3.5 py-3 text-sm leading-7 text-foreground outline-none transition focus:border-brand focus:ring-3 focus:ring-brand/15"
                    />
                  </div>
                </div>
              )}

              {isEditing ? (
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
                  <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                    <CheckCircle2 className="size-3.5 text-brand-teal" />
                    Demo save updates this dashboard session only.
                  </p>
                  <div className="flex items-center gap-3">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={cancelEdit}
                      className="h-11 rounded-xl border-line-brand bg-card px-5 text-sm font-semibold text-foreground hover:bg-accent-soft"
                    >
                      <X className="mr-2 size-4" />
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={isUploading}
                      className="h-11 rounded-xl bg-[#0875F9] px-6 text-sm font-semibold text-white hover:bg-[#0666dd]"
                    >
                      <Save className="mr-2 size-4" />
                      Save Changes
                    </Button>
                  </div>
                </div>
              ) : null}
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
