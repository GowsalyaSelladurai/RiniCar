"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CarFront,
  Clock,
  Droplets,
  FileText,
  IndianRupee,
  MessageSquareText,
  ShieldCheck,
  Star,
  User,
  Wrench,
} from "lucide-react";
import { ServiceStatus, WashStatus } from "@shared/enums";
import type {
  CustomerThirdPartyOrderView,
  ServiceRequest,
  WashRequest,
} from "@shared/types";
import { useAppStore } from "@shared/context/AppStoreContext";
import {
  formatDateTime,
  formatInr,
  maskCustomerName,
  maskMobileNumber,
} from "@shared/utils/formatters";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  type BadgeVariant,
} from "@shared/components/ui";
import { PageTransition } from "@shared/components/motion/MotionPrimitives";
import { TrackStatusTimeline } from "./TrackStatusTimeline";
import { ServiceInvoiceModal } from "@shared/components/invoice/ServiceInvoiceModal";
import { PreExistingDamageReport } from "@shared/components/common/PreExistingDamageInput";
import {
  WhatsAppPreviewModal,
  type WhatsAppPreviewPayload,
} from "@shared/components/common/WhatsAppPreviewModal";

type TrackResultCardProps =
  | {
      module: "SERVICE";
      record: ServiceRequest;
    }
  | {
      module: "WASH";
      record: WashRequest;
    };

function getStatusBadgeVariant(
  status: ServiceStatus | WashStatus
): BadgeVariant {
  switch (status) {
    case ServiceStatus.COMPLETED:
    case WashStatus.COMPLETED:
    case WashStatus.DELIVERED:
      return "success";
    case ServiceStatus.READY_FOR_DELIVERY:
    case ServiceStatus.IN_PROGRESS:
    case WashStatus.WASHING_IN_PROGRESS:
      return "info";
    case ServiceStatus.ON_HOLD:
      return "warning";
    case ServiceStatus.CANCELLED:
      return "danger";
    default:
      return "navy";
  }
}

