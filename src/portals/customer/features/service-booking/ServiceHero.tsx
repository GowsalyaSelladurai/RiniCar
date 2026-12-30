
"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowLeft,
  CheckCircle2,
  Search,
  ShieldCheck,
  Wrench,
} from "lucide-react";

import { BRAND_INFO } from "@shared/constants/brand";
import { Button } from "@shared/components/ui";
import { PageTransition } from "@shared/components/motion/MotionPrimitives";
import { ServiceHeroFrameSequence } from "./ServiceHeroFrameSequence";

export function ServiceHero() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stickyRef = useRef<HTMLDivElement | null>(null);

  const [animationComplete, setAnimationComplete] = useState(false);

  const scrollToForm = () => {
    const el = document.getElementById("booking-form");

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
      aria-label="Multi-Brand Car Service"
      className="relative h-[400vh]"
    >
      <div
        ref={stickyRef}
        className="sticky top-[102px] sm:top-[110px] w-full min-h-[calc(100svh-102px)] sm:min-h-[calc(100svh-110px)] lg:h-[calc(100svh-110px)] flex items-center overflow-hidden bg-gradient-to-br from-[#0B1118]/64 via-[#0E2E48]/50 to-[#0B1118]/66 backdrop-blur-xl border-b border-[#879EAF]/30 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.16),0_20px_50px_-15px_rgba(0,0,0,0.55)]"
      >
        {/* Scroll-linked 200-frame image sequence */}
        <ServiceHeroFrameSequence
          containerRef={sectionRef}
          stickyRef={stickyRef}
          onComplete={() => setAnimationComplete(true)}
        />

        {/* Subtle Metallic Top Highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-[#879EAF]/55 to-transparent"
        />

        {/* Subtle Blue Ambient Glass Highlights */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(circle at 80% 20%, rgba(135, 158, 175, 0.20), transparent 48%), radial-gradient(circle at 15% 85%, rgba(16, 78, 120, 0.34), transparent 45%)",
          }}
        />

        {/* Hero Content — revealed after the final frame */}
        <div
          className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-10 transition-opacity duration-700 ease-out"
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
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 px-3.5 py-1.5 text-xs font-normal text-white transition-colors backdrop-blur-md"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Back to Home</span>
                </Link>

                <div className="inline-flex items-center gap-2 rounded-full bg-[#14405F]/85 backdrop-blur-md border border-[#879EAF]/35 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-white">
                  <ShieldCheck className="h-3.5 w-3.5 text-white" />
                  <span>{BRAND_INFO.tagline.toUpperCase()}</span>
                </div>
              </div>

              <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.25rem] font-extrabold leading-[1.1] tracking-tight text-white">
                Precision Multi-Brand{" "}
                <span className="text-white">
                  Car Service &amp; Diagnostics
                </span>
              </h1>

              <p className="max-w-2xl text-base sm:text-lg font-normal text-white leading-relaxed">
                Schedule periodic maintenance, engine oil changes, brake care,
                AC servicing, or diagnostics in seconds without creating an
                account. Receive a unique{" "}
                <span className="font-mono text-white font-semibold">
                  CS-
                </span>{" "}
                tracking code and transparent workshop updates at every stage.
              </p>

              {/* Primary CTAs */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-1">
                <Button
                  type="button"
                  variant="accent"
                  size="lg"
                  onClick={scrollToForm}
                  leftIcon={<Wrench className="h-4 w-4" />}
                  rightIcon={<ArrowDown className="h-4 w-4" />}
                  className="border border-[#879EAF]/35"
                >
                  Book Your Service
                </Button>

                <Link href="/track">
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    fullWidth
                    leftIcon={<Search className="h-4 w-4" />}
                    className="bg-white/10 text-white border-[#879EAF]/45 hover:bg-white/15 hover:border-white hover:text-white"
                  >
                    Track Existing Service
                  </Button>
                </Link>
              </div>

              {/* Capability Strip */}
              <div className="pt-4 border-t border-[#879EAF]/25 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs sm:text-sm">
                <div className="flex items-center gap-2 text-white">
                  <Wrench className="h-4 w-4 text-white shrink-0" />
                  <span>7 Service Types</span>
                </div>

                <div className="flex items-center gap-2 text-white">
                  <CheckCircle2 className="h-4 w-4 text-white shrink-0" />
                  <span>No Login Needed</span>
                </div>

                <div className="flex items-center gap-2 text-white">
                  <ShieldCheck className="h-4 w-4 text-white shrink-0" />
                  <span>CS- Tracking Code</span>
                </div>

                <div className="flex items-center gap-2 text-white">
                  <CheckCircle2 className="h-4 w-4 text-white shrink-0" />
                  <span>All Brands Welcome</span>
                </div>
              </div>
            </div>
          </PageTransition>
        </div>
      </div>
    </section>
  );
}
