import { FindBikesSection } from "@/components/findBikes/FindBikesSection";
import { Footer } from "@/components/landing/Footer";
import { HeroSection } from "@/components/landing/HeroSection";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { PricingSection } from "@/components/landing/PricingSection";
import { Layout } from "@/components/layout/Layout";
import { useReveal } from "@/hooks/useReveal";

export function HomePage() {
  useReveal();

  return (
    <Layout hideFooter>
      <HeroSection />
      <FindBikesSection />
      <HowItWorks />
      <PricingSection />
      <Footer />
    </Layout>
  );
}
