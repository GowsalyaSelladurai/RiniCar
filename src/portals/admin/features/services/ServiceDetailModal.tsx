"use client";

import React from "react";
import {
  CarFront,
  CheckCircle2,
  Clock,
  FileText,
  IndianRupee,
  MessageCircle,
  Star,
  User,
} from "lucide-react";
import { ServiceStatus } from "@shared/enums";
import type { ServiceRequest } from "@shared/types";
import {
  formatDateTime,
  formatFullIndianMobile,
  formatInr,
} from "@shared/utils/formatters";
import { Badge, Button, Modal, type BadgeVariant } from "@shared/components/ui";
import { JobCardPhotosInput } from "@shared/components/common/JobCardPhotosInput";
import { PreExistingDamageReport } from "@shared/components/common/PreExistingDamageInput";

interface ServiceDetailModalProps {
  booking: ServiceRequest | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenUpdate: (booking: ServiceRequest) => void;
  onOpenInvoice?: (booking: ServiceRequest) => void;
  onOpenFeedbackWhatsApp?: (booking: ServiceRequest) => void;
}

export function getServiceStatusBadgeVariant(
  status: ServiceStatus
): BadgeVariant {
  switch (status) {
    case ServiceStatus.COMPLETED:
    case ServiceStatus.DELIVERED:
      return "success";
    case ServiceStatus.IN_PROGRESS:
    case ServiceStatus.READY_FOR_DELIVERY:
      return "info";
    case ServiceStatus.ON_HOLD:
      return "warning";
    case ServiceStatus.CANCELLED:
      return "danger";
    default:
      return "navy";
  }
}

