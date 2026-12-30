import React from "react";
import { HeroSection } from "./HeroSection";
import { ServiceWashHighlights } from "./ServiceWashHighlights";
import { HowItWorksSection } from "./HowItWorksSection";
import { WhyChooseRiniSection } from "./WhyChooseRiniSection";
import { InventoryHighlightsSection } from "./InventoryHighlightsSection";
import { EnquiryCtaSection } from "./EnquiryCtaSection";

export function HomeView() {
  return (
    <>
      <HeroSection />
      <ServiceWashHighlights />
      <HowItWorksSection />
      <WhyChooseRiniSection />
      <InventoryHighlightsSection />
      <EnquiryCtaSection />
    </>
  );
}
