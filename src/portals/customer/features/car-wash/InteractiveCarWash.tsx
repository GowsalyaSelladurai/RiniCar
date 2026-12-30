"use client";

import React, { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  Check,
  Droplets,
  Loader2,
  RotateCcw,
  Sparkles,
  SprayCan,
  VideoOff,
  Waves,
} from "lucide-react";
import { WashPackage } from "@shared/enums";
import { cn } from "@shared/utils/cn";
import { Badge, Button } from "@shared/components/ui";

interface WashStageOption {
  pkg: WashPackage;
  title: string;
  tag: string;
  description: string;
  videoSrc: string;
  icon: React.ReactNode;
}

const WASH_OPTIONS: WashStageOption[] = [
  {
    pkg: WashPackage.BASIC,
    title: "Basic Wash",
    tag: "Water Spray & Rinse",
    description:
      "High-pressure clean water spray washes away surface dust, mud, and road grime without thick foam.",
    videoSrc: "/videos/wash/basic-water-wash.mp4",
    icon: <Droplets className="h-5 w-5" />,
  },
  {
    pkg: WashPackage.INTERIOR,
    title: "Interior Wash",
    tag: "Cabin & Vacuum Care",
    description:
      "Deep cabin vacuuming, dust extraction, dashboard wipe-down, and floor mat care.",
    videoSrc: "/videos/wash/interior-cleaning.mp4",
    icon: <SprayCan className="h-5 w-5" />,
  },
  {
    pkg: WashPackage.FULL,
    title: "Full Wash",
    tag: "Complete Wash Sequence",
    description:
      "Water pre-rinse, thick snow-foam soak, foam slide-down, clean rinse, and spotless gloss finish.",
    videoSrc: "/videos/wash/full-wash.mp4",
    icon: <Sparkles className="h-5 w-5" />,
  },
  {
    pkg: WashPackage.FOAM,
    title: "Foam Wash",
    tag: "Dense Snow-Foam Coat",
    description:
      "Thick, swirl-safe white foam blankets the vehicle body, lifting stubborn dirt as it gently drips away.",
    videoSrc: "/videos/wash/foam-spray-wash.mp4",
    icon: <Waves className="h-5 w-5" />,
  },
];

interface InteractiveCarWashProps {
  selectedPackage: WashPackage;
  onSelectPackage: (pkg: WashPackage) => void;
  onBookPackage: (pkg: WashPackage) => void;
}

