"use client";

import React from "react";
import { CarFront, Clock, Droplets, User } from "lucide-react";
import { WashStatus } from "@shared/enums";
import type { WashRequest } from "@shared/types";
import {
  formatDateTime,
  formatFullIndianMobile,
  formatInr,
} from "@shared/utils/formatters";
import { Badge, Button, Modal, type BadgeVariant } from "@shared/components/ui";
import { PreExistingDamageReport } from "@shared/components/common/PreExistingDamageInput";

interface WashDetailModalProps {
  booking: WashRequest | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenUpdate: (booking: WashRequest) => void;
}

export function getWashStatusBadgeVariant(status: WashStatus): BadgeVariant {
  switch (status) {
    case WashStatus.COMPLETED:
    case WashStatus.DELIVERED:
      return "success";
    case WashStatus.WASHING_IN_PROGRESS:
      return "info";
    default:
      return "navy";
  }
}

export function WashDetailModal({
  booking,
  isOpen,
  onClose,
  onOpenUpdate,
}: WashDetailModalProps) {
  if (!booking) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Wash Details • ${booking.trackingCode}`}
      description="Customer and car wash booking summary."
      size="md"
      footer={
        <>
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => {
              onClose();
              onOpenUpdate(booking);
            }}
          >
            Update Status
          </Button>
        </>
      }
    >
      <div className="space-y-4 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#0E2E48] text-white p-4">
          <div className="space-y-1">
            <p className="font-mono text-lg font-bold">{booking.trackingCode}</p>
            <p className="text-xs text-white flex items-center gap-1.5">
              <CarFront className="h-3.5 w-3.5" />
              {booking.carModel}
            </p>
          </div>
          <Badge variant={getWashStatusBadgeVariant(booking.status)} dot>
            {booking.status}
          </Badge>
        </div>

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
            <span className="text-white">Mobile Number</span>
            <p className="font-mono font-bold text-white mt-0.5">
              <a href={`tel:${formatFullIndianMobile(booking.whatsappNumber).replace(/\s+/g, "")}`} className="hover:underline">{formatFullIndianMobile(booking.whatsappNumber)}</a>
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
          {booking.registrationNumber && (
            <div>
              <span className="text-white">Registration No.</span>
              <p className="font-mono font-bold text-white mt-0.5">
                {booking.registrationNumber}
              </p>
            </div>
          )}
          {booking.kmRun !== undefined && (
            <div>
              <span className="text-white">KM Run</span>
              <p className="font-mono font-bold text-white mt-0.5">
                {booking.kmRun.toLocaleString("en-IN")} km
              </p>
            </div>
          )}
          <div>
            <span className="text-white flex items-center gap-1">
              <Droplets className="h-3.5 w-3.5" /> Wash Package
            </span>
            <p className="font-bold text-white mt-0.5">
              {booking.washPackage}
              {typeof booking.estimatedCost === "number" && (
                <span className="ml-2 font-mono text-white/90">
                  ({formatInr(booking.estimatedCost)})
                </span>
              )}
            </p>
          </div>
          <div>
            <span className="text-white flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" /> Booking Date
            </span>
            <p className="font-semibold text-white mt-0.5">
              {formatDateTime(booking.createdAt)}
            </p>
          </div>
        </div>

        <PreExistingDamageReport entries={booking.preExistingDamages} />

        {booking.notes && (
          <div className="rounded-xl bg-white/[0.06] border border-white/12 p-3.5">
            <p className="text-xs font-bold text-white">Customer Notes</p>
            <p className="text-xs text-white mt-1">{booking.notes}</p>
          </div>
        )}

        {booking.adminRemarks && (
          <div className="rounded-xl bg-[#104E78]/5 border border-[#104E78]/20 p-3.5">
            <p className="text-xs font-bold text-white">Admin Remarks</p>
            <p className="text-xs text-white mt-1">
              {booking.adminRemarks}
            </p>
          </div>
        )}
      </div>
    </Modal>
  );
}
