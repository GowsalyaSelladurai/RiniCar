"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowLeft,
  CheckCircle2,
  Droplets,
  ShieldCheck,
  Sparkles,
  Waves,
} from "lucide-react";

import { BRAND_INFO } from "@shared/constants/brand";
import { Button } from "@shared/components/ui";
import { PageTransition } from "@shared/components/motion/MotionPrimitives";
import { WashHeroFrameSequence } from "./WashHeroFrameSequence";

export function WashHero() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stickyRef = useRef<HTMLDivElement | null>(null);

  const [animationComplete, setAnimationComplete] = useState(false);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);

    if (el) {
      el.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  return (
    <section
      ref={sectionRef}
      aria-label="Car Wash & Detailing Hero"
      className="relative h-[400vh]"
    >
      <div
        ref={stickyRef}
        className="sticky top-[102px] sm:top-[110px] w-full min-h-[calc(100svh-102px)] sm:min-h-[calc(100svh-110px)] lg:h-[calc(100svh-110px)] flex items-center overflow-hidden bg-gradient-to-br from-[#0B1118]/68 via-[#0E2E48]/54 to-[#0B1118]/70 backdrop-blur-xl border-b border-[#879EAF]/30 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.14),0_20px_50px_-15px_rgba(0,0,0,0.55)]"
      >
        {/* Scroll-linked 150-frame image sequence */}
        <WashHeroFrameSequence
          containerRef={sectionRef}
          stickyRef={stickyRef}
          onComplete={() => setAnimationComplete(true)}
        />

        {/* Subtle Blue Ambient Studio Highlights */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(circle at 80% 22%, rgba(135, 158, 175, 0.22), transparent 48%), radial-gradient(circle at 18% 82%, rgba(16, 78, 120, 0.36), transparent 45%)",
          }}
        />

        {/* Hero Content - Revealed after the final frame */}
        <div
          className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14 transition-opacity duration-700 ease-out"
          style={{
            opacity: animationComplete ? 1 : 0,
            visibility: animationComplete ? "visible" : "hidden",
            pointerEvents: animationComplete ? "auto" : "none",
          }}
          aria-hidden={!animationComplete}
        >
          <PageTransition>
            <div className="max-w-3xl space-y-6">
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0E2E48]/80 hover:bg-[#14405F] border border-white/25 px-3.5 py-1.5 text-xs font-normal text-white transition-colors backdrop-blur-md"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Back to Home</span>
                </Link>

                <div className="inline-flex items-center gap-2 rounded-full bg-[#14405F]/85 backdrop-blur-md border border-[#879EAF]/40 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-white">
                  <ShieldCheck className="h-3.5 w-3.5 text-white" />
                  <span>
                    {BRAND_INFO.tagline.toUpperCase()} • MODULE 02
                  </span>
                </div>
              </div>

              <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.25rem] font-extrabold leading-[1.1] tracking-tight text-white">
                Studio-Grade Car Wash &amp; Foam Detailing
              </h1>

              <p className="max-w-2xl text-base sm:text-lg font-normal text-white leading-relaxed">
                Preview each wash process live—from high-pressure water rinse
                and deep cabin vacuuming to thick snow-foam coverage—before
                booking with an instant{" "}
                <span className="font-mono font-semibold text-white">
                  CW-
                </span>{" "}
                tracking code.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-1">
                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  onClick={() => scrollToSection("interactive-wash")}
                  leftIcon={<Droplets className="h-4 w-4" />}
                  rightIcon={<ArrowDown className="h-4 w-4" />}
                >
                  Explore Wash Packages
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={() => scrollToSection("wash-booking-form")}
                  leftIcon={<Sparkles className="h-4 w-4" />}
                >
                  Book Wash Now
                </Button>
              </div>

              <div className="pt-4 border-t border-[#879EAF]/25 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs sm:text-sm text-white">
                <div className="flex items-center gap-2">
                  <Droplets className="h-4 w-4 text-[#879EAF] shrink-0" />
                  <span>4 Wash Packages</span>
                </div>

                <div className="flex items-center gap-2">
                  <Waves className="h-4 w-4 text-[#879EAF] shrink-0" />
                  <span>Swirl-Safe Snow Foam</span>
                </div>

                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#879EAF] shrink-0" />
                  <span>No Login Needed</span>
                </div>

                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#879EAF] shrink-0" />
                  <span>CW- Live Tracking</span>
                </div>
              </div>
            </div>
          </PageTransition>
        </div>
      </div>
    </section>
  );
}