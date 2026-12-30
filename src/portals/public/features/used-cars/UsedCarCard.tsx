"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Fuel,
  Gauge,
  MessageSquare,
  Settings2,
  UserCheck,
} from "lucide-react";
import { CarAvailability } from "@shared/enums";
import type { UsedCar } from "@shared/types";
import { formatInr } from "@shared/utils/formatters";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardFooter,
  type BadgeVariant,
} from "@shared/components/ui";
import { HoverLift } from "@shared/components/motion/MotionPrimitives";

interface UsedCarCardProps {
  car: UsedCar;
  onEnquire: (car: UsedCar) => void;
}

function getAvailabilityBadge(status: CarAvailability): BadgeVariant {
  switch (status) {
    case CarAvailability.AVAILABLE:
      return "success";
    case CarAvailability.RESERVED:
      return "warning";
    case CarAvailability.SOLD:
      return "danger";
  }
}

export function UsedCarCard({ car, onEnquire }: UsedCarCardProps) {
  const [imgError, setImgError] = useState(false);
  const primaryImage =
    car.images.find((img) => img.isPrimary)?.url ??
    car.images[0]?.url ??
    "/images/used-cars/maruti-swift.jpg";
  const detailSlug = car.slug ?? car.id;

  return (
    <HoverLift className="h-full">
      <Card
        variant="metallic"
        padding="none"
        className="h-full flex flex-col justify-between overflow-hidden"
      >
        <div>
          {/* Image Banner */}
          <Link
            href={`/used-cars/${detailSlug}`}
            className="relative block aspect-[16/10] w-full bg-[#0E2E48] overflow-hidden group"
          >
            {imgError ? (
              <div className="h-full w-full flex items-center justify-center bg-[#0E2E48] px-4 text-center text-xs font-medium text-white">
                {car.make} {car.model} photo unavailable
              </div>
            ) : (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={primaryImage}
                alt={`${car.make} ${car.model}`}
                onError={() => setImgError(true)}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            )}
            <div className="absolute top-3 left-3 flex items-center gap-1.5">
              <Badge variant="info" size="sm">
                DEMO
              </Badge>
            </div>
            <div className="absolute top-3 right-3">
              <Badge variant={getAvailabilityBadge(car.availability)} dot size="sm">
                {car.availability}
              </Badge>
            </div>
          </Link>

          <CardContent className="p-5 space-y-4">
            <div>
              <Link href={`/used-cars/${detailSlug}`}>
                <h3 className="font-display text-lg font-bold text-white hover:text-white transition-colors">
                  {car.make} {car.model}
                </h3>
              </Link>
              {car.variant && (
                <p className="text-xs font-medium text-white mt-0.5">
                  {car.variant}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-lg bg-white/[0.06] p-2.5 flex items-center gap-2">
                <Calendar className="h-3.5 w-3.5 text-white shrink-0" />
                <span className="font-semibold text-white">{car.year}</span>
              </div>
              <div className="rounded-lg bg-white/[0.06] p-2.5 flex items-center gap-2">
                <Fuel className="h-3.5 w-3.5 text-white shrink-0" />
                <span className="font-semibold text-white">
                  {car.fuelType}
                </span>
              </div>
              <div className="rounded-lg bg-white/[0.06] p-2.5 flex items-center gap-2">
                <Settings2 className="h-3.5 w-3.5 text-white shrink-0" />
                <span className="font-semibold text-white">
                  {car.transmission}
                </span>
              </div>
              <div className="rounded-lg bg-white/[0.06] p-2.5 flex items-center gap-2">
                <Gauge className="h-3.5 w-3.5 text-white shrink-0" />
                <span className="font-semibold text-white">
                  {car.kilometresDriven.toLocaleString("en-IN")} km
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-xs text-white">
              <UserCheck className="h-3.5 w-3.5 text-white" />
              <span>
                {car.ownerCount}{" "}
                {car.ownerCount === 1 ? "Previous Owner" : "Previous Owners"}
              </span>
            </div>
          </CardContent>
        </div>

        <CardFooter className="px-5 py-4 mt-0 bg-white/[0.04] flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div>
            <span className="text-[11px] uppercase tracking-wider text-white block">
              Demo Price
            </span>
            <span className="font-mono text-lg font-extrabold text-white">
              {formatInr(car.price)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onEnquire(car)}
              disabled={car.availability === CarAvailability.SOLD}
              leftIcon={<MessageSquare className="h-3.5 w-3.5" />}
            >
              Enquire
            </Button>
            <Link href={`/used-cars/${detailSlug}`}>
              <Button
                variant="primary"
                size="sm"
                rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
              >
                Details
              </Button>
            </Link>
          </div>
        </CardFooter>
      </Card>
    </HoverLift>
  );
}
