import React, { Suspense } from "react";
import type { Metadata } from "next";
import { FeedbackView } from "@portals/customer/features/feedback/FeedbackView";
import { Skeleton } from "@shared/components/ui";

export const metadata: Metadata = {
  title: "Customer Feedback | RINI CAR CARE",
  description:
    "Share your post-delivery service rating and feedback using your one-time RINI CAR CARE demo link.",
};

export default function FeedbackPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-12 space-y-4">
          <Skeleton className="h-40 w-full rounded-2xl" />
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
      }
    >
      <FeedbackView />
    </Suspense>
  );
}
