import React, { Suspense } from "react";
import type { Metadata } from "next";
import { SparePartDetailView } from "@portals/public/features/spare-parts/SparePartDetailView";
import { CardSkeleton } from "@shared/components/ui";

export const metadata: Metadata = {
  title: "Spare Part Details | RINI CAR CARE",
  description:
    "View spare part specifications, vehicle compatibility, and check workshop availability at RINI CAR CARE.",
};

async function SparePartDetailLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <SparePartDetailView slug={slug} />;
}

export default function SparePartDetailPage({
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
      <SparePartDetailLoader params={params} />
    </Suspense>
  );
}
