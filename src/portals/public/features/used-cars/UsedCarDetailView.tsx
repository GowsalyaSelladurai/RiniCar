"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CarFront,
  Fuel,
  Gauge,
  MessageSquare,
  Palette,
  Settings2,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { CarAvailability } from "@shared/enums";
import { formatInr } from "@shared/utils/formatters";
import { useAppStore } from "@shared/context/AppStoreContext";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardSkeleton,
} from "@shared/components/ui";
import { PageTransition } from "@shared/components/motion/MotionPrimitives";
import { UsedCarGallery } from "./UsedCarGallery";
import { UsedCarEnquiryModal } from "./UsedCarEnquiryModal";

interface UsedCarDetailViewProps {
  slug: string;
}

export function UsedCarDetailView({ slug }: UsedCarDetailViewProps) {
  const { isHydrated, usedCars } = useAppStore();
  const [enquiryOpen, setEnquiryOpen] = useState(false);

  const car = usedCars.find((c) => (c.slug ?? c.id) === slug || c.id === slug);

  if (!isHydrated) {
    return (
      <div className="bg-white/[0.06] min-h-screen py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
          <CardSkeleton />
          <CardSkeleton />
        </div>
      </div>
    );
  }

  if (!car) {
    return (
      <div className="bg-white/[0.06] min-h-screen py-16">
        <div className="mx-auto max-w-lg px-4">
          <Card variant="default" padding="lg" className="text-center">
            <div className="mx-auto h-12 w-12 rounded-2xl bg-red-500/15 border border-red-400/30 text-white flex items-center justify-center mb-3">
              <AlertCircle className="h-6 w-6" />
            </div>
            <h1 className="font-display text-2xl font-bold text-white">
              Vehicle Not Found
            </h1>
            <p className="text-sm text-white mt-2">
              This vehicle listing may have been removed or the URL is invalid.
            </p>
            <div className="mt-5">
              <Link href="/used-cars">
                <Button
                  variant="primary"
                  size="md"
                  leftIcon={<ArrowLeft className="h-4 w-4" />}
                >
                  Back to Used Cars
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  const carTitle = `${car.make} ${car.model}${car.variant ? ` ${car.variant}` : ""}`;

  return (
    <div className="bg-black/10 min-h-screen">
      {/* Top Breadcrumb Strip */}
      <section className="bg-[#0E2E48]/74 backdrop-blur-xl text-white border-b border-[#879EAF]/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          <Link
            href="/used-cars"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:text-white transition-colors mb-3"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Used Cars</span>
          </Link>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="info" size="sm">
                  DEMO LISTING
                </Badge>
                <Badge
                  variant={
                    car.availability === CarAvailability.AVAILABLE
                      ? "success"
                      : car.availability === CarAvailability.RESERVED
                        ? "warning"
                        : "danger"
                  }
                  dot
                  size="sm"
                >
                  {car.availability}
                </Badge>
              </div>
              <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white">
                {car.year} {car.make} {car.model}
              </h1>
              {car.variant && (
                <p className="text-sm text-white mt-1">{car.variant}</p>
              )}
            </div>

            <div className="text-left sm:text-right">
              <span className="text-xs uppercase tracking-wider text-white block">
                Demo Price
              </span>
              <span className="font-mono text-2xl sm:text-3xl font-extrabold text-white">
                {formatInr(car.price)}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <PageTransition>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Gallery & Description */}
            <div className="lg:col-span-7 space-y-6">
              <UsedCarGallery images={car.images} carTitle={carTitle} />

              <Card variant="default" padding="lg" className="blue-hover">
                <CardHeader>
                  <CardTitle className="text-lg text-white">
                    Vehicle Overview
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-sm text-white leading-relaxed">
                  <p>
                    {car.description ||
                      "Inspected pre-owned vehicle listed for demo showcase."}
                  </p>
                  {(car.exteriorColor || car.interiorDetails) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                      {car.exteriorColor && (
                        <div className="rounded-xl bg-white/[0.06] border border-white/12 p-3.5">
                          <span className="text-xs text-white flex items-center gap-1.5">
                            <Palette className="h-3.5 w-3.5 text-white" />
                            Exterior Color
                          </span>
                          <p className="font-semibold text-white mt-1">
                            {car.exteriorColor}
                          </p>
                        </div>
                      )}
                      {car.interiorDetails && (
                        <div className="rounded-xl bg-white/[0.06] border border-white/12 p-3.5">
                          <span className="text-xs text-white flex items-center gap-1.5">
                            <Sparkles className="h-3.5 w-3.5 text-white" />
                            Interior Details
                          </span>
                          <p className="font-semibold text-white mt-1">
                            {car.interiorDetails}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Right: Specs & Enquiry CTA */}
            <div className="lg:col-span-5 space-y-5">
              <Card variant="metallic" padding="lg">
                <CardHeader>
                  <CardTitle className="text-lg text-white">
                    Vehicle Specifications
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex items-center justify-between py-2 border-b border-white/12">
                    <span className="text-white flex items-center gap-2">
                      <CarFront className="h-4 w-4 text-white" /> Make &amp;
                      Model
                    </span>
                    <span className="font-semibold text-white">
                      {car.make} {car.model}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-white/12">
                    <span className="text-white flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-white" />{" "}
                      Manufacturing Year
                    </span>
                    <span className="font-semibold text-white">
                      {car.year}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-white/12">
                    <span className="text-white flex items-center gap-2">
                      <Fuel className="h-4 w-4 text-white" /> Fuel Type
                    </span>
                    <span className="font-semibold text-white">
                      {car.fuelType}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-white/12">
                    <span className="text-white flex items-center gap-2">
                      <Settings2 className="h-4 w-4 text-white" />{" "}
                      Transmission
                    </span>
                    <span className="font-semibold text-white">
                      {car.transmission}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-white/12">
                    <span className="text-white flex items-center gap-2">
                      <Gauge className="h-4 w-4 text-white" /> Kilometres
                      Driven
                    </span>
                    <span className="font-mono font-semibold text-white">
                      {car.kilometresDriven.toLocaleString("en-IN")} km
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <span className="text-white flex items-center gap-2">
                      <UserCheck className="h-4 w-4 text-white" /> Owner
                      Count
                    </span>
                    <span className="font-semibold text-white">
                      {car.ownerCount}{" "}
                      {car.ownerCount === 1 ? "Owner" : "Owners"}
                    </span>
                  </div>

                  <div className="pt-4">
                    <Button
                      type="button"
                      variant="primary"
                      size="lg"
                      fullWidth
                      disabled={car.availability === CarAvailability.SOLD}
                      onClick={() => setEnquiryOpen(true)}
                      leftIcon={<MessageSquare className="h-4 w-4" />}
                    >
                      {car.availability === CarAvailability.SOLD
                        ? "Vehicle Sold"
                        : "Enquire Now"}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <div className="rounded-2xl bg-white/[0.06]/[0.06] border border-white/15 p-4 flex items-start gap-3 text-xs text-white">
                <ShieldCheck className="h-4 w-4 text-white shrink-0 mt-0.5" />
                <span>
                  Enquiries are saved locally in your browser&apos;s mock store
                  for future Admin Enquiry Management.
                </span>
              </div>
            </div>
          </div>
        </PageTransition>
      </section>

      <UsedCarEnquiryModal
        car={car}
        isOpen={enquiryOpen}
        onClose={() => setEnquiryOpen(false)}
      />
    </div>
  );
}