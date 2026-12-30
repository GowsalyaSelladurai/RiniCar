"use client";

import React from "react";
import {
  CheckCircle2,
  ClipboardCheck,
  KeyRound,
  MessageSquareText,
} from "lucide-react";
import { Badge } from "@shared/components/ui";
import {
  Reveal,
  StaggerContainer,
  StaggerItem,
} from "@shared/components/motion/MotionPrimitives";

const STEPS = [
  {
    step: "01",
    title: "Submit Booking Online",
    description:
      "Enter your name, WhatsApp number, car model, and required service or wash package—no account login needed.",
    icon: ClipboardCheck,
  },
  {
    step: "02",
    title: "Get Unique Tracking Code",
    description:
      "Receive a non-guessable tracking code (CS- for Service, CW- for Wash) immediately on screen.",
    icon: KeyRound,
  },
  {
    step: "03",
    title: "Track & Receive Updates",
    description:
      "Follow every workshop stage from Vehicle Received to Ready for Delivery with WhatsApp notifications.",
    icon: MessageSquareText,
  },
  {
    step: "04",
    title: "Inspection & Pickup",
    description:
      "Review technician remarks, estimated completion details, and pick up your vehicle with confidence.",
    icon: CheckCircle2,
  },
];

export function HowItWorksSection() {
  return (
    <section className="py-16 sm:py-20 bg-[#0E2E48]/12 border-y border-white/12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="text-center max-w-2xl mx-auto mb-12">
            <Badge
              variant="silver"
              className="mb-3 bg-[#14405F] text-white border-[#879EAF]/40"
            >
              Simple 4-Step Flow
            </Badge>
            <h2 className="text-white font-display text-2xl sm:text-4xl font-extrabold">
              How RINI CAR CARE Works
            </h2>
            <p className="text-sm sm:text-base font-normal text-white mt-3">
              Designed for speed and visibility from booking to vehicle
              handover.
            </p>
          </div>
        </Reveal>

        <StaggerContainer className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <StaggerItem key={item.step}>
                <div className="relative h-full rounded-2xl bg-[#0B1118]/74 backdrop-blur-xl border border-[#879EAF]/28 p-6 flex flex-col justify-between shadow-xl shadow-black/35">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="h-11 w-11 rounded-xl bg-[#0E2E48] text-white flex items-center justify-center">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="font-mono text-sm font-bold text-white">
                        {item.step}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-white">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#B8C7D4] mt-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      </div>
    </section>
  );
}
