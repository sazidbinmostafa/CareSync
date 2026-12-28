import { Suspense } from "react";

import { DepartmentsSection } from "@/components/home/departments-section";
import { FeaturedDoctorsSection } from "@/components/home/featured-doctors-section";
import { FeaturesStrip } from "@/components/home/features-strip";
import { FinalCtaSection } from "@/components/home/final-cta-section";
import { HeroSection } from "@/components/home/hero-section";
import { HowItWorksSection } from "@/components/home/how-it-works-section";
import { TestimonialSection } from "@/components/home/testimonial-section";
import { TrustMetricsSection } from "@/components/home/trust-metrics-section";
import { getFeaturedDoctors } from "@/lib/doctors-service";

async function FeaturedDoctorsLoader() {
  const doctors = await getFeaturedDoctors();
  return <FeaturedDoctorsSection doctors={doctors} />;
}

function FeaturedDoctorsFallback() {
  return (
    <section className="bg-background py-24 sm:py-28">
      <div className="container mx-auto px-5 sm:px-8">
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-72 animate-pulse rounded-2xl border border-line bg-card" />
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <main className="overflow-hidden bg-background">
      <HeroSection />
      <FeaturesStrip />
      <Suspense fallback={<FeaturedDoctorsFallback />}>
        <FeaturedDoctorsLoader />
      </Suspense>
      <DepartmentsSection />
      <TrustMetricsSection />
      <TestimonialSection />
      <HowItWorksSection />
      <FinalCtaSection />
    </main>
  );
}
