import { DepartmentsSection } from "@/components/home/departments-section";
import { FeaturesStrip } from "@/components/home/features-strip";
import { FinalCtaSection } from "@/components/home/final-cta-section";
import { HeroSection } from "@/components/home/hero-section";
import { HowItWorksSection } from "@/components/home/how-it-works-section";
import { TestimonialSection } from "@/components/home/testimonial-section";

export default function Home() {
  return (
    <main className="overflow-hidden bg-background">
      <HeroSection />
      <FeaturesStrip />
      <DepartmentsSection />
      <HowItWorksSection />
      <TestimonialSection />
      <FinalCtaSection />
    </main>
  );
}