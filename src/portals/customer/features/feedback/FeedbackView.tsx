"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, Lock, Star } from "lucide-react";
import { useAppStore } from "@shared/context/AppStoreContext";
import { formatDateTime } from "@shared/utils/formatters";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Textarea,
  useToast,
} from "@shared/components/ui";
import { PageTransition } from "@shared/components/motion/MotionPrimitives";

export function FeedbackView() {
  const searchParams = useSearchParams();
  const { serviceRequests, serviceFeedbacks, submitServiceFeedback } =
    useAppStore();
  const { showToast } = useToast();

  const initialToken = searchParams.get("token") ?? "FB-DEMO-7M2P";
  const [token, setToken] = useState(initialToken);
  const [rating, setRating] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const normalizedToken = token.trim().toUpperCase();

  const existingFeedback = useMemo(
    () =>
      serviceFeedbacks.find(
        (f) => f.token.toUpperCase() === normalizedToken
      ),
    [serviceFeedbacks, normalizedToken]
  );

  const matchedService = useMemo(
    () =>
      serviceRequests.find(
        (r) => r.feedbackToken?.toUpperCase() === normalizedToken
      ),
    [serviceRequests, normalizedToken]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (comment.trim().length < 5) {
      setError("Please share at least a short comment (5+ characters).");
      return;
    }

    const res = submitServiceFeedback({
      token: normalizedToken,
      rating,
      comment,
    });

    if (!res.ok) {
      setError(res.error ?? "Unable to submit feedback.");
      return;
    }

    setSubmittedSuccess(true);
    showToast({
      type: "success",
      title: "Thank You for Your Feedback",
      description: "Your rating has been recorded in LocalStorage.",
    });
  };

  return (
    <div className="bg-black/10 min-h-screen">
      <section className="bg-[#0E2E48]/74 backdrop-blur-xl text-white border-b border-[#879EAF]/30">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-normal text-white hover:underline transition-colors mb-4"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Home</span>
          </Link>
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="info" size="sm">
              2-Day Post-Delivery Feedback (DEMO)
            </Badge>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
            Share Your Service Experience
          </h1>
          <p className="text-sm sm:text-base text-white mt-2">
            No login required. Each feedback link works once per completed
            service record.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10">
        <PageTransition>
          <Card variant="metallic" padding="lg">
            <CardHeader>
              <CardTitle>Customer Feedback Form</CardTitle>
              <CardDescription>
                {matchedService
                  ? `Service ${matchedService.trackingCode} • ${matchedService.carModel}`
                  : "Enter your one-time demo feedback token to rate your completed service."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <Input
                label="One-Time Feedback Token"
                value={token}
                onChange={(e) => {
                  setToken(e.target.value.toUpperCase());
                  setError("");
                  setSubmittedSuccess(false);
                }}
                placeholder="e.g. FB-DEMO-7M2P"
              />

              {matchedService?.feedbackRequestedAt && (
                <div className="rounded-xl bg-white/[0.06] border border-white/15 p-3 text-xs text-white">
                  Feedback Request Window (2 days after delivery):{" "}
                  <strong>
                    {formatDateTime(matchedService.feedbackRequestedAt)}
                  </strong>
                </div>
              )}

              {existingFeedback || submittedSuccess ? (
                <div className="rounded-2xl bg-[#0E2E48]/85 border border-white/25 p-6 text-center space-y-3">
                  {submittedSuccess ? (
                    <CheckCircle2 className="h-10 w-10 text-white mx-auto" />
                  ) : (
                    <Lock className="h-10 w-10 text-white mx-auto" />
                  )}
                  <h3 className="font-display text-lg font-bold text-white">
                    {submittedSuccess
                      ? "Feedback Submitted Successfully"
                      : "One-Time Token Already Used"}
                  </h3>
                  <p className="text-sm text-white">
                    {existingFeedback
                      ? `Recorded ${existingFeedback.rating}/5 stars for ${existingFeedback.trackingCode} (${existingFeedback.carModel}).`
                      : "This token cannot be used for another submission."}
                  </p>
                  <div className="pt-2">
                    <Link href="/track">
                      <Button variant="outline" size="sm">
                        Return to Service Tracking
                      </Button>
                    </Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="space-y-2">
                    <span className="block text-sm font-medium text-white">
                      Star Rating (1 to 5) *
                    </span>
                    <div className="flex items-center gap-2">
                      {([1, 2, 3, 4, 5] as const).map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          aria-label={`${star} Star`}
                          className={`h-11 w-11 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                            star <= rating
                              ? "bg-[#104E78] border-white text-white"
                              : "bg-[#090E14]/70 border-white/20 text-white/50"
                          }`}
                        >
                          <Star
                            className="h-5 w-5"
                            fill={star <= rating ? "currentColor" : "none"}
                          />
                        </button>
                      ))}
                      <span className="ml-2 font-mono text-sm font-bold text-white">
                        {rating} / 5
                      </span>
                    </div>
                  </div>

                  <Textarea
                    label="Your Comments *"
                    rows={4}
                    placeholder="Tell us about your service quality, transparency, and delivery experience..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    required
                  />

                  {error && (
                    <p className="rounded-xl bg-red-900/60 border border-red-400/50 px-3 py-2 text-xs font-medium text-white">
                      {error}
                    </p>
                  )}

                  <Button type="submit" variant="primary" size="lg">
                    Submit Feedback
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </PageTransition>
      </section>
    </div>
  );
}
