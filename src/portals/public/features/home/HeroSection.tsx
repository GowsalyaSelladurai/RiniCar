"use client";

import React, { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Droplets,
  Search,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import { BRAND_INFO } from "@shared/constants/brand";
import { DEMO_TRACKING_PREVIEW } from "@portals/public/services/homePreviewData";
import { Badge, Button } from "@shared/components/ui";
import {
  FloatingElement,
  PageTransition,
} from "@shared/components/motion/MotionPrimitives";
import { HeroScrollCanvas } from "./HeroScrollCanvas";

export function HeroSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stickyRef = useRef<HTMLDivElement | null>(null);

  return (
    <section
      ref={sectionRef}
      className="relative h-[400vh] navy-surface text-white"
    >
      <div
        ref={stickyRef}
        className="sticky top-[102px] sm:top-[110px] min-h-[calc(100svh-102px)] sm:min-h-[calc(100svh-110px)] lg:h-[calc(100svh-110px)] w-full overflow-hidden flex items-center"
      >
        {/* Scroll-linked cinematic image sequence */}
        <HeroScrollCanvas containerRef={sectionRef} stickyRef={stickyRef} />

        {/* Subtle metallic grid & radial highlights */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(circle at 80% 20%, rgba(135, 158, 175, 0.35), transparent 48%), radial-gradient(circle at 15% 85%, rgba(16, 78, 120, 0.55), transparent 45%)",
          }}
        />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-10">
        <PageTransition>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#14405F] border border-[#879EAF]/35 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-white">
                <ShieldCheck className="h-3.5 w-3.5 text-white" />
                <span>{BRAND_INFO.tagline.toUpperCase()}</span>
              </div>

              <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.25rem] font-extrabold leading-[1.1] tracking-tight text-white">
                Precision Multi-Brand Car Care,{" "}
                <span className="text-white">Built on Transparency.</span>
              </h1>

              <p className="max-w-2xl text-base sm:text-lg text-white leading-relaxed">
                Book multi-brand car servicing or foam &amp; interior washes in
                seconds without creating an account. Track every stage with a
                unique tracking code and WhatsApp status updates, or browse
                inspected used cars and spare parts.
              </p>

              {/* Primary CTAs */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-1">
                <Link href="/service-booking">
                  <Button
                    variant="accent"
                    size="lg"
                    fullWidth
                    leftIcon={<Wrench className="h-4 w-4" />}
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                    className="border border-[#879EAF]/30"
                  >
                    Book Car Service
                  </Button>
                </Link>
                <Link href="/track">
                  <Button
                    variant="outline"
                    size="lg"
                    fullWidth
                    leftIcon={<Search className="h-4 w-4" />}
                    className="bg-white/10 text-white border-[#879EAF]/45 hover:bg-white/15 hover:border-white hover:text-white"
                  >
                    Track Your Service
                  </Button>
                </Link>
              </div>

              {/* Capability Strip (no invented metrics) */}
              <div className="pt-4 border-t border-[#879EAF]/20 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs sm:text-sm">
                <div className="flex items-center gap-2 text-white">
                  <Wrench className="h-4 w-4 text-white shrink-0" />
                  <span>7 Service Types</span>
                </div>
                <div className="flex items-center gap-2 text-white">
                  <Droplets className="h-4 w-4 text-white shrink-0" />
                  <span>4 Wash Packages</span>
                </div>
                <div className="flex items-center gap-2 text-white">
                  <CheckCircle2 className="h-4 w-4 text-white shrink-0" />
                  <span>No Login Needed</span>
                </div>
                <div className="flex items-center gap-2 text-white">
                  <ShieldCheck className="h-4 w-4 text-white shrink-0" />
                  <span>CS- / CW- Tracking</span>
                </div>
              </div>
            </div>

            {/* Right Visual Showcase */}
            <div className="lg:col-span-5">
              <div className="relative rounded-3xl bg-[#0B253A]/85 border border-[#879EAF]/30 p-6 sm:p-8 shadow-2xl shadow-black/25">
                {/* Brand Emblem Header */}
                <div className="flex items-center gap-4 pb-6 border-b border-[#879EAF]/20">
                  <div className="relative h-16 w-16 rounded-2xl overflow-hidden border border-[#879EAF]/50 bg-[#D8DDE2] shrink-0 shadow-md">
                    <Image
                      src={BRAND_INFO.logoSrc}
                      alt={BRAND_INFO.name}
                      fill
                      sizes="64px"
                      className="object-cover scale-110"
                      priority
                    />
                  </div>
                  <div>
                    <p className="font-display text-lg font-extrabold text-white tracking-tight">
                      {BRAND_INFO.name}
                    </p>
                    <p className="text-xs uppercase tracking-[0.16em] text-white">
                      4 Integrated Modules
                    </p>
                  </div>
                </div>

                {/* Module Quick Links */}
                <div className="grid grid-cols-2 gap-3 py-5">
                  <Link
                    href="/service-booking"
                    className="rounded-xl bg-[#14405F]/80 hover:bg-[#104E78] border border-[#879EAF]/25 p-3.5 transition-colors"
                  >
                    <p className="text-xs text-white">Module 01</p>
                    <p className="text-sm font-bold text-white mt-0.5">
                      Car Service
                    </p>
                  </Link>
                  <Link
                    href="/wash-booking"
                    className="rounded-xl bg-[#14405F]/80 hover:bg-[#104E78] border border-[#879EAF]/25 p-3.5 transition-colors"
                  >
                    <p className="text-xs text-white">Module 02</p>
                    <p className="text-sm font-bold text-white mt-0.5">
                      Car Wash
                    </p>
                  </Link>
                  <Link
                    href="/used-cars"
                    className="rounded-xl bg-[#14405F]/80 hover:bg-[#104E78] border border-[#879EAF]/25 p-3.5 transition-colors"
                  >
                    <p className="text-xs text-white">Module 03</p>
                    <p className="text-sm font-bold text-white mt-0.5">
                      Used Cars
                    </p>
                  </Link>
                  <Link
                    href="/spare-parts"
                    className="rounded-xl bg-[#14405F]/80 hover:bg-[#104E78] border border-[#879EAF]/25 p-3.5 transition-colors"
                  >
                    <p className="text-xs text-white">Module 04</p>
                    <p className="text-sm font-bold text-white mt-0.5">
                      Spare Parts
                    </p>
                  </Link>
                </div>

                {/* Floating Demo Tracking Preview */}
                <FloatingElement amplitude={6} duration={5.5}>
                  <div className="rounded-2xl bg-[#0E2E48]/92 backdrop-blur-md text-white p-4 shadow-xl border border-[#879EAF]/45">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <Badge variant="silver" size="sm">
                        {DEMO_TRACKING_PREVIEW.label}
                      </Badge>
                      <span className="font-mono text-xs font-semibold text-white">
                        {DEMO_TRACKING_PREVIEW.trackingCode}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold text-white">
                          {DEMO_TRACKING_PREVIEW.carModel}
                        </p>
                        <p className="text-xs text-white">
                          Status: {DEMO_TRACKING_PREVIEW.currentStatus}
                        </p>
                      </div>
                      <Badge variant="info" dot size="sm">
                        Step {DEMO_TRACKING_PREVIEW.stepIndex}/
                        {DEMO_TRACKING_PREVIEW.totalSteps}
                      </Badge>
                    </div>
                  </div>
                </FloatingElement>
              </div>
            </div>
          </div>
        </PageTransition>
        </div>
      </div>
    </section>
  );
}
