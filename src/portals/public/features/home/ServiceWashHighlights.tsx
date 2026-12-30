"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Droplets, Sparkles, Wrench } from "lucide-react";
import {
  SERVICE_CATEGORY_HIGHLIGHTS,
  WASH_PACKAGE_HIGHLIGHTS,
} from "@portals/public/services/homePreviewData";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@shared/components/ui";
import {
  HoverLift,
  Reveal,
  StaggerContainer,
  StaggerItem,
} from "@shared/components/motion/MotionPrimitives";

// Matte surfaces for everything inside the glass cards: solid fill, no gradient, gloss or glow.
const MATTE_TILE =
  "rounded-xl border border-white/10 bg-[#16344D] [text-shadow:none]";

const MATTE_ICON =
  "h-12 w-12 rounded-xl border border-white/10 text-white flex items-center justify-center";

const MATTE_BADGE =
  "!bg-none !text-white !border !border-white/10 !shadow-none [text-shadow:none]";

const MATTE_BUTTON = "w-full sm:w-auto !shadow-none [text-shadow:none]";

export function ServiceWashHighlights() {
  return (
    <section className="py-16 sm:py-20 bg-black/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="max-w-2xl mb-10 sm:mb-12">
            <Badge
              variant="silver"
              className="mb-3 bg-[#14405F] text-white border-[#879EAF]/40"
            >
              Workshop &amp; Detailing
            </Badge>
            <h2 className="text-white font-display text-2xl sm:text-4xl font-extrabold">
              Car Service &amp; Car Wash Booking
            </h2>
            <p className="text-sm sm:text-base font-normal text-white mt-3 leading-relaxed">
              Select your vehicle requirements or wash package online and
              receive an instant tracking code with WhatsApp updates.
            </p>
          </div>
        </Reveal>

        <StaggerContainer className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {/* Car Service Card */}
          <StaggerItem>
            <HoverLift className="h-full">
              <Card
                variant="metallic"
                padding="lg"
                className="group h-full flex flex-col justify-between"
              >
                <div>
                  <CardHeader>
                    <div className="flex items-center justify-between gap-3">
                      <div className={`${MATTE_ICON} bg-[#0E2E48]`}>
                        <Wrench className="h-6 w-6" />
                      </div>
                      <Badge variant="navy" className={`${MATTE_BADGE} !bg-[#0E2E48]`}>Prefix: CS-</Badge>
                    </div>
                    <CardTitle className="text-xl sm:text-2xl text-white pt-2">
                      Multi-Brand Car Service
                    </CardTitle>
                    <CardDescription className="!text-white/95">
                      Choose one or more service categories tailored to your
                      car&apos;s condition.
                    </CardDescription>
                  </CardHeader>

                  <CardContent>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {SERVICE_CATEGORY_HIGHLIGHTS.map((item) => (
                        <div
                          key={item.title}
                          className={`${MATTE_TILE} p-3`}
                        >
                          <p className="text-xs font-bold text-white">
                            {item.title}
                          </p>
                          <p className="text-[11px] text-white mt-0.5 leading-snug">
                            {item.summary}
                          </p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </div>

                <CardFooter className="pt-5 !bg-transparent !border-white/20 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <span className="text-xs font-medium text-white">
                    Includes notes &amp; WhatsApp opt-in
                  </span>
                  <Link href="/service-booking" className="w-full sm:w-auto">
                    <Button
                      variant="primary"
                      size="md"
                      className={MATTE_BUTTON}
                      rightIcon={<ArrowRight className="h-4 w-4" />}
                    >
                      Book Service
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            </HoverLift>
          </StaggerItem>

          {/* Car Wash Card */}
          <StaggerItem>
            <HoverLift className="h-full">
              <Card
                variant="metallic"
                padding="lg"
                className="group h-full flex flex-col justify-between"
              >
                <div>
                  <CardHeader>
                    <div className="flex items-center justify-between gap-3">
                      <div className={`${MATTE_ICON} bg-[#104E78]`}>
                        <Droplets className="h-6 w-6" />
                      </div>
                      <Badge variant="info" className={`${MATTE_BADGE} !bg-[#104E78]`}>Prefix: CW-</Badge>
                    </div>
                    <CardTitle className="text-xl sm:text-2xl text-white pt-2">
                      Car Wash &amp; Detailing Packages
                    </CardTitle>
                    <CardDescription className="!text-white/95">
                      Pick from four structured wash packages designed for
                      everyday shine and deep cabin hygiene.
                    </CardDescription>
                  </CardHeader>

                  <CardContent>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {WASH_PACKAGE_HIGHLIGHTS.map((pkg) => (
                        <div
                          key={pkg.name}
                          className={`${MATTE_TILE} p-3.5`}
                        >
                          <div className="flex items-center gap-1.5">
                            <Sparkles className="h-3.5 w-3.5 text-white" />
                            <p className="text-sm font-bold text-white">
                              {pkg.name}
                            </p>
                          </div>
                          <p className="text-xs text-white mt-1 leading-snug">
                            {pkg.summary}
                          </p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </div>

                <CardFooter className="pt-5 !bg-transparent !border-white/20 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <span className="text-xs font-medium text-white">
                    Track wash stage live online
                  </span>
                  <Link href="/wash-booking" className="w-full sm:w-auto">
                    <Button
                      variant="accent"
                      size="md"
                      className={MATTE_BUTTON}
                      rightIcon={<ArrowRight className="h-4 w-4" />}
                    >
                      Book Car Wash
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            </HoverLift>
          </StaggerItem>
        </StaggerContainer>
      </div>
    </section>
  );
}