"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  ClipboardList,
  Droplets,
  ShieldCheck,
} from "lucide-react";
import { WashPackage } from "@shared/enums";
import type { WashRequest } from "@shared/types";
import {
  useAppStore,
  type CreateWashBookingResult,
} from "@shared/context/AppStoreContext";
import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Skeleton,
} from "@shared/components/ui";
import { PageTransition } from "@shared/components/motion/MotionPrimitives";
import { WashBookingForm } from "./WashBookingForm";
import { WashBookingConfirmation } from "./WashBookingConfirmation";
import { WashHero } from "./WashHero";
import { InteractiveCarWash } from "./InteractiveCarWash";

export function WashBookingView() {
  const { isHydrated, washRequests } = useAppStore();
  const [selectedPackage, setSelectedPackage] = useState<WashPackage>(
    WashPackage.BASIC
  );
  const [preselectedForForm, setPreselectedForForm] =
    useState<WashPackage | null>(null);
  const [confirmed, setConfirmed] = useState<{
    booking: WashRequest;
    whatsappPreview: string;
  } | null>(null);

  const handleBookFromStudio = (pkg: WashPackage) => {
    setSelectedPackage(pkg);
    setPreselectedForForm(pkg);
    const el = document.getElementById("wash-booking-form");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleSuccess = (
    result: Required<Pick<CreateWashBookingResult, "booking" | "whatsappPreview">>
  ) => {
    setConfirmed(result);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="bg-black/10 min-h-screen">
      {/* 1. Standalone Car Wash Hero */}
      {!confirmed && <WashHero />}

      {/* 2. Interactive Car Wash Studio */}
      {!confirmed && (
        <InteractiveCarWash
          selectedPackage={selectedPackage}
          onSelectPackage={setSelectedPackage}
          onBookPackage={handleBookFromStudio}
        />
      )}

      {/* 3. Existing Wash Booking Form */}
      <section
        id="wash-booking-form"
        className="scroll-mt-[120px] mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-12"
      >
        <PageTransition>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8">
              {confirmed ? (
                <WashBookingConfirmation
                  booking={confirmed.booking}
                  whatsappPreview={confirmed.whatsappPreview}
                  onBookAnother={() => setConfirmed(null)}
                />
              ) : (
                <WashBookingForm
                  preselectedPackage={preselectedForForm}
                  onSuccess={handleSuccess}
                />
              )}
            </div>

            <aside className="lg:col-span-4 space-y-5">
              <Card variant="default" padding="md">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Droplets className="h-5 w-5 text-white" />
                    <CardTitle className="text-base text-white">
                      Wash Bay Flow
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3 text-xs sm:text-sm text-white">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-white shrink-0 mt-0.5" />
                    <span>
                      Unique{" "}
                      <span className="font-mono font-semibold text-white">
                        CW-
                      </span>{" "}
                      tracking code generated immediately.
                    </span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-white shrink-0 mt-0.5" />
                    <span>
                      Progresses from Registered → Vehicle Received → Washing in
                      Progress → Completed → Delivered.
                    </span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-white shrink-0 mt-0.5" />
                    <span>
                      Saved in LocalStorage alongside your existing Car Service
                      bookings.
                    </span>
                  </div>
                </CardContent>
              </Card>

              <Card variant="navy" padding="md">
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <ClipboardList className="h-5 w-5 text-white" />
                      <CardTitle className="text-base text-white">
                        Saved Wash Bookings
                      </CardTitle>
                    </div>
                    <Badge
                      variant="silver"
                      size="sm"
                      className="bg-[#14405F] text-white border-[#879EAF]/30"
                    >
                      Persisted
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2.5">
                  {!isHydrated ? (
                    <div className="space-y-2">
                      <Skeleton className="h-10 w-full bg-[#14405F]" />
                      <Skeleton className="h-10 w-full bg-[#14405F]" />
                    </div>
                  ) : (
                    <>
                      <p className="text-xs text-white">
                        {washRequests.length} wash{" "}
                        {washRequests.length === 1 ? "record" : "records"} stored
                        locally:
                      </p>
                      <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                        {washRequests.slice(0, 4).map((req) => (
                          <div
                            key={req.id}
                            className="rounded-xl bg-[#14405F]/80 border border-[#879EAF]/25 px-3 py-2.5 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <p className="font-mono text-xs font-bold text-white truncate">
                                {req.trackingCode}
                              </p>
                              <p className="text-[11px] text-white truncate">
                                {req.carModel} • {req.washPackage}
                              </p>
                            </div>
                            <Badge variant="info" size="sm">
                              {req.status}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>

              <div className="rounded-2xl bg-white/[0.06]/[0.06] border border-white/15 p-4 flex items-start gap-3 text-xs text-white">
                <ShieldCheck className="h-4 w-4 text-white shrink-0 mt-0.5" />
                <span>
                  Frontend-only demo mode: wash bookings persist in LocalStorage
                  without sending real WhatsApp messages.
                </span>
              </div>
            </aside>
          </div>
        </PageTransition>
      </section>
    </div>
  );
}
