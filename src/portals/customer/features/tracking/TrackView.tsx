"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Droplets,
  KeyRound,
  Wrench,
} from "lucide-react";

import {
  useAppStore,
  type TrackingLookupResult,
} from "@shared/context/AppStoreContext";
import type { ServiceRequest } from "@shared/types";

import {
  Badge,
  Button,
  Card,
  CardSkeleton,
} from "@shared/components/ui";

import { PageTransition } from "@shared/components/motion/MotionPrimitives";
import { TrackSearchForm } from "./TrackSearchForm";
import { TrackResultCard } from "./TrackResultCard";

export function TrackView() {
  const searchParams = useSearchParams();
  const { isHydrated } = useAppStore();

  const [trackingCode, setTrackingCode] = useState("");
  const [lastFourMobile, setLastFourMobile] = useState("");
  const [validationError, setValidationError] = useState<string>();
  const [mobileError, setMobileError] = useState<string>();
  const [isSearching, setIsSearching] = useState(false);

  const [lookupResult, setLookupResult] =
    useState<TrackingLookupResult | null>(null);

  const [hasSearched, setHasSearched] = useState(false);
  const [searchError, setSearchError] = useState("");

  const runSearch = useCallback(
    async (codeOverride?: string) => {
      const code = (codeOverride ?? trackingCode)
        .trim()
        .toUpperCase();

      const last4 = lastFourMobile.replace(/\D/g, "");

      if (!code) {
        setValidationError("Enter your tracking code.");
        return;
      }

      if (!/^(CS|CW)-[A-Z0-9]{6,12}$/.test(code)) {
        setValidationError(
          "Enter a valid CS- or CW- tracking code."
        );
        return;
      }

      if (last4.length !== 4) {
        setMobileError(
          "Enter exactly 4 digits of your registered mobile number."
        );
        return;
      }

      setValidationError(undefined);
      setMobileError(undefined);
      setSearchError("");
      setLookupResult(null);
      setHasSearched(false);
      setIsSearching(true);

      try {
        const params = new URLSearchParams({
          code,
          last4,
        });

        const response = await fetch(
          `/api/customer/tracking?${params.toString()}`,
          {
            method: "GET",
            cache: "no-store",
          }
        );

        const data = await response.json();

        if (response.status === 404) {
          setLookupResult({
            found: false,
            reason: "NOT_FOUND",
          });

          setHasSearched(true);
          return;
        }

        if (response.status === 401) {
          setLookupResult({
            found: false,
            reason: "MOBILE_MISMATCH",
          });

          setHasSearched(true);
          return;
        }

        if (!response.ok) {
          throw new Error(
            data.error || `Request failed (${response.status})`
          );
        }

        const booking = data.booking;

        if (!booking) {
          throw new Error(
            "Booking information was not returned by the server."
          );
        }

        // Latest service booking information from database.
        // Includes billing and invoice details saved by Admin Billing.
        const record = {
          id: String(booking.id),

          trackingCode: booking.trackingCode,

          customerId: String(booking.customerId),
          customerName: booking.customerName,
          whatsappNumber: booking.whatsappNumber,

          carModel: `${booking.vehicle?.brand ?? ""} ${
            booking.vehicle?.model ?? ""
          }`.trim(),

          vehicleBrand: booking.vehicle?.brand,
          vehicleModel: booking.vehicle?.model,

          fuelType: booking.vehicle?.fuelType ?? undefined,

          registrationNumber:
            booking.vehicle?.registrationNumber ?? undefined,

          kmRun: booking.vehicle?.kmRun ?? undefined,

          servicesRequired: booking.servicesRequired,
          notes: booking.notes ?? undefined,

          whatsappConsent: booking.whatsappConsent,

          createdByRole: booking.createdByRole,
          status: booking.status,

          // IMPORTANT: Admin Billing data
          billing: booking.billing ?? undefined,

          // Latest Job Card data saved by Admin
          jobCardDraft: booking.jobCardDraft ?? undefined,

          // Vehicle inspection photos
          vehiclePhotos: booking.jobCardPhotos ?? undefined,

          serviceItems:
            booking.serviceItems ?? undefined,

          invoiceHistory:
            booking.invoiceHistory ?? undefined,

          labourCost:
            booking.labourCost ?? undefined,

          partsTotal:
            booking.partsTotal ?? undefined,

          estimatedCost:
            booking.estimatedCost ?? undefined,

          // Additional service details
          reportedComplaints:
            booking.reportedComplaints ?? undefined,

          estimatedCompletionTime:
            booking.estimatedCompletionTime ?? undefined,

          estimatedDeliveryAt:
            booking.estimatedDeliveryAt ?? undefined,

          nextRecommendedServiceDate:
            booking.nextRecommendedServiceDate ?? undefined,

          deliveryStatus:
            booking.deliveryStatus ?? undefined,

          completedAt:
            booking.completedAt ?? undefined,

          deliveredAt:
            booking.deliveredAt ?? undefined,

          feedbackToken:
            booking.feedbackToken ?? undefined,

          // Latest status history from database
          statusHistory:
            booking.statusHistory ?? [],

          createdAt: booking.createdAt,
          updatedAt: booking.updatedAt,
        } as unknown as ServiceRequest;

        // Temporary debugging:
        // Check the browser console to verify billing data is received.
        console.log(
          "Customer tracking - Latest billing data:",
          record.billing
        );

        console.log(
          "Customer tracking - Latest Job Card data:",
          record.jobCardDraft
        );

        setLookupResult({
          found: true,
          module: "SERVICE",
          record,
        });

        setHasSearched(true);
      } catch (error) {
        console.error("Tracking API error:", error);

        setSearchError(
          error instanceof Error
            ? error.message
            : "Unable to connect to tracking service."
        );

        setHasSearched(true);
      } finally {
        setIsSearching(false);
      }
    },
    [trackingCode, lastFourMobile]
  );

  useEffect(() => {
    if (!isHydrated) return;

    const queryCode = searchParams.get("code");

    if (!queryCode) return;

    const frame = requestAnimationFrame(() => {
      setTrackingCode(queryCode.trim().toUpperCase());
      setLookupResult(null);
      setHasSearched(false);
    });

    return () => cancelAnimationFrame(frame);
  }, [isHydrated, searchParams]);

  return (
    <div className="bg-black/10 min-h-screen">
      <section className="bg-[#0E2E48]/74 backdrop-blur-xl text-white border-b border-[#879EAF]/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-white hover:underline mb-4"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>

          <div className="mb-2.5">
            <Badge
              variant="silver"
              className="bg-[#14405F] text-white"
            >
              Live Status Portal
            </Badge>
          </div>

          <h1 className="text-white font-display text-3xl sm:text-4xl font-extrabold tracking-tight">
            Track Your Service or Car Wash
          </h1>

          <p className="text-sm sm:text-base text-white mt-2 max-w-2xl">
            Enter your CS- or CW- tracking code to view your booking status.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
        <PageTransition className="space-y-8">
          <TrackSearchForm
            trackingCode={trackingCode}
            lastFourMobile={lastFourMobile}
            onTrackingCodeChange={(val: string) => {
              setTrackingCode(val);
              setLookupResult(null);
              setHasSearched(false);
              setSearchError("");
              setValidationError(undefined);
            }}
            onLastFourChange={(val: string) => {
              setLastFourMobile(val);
              setLookupResult(null);
              setHasSearched(false);
              setSearchError("");
              setMobileError(undefined);
            }}
            onSearch={runSearch}
            isSearching={isSearching}
            validationError={validationError}
            mobileError={mobileError}
          />

          {!isHydrated || isSearching ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <CardSkeleton />
              <CardSkeleton />
            </div>
          ) : searchError ? (
            <Card
              variant="default"
              padding="lg"
              className="text-center max-w-xl mx-auto"
            >
              <AlertCircle className="h-8 w-8 text-red-400 mx-auto mb-3" />

              <h2 className="font-display text-xl font-bold text-white">
                Unable to Track Booking
              </h2>

              <p className="text-sm text-white mt-2">
                {searchError}
              </p>
            </Card>
          ) : hasSearched &&
            lookupResult &&
            !lookupResult.found ? (
            <Card
              variant="default"
              padding="lg"
              className="text-center max-w-xl mx-auto"
            >
              <AlertCircle className="h-8 w-8 text-red-400 mx-auto mb-3" />

              <h2 className="font-display text-xl font-bold text-white">
                {lookupResult.reason === "MOBILE_MISMATCH"
                  ? "Wrong phone number"
                  : "Tracking Code Not Found"}
              </h2>

              <p className="text-sm text-white mt-2">
                {lookupResult.reason === "MOBILE_MISMATCH"
                  ? "The last 4 digits do not match the registered mobile number."
                  : "No booking was found with this tracking code."}
              </p>
            </Card>
          ) : lookupResult?.found ? (
            lookupResult.module === "SERVICE" ? (
              <TrackResultCard
                module="SERVICE"
                record={lookupResult.record}
              />
            ) : (
              <TrackResultCard
                module="WASH"
                record={lookupResult.record}
              />
            )
          ) : (
            <Card
              variant="default"
              padding="lg"
              className="max-w-3xl mx-auto"
            >
              <div className="flex flex-col sm:flex-row items-start gap-5">
                <div className="h-12 w-12 rounded-2xl bg-[#0E2E48] text-white flex items-center justify-center shrink-0">
                  <KeyRound className="h-6 w-6" />
                </div>

                <div className="space-y-3 flex-1">
                  <h2 className="font-display text-lg font-bold text-white">
                    Where to Find Your Tracking Code
                  </h2>

                  <p className="text-sm text-white leading-relaxed">
                    Your unique tracking code is displayed on your booking
                    confirmation. Use CS- for Car Service or CW- for Car Wash.
                  </p>

                  <div className="flex flex-wrap gap-3 pt-1">
                    <Link href="/service-booking">
                      <Button
                        variant="outline"
                        size="sm"
                        leftIcon={
                          <Wrench className="h-3.5 w-3.5" />
                        }
                      >
                        Book Car Service
                      </Button>
                    </Link>

                    <Link href="/wash-booking">
                      <Button
                        variant="outline"
                        size="sm"
                        leftIcon={
                          <Droplets className="h-3.5 w-3.5" />
                        }
                      >
                        Book Car Wash
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </Card>
          )}
        </PageTransition>
      </section>
    </div>
  );
}