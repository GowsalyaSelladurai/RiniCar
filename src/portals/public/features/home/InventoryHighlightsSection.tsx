"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Car, Cog, Fuel, Gauge } from "lucide-react";
import { CarAvailability, PartAvailability } from "@shared/enums";
import { useAppStore } from "@shared/context/AppStoreContext";
import { formatInr } from "@shared/utils/formatters";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardFooter,
} from "@shared/components/ui";
import {
  HoverLift,
  Reveal,
} from "@shared/components/motion/MotionPrimitives";

export function InventoryHighlightsSection() {
  const { usedCars, spareParts } = useAppStore();
  const previewCars = usedCars.slice(0, 2);
  const previewParts = spareParts.slice(0, 2);

  return (
    <section className="py-16 sm:py-20 bg-[#0E2E48]/12 border-t border-white/12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Second-hand Cars Preview */}
        <div>
          <Reveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <div className="flex items-center gap-2 mb-2.5">
                  <Badge
                    variant="silver"
                    className="bg-[#14405F] text-white border-[#879EAF]/40"
                  >
                    Second-Hand Cars
                  </Badge>
                  <Badge variant="info" size="sm">
                    DEMO PREVIEW
                  </Badge>
                </div>
                <h2 className="text-white font-display text-2xl sm:text-3xl font-extrabold">
                  Pre-Owned Vehicle Showcase
                </h2>
                <p className="text-sm font-normal text-white mt-2">
                  Browse inspected used cars with transparent fuel, ownership,
                  and availability details.
                </p>
              </div>
              <Link href="/used-cars" className="shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                  className="bg-white/[0.06]/10 text-white border-[#879EAF]/45 hover:bg-white/[0.08]/20 hover:text-white"
                >
                  Browse Used Cars
                </Button>
              </Link>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {previewCars.map((car) => (
              <HoverLift key={car.id}>
                <Card variant="elevated" padding="none" className="overflow-hidden">
                  <div className="bg-[#0E2E48] text-white px-5 py-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <Car className="h-5 w-5 text-white" />
                      <span className="font-display font-bold text-base">
                        {car.make} {car.model}
                      </span>
                    </div>
                    <Badge
                      variant={
                        car.availability === CarAvailability.AVAILABLE
                          ? "success"
                          : "warning"
                      }
                      dot
                      size="sm"
                    >
                      {car.availability}
                    </Badge>
                  </div>
                  <CardContent className="p-5 space-y-4">
                    <div className="grid grid-cols-3 gap-3 text-xs">
                      <div className="rounded-lg bg-white/[0.06] p-2.5">
                        <span className="text-white block">Year</span>
                        <span className="font-semibold text-white">
                          {car.year}
                        </span>
                      </div>
                      <div className="rounded-lg bg-white/[0.06] p-2.5">
                        <span className="text-white flex items-center gap-1">
                          <Fuel className="h-3 w-3" /> Fuel
                        </span>
                        <span className="font-semibold text-white">
                          {car.fuelType}
                        </span>
                      </div>
                      <div className="rounded-lg bg-white/[0.06] p-2.5">
                        <span className="text-white flex items-center gap-1">
                          <Gauge className="h-3 w-3" /> Driven
                        </span>
                        <span className="font-semibold text-white">
                          {car.kilometresDriven.toLocaleString("en-IN")} km
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-white">{car.description}</p>
                  </CardContent>
                  <CardFooter className="px-5 py-4 mt-0 bg-white/[0.04]">
                    <div>
                      <span className="text-[11px] uppercase tracking-wider text-white block">
                        Sample Price (DEMO)
                      </span>
                      <span className="font-display text-lg font-extrabold text-white">
                        {formatInr(car.price)}
                      </span>
                    </div>
                    <Link href="/used-cars">
                      <Button variant="primary" size="sm">
                        View Listing
                      </Button>
                    </Link>
                  </CardFooter>
                </Card>
              </HoverLift>
            ))}
          </div>
        </div>

        <div className="metallic-divider" />

        {/* Spare Parts Preview */}
        <div>
          <Reveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <div className="flex items-center gap-2 mb-2.5">
                  <Badge
                    variant="silver"
                    className="bg-[#14405F] text-white border-[#879EAF]/40"
                  >
                    Second-Hand Spare Parts
                  </Badge>
                  <Badge variant="info" size="sm">
                    DEMO PREVIEW
                  </Badge>
                </div>
                <h2 className="text-white font-display text-2xl sm:text-3xl font-extrabold">
                  Tested Spare Parts Availability
                </h2>
                <p className="text-sm font-normal text-white mt-2">
                  Search used and refurbished OEM parts by part name or
                  compatible car model.
                </p>
              </div>
              <Link href="/spare-parts" className="shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                  className="bg-white/[0.06]/10 text-white border-[#879EAF]/45 hover:bg-white/[0.08]/20 hover:text-white"
                >
                  Browse Spare Parts
                </Button>
              </Link>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {previewParts.map((part) => (
              <HoverLift key={part.id}>
                <Card variant="default" padding="md" className="blue-hover h-full flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-center gap-2.5">
                        <div className="h-10 w-10 rounded-xl bg-[#14405F]/10 text-white flex items-center justify-center shrink-0">
                          <Cog className="h-5 w-5" />
                        </div>
                        <div>
                          <h3 className="font-display text-base font-bold text-white">
                            {part.name}
                          </h3>
                          <p className="text-xs text-white">
                            {part.compatibleMake} {part.compatibleModel} (
                            {part.compatibleYearRange})
                          </p>
                        </div>
                      </div>
                      <Badge
                        variant={
                          part.availability === PartAvailability.IN_STOCK
                            ? "success"
                            : "warning"
                        }
                        size="sm"
                      >
                        {part.availability}
                      </Badge>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 mt-3">
                      <Badge variant="silver" size="sm">
                        Condition: {part.condition}
                      </Badge>
                      <Badge variant="default" size="sm">
                        Sample Qty: {part.quantity}
                      </Badge>
                    </div>
                  </div>

                  <CardFooter className="mt-4 pt-4">
                    <div>
                      <span className="text-[11px] uppercase tracking-wider text-white block">
                        Sample Price (DEMO)
                      </span>
                      <span className="font-display text-lg font-extrabold text-white">
                        {formatInr(part.price)}
                      </span>
                    </div>
                    <Link href="/spare-parts">
                      <Button variant="secondary" size="sm">
                        Check Availability
                      </Button>
                    </Link>
                  </CardFooter>
                </Card>
              </HoverLift>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}