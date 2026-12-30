import React, { Suspense } from "react";
import type { Metadata } from "next";
import { TrackView } from "@portals/customer/features/tracking/TrackView";
import { CardSkeleton } from "@shared/components/ui";

export const metadata: Metadata = {
  title: "Track Your Service | RINI CAR CARE",
  description:
    "Track your car service (CS-) or car wash (CW-) status live at RINI CAR CARE using your unique tracking code.",
};

export default function TrackPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-2 gap-6">
          <CardSkeleton />
          <CardSkeleton />
        </div>
      }
    >
      <TrackView />
    </Suspense>
  );
}
