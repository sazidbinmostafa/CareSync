import { Suspense } from "react";
import { notFound } from "next/navigation";

import { BookingForm } from "@/components/doctors/booking-form";
import { getDoctorById } from "@/lib/doctors-service";

async function BookingLoader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const doctor = await getDoctorById(id);
  if (!doctor) notFound();
  return <BookingForm doctor={doctor} />;
}

function BookingFallback() {
  return (
    <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[0.9fr_1.1fr]">
      <div className="h-96 animate-pulse rounded-3xl border border-line bg-card" />
      <div className="h-96 animate-pulse rounded-3xl border border-line bg-card" />
    </div>
  );
}

export default function BookDoctorPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="bg-background">
      <section className="container mx-auto px-5 py-28 sm:px-8">
        <Suspense fallback={<BookingFallback />}>
          <BookingLoader params={params} />
        </Suspense>
      </section>
    </main>
  );
}
