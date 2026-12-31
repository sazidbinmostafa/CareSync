"use client";

import Image from "next/image";
import { useState } from "react";
import type { FormEvent, ChangeEvent } from "react";
import {
  BadgeCheck,
  Briefcase,
  Camera,
  Clock3,
  GraduationCap,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Save,
  ShieldCheck,
  Star,
  Stethoscope,
  Wallet,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { useSession } from "@/lib/auth-client";
import { uploadImageToImgBB } from "@/lib/image-upload";

import type {
  DoctorProfile,
  ProfileUpdateInput,
} from "@/types/dashboard";

import { useDoctorDashboard } from "@/features/dashboards/context/doctor-dashboard-context";
import { validateProfileInput } from "@/features/dashboards/services/dashboard-service";

import {
  DashboardPageHeader,
  VerifiedBadge,
} from "@/features/dashboards/components/page-header";

import { cn } from "@/lib/utils";

const inputClass =
  "h-11 rounded-xl border-line bg-background/70 text-sm";

type ProfileFieldError = Partial<
  Record<keyof ProfileUpdateInput, string>
>;

const EMPTY_PROFILE: ProfileUpdateInput = {
  name: "",
  image: "",
  specialization: "",
  departmentId: "",
  department: "",
  registrationNumber: "",
  qualifications: "",
  experienceYears: 0,
  consultationFee: 0,
  bio: "",
  practiceLocation: "",
  city: "",
};


function toInput(profile: DoctorProfile): ProfileUpdateInput {
  return {
    name: profile.name ?? "",
    image: profile.image ?? "",
    specialization: profile.specialization ?? "",
    departmentId: profile.departmentId ?? "",
    department: profile.department ?? "",
    registrationNumber: profile.registrationNumber ?? "",
    qualifications: profile.qualifications ?? "",
    experienceYears: profile.experienceYears ?? 0,
    consultationFee: profile.consultationFee ?? 0,
    bio: profile.bio ?? "",
    practiceLocation: profile.practiceLocation ?? "",
    city: profile.city ?? "",
  };
}

function getInitials(name?: string | null): string {
  if (!name?.trim()) return "DR";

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
  const {
    profile,
    departments,
    loading,
    error,
    createProfile,
    updateProfile,
  } = useDoctorDashboard();

  const { data: session } = useSession();

  const sessionUser = session?.user as
    | {
        name?: string | null;
        email?: string | null;
        image?: string | null;
      }
    | undefined;

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const [draft, setDraft] = useState<ProfileUpdateInput>(() => ({
    ...EMPTY_PROFILE,
    name: sessionUser?.name ?? "",
    image: sessionUser?.image ?? "",
  }));

  const [errors, setErrors] = useState<ProfileFieldError>({});

  const update = <K extends keyof ProfileUpdateInput>(
    field: K,
    value: ProfileUpdateInput[K],
  ) => {
    setDraft((previous) => ({
      ...previous,
      [field]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [field]: undefined,
    }));
  };

  const startCreate = () => {
    setDraft({
      ...EMPTY_PROFILE,
      name: sessionUser?.name ?? "",
      image: sessionUser?.image ?? "",
    });

    setErrors({});
    setIsEditing(true);
  };

  const startEdit = () => {
    if (!profile) return;

    setDraft(toInput(profile));
    setErrors({});
    setIsEditing(true);
  };

  const cancelEdit = () => {
    setDraft(profile ? toInput(profile) : EMPTY_PROFILE);
    setErrors({});
    setIsEditing(false);
  };

  const handleDepartmentChange = (departmentId: string) => {
    const selectedDepartment = departments.find(
      (department) => department.id === departmentId,
    );

    setDraft((previous) => ({
      ...previous,
      departmentId,
      department: selectedDepartment?.name ?? "",
    }));

    setErrors((previous) => ({
      ...previous,
      departmentId: undefined,
      department: undefined,
    }));
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (isSaving || isUploading) return;

    const nextErrors = validateProfileInput(draft);

    if (!draft.departmentId) {
      nextErrors.departmentId = "Please select a department.";
    }

    if (!draft.registrationNumber.trim()) {
      nextErrors.registrationNumber =
        "Registration number is required.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      toast.error("Please fix the highlighted fields.");
      return;
    }

    setIsSaving(true);

    try {
      const result = profile
        ? await updateProfile(draft)
        : await createProfile(draft);

      if (!result.ok) {
        if (result.error) {
          toast.error(result.error);
        }
        return;
      }
      toast.success("Profile Updated Successfully")
      setIsEditing(false);
      setErrors({});
    } finally {
      setIsSaving(false);
    }
  };

  const handlePhotoChange = async (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    event.target.value = "";

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be smaller than 5 MB.");
      return;
    }

    setIsUploading(true);

    try {
      const nextUrl = await uploadImageToImgBB(file);

      setDraft((previous) => ({
        ...previous,
        image: nextUrl,
      }));

      toast.success("Profile photo uploaded successfully.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to upload photo.",
      );
    } finally {
      setIsUploading(false);
    }
  };

  if (loading && !profile) {
    return <DoctorProfileLoading />;
  }

  if (!profile && !isEditing) {
    return (
      <DoctorProfileEmptyState
        onCreate={startCreate}
        error={error}
      />
    );
  }

  if (isEditing) {
    return (
      <DoctorProfileForm
        profile={profile}
        draft={draft}
        errors={errors}
        departments={departments}
        isSaving={isSaving}
        isUploading={isUploading}
        onUpdate={update}
        onDepartmentChange={handleDepartmentChange}
        onPhotoChange={handlePhotoChange}
        onSubmit={handleSubmit}
        onCancel={cancelEdit}
      />
    );
  }

  if (!profile) return null;

  return (
    <DoctorProfileDetails
      profile={profile}
      sessionEmail={sessionUser?.email}
      onEdit={startEdit}
    />
  );
}

