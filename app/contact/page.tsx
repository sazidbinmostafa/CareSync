"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "motion/react";
import { AlertTriangle, ArrowRight, Clock3, Loader2, Mail, MapPin, MessageSquareText, Phone, PhoneCall, Send, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { PageIntro } from "@/components/layout/page-intro";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const contactCards = [
  { icon: Mail, title: "Email support", detail: "support@caresync.health", note: "Best for account, booking, or general questions.", href: "mailto:support@caresync.health" },
  { icon: Phone, title: "Phone", detail: "+880 1700-000000", note: "Sun—Thu, 9:00 AM — 6:00 PM (BST).", href: "tel:+8801700000000" },
  { icon: MapPin, title: "Care coverage", detail: "Find specialists by department", note: "Browse verified doctors and available consultation slots.", href: "/departments" },
];

const promises = [
  { icon: Clock3, title: "Clear responses", description: "We aim to respond to support messages within one business day." },
  { icon: ShieldCheck, title: "Private & respectful", description: "We only use your information to respond to your request." },
  { icon: MessageSquareText, title: "Real guidance", description: "Not sure where to start? We’ll help you find the right next step." },
];

type ContactForm = { name: string; email: string; subject: string; message: string };

export default function ContactPage() {
  const [form, setForm] = useState<ContactForm>({ name: "", email: "", subject: "", message: "" });
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const update = (field: keyof ContactForm, value: string) => setForm((prev) => ({ ...prev, [field]: value }));
  const markTouched = (field: keyof ContactForm) => setTouched((prev) => ({ ...prev, [field]: true }));

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim());
  const errors = {
    name: form.name.trim() ? "" : "Name is required.",
    email: !form.email.trim() ? "Email is required." : !emailValid ? "Enter a valid email address." : "",
    subject: form.subject.trim() ? "" : "Subject is required.",
    message: form.message.trim().length < 10 ? "Please write a short message (at least 10 characters)." : "",
  };
  const formValid = !errors.name && !errors.email && !errors.subject && !errors.message;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTouched({ name: true, email: true, subject: true, message: true });
    if (!formValid) { toast.error("Please fix the highlighted fields."); return; }

    setIsSubmitting(true);
    try {
      const subject = encodeURIComponent(`[CareSync Support] ${form.subject.trim()}`);
      const body = encodeURIComponent(`Name: ${form.name.trim()}\nEmail: ${form.email.trim()}\n\n${form.message.trim()}`);
      window.location.href = `mailto:support@caresync.health?subject=${subject}&body=${body}`;
      toast.success("Your email app was opened with the support message.");
      setForm({ name: "", email: "", subject: "", message: "" });
      setTouched({});
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="bg-background">
      <PageIntro
        eyebrow="Contact"
        title="We're here to help."
        description="Have a question about CareSync? Reach out and we’ll point you in the right direction."
        align="left"
        actions={<Button nativeButton={false} render={<Link href="/doctors" />} className="h-11 rounded-xl bg-brand px-6 text-white hover:bg-brand-hover">Find a Specialist<ArrowRight className="ml-2 h-4 w-4" /></Button>}
      />

      <section className="container mx-auto px-5 py-16 sm:px-8 sm:py-20">
        <div className="grid gap-5 md:grid-cols-3">
          {contactCards.map((item) => {
            const Icon = item.icon;
            const isExternal = item.href.startsWith("mailto:") || item.href.startsWith("tel:");
            return (
              <Card key={item.title} className="group rounded-2xl border-line bg-card py-0 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-line-brand hover:shadow-lg hover:shadow-brand/5 dark:shadow-black/10">
                <CardContent className="p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-soft text-brand ring-1 ring-line-brand/60"><Icon className="h-5 w-5" /></div>
                  <h2 className="mt-5 text-lg font-semibold text-ink">{item.title}</h2>
                  {isExternal ? <a href={item.href} className="mt-2 inline-block text-sm font-medium text-brand hover:text-brand-hover hover:underline">{item.detail}</a> : <Link href={item.href} className="mt-2 inline-block text-sm font-medium text-brand hover:text-brand-hover hover:underline">{item.detail}</Link>}
                  <p className="mt-2 text-sm leading-7 text-ink-body">{item.note}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-[1.35fr_0.65fr]">
          <Card className="rounded-2xl border-line bg-card py-0 shadow-sm dark:shadow-black/10">
            <CardContent className="p-6 sm:p-7">
              <div className="flex items-center gap-3"><div className="flex size-11 items-center justify-center rounded-xl bg-brand-soft text-brand"><PhoneCall className="size-5" /></div><div><h2 className="text-lg font-semibold text-ink">Support lines</h2><p className="text-sm text-muted-foreground">Reach our team for booking or account help.</p></div></div>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {[{ label: "Appointment & booking help", number: "+880 1700-000000", href: "tel:+8801700000000" }, { label: "Account & technical support", number: "support@caresync.health", href: "mailto:support@caresync.health" }].map((line) => (
                  <a key={line.label} href={line.href} className="flex items-center gap-3 rounded-xl border border-line bg-surface p-4 transition hover:border-line-brand hover:bg-brand-soft/40">
                    {line.href.startsWith("tel:") ? <PhoneCall className="size-5 shrink-0 text-brand" /> : <Mail className="size-5 shrink-0 text-brand" />}
                    <span><span className="block text-xs font-medium text-muted-foreground">{line.label}</span><span className="mt-0.5 block text-sm font-semibold text-ink">{line.number}</span></span>
                  </a>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border border-destructive/30 bg-destructive/5 py-0 dark:shadow-black/10">
            <CardContent className="p-6 sm:p-7">
              <div className="flex size-11 items-center justify-center rounded-xl bg-destructive/15 text-destructive"><AlertTriangle className="size-5" /></div>
              <h2 className="mt-5 text-lg font-semibold text-ink">Emergency helpline</h2>
              <p className="mt-2 text-sm leading-7 text-ink-body">CareSync is not for medical emergencies. If someone is in immediate danger, call local emergency services right away.</p>
              <a href="tel:999" className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-xl bg-destructive px-5 text-sm font-semibold text-white transition hover:opacity-90"><PhoneCall className="mr-2 size-4" />Call 999 (Bangladesh Emergency)</a>
            </CardContent>
          </Card>
        </div>

        <div className="mt-14 grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.45 }} className="rounded-3xl border border-line bg-surface p-7 sm:p-8">
            <Badge className="rounded-full border border-line-brand bg-card px-4 py-2 text-xs font-semibold text-brand hover:bg-accent-soft">Get in touch</Badge>
            <h2 className="mt-5 text-2xl font-bold tracking-tight text-ink sm:text-3xl">Let&apos;s make care easier together.</h2>
            <p className="mt-4 text-base leading-8 text-ink-body">Whether you need help finding a specialist, have a question about your account, or want to report an issue, our team is ready to help.</p>
            <div className="mt-8 space-y-5">
              {promises.map((item) => { const Icon = item.icon; return (<div key={item.title} className="flex gap-4"><div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-soft text-teal-ink ring-1 ring-brand-teal/20"><Icon className="h-5 w-5" /></div><div><p className="text-sm font-semibold text-ink">{item.title}</p><p className="mt-1 text-sm leading-7 text-muted-foreground">{item.description}</p></div></div>); })}
            </div>
            <div className="mt-8 rounded-2xl border border-line-brand/60 bg-brand-soft/50 p-5">
              <p className="text-sm font-semibold text-ink">Need urgent medical help?</p>
              <p className="mt-2 text-sm leading-7 text-ink-body">CareSync is not for medical emergencies. If you or someone else is in danger, contact your local emergency services right away.</p>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.45, delay: 0.05 }}>
            <Card className="rounded-3xl border-line bg-card py-0 shadow-lg shadow-brand/5 dark:shadow-black/20">
              <CardContent className="p-6 sm:p-8">
                <div className="mb-6">
                  <h2 className="text-xl font-semibold text-ink">Send a support message</h2>
                  <p className="mt-2 text-sm leading-7 text-muted-foreground">This form opens your email app with the message details. No fake ticket is created.</p>
                </div>
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="space-y-2"><Label htmlFor="contact-name" className="text-ink">Full name</Label><Input id="contact-name" value={form.name} onChange={(e) => update("name", e.target.value)} onBlur={() => markTouched("name")} placeholder="Your name" aria-invalid={touched.name && !!errors.name} className="h-11 rounded-xl border-line bg-background/60" />{touched.name && errors.name ? <p className="text-xs text-destructive">{errors.name}</p> : null}</div>
                    <div className="space-y-2"><Label htmlFor="contact-email" className="text-ink">Email address</Label><Input id="contact-email" type="email" value={form.email} onChange={(e) => update("email", e.target.value)} onBlur={() => markTouched("email")} placeholder="you@example.com" aria-invalid={touched.email && !!errors.email} className="h-11 rounded-xl border-line bg-background/60" />{touched.email && errors.email ? <p className="text-xs text-destructive">{errors.email}</p> : null}</div>
                  </div>
                  <div className="space-y-2"><Label htmlFor="contact-subject" className="text-ink">Subject</Label><Input id="contact-subject" value={form.subject} onChange={(e) => update("subject", e.target.value)} onBlur={() => markTouched("subject")} placeholder="How can we help?" aria-invalid={touched.subject && !!errors.subject} className="h-11 rounded-xl border-line bg-background/60" />{touched.subject && errors.subject ? <p className="text-xs text-destructive">{errors.subject}</p> : null}</div>
                  <div className="space-y-2"><Label htmlFor="contact-message" className="text-ink">Message</Label><textarea id="contact-message" value={form.message} onChange={(e) => update("message", e.target.value)} onBlur={() => markTouched("message")} placeholder="Tell us a bit more about what you need..." aria-invalid={touched.message && !!errors.message} rows={6} className="w-full rounded-xl border border-line bg-background/60 px-3 py-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/70 focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand/20 aria-invalid:border-destructive" />{touched.message && errors.message ? <p className="text-xs text-destructive">{errors.message}</p> : null}</div>
                  <div className="flex flex-col gap-4 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs leading-6 text-muted-foreground">By sending, you agree to be contacted back at the email you provided.</p>
                    <Button type="submit" disabled={isSubmitting} className="h-11 rounded-xl bg-brand px-6 text-white hover:bg-brand-hover">{isSubmitting ? <Loader2 className="mr-2 size-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}{isSubmitting ? "Opening..." : "Send message"}</Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
