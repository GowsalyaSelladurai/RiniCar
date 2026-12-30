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
  const { isHydrated, findBookingByTrackingCode } = useAppStore();

  const [trackingCode, setTrackingCode] = useState("");
  const [lastFourMobile, setLastFourMobile] = useState("");
  const [validationError, setValidationError] = useState<string | undefined>();
  const [mobileError, setMobileError] = useState<string | undefined>();
  const [isSearching, setIsSearching] = useState(false);
  const [lookupResult, setLookupResult] = useState<TrackingLookupResult | null>(
    null
  );
  const [hasSearched, setHasSearched] = useState(false);

  const runSearch = useCallback(
    (codeOverride?: string) => {
      const codeToSearch = (codeOverride ?? trackingCode).trim().toUpperCase();
      const digitsOnlyLast4 = lastFourMobile.replace(/\D/g, "");

      if (!codeToSearch) {
        setValidationError("Enter your CS- or CW- tracking code.");
        return;
      }

      if (!/^(CS|CW)-[A-Z0-9]{6,12}$/.test(codeToSearch)) {
        setValidationError(
          "Format must be CS-XXXXXXXX or CW-XXXXXXXX (e.g. CS-8K4M2Q9P)."
        );
        return;
      }

      if (!digitsOnlyLast4) {
        setValidationError(undefined);
        setMobileError("Enter the last 4 digits of your registered mobile number.");
        setLookupResult(null);
        setHasSearched(false);
        return;
      }

      if (digitsOnlyLast4.length !== 4) {
        setValidationError(undefined);
        setMobileError("Last 4 mobile digits must be exactly 4 numbers.");
        setLookupResult(null);
        setHasSearched(false);
        return;
      }

      setValidationError(undefined);
      setMobileError(undefined);
      setIsSearching(true);

      setTimeout(() => {
        const res = findBookingByTrackingCode(codeToSearch, digitsOnlyLast4);
        setLookupResult(res);
        setHasSearched(true);
        setIsSearching(false);
      }, 280);
    },
    [trackingCode, lastFourMobile, findBookingByTrackingCode]
  );

  // Prefill tracking code from ?code= without exposing details prior to phone verification
  useEffect(() => {
    if (!isHydrated) return;
    const queryCode = searchParams.get("code");
    if (!queryCode) return;

    const normalized = queryCode.trim().toUpperCase();
    const frame = requestAnimationFrame(() => {
      setTrackingCode(normalized);
      setLookupResult(null);
      setHasSearched(false);
    });
    return () => cancelAnimationFrame(frame);
  }, [isHydrated, searchParams]);

  return (
    <div className="bg-black/10 min-h-screen">
      {/* Header */}
      <section className="bg-[#0E2E48]/74 backdrop-blur-xl text-white border-b border-[#879EAF]/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-normal text-white hover:underline transition-colors mb-4"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Home</span>
          </Link>
          <div className="flex items-center gap-2 mb-2.5">
            <Badge
              variant="silver"
              className="bg-[#14405F] text-white border-[#879EAF]/40"
            >
              Live Status Portal
            </Badge>
          </div>
          <h1 className="text-white font-display text-3xl sm:text-4xl font-extrabold tracking-tight">
            Track Your Service or Car Wash
          </h1>
          <p className="text-sm sm:text-base text-white mt-2 max-w-2xl">
            Enter your CS- (Car Service) or CW- (Car Wash) tracking code to
            view real-time stage progress and workshop remarks.
          </p>
        </div>
      </section>

      {/* Search + Result */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
        <PageTransition className="space-y-8">
          <TrackSearchForm
            trackingCode={trackingCode}
            lastFourMobile={lastFourMobile}
            onTrackingCodeChange={(val) => {
              setTrackingCode(val);
              setLookupResult(null);
              setHasSearched(false);
              if (validationError) setValidationError(undefined);
            }}
            onLastFourChange={(val) => {
              setLastFourMobile(val);
              setLookupResult(null);
              setHasSearched(false);
              if (mobileError) setMobileError(undefined);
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
          ) : hasSearched && lookupResult && !lookupResult.found ? (
            <Card variant="default" padding="lg" className="text-center max-w-xl mx-auto">
              <div className="mx-auto h-12 w-12 rounded-2xl bg-red-500/15 border border-red-400/30 text-white flex items-center justify-center mb-3">
                <AlertCircle className="h-6 w-6" />
              </div>
              <h2 className="font-display text-xl font-bold text-white">
                {lookupResult.reason === "MOBILE_MISMATCH"
                  ? "Wrong phone number"
                  : "Tracking Code Not Found"}
              </h2>
              <p className="text-sm text-white mt-2 leading-relaxed">
                {lookupResult.reason === "MOBILE_MISMATCH"
                  ? "Wrong phone number. The last 4 digits did not match this tracking code, so all service details remain hidden."
                  : "We could not find a service or wash booking with that tracking code. Please verify the CS- or CW- code and try again."}
              </p>
            </Card>
          ) : lookupResult && lookupResult.found ? (
            lookupResult.module === "SERVICE" ? (
              <TrackResultCard module="SERVICE" record={lookupResult.record} />
            ) : (
              <TrackResultCard module="WASH" record={lookupResult.record} />
            )
          ) : (
            /* Helpful Empty State */
            <Card variant="default" padding="lg" className="max-w-3xl mx-auto">
              <div className="flex flex-col sm:flex-row items-start gap-5">
                <div className="h-12 w-12 rounded-2xl bg-[#0E2E48] text-white flex items-center justify-center shrink-0">
                  <KeyRound className="h-6 w-6" />
                </div>
                <div className="space-y-3 flex-1">
                  <h2 className="font-display text-lg font-bold text-white">
                    Where to Find Your Tracking Code
                  </h2>
                  <p className="text-sm text-white leading-relaxed">
                    Your unique tracking code is displayed immediately on your
                    booking confirmation screen and in your WhatsApp
                    confirmation preview. Use{" "}
                    <span className="font-mono font-semibold text-white">
                      CS-
                    </span>{" "}
                    for Car Service or{" "}
                    <span className="font-mono font-semibold text-white">
                      CW-
                    </span>{" "}
                    for Car Wash bookings.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-1">
                    <Link href="/service-booking">
                      <Button
                        variant="outline"
                        size="sm"
                        leftIcon={<Wrench className="h-3.5 w-3.5" />}
                      >
                        Book Car Service
                      </Button>
                    </Link>
                    <Link href="/wash-booking">
                      <Button
                        variant="outline"
                        size="sm"
                        leftIcon={<Droplets className="h-3.5 w-3.5" />}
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
