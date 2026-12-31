"use client";

import React from "react";
import {
  Activity,
  CarFront,
  Cog,
  Lock,
} from "lucide-react";
import { Badge, Card } from "@shared/components/ui";
import {
  HoverLift,
  Reveal,
  StaggerContainer,
  StaggerItem,
} from "@shared/components/motion/MotionPrimitives";

const PILLARS = [
  {
    title: "Multi-Brand Workshop",
    description:
      "Structured servicing workflows built for hatchbacks, sedans, and SUVs across leading automotive brands.",
    icon: CarFront,
  },
  {
    title: "Live Stage Visibility",
    description:
      "Every status change—from Inspection to Ready for Delivery—is timestamped and visible on your tracking timeline.",
    icon: Activity,
  },
  {
    title: "Privacy-First Tracking",
    description:
      "Personal mobile details are masked on public tracking views and protected by non-guessable tracking codes.",
    icon: Lock,
  },
  {
    title: "Inspected Cars & Parts",
    description:
      "Transparent listings for pre-owned vehicles and condition-graded (Used & Refurbished) spare parts.",
    icon: Cog,
  },
];

export function WhyChooseRiniSection() {
  return (
    <section className="py-16 sm:py-20 bg-black/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="max-w-2xl mb-10 sm:mb-12">
            <Badge
              variant="navy"
              className="mb-3 border border-[#879EAF]/40"
            >
              Why Choose RINI
            </Badge>
            <h2 className="text-white font-display text-2xl sm:text-4xl font-extrabold">
              Engineered for Clarity &amp; Trust
            </h2>
            <p className="text-sm sm:text-base font-normal text-white mt-3">
              Every customer touchpoint is built to eliminate guesswork during
              vehicle service, wash, or purchase enquiries.
            </p>
          </div>
        </Reveal>

        <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <StaggerItem key={pillar.title}>
                <HoverLift className="h-full">
                  <Card variant="default" padding="md" className="blue-hover h-full">
                    <div className="h-11 w-11 rounded-xl bg-[#104E78]/10 text-white flex items-center justify-center mb-4">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-display text-base font-bold text-white">
                      {pillar.title}
                    </h3>
                    <p className="text-sm font-normal text-white mt-2.5 leading-relaxed">
                      {pillar.description}
                    </p>
                  </Card>
                </HoverLift>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      </div>
    </section>
  );
}