export function InteractiveCarWash({
  selectedPackage,
  onSelectPackage,
  onBookPackage,
}: InteractiveCarWashProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const prefersReduced = useReducedMotion();

  const [isVisible, setIsVisible] = useState(true);
  const [isBuffering, setIsBuffering] = useState(true);
  const [hasError, setHasError] = useState(false);

  const activeMeta =
    WASH_OPTIONS.find((opt) => opt.pkg === selectedPackage) ?? WASH_OPTIONS[0];

  // Pause video when studio section is outside the viewport
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        setIsVisible(entries[0]?.isIntersecting ?? true);
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Control playback based on viewport visibility and reduced-motion preference
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (!isVisible || prefersReduced) {
      video.pause();
    } else if (!hasError) {
      video.play().catch(() => {
        // Ignore browser autoplay rejection; muted inline playback handles most environments
      });
    }
  }, [isVisible, prefersReduced, hasError, selectedPackage]);

  const handleSelect = (pkg: WashPackage) => {
    if (pkg === selectedPackage) return;
    setIsBuffering(true);
    setHasError(false);
    onSelectPackage(pkg);
  };

  const handleReplay = () => {
    const video = videoRef.current;
    if (!video) return;
    setHasError(false);
    video.currentTime = 0;
    video.play().catch(() => {
      // Ignore if blocked
    });
  };

  return (
    <section
      id="interactive-wash"
      ref={sectionRef}
      aria-label="Interactive Car Wash Studio"
      className="scroll-mt-[120px] py-12 sm:py-16 border-b border-white/15 bg-[#0B1118]/30"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Section Heading */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <Badge variant="navy" className="mb-3">
              Interactive Detailing Studio
            </Badge>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-white">
              Experience Each Wash Live
            </h2>
            <p className="text-sm sm:text-base text-white mt-2 max-w-2xl">
              Select a wash package to watch the real detailing process—from
              high-pressure water rinse and interior cleaning to thick snow-foam
              coverage.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleReplay}
              leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
            >
              Replay Video
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => onBookPackage(selectedPackage)}
              rightIcon={<ArrowDown className="h-3.5 w-3.5" />}
            >
              Book This Wash
            </Button>
          </div>
        </div>

        {/* Studio Grid: Mobile shows Video FIRST (order-1), Options BELOW (order-2). Desktop: Options Left, Video Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Wash Package Selector (Left on Desktop, Second on Mobile) */}
          <div className="order-2 lg:order-1 lg:col-span-5 flex flex-col justify-between gap-3.5">
            <div className="space-y-3">
              {WASH_OPTIONS.map((option) => {
                const isSelected = option.pkg === selectedPackage;
                return (
                  <button
                    key={option.pkg}
                    type="button"
                    onClick={() => handleSelect(option.pkg)}
                    aria-pressed={isSelected}
                    className={cn(
                      "w-full text-left rounded-2xl p-4 sm:p-5 transition-all duration-200 cursor-pointer border backdrop-blur-xl",
                      isSelected
                        ? "bg-[#104E78]/88 border-white/60 shadow-xl shadow-black/40 ring-2 ring-[#879EAF]/40"
                        : "bg-[#0B1118]/74 border-[#879EAF]/25 hover:bg-[#14405F]/75 hover:border-[#879EAF]/50"
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3.5">
                        <span
                          className={cn(
                            "h-10 w-10 rounded-xl flex items-center justify-center shrink-0 border",
                            isSelected
                              ? "bg-[#0E2E48] border-white/40 text-white"
                              : "bg-[#14405F]/80 border-[#879EAF]/30 text-white"
                          )}
                        >
                          {option.icon}
                        </span>
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-display text-base font-bold text-white">
                              {option.title}
                            </span>
                            <Badge variant="navy" size="sm">
                              {option.tag}
                            </Badge>
                          </div>
                          <p className="text-xs sm:text-sm text-white leading-relaxed">
                            {option.description}
                          </p>
                        </div>
                      </div>

                      <span
                        className={cn(
                          "h-6 w-6 rounded-full border flex items-center justify-center shrink-0 mt-0.5",
                          isSelected
                            ? "bg-[#0E2E48] border-white text-white"
                            : "border-[#879EAF]/45 bg-transparent"
                        )}
                      >
                        {isSelected && <Check className="h-3.5 w-3.5" />}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="pt-1">
              <Button
                type="button"
                variant="primary"
                size="lg"
                fullWidth
                onClick={() => onBookPackage(selectedPackage)}
                rightIcon={<ArrowDown className="h-4 w-4" />}
              >
                Book {activeMeta.title}
              </Button>
            </div>
          </div>

          {/* Real Detailing Studio Video Showcase (Right on Desktop, First on Mobile) */}
          <div className="order-1 lg:order-2 lg:col-span-7">
            <div className="relative h-full rounded-3xl bg-[#0B1118]/82 backdrop-blur-xl border border-[#879EAF]/35 p-4 sm:p-6 shadow-2xl shadow-black/50 flex flex-col justify-between gap-4">
              {/* Studio Header Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/15">
                <div className="flex items-center gap-2.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-white" />
                  <span className="font-display text-sm sm:text-base font-bold text-white">
                    {activeMeta.title}
                  </span>
                </div>
                <Badge variant="silver" size="sm">
                  {activeMeta.tag}
                </Badge>
              </div>

              {/* Fixed-Aspect Video Stage (prevents CLS & overflow) */}
              <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-[#06080B] border border-white/15">
                <video
                  ref={videoRef}
                  key={activeMeta.pkg}
                  src={activeMeta.videoSrc}
                  poster="/images/dark-garage-bg.jpg"
                  autoPlay={!prefersReduced}
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  aria-label={`${activeMeta.title} real detailing video`}
                  onLoadedData={() => setIsBuffering(false)}
                  onCanPlay={() => setIsBuffering(false)}
                  onWaiting={() => setIsBuffering(true)}
                  onError={() => {
                    setIsBuffering(false);
                    setHasError(true);
                  }}
                  className={cn(
                    "h-full w-full object-cover transition-opacity duration-300",
                    isBuffering || hasError ? "opacity-0" : "opacity-100"
                  )}
                />

                {/* Subtle bottom gradient for crisp contrast if needed */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#06080B]/70 to-transparent"
                />

                {/* Loading State */}
                {isBuffering && !hasError && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#0B1118]/75 text-white">
                    <Loader2 className="h-7 w-7 animate-spin text-white" />
                    <span className="text-xs font-medium text-white">
                      Loading {activeMeta.title} video...
                    </span>
                  </div>
                )}

                {/* Error Fallback */}
                {hasError && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#0B1118]/90 px-4 text-center text-white">
                    <VideoOff className="h-8 w-8 text-white" />
                    <p className="text-sm font-medium text-white">
                      Unable to play {activeMeta.title} video right now.
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleReplay}
                    >
                      Retry Video
                    </Button>
                  </div>
                )}
              </div>

              {/* Studio Footer Caption */}
              <div className="pt-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-2 text-xs text-white">
                <span>
                  Selected Package:{" "}
                  <strong className="font-semibold text-white">
                    {activeMeta.title}
                  </strong>
                </span>
                <span className="font-mono text-white">
                  RINI CAR CARE • DETAILING STUDIO
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
