"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  ClipboardList,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import type { ServiceRequest } from "@shared/types";
import {
  useAppStore,
  type CreateServiceBookingResult,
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
import { ServiceBookingForm } from "./ServiceBookingForm";
import { ServiceBookingConfirmation } from "./ServiceBookingConfirmation";
import { ServiceHero } from "./ServiceHero";

export function ServiceBookingView() {
  const { isHydrated, serviceRequests } = useAppStore();
  const [confirmed, setConfirmed] = useState<{
    booking: ServiceRequest;
    whatsappPreview: string;
  } | null>(null);

  const handleSuccess = (
    result: Required<Pick<CreateServiceBookingResult, "booking" | "whatsappPreview">>
  ) => {
    setConfirmed(result);
    const el = document.getElementById("booking-form");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="bg-black/10 min-h-screen">
      {/* Single Standalone Hero Section */}
      {!confirmed && <ServiceHero />}

      {/* Main Content */}
      <section
        id="booking-form"
        className="scroll-mt-[120px] mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-12"
      >
        <PageTransition>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Form or Confirmation */}
            <div className="lg:col-span-8">
              {confirmed ? (
                <ServiceBookingConfirmation
                  booking={confirmed.booking}
                  whatsappPreview={confirmed.whatsappPreview}
                  onBookAnother={() => setConfirmed(null)}
                />
              ) : (
                <ServiceBookingForm onSuccess={handleSuccess} />
              )}
            </div>

            {/* Sidebar Info */}
            <aside className="lg:col-span-4 space-y-5">
              <Card variant="default" padding="md">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Wrench className="h-5 w-5 text-white" />
                    <CardTitle className="text-base text-white">
                      What Happens Next
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3 text-xs sm:text-sm text-white">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-white shrink-0 mt-0.5" />
                    <span>
                      Instant non-sequential tracking code (e.g.{" "}
                      <span className="font-mono font-semibold text-white">
                        CS-8K4M2Q9P
                      </span>
                      ) generated on submit.
                    </span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-white shrink-0 mt-0.5" />
                    <span>
                      Initial status is saved as{" "}
                      <strong className="text-white">Registered</strong> in
                      your browser&apos;s LocalStorage.
                    </span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-white shrink-0 mt-0.5" />
                    <span>
                      Follow workshop stages from Inspection to Ready for
                      Delivery on the Track page.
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
                        Saved Bookings (Local Demo)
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
                        {serviceRequests.length} service{" "}
                        {serviceRequests.length === 1 ? "record" : "records"}{" "}
                        stored locally:
                      </p>
                      <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                        {serviceRequests.slice(0, 4).map((req) => (
                          <div
                            key={req.id}
                            className="rounded-xl bg-[#14405F]/80 border border-[#879EAF]/25 px-3 py-2.5 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <p className="font-mono text-xs font-bold text-white truncate">
                                {req.trackingCode}
                              </p>
                              <p className="text-[11px] text-white truncate">
                                {req.carModel}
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
                  Frontend-only demo mode: bookings persist in your browser
                  LocalStorage without sending real WhatsApp messages.
                </span>
              </div>
            </aside>
          </div>
        </PageTransition>
      </section>
    </div>
  );
}
