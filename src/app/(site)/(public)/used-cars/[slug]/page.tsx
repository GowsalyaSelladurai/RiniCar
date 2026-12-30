import React, { Suspense } from "react";
import type { Metadata } from "next";
import { UsedCarDetailView } from "@portals/public/features/used-cars/UsedCarDetailView";
import { CardSkeleton } from "@shared/components/ui";

export const metadata: Metadata = {
  title: "Vehicle Details | RINI CAR CARE",
  description:
    "Inspect full vehicle specifications, gallery images, and submit an enquiry at RINI CAR CARE.",
};

async function UsedCarDetailLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <UsedCarDetailView slug={slug} />;
}

export default function UsedCarDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-2 gap-8">
          <CardSkeleton />
          <CardSkeleton />
        </div>
      }
    >
      <UsedCarDetailLoader params={params} />
    </Suspense>
  );
}
