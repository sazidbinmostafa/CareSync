"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  Camera,
  Loader2,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Save,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSession } from "@/lib/auth-client";
import { getRoleLabel } from "@/lib/care-data";
import { uploadImageToImgBB } from "@/lib/image-upload";
import { userService } from "@/lib/user-service";

type ProfileForm = {
  name: string;
  email: string;
  phone: string;
  address: string;
  bio: string;
  image: string;
};

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return parts.slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("") || "";
}

function Field({
  label,
  htmlFor,
  value,
  isEditing,
  children,
}: {
  label: string;
  htmlFor: string;
  value: string;
  isEditing: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={htmlFor} className="text-sm font-medium text-ink">
        {label}
      </Label>
      {isEditing ? (
        children
      ) : (
        <div className="min-h-11 rounded-xl border border-line bg-surface/60 px-3.5 py-2.5 text-sm text-foreground">
          {value.trim() ? value : <span className="text-muted-foreground">Not provided</span>}
        </div>
      )}
    </div>
  );
}

export default function ProfilePage() {
  const { data: session, isPending, refetch: refetchSession } = useSession();
  const user = session?.user as
    | {
        id?: string | null;
        name?: string | null;
        email?: string | null;
        image?: string | null;
        role?: string | null;
        bio?: string | null;
        phone?: string | null;
        address?: string | null;
      }
    | undefined;
  const sessionUserId = user?.id ?? null;

  const sessionProfile: ProfileForm = {
    name: user?.name ?? "",
    email: user?.email ?? "",
    phone: user?.phone ?? "",
    address: user?.address ?? "",
    bio: user?.bio ?? "",
    image: user?.image ?? "",
  };

  const [savedProfile, setSavedProfile] = useState<ProfileForm | null>(null);
  const [draft, setDraft] = useState<ProfileForm | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof ProfileForm, string>>>({});

  const profile = savedProfile ?? sessionProfile;
  const current = isEditing ? (draft ?? profile) : profile;

  useEffect(() => {
    if (!sessionUserId) return;
    let cancelled = false;

    userService
      .getMyProfile()
      .then((profileData) => {
        if (cancelled) return;
        setSavedProfile((prev) => ({
          name: profileData.name,
          email: profileData.email,
          phone: profileData.phone,
          address: prev?.address ?? "",
          bio: profileData.bio,
          image: profileData.image,
        }));
      })
      .catch(() => {
        // Keep session-derived profile visible if the profile API is temporarily unreachable.
      });

    return () => {
      cancelled = true;
    };
  }, [sessionUserId]);

  const update = (field: keyof ProfileForm, value: string) => {
    setDraft({ ...(draft ?? profile), [field]: value });
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const startEditing = () => {
    setDraft(profile);
    setErrors({});
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setDraft(null);
    setErrors({});
    setIsEditing(false);
  };

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const imageUrl = await uploadImageToImgBB(file);
      setDraft((prev) => ({ ...(prev ?? profile), image: imageUrl }));
      if (!isEditing) setIsEditing(true);
      toast.success("Photo uploaded. Save changes to keep it.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to upload photo.");
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  };

  const validate = (values: ProfileForm) => {
    const nextErrors: Partial<Record<keyof ProfileForm, string>> = {};
    if (!values.name.trim()) nextErrors.name = "Full name is required.";
    if (!values.email.trim()) nextErrors.email = "Email address is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (values.phone.trim() && values.phone.trim().length < 7) {
      nextErrors.phone = "Enter a valid phone number.";
    }
    return nextErrors;
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = draft ?? profile;
    const nextErrors = validate(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      toast.error("Please fix the highlighted fields.");
      return;
    }

    setIsSaving(true);
    try {
      const updated = await userService.updateMyProfile({
        name: values.name.trim(),
        phone: values.phone.trim(),
        bio: values.bio.trim(),
        image: values.image.trim(),
      });

      setSavedProfile({
        name: updated.name,
        email: updated.email,
        phone: updated.phone,
        address: values.address.trim(),
        bio: updated.bio,
        image: updated.image,
      });
      setDraft(null);
      setIsEditing(false);
      toast.success("Profile updated successfully.");

      // Keep Better Auth session data (name/image/phone/bio) in sync across the app.
      try {
        await refetchSession({ query: { disableCookieCache: true } });
      } catch {
        // Profile is already saved on the server; session refresh is best-effort.
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to save your profile. Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <main className="bg-background">
      <section className="container mx-auto px-5 py-28 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto max-w-4xl"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">
                Account settings
              </p>
              <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#09265C] dark:text-foreground sm:text-4xl">
                My Profile
              </h1>
              <p className="mt-3 max-w-2xl text-base leading-8 text-ink-body">
                Manage your personal information, contact details, and profile photo.
              </p>
            </div>
            {user?.role ? (
              <Badge className="w-fit rounded-full border border-line-brand bg-brand-soft px-4 py-2 text-xs font-semibold text-brand hover:bg-brand-soft">
                {getRoleLabel(user.role)}
              </Badge>
            ) : null}
          </div>

          {!isPending && !session?.user ? (
            <Card className="mt-10 rounded-2xl border-line-brand bg-brand-soft/50 py-0">
              <CardContent className="flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-ink">Sign in to manage your profile</h2>
                  <p className="mt-1 text-sm text-ink-body">
                    Your profile information will load once you&apos;re signed in.
                  </p>
                </div>
                <Button
                  nativeButton={false}
                  render={<Link href="/login" />}
                  className="h-11 rounded-xl bg-brand px-6 text-white hover:bg-brand-hover"
                >
                  Sign In
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card className="mt-10 overflow-hidden rounded-3xl border-line bg-card py-0 shadow-sm dark:shadow-black/10">
              <CardContent className="p-0">
                <div className="flex flex-col gap-5 border-b border-line bg-surface/40 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
                  <div className="flex items-center gap-5">
                    <div className="relative size-24 shrink-0 overflow-hidden rounded-full border-2 border-white bg-linear-to-br from-[#0875F9] to-[#08BFAF] shadow-md ring-1 ring-line-brand/70 dark:border-[#1f2f4a]">
                      {current.image ? (
                        <Image
                          src={current.image}
                          alt="Profile avatar"
                          fill
                          sizes="96px"
                          className="object-cover"
                        />
                      ) : (
                        <span className="flex size-full items-center justify-center text-2xl font-semibold text-white">
                          {getInitials(current.name) || <UserRound className="size-8" />}
                        </span>
                      )}
                    </div>

                    <div>
                      <h2 className="text-xl font-semibold text-[#09265C] dark:text-foreground">
                        {current.name.trim() || "Your profile"}
                      </h2>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {current.email.trim() || "Add your contact details"}
                      </p>
                      <label
                        className={`mt-4 inline-flex h-10 items-center gap-2 rounded-xl border border-line-brand px-4 text-sm font-semibold transition ${
                          isEditing
                            ? "cursor-pointer bg-background/70 text-ink hover:bg-accent-soft"
                            : "cursor-not-allowed bg-muted/50 text-muted-foreground"
                        }`}
                      >
                        {isUploading ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : (
                          <Camera className="size-4 text-brand" />
                        )}
                        {isUploading ? "Uploading..." : "Upload photo"}
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={handleAvatarUpload}
                          disabled={!isEditing || isUploading}
                          className="sr-only"
                        />
                      </label>
                    </div>
                  </div>

                  {!isEditing ? (
                    <Button
                      type="button"
                      onClick={startEditing}
                      variant="outline"
                      className="h-11 rounded-xl border-line-brand bg-card px-5 font-semibold text-[#09265C] hover:bg-accent-soft hover:text-[#09265C] dark:text-foreground"
                    >
                      <Pencil className="mr-2 size-4 text-brand" />
                      Edit Profile
                    </Button>
                  ) : null}
                </div>

                <form onSubmit={handleSave} className="space-y-8 p-6 sm:p-8">
                  <div className="grid gap-6 md:grid-cols-2">
                    <Field label="Full name" htmlFor="profile-name" value={current.name} isEditing={isEditing}>
                      <div>
                        <Input
                          id="profile-name"
                          value={current.name}
                          onChange={(e) => update("name", e.target.value)}
                          placeholder="Your name"
                          aria-invalid={!!errors.name}
                          className="h-11 rounded-xl border-line bg-background/60"
                        />
                        {errors.name ? <p className="mt-2 text-xs text-destructive">{errors.name}</p> : null}
                      </div>
                    </Field>

                    <Field label="Email address" htmlFor="profile-email" value={current.email} isEditing={isEditing}>
                      <div>
                        <Input
                          id="profile-email"
                          type="email"
                          value={current.email}
                          onChange={(e) => update("email", e.target.value)}
                          placeholder="you@example.com"
                          aria-invalid={!!errors.email}
                          className="h-11 rounded-xl border-line bg-background/60"
                        />
                        {errors.email ? <p className="mt-2 text-xs text-destructive">{errors.email}</p> : null}
                      </div>
                    </Field>

                    <Field label="Phone number" htmlFor="profile-phone" value={current.phone} isEditing={isEditing}>
                      <div>
                        <Input
                          id="profile-phone"
                          type="tel"
                          value={current.phone}
                          onChange={(e) => update("phone", e.target.value)}
                          placeholder="+1 555 000 0000"
                          aria-invalid={!!errors.phone}
                          className="h-11 rounded-xl border-line bg-background/60"
                        />
                        {errors.phone ? <p className="mt-2 text-xs text-destructive">{errors.phone}</p> : null}
                      </div>
                    </Field>

                    <Field label="Address" htmlFor="profile-address" value={current.address} isEditing={isEditing}>
                      <Input
                        id="profile-address"
                        value={current.address}
                        onChange={(e) => update("address", e.target.value)}
                        placeholder="City, country"
                        className="h-11 rounded-xl border-line bg-background/60"
                      />
                    </Field>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="profile-bio" className="text-sm font-medium text-ink">
                      Bio
                    </Label>
                    {isEditing ? (
                      <textarea
                        id="profile-bio"
                        rows={5}
                        value={current.bio}
                        onChange={(e) => update("bio", e.target.value)}
                        placeholder="Tell us a little about yourself..."
                        className="w-full rounded-xl border border-line bg-background/60 px-3.5 py-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/70 focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand/20"
                      />
                    ) : (
                      <div className="min-h-28 rounded-xl border border-line bg-surface/60 px-3.5 py-3 text-sm leading-7 text-foreground">
                        {current.bio.trim() ? (
                          current.bio
                        ) : (
                          <span className="text-muted-foreground">No bio added yet.</span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5">
                        <ShieldCheck className="size-4 text-brand" />
                        Data stays private
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Mail className="size-4 text-brand" />
                        {current.email || "No email"}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Phone className="size-4 text-brand" />
                        {current.phone || "No phone"}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="size-4 text-brand" />
                        {current.address || "No address"}
                      </span>
                    </div>

                    {isEditing ? (
                      <div className="flex items-center gap-3">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={cancelEditing}
                          disabled={isSaving}
                          className="h-11 rounded-xl border-line-brand bg-card px-5 font-semibold text-ink hover:bg-accent-soft"
                        >
                          <X className="mr-2 size-4" />
                          Cancel
                        </Button>
                        <Button
                          type="submit"
                          disabled={isSaving || isUploading}
                          className="h-11 rounded-xl bg-brand px-6 font-semibold text-white hover:bg-brand-hover"
                        >
                          {isSaving ? (
                            <Loader2 className="mr-2 size-4 animate-spin" />
                          ) : (
                            <Save className="mr-2 size-4" />
                          )}
                          {isSaving ? "Saving..." : "Save Changes"}
                        </Button>
                      </div>
                    ) : null}
                  </div>

                  <p className="text-xs leading-6 text-muted-foreground">
                    {isEditing
                      ? "Photo uploads are hosted on ImgBB. Click Save Changes to store your updated profile."
                      : "Click Edit Profile to update your information."}
                  </p>
                </form>
              </CardContent>
            </Card>
          )}
        </motion.div>
      </section>
    </main>
  );
}