export function ServiceDetailModal({
  booking,
  isOpen,
  onClose,
  onOpenUpdate,
  onOpenInvoice,
  onOpenFeedbackWhatsApp,
}: ServiceDetailModalProps) {
  if (!booking) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Service Details • ${booking.trackingCode}`}
      description="Complete booking record, job card, and status audit trail."
      size="lg"
      footer={
        <>
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
          {onOpenInvoice && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              leftIcon={<FileText className="h-3.5 w-3.5" />}
              onClick={() => {
                onClose();
                onOpenInvoice(booking);
              }}
            >
              Invoice / PDF
            </Button>
          )}
          {booking.feedbackToken && onOpenFeedbackWhatsApp && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              leftIcon={<Star className="h-3.5 w-3.5" />}
              onClick={() => {
                onClose();
                onOpenFeedbackWhatsApp(booking);
              }}
            >
              2-Day Feedback Link
            </Button>
          )}
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => {
              onClose();
              onOpenUpdate(booking);
            }}
          >
            Update Job Card &amp; Status
          </Button>
        </>
      }
    >
      <div className="space-y-5 text-sm">
        {/* Top Summary */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#0E2E48] text-white p-4">
          <div className="space-y-1">
            <p className="font-mono text-lg font-bold">{booking.trackingCode}</p>
            <p className="text-xs text-white flex items-center gap-1.5">
              <CarFront className="h-3.5 w-3.5" />
              {booking.carModel}
            </p>
          </div>
          <Badge variant={getServiceStatusBadgeVariant(booking.status)} dot>
            {booking.status}
          </Badge>
        </div>

        {/* Customer & Registration Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl bg-white/[0.06] border border-white/12 p-4 text-xs">
          <div>
            <span className="text-white flex items-center gap-1">
              <User className="h-3.5 w-3.5" /> Customer
            </span>
            <p className="font-bold text-white mt-0.5">
              {booking.customerName}
            </p>
          </div>
          <div>
            <span className="text-white">Full Phone Number</span>
            <p className="font-mono font-bold text-white mt-0.5">
              <a
                href={`tel:${formatFullIndianMobile(booking.whatsappNumber).replace(/\s+/g, "")}`}
                className="hover:underline"
              >
                {formatFullIndianMobile(booking.whatsappNumber)}
              </a>
            </p>
          </div>
          <div>
            <span className="text-white flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" /> Registered At
            </span>
            <p className="font-semibold text-white mt-0.5">
              {formatDateTime(booking.createdAt)}
            </p>
          </div>
          <div>
            <span className="text-white flex items-center gap-1">
              <MessageCircle className="h-3.5 w-3.5" /> WhatsApp Consent
            </span>
            <p className="font-semibold text-white mt-0.5">
              {booking.whatsappConsent ? "Opted In" : "Not Opted In"}
            </p>
          </div>
          <div>
            <span className="text-white">MAC / Registration No.</span>
            <p className="font-mono font-bold text-white mt-0.5">
              {booking.registrationNumber || "Not recorded"}
            </p>
          </div>
          <div>
            <span className="text-white">KM Run / Odometer</span>
            <p className="font-mono font-bold text-white mt-0.5">
              {booking.kmRun !== undefined
                ? `${booking.kmRun.toLocaleString("en-IN")} km`
                : "Not recorded"}
            </p>
          </div>
          {booking.fuelType && (
            <div>
              <span className="text-white">Fuel Type</span>
              <p className="font-bold text-white mt-0.5">
                {booking.fuelType}
              </p>
            </div>
          )}
          {booking.estimatedDeliveryAt && (
            <div>
              <span className="text-white">Estimated Delivery Date &amp; Time</span>
              <p className="font-semibold text-white mt-0.5">
                {formatDateTime(booking.estimatedDeliveryAt)}
              </p>
            </div>
          )}
          {booking.nextRecommendedServiceDate && (
            <div>
              <span className="text-white">Next Recommended Service Date</span>
              <p className="font-semibold text-white mt-0.5">
                {booking.nextRecommendedServiceDate}
              </p>
            </div>
          )}
        </div>

        {booking.reportedComplaints && (
          <div className="rounded-xl bg-white/[0.06] border border-white/12 p-3.5">
            <p className="text-xs font-bold text-white">
              Customer Reported Complaints
            </p>
            <p className="text-xs text-white mt-1">
              {booking.reportedComplaints}
            </p>
          </div>
        )}

        {/* 6-Angle Job Card Photos */}
        {booking.vehiclePhotos && (
          <JobCardPhotosInput
            value={booking.vehiclePhotos}
            onChange={() => {}}
            readOnly
          />
        )}

        {/* Pre-existing Vehicle Damage / Condition Report */}
        <PreExistingDamageReport entries={booking.preExistingDamages} />

        {/* Requested Services & Notes */}
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-white">
            Requested Services
          </p>
          <div className="flex flex-wrap gap-1.5">
            {booking.servicesRequired.map((srv) => (
              <Badge key={srv} variant="navy" size="sm">
                {srv}
              </Badge>
            ))}
          </div>
        </div>

        {booking.notes && (
          <div className="rounded-xl bg-white/[0.06] border border-white/12 p-3.5">
            <p className="text-xs font-bold text-white">Customer Notes</p>
            <p className="text-xs text-white mt-1">{booking.notes}</p>
          </div>
        )}

        {/* Optional Estimates & Admin Remarks */}
        {(booking.estimatedCompletionTime ||
          typeof booking.estimatedCost === "number" ||
          booking.adminRemarks) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {booking.estimatedCompletionTime && (
              <div className="rounded-xl border border-white/12 p-3">
                <span className="text-white block">
                  Estimated Completion
                </span>
                <span className="font-bold text-white">
                  {booking.estimatedCompletionTime}
                </span>
              </div>
            )}
            {typeof booking.estimatedCost === "number" && (
              <div className="rounded-xl border border-white/12 p-3">
                <span className="text-white flex items-center gap-1">
                  <IndianRupee className="h-3 w-3" /> Estimated Cost
                </span>
                <span className="font-mono font-bold text-white">
                  {formatInr(booking.estimatedCost)}
                </span>
              </div>
            )}
            {booking.adminRemarks && (
              <div className="sm:col-span-2 rounded-xl bg-[#104E78]/5 border border-[#104E78]/20 p-3">
                <span className="font-bold text-white block">
                  Workshop Remarks
                </span>
                <span className="text-white">{booking.adminRemarks}</span>
              </div>
            )}
          </div>
        )}

        {/* Complete Status History */}
        <div className="space-y-2.5">
          <p className="text-xs font-bold uppercase tracking-wider text-white">
            Status History ({booking.statusHistory.length})
          </p>
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {[...booking.statusHistory].reverse().map((entry) => (
              <div
                key={entry.id}
                className="rounded-xl border border-white/12 p-3 text-xs flex items-start justify-between gap-3"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <CheckCircle2 className="h-4 w-4 text-white shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="font-bold text-white">{entry.status}</p>
                    {entry.remarks && (
                      <p className="text-white mt-0.5">{entry.remarks}</p>
                    )}
                    <p className="text-[11px] text-white mt-0.5">
                      By: {entry.updatedBy}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-[11px] text-white shrink-0">
                  {formatDateTime(entry.timestamp)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}
