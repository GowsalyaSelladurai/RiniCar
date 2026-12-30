"use client";

import React from "react";
import { Droplets, Printer } from "lucide-react";
import { BRAND_INFO } from "@shared/constants/brand";
import type { WashRequest } from "@shared/types";
import { formatDateTime, formatInr } from "@shared/utils/formatters";
import { Badge, Button, Modal } from "@shared/components/ui";
import { PreExistingDamageReport } from "@shared/components/common/PreExistingDamageInput";

interface WashInvoiceModalProps {
  booking: WashRequest | null;
  isOpen: boolean;
  onClose: () => void;
}

export function WashInvoiceModal({
  booking,
  isOpen,
  onClose,
}: WashInvoiceModalProps) {
  if (!booking) return null;

  const billing = booking.billing;
  const items = billing?.items ?? [
    {
      id: "base",
      name: booking.washPackage,
      rate: booking.estimatedCost ?? 0,
    },
  ];
  const discount = billing?.discount ?? 0;
  const subtotal = items.reduce((sum, item) => sum + item.rate, 0);
  const grandTotal = billing
    ? billing.grandTotal
    : Math.max(0, subtotal - discount);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Wash Invoice • ${booking.trackingCode}`}
      description="Customer-facing car wash bill preview & printable PDF."
      size="lg"
      footer={
        <div className="flex flex-wrap items-center justify-end gap-2.5 w-full print:hidden">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => window.print()}
            leftIcon={<Printer className="h-4 w-4" />}
          >
            Print / Download PDF
          </Button>
        </div>
      }
    >
      <div
        id="rini-printable-wash-invoice"
        className="space-y-5 text-sm text-white print:text-black"
      >
        <div className="flex flex-wrap items-start justify-between gap-4 rounded-2xl bg-[#0E2E48] border border-white/15 p-4">
          <div>
            <div className="flex items-center gap-2">
              <Droplets className="h-5 w-5 text-white" />
              <h3 className="font-display text-lg font-extrabold text-white">
                {BRAND_INFO.name}
              </h3>
            </div>
            <p className="text-xs text-white mt-1">{BRAND_INFO.tagline}</p>
            <p className="text-xs text-white">{BRAND_INFO.address}</p>
          </div>
          <div className="text-right space-y-1">
            <Badge variant="info" size="sm">
              WASH INVOICE (DEMO)
            </Badge>
            <p className="font-mono text-sm font-bold text-white">
              {booking.trackingCode}
            </p>
            <p className="text-xs text-white">
              Date: {formatDateTime(booking.updatedAt)}
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-white/[0.06] border border-white/15 p-4 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <span className="text-white/80 block">Customer</span>
            <span className="font-semibold text-white">
              {booking.customerName}
            </span>
          </div>
          <div>
            <span className="text-white/80 block">Vehicle</span>
            <span className="font-semibold text-white">{booking.carModel}</span>
          </div>
          <div>
            <span className="text-white/80 block">Fuel Type</span>
            <span className="font-semibold text-white">
              {booking.fuelType || "Not recorded"}
            </span>
          </div>
          <div>
            <span className="text-white/80 block">Registration No.</span>
            <span className="font-mono font-semibold text-white">
              {booking.registrationNumber || "Not recorded"}
            </span>
          </div>
          <div>
            <span className="text-white/80 block">Wash Package</span>
            <span className="font-semibold text-white">
              {billing?.washPackage ?? booking.washPackage}
            </span>
          </div>
          <div>
            <span className="text-white/80 block">Status</span>
            <span className="font-semibold text-white">{booking.status}</span>
          </div>
        </div>

        <PreExistingDamageReport entries={booking.preExistingDamages} />

        <div className="rounded-xl bg-white/[0.06] border border-white/15 p-4 space-y-3">
          <h4 className="font-display text-xs font-bold uppercase tracking-wider text-white">
            Wash Billing Details
          </h4>
          <div className="divide-y divide-white/12 text-sm">
            {items.map((item) => (
              <div
                key={item.id}
                className="py-2.5 flex items-center justify-between gap-4"
              >
                <span className="text-white">{item.name}</span>
                <span className="font-mono font-semibold text-white">
                  {formatInr(item.rate)}
                </span>
              </div>
            ))}
            {discount > 0 && (
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-white">Discount</span>
                <span className="font-mono font-semibold text-white">
                  -{formatInr(discount)}
                </span>
              </div>
            )}
            <div className="pt-3 flex items-center justify-between gap-4 text-base font-extrabold border-t border-white/25">
              <span className="text-white">Grand Total</span>
              <span className="font-mono text-lg text-white">
                {formatInr(grandTotal)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
