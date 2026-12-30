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
                className="h-full flex flex-col justify-between"
              >
                <div>
                  <CardHeader>
                    <div className="flex items-center justify-between gap-3">
                      <div className="h-12 w-12 rounded-xl bg-[#0E2E48] text-white flex items-center justify-center shadow-sm">
                        <Wrench className="h-6 w-6" />
                      </div>
                      <Badge variant="navy">Prefix: CS-</Badge>
                    </div>
                    <CardTitle className="text-xl sm:text-2xl text-white pt-2">
                      Multi-Brand Car Service
                    </CardTitle>
                    <CardDescription>
                      Choose one or more service categories tailored to your
                      car&apos;s condition.
                    </CardDescription>
                  </CardHeader>

                  <CardContent>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {SERVICE_CATEGORY_HIGHLIGHTS.map((item) => (
                        <div
                          key={item.title}
                          className="rounded-xl bg-white/[0.06] border border-white/12 p-3"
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

                <CardFooter className="pt-5">
                  <span className="text-xs font-medium text-white">
                    Includes notes &amp; WhatsApp opt-in
                  </span>
                  <Link href="/service-booking">
                    <Button
                      variant="primary"
                      size="md"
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
                className="h-full flex flex-col justify-between"
              >
                <div>
                  <CardHeader>
                    <div className="flex items-center justify-between gap-3">
                      <div className="h-12 w-12 rounded-xl bg-[#104E78] text-white flex items-center justify-center shadow-sm">
                        <Droplets className="h-6 w-6" />
                      </div>
                      <Badge variant="info">Prefix: CW-</Badge>
                    </div>
                    <CardTitle className="text-xl sm:text-2xl text-white pt-2">
                      Car Wash &amp; Detailing Packages
                    </CardTitle>
                    <CardDescription>
                      Pick from four structured wash packages designed for
                      everyday shine and deep cabin hygiene.
                    </CardDescription>
                  </CardHeader>

                  <CardContent>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {WASH_PACKAGE_HIGHLIGHTS.map((pkg) => (
                        <div
                          key={pkg.name}
                          className="rounded-xl bg-white/[0.06] border border-white/12 p-3.5"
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

                <CardFooter className="pt-5">
                  <span className="text-xs font-medium text-white">
                    Track wash stage live online
                  </span>
                  <Link href="/wash-booking">
                    <Button
                      variant="accent"
                      size="md"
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
