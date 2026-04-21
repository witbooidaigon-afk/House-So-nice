import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { CapabilitySection } from "@/components/home/capability-section";
import { HeroSection } from "@/components/home/hero-section";
import { PortfolioGrid } from "@/components/home/portfolio-grid";
import { PricingCards } from "@/components/home/pricing-cards";
import { WorkflowSection } from "@/components/home/workflow-section";

export default function HomePage() {
  return (
    <>
      <Header mode="home" />
      <main>
        <HeroSection />
        <WorkflowSection />
        <CapabilitySection />
        <PortfolioGrid />
        <PricingCards />
      </main>
      <Footer />
    </>
  );
}

