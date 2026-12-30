"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, CarFront, MessageSquare, Package } from "lucide-react";
import { PartAvailability } from "@shared/enums";
import type { SparePart } from "@shared/types";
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

interface SparePartCardProps {
  part: SparePart;
  onEnquire: (part: SparePart) => void;
}

function getStockBadgeVariant(status: PartAvailability): BadgeVariant {
  switch (status) {
    case PartAvailability.IN_STOCK:
      return "success";
    case PartAvailability.LOW_STOCK:
      return "warning";
    case PartAvailability.OUT_OF_STOCK:
      return "danger";
  }
}

export function SparePartCard({ part, onEnquire }: SparePartCardProps) {
  const primaryImage = part.images[0] ?? "/images/spare-parts/brake-caliper.jpg";
  const detailSlug = part.slug ?? part.id;

  return (
    <HoverLift className="h-full">
      <Card
        variant="metallic"
        padding="none"
        className="h-full flex flex-col justify-between overflow-hidden"
      >
        <div>
          <Link
            href={`/spare-parts/${detailSlug}`}
            className="relative block aspect-[16/10] w-full bg-[#0E2E48] overflow-hidden group"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={primaryImage}
              alt={part.name}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute top-3 left-3 flex items-center gap-1.5">
              <Badge variant="info" size="sm">
                DEMO
              </Badge>
              {part.sku && (
                <Badge
                  variant="navy"
                  size="sm"
                  className="font-mono text-[10px]"
                >
                  {part.sku}
                </Badge>
              )}
            </div>
            <div className="absolute top-3 right-3">
              <Badge
                variant={getStockBadgeVariant(part.availability)}
                dot
                size="sm"
              >
                {part.availability}
              </Badge>
            </div>
          </Link>

          <CardContent className="p-5 space-y-3.5">
            <div>
              {part.category && (
                <p className="text-[11px] font-semibold uppercase tracking-wider text-white">
                  {part.category}
                </p>
              )}
              <Link href={`/spare-parts/${detailSlug}`}>
                <h3 className="font-display text-base sm:text-lg font-bold text-white hover:text-white transition-colors mt-0.5">
                  {part.name}
                </h3>
              </Link>
            </div>

            <div className="rounded-xl bg-white/[0.06] border border-white/12 p-3 text-xs space-y-1.5">
              <div className="flex items-center gap-2 text-white font-semibold">
                <CarFront className="h-3.5 w-3.5 text-white shrink-0" />
                <span>
                  {part.compatibleMake} {part.compatibleModel}
                </span>
              </div>
              <p className="text-white pl-5">
                Years: {part.compatibleYearRange}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="silver" size="sm">
                Condition: {part.condition}
              </Badge>
              <Badge variant="default" size="sm">
                <Package className="h-3 w-3" />
                Qty: {part.quantity}
              </Badge>
            </div>
          </CardContent>
        </div>

        <CardFooter className="px-5 py-4 mt-0 bg-white/[0.04] flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div>
            <span className="text-[11px] uppercase tracking-wider text-white block">
              Demo Price
            </span>
            <span className="font-mono text-lg font-extrabold text-white">
              {formatInr(part.price)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onEnquire(part)}
              leftIcon={<MessageSquare className="h-3.5 w-3.5" />}
            >
              Availability
            </Button>
            <Link href={`/spare-parts/${detailSlug}`}>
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
