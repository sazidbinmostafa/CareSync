"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { motion } from "motion/react";
import {
  Camera,
  CheckCircle2,
  Loader2,
  Mail,
  Phone,
  Save,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSession } from "@/lib/auth-client";
import { getRoleLabel } from "@/lib/care-data";

type ProfileForm = {
  name: string;
  email: string;
  phone: string;
  bio: string;
  image: string;
};

export default function ProfilePage() {
  const { data: session, isPending, refetch } = useSession();
  const user = session?.user as
    | {
        name?: string | null;
        email?: string | null;
        image?: string | null;
        role?: string | null;
        bio?: string | null;
        phone?: string | null;
      }
    | undefined;

  const [form, setForm] = useState<ProfileForm | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const current: ProfileForm =
    form ??
    {
      name: user?.name ?? "",
      email: user?.email ?? "",
      phone: user?.phone ?? "",
      bio: user?.bio ?? "",
      image: user?.image ?? "",
    };

  const update = (field: keyof ProfileForm, value: string) => {
    setForm({ ...current, [field]: value });
  };

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
    if (!apiKey) {
      toast.error("Avatar upload needs NEXT_PUBLIC_IMGBB_API_KEY configured.");
      return;
    }

    setIsUploading(true);
    try {
      const body = new FormData();
      body.append("image", file);
      const response = await fetch(`https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`, {
        method: "POST",
        body,
      });
      const data = (await response.json()) as {
        success?: boolean;
        data?: { url?: string };
        error?: { message?: string };
      };
      if (!response.ok || !data.success || !data.data?.url) {
        throw new Error(data.error?.message ?? "Upload failed");
      }
      update("image", data.data.url);
      toast.success("Avatar uploaded! Save your profile to apply the change.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to upload avatar.");
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!current.name.trim()) {
      toast.error("Name is required.");
      return;
    }
    if (current.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(current.email.trim())) {
      toast.error("Enter a valid email address.");
      return;
    }

    setIsSaving(true);
    try {
      // Replace with backend profile update endpoint (PATCH /users/me) once connected.
      toast.success("Profile validated! Connect the backend API to save updates.");
      setForm(null);
      await refetch();
    } catch {
      toast.error("Unable to save your profile. Please try again.");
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
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">
                Account settings
              </p>
              <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">My Profile</h1>
              <p className="mt-3 text-base leading-8 text-ink-body">
                Manage your personal information, bio, phone number, and profile photo.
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
            <Card className="mt-10 rounded-3xl border-line bg-card py-0 shadow-sm dark:shadow-black/10">
              <CardContent className="p-6 sm:p-8">
                <form onSubmit={handleSave} className="space-y-8">
                  <div className="flex flex-col items-start gap-6 border-b border-line pb-8 sm:flex-row sm:items-center">
                    <div className="relative size-24 shrink-0 overflow-hidden rounded-full border-2 border-line-brand bg-linear-to-br from-[#0875F9] to-[#08BFAF] text-2xl font-semibold text-white">
                      {current.image ? (
                        <Image
                          src={current.image}
                          alt="Profile avatar"
                          fill
                          sizes="96px"
                          unoptimized
                          className="object-cover"
                        />
                      ) : (
                        <span className="flex size-full items-center justify-center">
                          {current.name ? current.name.trim().slice(0, 2).toUpperCase() : <UserRound className="size-8" />}
                        </span>
                      )}
                    </div>

                    <div>
                      <h2 className="text-lg font-semibold text-ink">Profile photo</h2>
                      <p className="mt-1 text-sm text-muted-foreground">
                        JPG, PNG or WEBP. Uploaded securely via ImgBB.
                      </p>
                      <label className="mt-4 inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-line-brand bg-background/60 px-4 text-sm font-semibold text-ink transition hover:bg-accent-soft">
                        {isUploading ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : (
                          <Camera className="size-4 text-brand" />
                        )}
                        {isUploading ? "Uploading..." : "Upload new photo"}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleAvatarUpload}
                          disabled={isUploading}
                          className="sr-only"
                        />
                      </label>
                    </div>
                  </div>

                  <div className="grid gap-6 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="profile-name" className="text-ink">
                        Full name
                      </Label>
                      <Input
                        id="profile-name"
                        value={current.name}
                        onChange={(e) => update("name", e.target.value)}
                        placeholder="Your name"
                        className="h-11 rounded-xl border-line bg-background/60"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="profile-email" className="text-ink">
                        Email address
                      </Label>
                      <Input
                        id="profile-email"
                        type="email"
                        value={current.email}
                        onChange={(e) => update("email", e.target.value)}
                        placeholder="you@example.com"
                        className="h-11 rounded-xl border-line bg-background/60"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="profile-phone" className="text-ink">
                        Phone number
                      </Label>
                      <Input
                        id="profile-phone"
                        type="tel"
                        value={current.phone}
                        onChange={(e) => update("phone", e.target.value)}
                        placeholder="+1 555 000 0000"
                        className="h-11 rounded-xl border-line bg-background/60"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="profile-image" className="text-ink">
                        Avatar image URL
                      </Label>
                      <Input
                        id="profile-image"
                        value={current.image}
                        onChange={(e) => update("image", e.target.value)}
                        placeholder="https://..."
                        className="h-11 rounded-xl border-line bg-background/60"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="profile-bio" className="text-ink">
                      Bio
                    </Label>
                    <textarea
                      id="profile-bio"
                      rows={5}
                      value={current.bio}
                      onChange={(e) => update("bio", e.target.value)}
                      placeholder="Tell us a little about yourself..."
                      className="w-full rounded-xl border border-line bg-background/60 px-3 py-3 text-sm text-foreground outline-none placeholder:text-muted-foreground/70 focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand/20"
                    />
                  </div>

                  <div className="flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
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
                    </div>
                    <Button
                      type="submit"
                      disabled={isSaving}
                      className="h-11 rounded-xl bg-brand px-6 text-white hover:bg-brand-hover"
                    >
                      {isSaving ? (
                        <Loader2 className="mr-2 size-4 animate-spin" />
                      ) : (
                        <Save className="mr-2 size-4" />
                      )}
                      {isSaving ? "Saving..." : "Save changes"}
                    </Button>
                  </div>

                  <p className="flex items-center gap-2 text-xs text-muted-foreground">
                    <CheckCircle2 className="size-4 text-teal-ink" />
                    Profile updates will persist as soon as the backend user profile endpoint is connected.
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