function DoctorProfileLoading() {
  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Doctor Profile"
        title="Professional Profile"
        description="Loading your professional profile..."
      />

      <div className="grid items-start gap-6 lg:grid-cols-3">
        <Card className="rounded-2xl border-line bg-card shadow-sm">
          <CardContent className="flex flex-col items-center p-8">
            <div className="size-32 animate-pulse rounded-full bg-muted" />
            <div className="mt-5 h-5 w-40 animate-pulse rounded bg-muted" />
            <div className="mt-3 h-4 w-32 animate-pulse rounded bg-muted" />
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-line bg-card shadow-sm lg:col-span-2">
          <CardHeader className="border-b border-line p-6">
            <div className="h-6 w-52 animate-pulse rounded bg-muted" />
            <div className="mt-2 h-4 w-72 max-w-full animate-pulse rounded bg-muted" />
          </CardHeader>

          <CardContent className="grid gap-4 p-6 sm:grid-cols-2">
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="h-20 animate-pulse rounded-2xl bg-muted/70"
              />
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function DoctorProfileEmptyState({
  onCreate,
  error,
}: {
  onCreate: () => void;
  error: string | null;
}) {
  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Doctor Profile"
        title="Professional Profile"
        description="Create your professional profile to start managing your presence on CareSync."
      />

      <Card className="overflow-hidden rounded-3xl border-line bg-card shadow-sm">
        <CardContent className="flex flex-col items-center px-6 py-16 text-center sm:px-12">
          <div className="flex size-20 items-center justify-center rounded-3xl bg-brand-soft text-brand">
            <Stethoscope className="size-10" />
          </div>

          <h2 className="mt-6 text-2xl font-bold tracking-tight text-foreground">
            Your doctor profile is not set up yet
          </h2>

          <p className="mt-3 max-w-lg text-sm leading-7 text-muted-foreground">
            Add your professional information, qualifications,
            department, registration number, and consultation fee.
            Your profile will be saved to your CareSync account.
          </p>

          {error ? (
            <p className="mt-4 max-w-lg text-xs text-destructive">
              {error}
            </p>
          ) : null}

          <Button
            type="button"
            onClick={onCreate}
            className="mt-8 h-12 rounded-xl bg-[#0875F9] px-7 font-semibold text-white hover:bg-[#0666dd]"
          >
            <Plus className="mr-2 size-4" />
            Add Doctor Profile
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

function DoctorProfileForm({
  profile,
  draft,
  errors,
  departments,
  isSaving,
  isUploading,
  onUpdate,
  onDepartmentChange,
  onPhotoChange,
  onSubmit,
  onCancel,
}: {
  profile: DoctorProfile | null;
  draft: ProfileUpdateInput;
  errors: ProfileFieldError;
  departments: {
    id: string;
    name: string;
    slug: string;
  }[];
  isSaving: boolean;
  isUploading: boolean;
  onUpdate: <K extends keyof ProfileUpdateInput>(
    field: K,
    value: ProfileUpdateInput[K],
  ) => void;
  onDepartmentChange: (departmentId: string) => void;
  onPhotoChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onCancel: () => void;
}) {
  const displayedImage = draft.image;

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Doctor Profile"
        title={profile ? "Edit Professional Profile" : "Create Doctor Profile"}
        description={
          profile
            ? "Update your professional information and save your changes."
            : "Complete the form below to create your professional profile."
        }
      />

      <Card className="overflow-hidden rounded-2xl border-line bg-card shadow-sm">
        <CardHeader className="border-b border-line p-6">
          <CardTitle className="text-lg font-semibold text-foreground">
            Professional Information
          </CardTitle>

          <p className="mt-1 text-sm text-muted-foreground">
            Fields marked with * are required.
          </p>
        </CardHeader>

        <CardContent className="p-6 sm:p-8">
          <form onSubmit={onSubmit} className="space-y-8">
            <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
              <div className="relative size-28 shrink-0 overflow-hidden rounded-full bg-linear-to-br from-[#0875F9] to-[#08BFAF] ring-4 ring-brand-soft">
                {displayedImage ? (
                  <Image
                    key={displayedImage}
                    src={displayedImage}
                    alt={draft.name || "Doctor profile"}
                    fill
                    sizes="112px"
                    className="object-cover object-top"
                  />
                ) : (
                  <span className="flex size-full items-center justify-center text-2xl font-bold text-white">
                    {getInitials(draft.name)}
                  </span>
                )}
              </div>

              <div className="space-y-2">
                <h3 className="font-semibold text-foreground">
                  Profile Photo
                </h3>

                <p className="text-xs leading-6 text-muted-foreground">
                  Upload a professional photo. PNG, JPG or WEBP,
                  maximum 5 MB.
                </p>

                <label
                  className={cn(
                    "inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-line-brand bg-brand-soft/50 px-4 text-sm font-semibold text-brand transition hover:bg-brand-soft",
                    isUploading && "pointer-events-none opacity-60",
                  )}
                >
                  {isUploading ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Camera className="size-4" />
                  )}

                  {isUploading ? "Uploading..." : "Upload Photo"}

                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={onPhotoChange}
                    disabled={isUploading || isSaving}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <FormField
                label="Full Name *"
                htmlFor="doc-name"
                error={errors.name}
              >
                <Input
                  id="doc-name"
                  value={draft.name}
                  onChange={(event) =>
                    onUpdate("name", event.target.value)
                  }
                  aria-invalid={!!errors.name}
                  placeholder="Enter your full name"
                  className={inputClass}
                />
              </FormField>

              <FormField
                label="Specialization *"
                htmlFor="doc-spec"
                error={errors.specialization}
              >
                <Input
                  id="doc-spec"
                  value={draft.specialization}
                  onChange={(event) =>
                    onUpdate("specialization", event.target.value)
                  }
                  aria-invalid={!!errors.specialization}
                  placeholder="e.g. Cardiologist"
                  className={inputClass}
                />
              </FormField>

              <FormField
                label="Department *"
                htmlFor="doc-dept"
                error={errors.departmentId}
              >
                <select
                  id="doc-dept"
                  value={draft.departmentId}
                  onChange={(event) =>
                    onDepartmentChange(event.target.value)
                  }
                  aria-invalid={!!errors.departmentId}
                  className={cn(
                    inputClass,
                    "w-full px-3 outline-none focus:border-brand focus:ring-3 focus:ring-brand/15 border input",
                  )}
                >
                  <option value="">Select department</option>

                  {departments.map((department) => (
                    <option
                      key={department.id}
                      value={department.id}
                    >
                      {department.name}
                    </option>
                  ))}
                </select>

                {departments.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    No departments available. Please try refreshing
                    the page.
                  </p>
                ) : null}
              </FormField>

              <FormField
                label="Registration Number *"
                htmlFor="doc-registration"
                error={errors.registrationNumber}
              >
                <Input
                  id="doc-registration"
                  value={draft.registrationNumber}
                  onChange={(event) =>
                    onUpdate("registrationNumber", event.target.value)
                  }
                  aria-invalid={!!errors.registrationNumber}
                  placeholder="Enter medical registration number"
                  className={inputClass}
                />
              </FormField>

              <FormField
                label="Qualifications *"
                htmlFor="doc-qual"
                error={errors.qualifications}
              >
                <Input
                  id="doc-qual"
                  value={draft.qualifications}
                  onChange={(event) =>
                    onUpdate("qualifications", event.target.value)
                  }
                  aria-invalid={!!errors.qualifications}
                  placeholder="MBBS, FCPS, MD..."
                  className={inputClass}
                />

                <p className="text-[11px] text-muted-foreground">
                  Separate multiple qualifications with commas.
                </p>
              </FormField>

              <FormField
                label="Experience (years) *"
                htmlFor="doc-exp"
                error={errors.experienceYears}
              >
                <Input
                  id="doc-exp"
                  type="number"
                  min={0}
                  max={60}
                  value={
                    Number.isNaN(draft.experienceYears)
                      ? ""
                      : draft.experienceYears
                  }
                  onChange={(event) =>
                    onUpdate(
                      "experienceYears",
                      event.target.value === ""
                        ? Number.NaN
                        : Number(event.target.value),
                    )
                  }
                  aria-invalid={!!errors.experienceYears}
                  className={inputClass}
                />
              </FormField>

              <FormField
                label="Consultation Fee (BDT) *"
                htmlFor="doc-fee"
                error={errors.consultationFee}
              >
                <Input
                  id="doc-fee"
                  type="number"
                  min={1}
                  value={
                    Number.isNaN(draft.consultationFee)
                      ? ""
                      : draft.consultationFee
                  }
                  onChange={(event) =>
                    onUpdate(
                      "consultationFee",
                      event.target.value === ""
                        ? Number.NaN
                        : Number(event.target.value),
                    )
                  }
                  aria-invalid={!!errors.consultationFee}
                  className={inputClass}
                />
              </FormField>

              <FormField
                label="City *"
                htmlFor="doc-city"
                error={errors.city}
              >
                <Input
                  id="doc-city"
                  value={draft.city}
                  onChange={(event) =>
                    onUpdate("city", event.target.value)
                  }
                  aria-invalid={!!errors.city}
                  placeholder="e.g. Dhaka"
                  className={inputClass}
                />
              </FormField>

              <div className="sm:col-span-2">
                <FormField
                  label="Practice Location *"
                  htmlFor="doc-location"
                  error={errors.practiceLocation}
                >
                  <Input
                    id="doc-location"
                    value={draft.practiceLocation}
                    onChange={(event) =>
                      onUpdate("practiceLocation", event.target.value)
                    }
                    aria-invalid={!!errors.practiceLocation}
                    placeholder="Hospital, clinic or chamber address"
                    className={inputClass}
                  />
                </FormField>
              </div>

              <div className="sm:col-span-2">
                <FormField
                  label="Professional Bio *"
                  htmlFor="doc-bio"
                  error={errors.bio}
                >
                  <textarea
                    id="doc-bio"
                    rows={5}
                    value={draft.bio}
                    onChange={(event) =>
                      onUpdate("bio", event.target.value)
                    }
                    aria-invalid={!!errors.bio}
                    placeholder="Write a short introduction about your professional experience and expertise..."
                    className="w-full rounded-xl border border-line bg-background/70 px-3.5 py-3 text-sm leading-7 text-foreground outline-none transition focus:border-brand focus:ring-3 focus:ring-brand/15"
                  />
                </FormField>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
              <p className="inline-flex items-center gap-2 text-xs text-muted-foreground">
                <ShieldCheck className="size-4 text-brand-teal" />
                Your profile will be reviewed by CareSync administration.
              </p>

              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onCancel}
                  disabled={isSaving || isUploading}
                  className="h-11 rounded-xl border-line px-5"
                >
                  <X className="mr-2 size-4" />
                  Cancel
                </Button>

                <Button
                  type="submit"
                  disabled={isSaving || isUploading}
                  className="h-11 rounded-xl bg-[#0875F9] px-6 font-semibold text-white hover:bg-[#0666dd]"
                >
                  {isSaving ? (
                    <Loader2 className="mr-2 size-4 animate-spin" />
                  ) : (
                    <Save className="mr-2 size-4" />
                  )}

                  {isSaving
                    ? "Saving..."
                    : profile
                      ? "Save Changes"
                      : "Create Profile"}
                </Button>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function FormField({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label
        htmlFor={htmlFor}
        className="text-xs font-semibold text-foreground"
      >
        {label}
      </Label>

      {children}

      {error ? (
        <p className="text-xs text-destructive">{error}</p>
      ) : null}
    </div>
  );
}

