"use client";

import React from "react";
import { Download, FileText, MessageCircle } from "lucide-react";
import { BRAND_INFO } from "@shared/constants/brand";
import type { ServiceRequest } from "@shared/types";
import { formatDateTime, formatInr } from "@shared/utils/formatters";
import { buildInvoiceWhatsAppPreview } from "@shared/utils/tracking";
import { Badge, Button, Modal } from "@shared/components/ui";
import { JOB_CARD_PHOTO_SLOTS } from "@shared/components/common/JobCardPhotosInput";
import { PreExistingDamageReport } from "@shared/components/common/PreExistingDamageInput";
import type { WhatsAppPreviewPayload } from "@shared/components/common/WhatsAppPreviewModal";

interface ServiceInvoiceModalProps {
  booking: ServiceRequest | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenWhatsApp?: (payload: WhatsAppPreviewPayload) => void;
}

export function ServiceInvoiceModal({
  booking,
  isOpen,
  onClose,
  onOpenWhatsApp,
}: ServiceInvoiceModalProps) {
  if (!booking) return null;

  const labourCost = booking.labourCost ?? 0;
  // Customer invoice displays ONLY total selling price for spare parts (never supplier/transport breakdown)
  const partsTotal =
    booking.partsTotal ??
    Math.max(0, (booking.estimatedCost ?? 0) - labourCost);
  const grandTotal =
    labourCost + partsTotal > 0
      ? labourCost + partsTotal
      : booking.estimatedCost ?? 0;

  const uploadedPhotos = JOB_CARD_PHOTO_SLOTS.filter(
    (s) => Boolean(booking.vehiclePhotos?.[s.key])
  );

  const handlePrintPdf = () => {
    window.print();
  };

  const handleWhatsAppShare = () => {
    if (!onOpenWhatsApp) return;
    onOpenWhatsApp({
      customerName: booking.customerName,
      recipientNumber: booking.whatsappNumber,
      trackingCode: booking.trackingCode,
      trigger: "Invoice Summary",
      messageBody: buildInvoiceWhatsAppPreview({
        customerName: booking.customerName,
        trackingCode: booking.trackingCode,
        carModel: booking.carModel,
        grandTotal,
      }),
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Service Invoice • ${booking.trackingCode}`}
      description="Print-friendly vehicle job card and billing summary."
      size="lg"
      footer={
        <div className="flex flex-wrap items-center justify-end gap-2 print:hidden">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
          {onOpenWhatsApp && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={handleWhatsAppShare}
              leftIcon={<MessageCircle className="h-4 w-4" />}
            >
              WhatsApp Invoice Preview
            </Button>
          )}
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={handlePrintPdf}
            leftIcon={<Download className="h-4 w-4" />}
          >
            Download Invoice PDF
          </Button>
        </div>
      }
    >
      <div
        id="rini-printable-invoice"
        className="space-y-5 text-sm text-white print:text-black"
      >
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 rounded-2xl bg-[#0E2E48] border border-white/15 p-4">
          <div>
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-white" />
              <h3 className="font-display text-lg font-extrabold text-white">
                {BRAND_INFO.name}
              </h3>
            </div>
            <p className="text-xs text-white mt-1">{BRAND_INFO.tagline}</p>
            <p className="text-xs text-white">{BRAND_INFO.address}</p>
          </div>
          <div className="text-right space-y-1">
            <Badge variant="info" size="sm">
              INVOICE (DEMO)
            </Badge>
            <p className="font-mono text-sm font-bold text-white">
              {booking.trackingCode}
            </p>
            <p className="text-xs text-white">
              Date: {formatDateTime(booking.updatedAt)}
            </p>
          </div>
        </div>

        {/* Vehicle / Job Card Details */}
        <div className="rounded-xl bg-white/[0.06] border border-white/15 p-4 space-y-3">
          <h4 className="font-display text-xs font-bold uppercase tracking-wider text-white">
            Vehicle &amp; Job Card Details
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <span className="text-white/80 block">Brand</span>
              <span className="font-semibold text-white">
                {booking.vehicleBrand || booking.carModel.split(" ")[0] || "—"}
              </span>
            </div>
            <div>
              <span className="text-white/80 block">Model</span>
              <span className="font-semibold text-white">
                {booking.vehicleModel || booking.carModel}
              </span>
            </div>
            <div>
              <span className="text-white/80 block">Fuel Type</span>
              <span className="font-semibold text-white">
                {booking.fuelType || "Not recorded"}
              </span>
            </div>
            <div>
              <span className="text-white/80 block">
                MAC / Registration No.
              </span>
              <span className="font-mono font-semibold text-white">
                {booking.registrationNumber || "Not recorded"}
              </span>
            </div>
            <div>
              <span className="text-white/80 block">KM Run / Odometer</span>
              <span className="font-mono font-semibold text-white">
                {booking.kmRun !== undefined
                  ? `${booking.kmRun.toLocaleString("en-IN")} km`
                  : "Not recorded"}
              </span>
            </div>
            <div>
              <span className="text-white/80 block">
                Estimated Delivery Date &amp; Time
              </span>
              <span className="font-semibold text-white">
                {booking.estimatedDeliveryAt
                  ? formatDateTime(booking.estimatedDeliveryAt)
                  : booking.estimatedCompletionTime || "To be confirmed"}
              </span>
            </div>
            <div>
              <span className="text-white/80 block">
                Next Recommended Service Date
              </span>
              <span className="font-semibold text-white">
                {booking.nextRecommendedServiceDate || "To be advised"}
              </span>
            </div>
          </div>

          {booking.reportedComplaints && (
            <div className="pt-2 border-t border-white/12 text-xs">
              <span className="text-white/80 block">
                Customer Reported Complaints
              </span>
              <p className="text-white mt-0.5">{booking.reportedComplaints}</p>
            </div>
          )}

          {uploadedPhotos.length > 0 && (
            <div className="pt-2 border-t border-white/12">
              <p className="text-xs font-semibold text-white mb-2">
                Vehicle Inspection Photos ({uploadedPhotos.length}/6)
              </p>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {uploadedPhotos.map((slot) => (
                  <div
                    key={slot.key}
                    className="rounded-lg overflow-hidden border border-white/15 bg-[#0E2E48]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={booking.vehiclePhotos?.[slot.key]}
                      alt={slot.label}
                      className="aspect-[16/10] w-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Pre-existing Vehicle Condition (Recorded at Vehicle Intake) */}
        <PreExistingDamageReport entries={booking.preExistingDamages} />

        {/* Billing Details */}
        <div className="rounded-xl bg-white/[0.06] border border-white/15 p-4 space-y-3">
          <h4 className="font-display text-xs font-bold uppercase tracking-wider text-white">
            Billing Details
          </h4>

          <div>
            <p className="text-xs text-white/80 mb-2">Services Done</p>
            <ul className="flex flex-wrap gap-2">
              {(booking.billing?.serviceItems.length
                ? booking.billing.serviceItems.map((s) => `${s.name} (${formatInr(s.rate)})`)
                : booking.servicesRequired
              ).map((srv) => (
                <li
                  key={srv}
                  className="inline-flex items-center rounded-full bg-[#0E2E48] border border-white/25 px-3 py-1 text-xs font-semibold text-white"
                >
                  {srv}
                </li>
              ))}
            </ul>
          </div>

          {booking.billing && booking.billing.spareParts.length > 0 && (
            <div className="pt-2 space-y-1.5">
              <p className="text-xs text-white/80">Spare Parts</p>
              <div className="space-y-1 text-xs">
                {booking.billing.spareParts.map((part) => (
                  <div
                    key={part.id}
                    className="flex items-center justify-between gap-4 text-white"
                  >
                    <span>
                      {part.name} &times; {part.quantity}
                    </span>
                    <span className="font-mono font-semibold">
                      {formatInr(part.quantity * part.sellingRate)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="divide-y divide-white/12 text-sm pt-2">
            {booking.billing && booking.billing.serviceItems.length > 0 && (
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-white">Service Items Total</span>
                <span className="font-mono font-semibold text-white">
                  {formatInr(
                    booking.billing.serviceItems.reduce(
                      (sum, item) => sum + item.rate,
                      0
                    )
                  )}
                </span>
              </div>
            )}
            <div className="py-2.5 flex items-center justify-between gap-4">
              <span className="text-white">Labour Cost</span>
              <span className="font-mono font-semibold text-white">
                {formatInr(labourCost)}
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <span className="text-white">Spare Parts (Selling Total)</span>
              <span className="font-mono font-semibold text-white">
                {formatInr(partsTotal)}
              </span>
            </div>
            {booking.billing && booking.billing.discount > 0 && (
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-white">Discount</span>
                <span className="font-mono font-semibold text-white">
                  -{formatInr(booking.billing.discount)}
                </span>
              </div>
            )}
            {booking.billing && booking.billing.taxPercent > 0 && (
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-white">
                  Tax ({booking.billing.taxPercent}%)
                </span>
                <span className="font-mono font-semibold text-white">
                  {formatInr(
                    Math.round(
                      Math.max(0, booking.billing.subtotal - booking.billing.discount) *
                        (booking.billing.taxPercent / 100)
                    )
                  )}
                </span>
              </div>
            )}
            <div className="pt-3 flex items-center justify-between gap-4 text-base font-extrabold border-t border-white/25">
              <span className="text-white">Grand Total</span>
              <span className="font-mono text-lg text-white">
                {formatInr(
                  booking.billing ? booking.billing.grandTotal : grandTotal
                )}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