export function TrackResultCard(props: TrackResultCardProps) {
  const { module, record } = props;
  const { thirdPartyOrders } = useAppStore();
  const [invoiceOpen, setInvoiceOpen] = useState(false);
  const [waPayload, setWaPayload] = useState<WhatsAppPreviewPayload | null>(
    null
  );
  const isDemo = record.id.includes("demo");

  // Customer presentation model: expose ONLY final totalPrice (never productPrice or transportCost)
  const linkedCustomerOrders: CustomerThirdPartyOrderView[] =
    module === "SERVICE"
      ? thirdPartyOrders
          .filter((o) => o.linkedTrackingCode === record.trackingCode)
          .map((o) => ({
            orderCode: o.orderCode,
            partName: o.partName,
            totalPrice: o.totalPrice,
            status: o.status,
            updatedAt: o.updatedAt,
          }))
      : [];

  return (
    <PageTransition>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Status Summary & Privacy-Masked Details */}
        <div className="lg:col-span-5 space-y-5">
          <Card variant="navy" padding="lg">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="flex items-center gap-2">
                <div className="h-9 w-9 rounded-xl bg-[#14405F] flex items-center justify-center text-white">
                  {module === "SERVICE" ? (
                    <Wrench className="h-4 w-4" />
                  ) : (
                    <Droplets className="h-4 w-4" />
                  )}
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-white">
                    {module === "SERVICE" ? "Car Service" : "Car Wash"}
                  </p>
                  <p className="font-mono text-base font-bold text-white">
                    {record.trackingCode}
                  </p>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1.5">
                <Badge variant={getStatusBadgeVariant(record.status)} dot>
                  {record.status}
                </Badge>
                {isDemo && (
                  <Badge
                    variant="silver"
                    size="sm"
                    className="bg-[#14405F] text-white border-[#879EAF]/30"
                  >
                    DEMO RECORD
                  </Badge>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-[#14405F] space-y-3 text-sm">
              <div className="flex items-center gap-2.5 text-white">
                <CarFront className="h-4 w-4 text-white shrink-0" />
                <span className="font-semibold">{record.carModel}</span>
              </div>
              <div className="flex items-center gap-2.5 text-white text-xs">
                <User className="h-4 w-4 shrink-0" />
                <span>
                  {maskCustomerName(record.customerName)} •{" "}
                  <span className="font-mono">
                    {maskMobileNumber(record.whatsappNumber)}
                  </span>
                </span>
              </div>
              <div className="flex items-center gap-2.5 text-white text-xs">
                <Clock className="h-4 w-4 shrink-0" />
                <span>Registered: {formatDateTime(record.createdAt)}</span>
              </div>
              {(record.registrationNumber ||
                record.kmRun !== undefined ||
                record.fuelType) && (
                <div className="pt-2 border-t border-white/15 grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                  {record.fuelType && (
                    <div>
                      <span className="text-white/80 block">Fuel Type</span>
                      <span className="font-bold text-white">
                        {record.fuelType}
                      </span>
                    </div>
                  )}
                  {record.registrationNumber && (
                    <div>
                      <span className="text-white/80 block">
                        MAC / Reg. No.
                      </span>
                      <span className="font-mono font-bold text-white">
                        {record.registrationNumber}
                      </span>
                    </div>
                  )}
                  {record.kmRun !== undefined && (
                    <div>
                      <span className="text-white/80 block">KM Run</span>
                      <span className="font-mono font-bold text-white">
                        {record.kmRun.toLocaleString("en-IN")} km
                      </span>
                    </div>
                  )}
                </div>
              )}
              {module === "WASH" && (
                <div className="text-xs text-white">
                  Wash Package: <strong>{record.washPackage}</strong>
                </div>
              )}
              {module === "SERVICE" && record.estimatedDeliveryAt && (
                <div className="text-xs text-white">
                  Est. Delivery:{" "}
                  <strong>{formatDateTime(record.estimatedDeliveryAt)}</strong>
                </div>
              )}
              {module === "SERVICE" && (
                <div className="pt-2 flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setInvoiceOpen(true)}
                    leftIcon={<FileText className="h-3.5 w-3.5" />}
                  >
                    View / Download Invoice
                  </Button>
                  {record.feedbackToken && (
                    <Link
                      href={`/feedback?token=${record.feedbackToken}&code=${record.trackingCode}`}
                    >
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        leftIcon={<Star className="h-3.5 w-3.5" />}
                      >
                        Share Feedback
                      </Button>
                    </Link>
                  )}
                </div>
              )}
            </div>
          </Card>

          <PreExistingDamageReport entries={record.preExistingDamages} />

          {linkedCustomerOrders.length > 0 && (
            <Card variant="default" padding="md">
              <CardHeader>
                <CardTitle className="text-base text-white">
                  Ordered Spare Parts
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5 text-xs">
                {linkedCustomerOrders.map((o) => (
                  <div
                    key={o.orderCode}
                    className="rounded-xl bg-white/[0.06] border border-white/15 p-3 flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="font-semibold text-white">{o.partName}</p>
                      <p className="font-mono text-white/80">
                        {o.orderCode} • {o.status}
                      </p>
                    </div>
                    <span className="font-mono font-bold text-white">
                      {formatInr(o.totalPrice)}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          <Card variant="default" padding="md">
            <CardHeader>
              <CardTitle className="text-base text-white">
                {module === "SERVICE" ? "Requested Services" : "Wash Package"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {module === "SERVICE" ? (
                <div className="flex flex-wrap gap-1.5">
                  {record.servicesRequired.map((srv) => (
                    <Badge key={srv} variant="navy" size="sm">
                      {srv}
                    </Badge>
                  ))}
                </div>
              ) : (
                <Badge variant="info" size="md">
                  {record.washPackage}
                </Badge>
              )}

              {module === "SERVICE" && record.estimatedCompletionTime && (
                <div className="rounded-xl bg-white/[0.06] border border-white/12 p-3 flex items-center justify-between text-xs">
                  <span className="text-white font-medium">
                    Estimated Completion
                  </span>
                  <span className="font-bold text-white">
                    {record.estimatedCompletionTime}
                  </span>
                </div>
              )}

              {module === "SERVICE" &&
                typeof record.estimatedCost === "number" && (
                  <div className="rounded-xl bg-white/[0.06] border border-white/12 p-3 flex items-center justify-between text-xs">
                    <span className="text-white font-medium inline-flex items-center gap-1">
                      <IndianRupee className="h-3.5 w-3.5" />
                      Estimated Cost
                    </span>
                    <span className="font-mono font-bold text-white">
                      {formatInr(record.estimatedCost)}
                    </span>
                  </div>
                )}

              {record.adminRemarks && (
                <div className="rounded-xl bg-[#104E78]/5 border border-[#104E78]/20 p-3.5 space-y-1">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white">
                    <MessageSquareText className="h-3.5 w-3.5 text-white" />
                    Workshop Remarks
                  </span>
                  <p className="text-xs text-white leading-relaxed">
                    {record.adminRemarks}
                  </p>
                </div>
              )}

              <div className="flex items-start gap-2 text-[11px] text-white pt-1">
                <ShieldCheck className="h-3.5 w-3.5 text-white shrink-0 mt-0.5" />
                <span>
                  Customer name and mobile number are masked for privacy.
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: Status Timeline */}
        <div className="lg:col-span-7">
          <Card variant="metallic" padding="lg">
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-xl text-white">
                  Live Status Timeline
                </CardTitle>
                <span className="text-xs text-white">
                  Updated: {formatDateTime(record.updatedAt)}
                </span>
              </div>
            </CardHeader>
            <CardContent>
              <TrackStatusTimeline
                module={module}
                currentStatus={record.status}
                statusHistory={record.statusHistory}
              />
            </CardContent>
          </Card>
        </div>
      </div>

      {module === "SERVICE" && (
        <>
          <ServiceInvoiceModal
            booking={record}
            isOpen={invoiceOpen}
            onClose={() => setInvoiceOpen(false)}
            onOpenWhatsApp={(payload) => setWaPayload(payload)}
          />
          <WhatsAppPreviewModal
            isOpen={Boolean(waPayload)}
            onClose={() => setWaPayload(null)}
            payload={waPayload}
          />
        </>
      )}
    </PageTransition>
  );
}
