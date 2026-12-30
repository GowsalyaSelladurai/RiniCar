"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Copy,
  MessageCircle,
  Search,
  Share2,
  Wrench,
} from "lucide-react";
import type { ServiceRequest } from "@shared/types";
import { formatDateTime, maskMobileNumber } from "@shared/utils/formatters";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  useToast,
} from "@shared/components/ui";
import { PageTransition } from "@shared/components/motion/MotionPrimitives";
import { WhatsAppPreviewModal } from "@shared/components/common/WhatsAppPreviewModal";

interface ServiceBookingConfirmationProps {
  booking: ServiceRequest;
  whatsappPreview: string;
  onBookAnother: () => void;
}

export function ServiceBookingConfirmation({
  booking,
  whatsappPreview,
  onBookAnother,
}: ServiceBookingConfirmationProps) {
  const { showToast } = useToast();
  const [waModalOpen, setWaModalOpen] = useState(false);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(booking.trackingCode);
      showToast({
        type: "success",
        title: "Tracking Code Copied",
        description: `${booking.trackingCode} copied to clipboard.`,
      });
    } catch {
      showToast({
        type: "info",
        title: "Copy Tracking Code",
        description: `Your tracking code is ${booking.trackingCode}.`,
      });
    }
  };

  const handleShare = async () => {
    const shareText = `RINI CAR CARE Service Booking\nCar: ${booking.carModel}\nTracking Code: ${booking.trackingCode}`;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: "RINI CAR CARE Service Tracking",
          text: shareText,
        });
        return;
      } catch {
        // Fallback to clipboard copy if user cancels or share fails
      }
    }
    await handleCopyCode();
  };

  return (
    <PageTransition>
      <Card variant="metallic" padding="lg">
        <CardHeader className="text-center items-center">
          <div className="mx-auto h-14 w-14 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-600 flex items-center justify-center mb-3">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <div className="flex items-center justify-center gap-2 mb-2">
            <Badge variant="success" dot>
              Status: {booking.status}
            </Badge>
            <Badge variant="silver">Saved in LocalStorage</Badge>
          </div>
          <CardTitle className="text-2xl sm:text-3xl text-white">
            Service Booking Confirmed!
          </CardTitle>
          <p className="text-sm text-white max-w-md mx-auto">
            Keep your unique tracking code handy to monitor workshop progress at
            any time.
          </p>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Tracking Code Highlight */}
          <div className="navy-surface rounded-2xl p-6 text-center text-white border border-[#14405F]">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white">
              Your Unique Tracking Code
            </p>
            <p className="font-mono text-3xl sm:text-4xl font-bold tracking-wider text-white mt-2">
              {booking.trackingCode}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              <Button
                type="button"
                variant="accent"
                size="sm"
                leftIcon={<Copy className="h-3.5 w-3.5" />}
                onClick={handleCopyCode}
                className="border border-[#879EAF]/30"
              >
                Copy Code
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                leftIcon={<Share2 className="h-3.5 w-3.5" />}
                onClick={handleShare}
                className="bg-white/[0.06]/10 text-white border-[#879EAF]/45 hover:bg-white/[0.08]/15 hover:text-white"
              >
                Share Confirmation
              </Button>
            </div>
          </div>

          {/* Booking Details */}
          <div className="rounded-2xl bg-white/[0.06] border border-white/12 p-5 space-y-3 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <span className="text-xs text-white block">Customer</span>
                <span className="font-semibold text-white">
                  {booking.customerName}
                </span>
              </div>
              <div>
                <span className="text-xs text-white block">WhatsApp</span>
                <span className="font-mono font-semibold text-white">
                  {maskMobileNumber(booking.whatsappNumber)}
                </span>
              </div>
              <div>
                <span className="text-xs text-white block">Vehicle</span>
                <span className="font-semibold text-white">
                  {booking.carModel}
                </span>
              </div>
              <div>
                <span className="text-xs text-white block">Registered At</span>
                <span className="font-semibold text-white">
                  {formatDateTime(booking.createdAt)}
                </span>
              </div>
            </div>

            <div className="pt-2 border-t border-white/12">
              <span className="text-xs text-white block mb-1.5">
                Services Requested
              </span>
              <div className="flex flex-wrap gap-1.5">
                {booking.servicesRequired.map((srv) => (
                  <Badge key={srv} variant="navy" size="sm">
                    {srv}
                  </Badge>
                ))}
              </div>
            </div>

            {booking.notes && (
              <div className="pt-2 border-t border-white/12">
                <span className="text-xs text-white block">Notes</span>
                <p className="text-xs text-white mt-0.5">{booking.notes}</p>
              </div>
            )}
          </div>

          {/* Mock WhatsApp Notification Preview */}
          <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/150/12 p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-100">
                <MessageCircle className="h-4 w-4 text-emerald-600" />
                Mock WhatsApp Confirmation Preview
              </span>
              <Badge variant="info" size="sm">
                DEMO PREVIEW
              </Badge>
            </div>
            <p className="rounded-xl bg-[#090E14]/70 border border-emerald-400/25 p-3 text-xs sm:text-sm text-white leading-relaxed font-medium">
              {whatsappPreview}
            </p>
            <div className="pt-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setWaModalOpen(true)}
                leftIcon={<MessageCircle className="h-3.5 w-3.5 text-emerald-600" />}
              >
                Open WhatsApp Preview &amp; Delivery Log
              </Button>
            </div>
          </div>
        </CardContent>

        <WhatsAppPreviewModal
          isOpen={waModalOpen}
          onClose={() => setWaModalOpen(false)}
          payload={{
            trackingCode: booking.trackingCode,
            customerName: booking.customerName,
            recipientNumber: booking.whatsappNumber,
            trigger: "Service registration confirmed",
            messageBody: whatsappPreview,
          }}
        />

        <CardFooter className="flex-col sm:flex-row gap-3 pt-5">
          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            <Link href="/" className="flex-1 sm:flex-initial">
              <Button
                variant="outline"
                size="md"
                fullWidth
                leftIcon={<ArrowLeft className="h-4 w-4" />}
              >
                Back to Home
              </Button>
            </Link>
            <Button
              type="button"
              variant="ghost"
              size="md"
              onClick={onBookAnother}
              leftIcon={<Wrench className="h-4 w-4" />}
            >
              Book Another
            </Button>
          </div>
          <Link
            href={`/track?code=${encodeURIComponent(booking.trackingCode)}`}
            className="w-full sm:w-auto"
          >
            <Button
              variant="primary"
              size="md"
              fullWidth
              leftIcon={<Search className="h-4 w-4" />}
            >
              Track Your Service
            </Button>
          </Link>
        </CardFooter>
      </Card>
    </PageTransition>
  );
}