function DoctorProfileDetails({
  profile,
  sessionEmail,
  onEdit,
}: {
  profile: DoctorProfile;
  sessionEmail?: string | null;
  onEdit: () => void;
}) {
  const viewFields: {
    label: string;
    value: string;
    icon: typeof Stethoscope;
  }[] = [
    {
      label: "Full Name",
      value: profile.name || "Not provided",
      icon: Stethoscope,
    },
    {
      label: "Specialization",
      value: profile.specialization || "Not provided",
      icon: Stethoscope,
    },
    {
      label: "Department",
      value: profile.department || "Not provided",
      icon: Briefcase,
    },
    {
      label: "Registration Number",
      value: profile.registrationNumber || "Not provided",
      icon: BadgeCheck,
    },
    {
      label: "Qualifications",
      value: profile.qualifications || "Not provided",
      icon: GraduationCap,
    },
    {
      label: "Experience",
      value: `${profile.experienceYears ?? 0} Years`,
      icon: Clock3,
    },
    {
      label: "Consultation Fee",
      value: `BDT ${(profile.consultationFee ?? 0).toLocaleString()}`,
      icon: Wallet,
    },
    {
      label: "City",
      value: profile.city || "Not provided",
      icon: MapPin,
    },
    {
      label: "Practice Location",
      value: profile.practiceLocation || "Not provided",
      icon: MapPin,
    },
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
                {profile.image ? (
                  <Image
                    src={profile.image}
                    alt={profile.name || "Doctor profile"}
                    fill
                    sizes="128px"
                    className="object-cover object-top"
                  />
                ) : (
                  <span className="flex size-full items-center justify-center text-3xl font-bold text-white">
                    {getInitials(profile.name)}
                  </span>
                )}
              </div>

              <h2 className="mt-5 flex items-center justify-center gap-1.5 text-xl font-bold text-[#09265C] dark:text-foreground">
                {profile.name || "Doctor"}

                {profile.verified ? (
                  <BadgeCheck className="size-5 text-[#0875F9]" />
                ) : null}
              </h2>

              <p className="mt-1 text-sm font-medium text-brand">
                {profile.specialization}
              </p>

              <p className="mt-2 text-xs text-muted-foreground">
                {profile.qualifications}
              </p>

              <div className="mt-5 flex items-center justify-center gap-4 rounded-xl border border-line bg-surface/50 px-4 py-3 text-xs">
                <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                  <Star className="size-3.5 fill-amber-400 text-amber-400" />
                  {(profile.rating ?? 0).toFixed(1)}
                </span>

                <span className="text-muted-foreground">
                  {profile.reviews ?? 0} reviews
                </span>
              </div>

              <Button
                type="button"
                onClick={onEdit}
                className="mt-5 h-11 w-full rounded-xl bg-[#0875F9] font-semibold text-white hover:bg-[#0666dd]"
              >
                <Pencil className="mr-2 size-4" />
                Edit Profile
              </Button>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-line bg-card py-0 shadow-sm dark:shadow-black/10">
            <CardContent className="flex items-start gap-3.5 p-5">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-teal-soft text-teal-ink">
                <ShieldCheck className="size-5" />
              </span>

              <div>
                <p className="text-sm font-semibold text-foreground">
                  Verification status:{" "}
                  {profile.verified
                    ? "Verified"
                    : (profile.verificationStatus || "pending")}
                </p>

                <p className="mt-1 text-xs leading-6 text-muted-foreground">
                  Credentials are reviewed by CareSync administration.
                  Verification status cannot be edited by the doctor.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="rounded-2xl border-line bg-card py-0 shadow-sm dark:shadow-black/10 lg:col-span-2">
          <CardHeader className="border-b border-line p-6">
            <CardTitle className="text-lg font-semibold text-[#09265C] dark:text-foreground">
              Professional Information
            </CardTitle>

            <p className="mt-1 text-xs text-muted-foreground">
              Information shown to patients on your public profile.
            </p>
          </CardHeader>

          <CardContent className="p-6 sm:p-7">
            <div className="grid gap-4 sm:grid-cols-2">
              {viewFields.map((field) => {
                const Icon = field.icon;

                return (
                  <div
                    key={field.label}
                    className={cn(
                      "rounded-2xl border border-line bg-surface/40 p-4",
                      field.label === "Practice Location" &&
                        "sm:col-span-2",
                    )}
                  >
                    <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                      <Icon className="size-3.5 text-brand" />
                      {field.label}
                    </p>

                    <p className="mt-2 text-sm font-semibold text-foreground">
                      {field.value}
                    </p>
                  </div>
                );
              })}

              <div className="rounded-2xl border border-line bg-surface/40 p-4 sm:col-span-2">
                <p className="text-xs font-medium text-muted-foreground">
                  Professional Bio
                </p>

                <p className="mt-2 text-sm leading-7 text-ink-body">
                  {profile.bio || "No bio added."}
                </p>
              </div>

              {sessionEmail ? (
                <p className="text-xs text-muted-foreground sm:col-span-2">
                  Signed-in account email:{" "}
                  <span className="font-medium text-foreground">
                    {sessionEmail}
                  </span>{" "}
                  (managed by authentication)
                </p>
              ) : null}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

