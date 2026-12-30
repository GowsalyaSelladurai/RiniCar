"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  Package,
  Phone,
  Star,
  User,
} from "lucide-react";
import { NotificationType } from "@shared/enums";
import type {
  AdminNotification,
  Enquiry,
  ServiceFeedback,
  ServiceRequest,
  ThirdPartyOrder,
  WashRequest,
} from "@shared/types";
import {
  formatDateTime,
  formatFullIndianMobile,
  formatInr,
} from "@shared/utils/formatters";
import { buildVehicleProfiles } from "@shared/utils/vehicleProfiles";
import { useAppStore } from "@shared/context/AppStoreContext";
import { useAdminAuth } from "@portals/admin/context/AdminAuthContext";
import { Badge, Button, Modal } from "@shared/components/ui";
import {
  WhatsAppPreviewModal,
  type WhatsAppPreviewPayload,
} from "@shared/components/common/WhatsAppPreviewModal";
import { ServiceDetailModal } from "@portals/admin/features/services/ServiceDetailModal";
import { ServiceUpdateModal } from "@portals/admin/features/services/ServiceUpdateModal";
import { ServiceInvoiceModal } from "@shared/components/invoice/ServiceInvoiceModal";
import { WashDetailModal } from "@portals/admin/features/washes/WashDetailModal";
import { WashUpdateModal } from "@portals/admin/features/washes/WashUpdateModal";
import { EnquiryDetailModal } from "@portals/admin/features/enquiries/EnquiryDetailModal";
import { VehicleProfileModal } from "@portals/admin/features/all-cars/VehicleProfileModal";

interface NotificationTargetModalProps {
  notification: AdminNotification | null;
  onClose: () => void;
}

type ResolvedTarget =
  | { kind: "SERVICE"; record: ServiceRequest }
  | { kind: "WASH"; record: WashRequest }
  | { kind: "ENQUIRY"; record: Enquiry }
  | { kind: "THIRD_PARTY_ORDER"; record: ThirdPartyOrder }
  | {
      kind: "FEEDBACK";
      record: ServiceFeedback;
      linkedService?: ServiceRequest;
    }
  | { kind: "BILLING"; profileId: string }
  | { kind: "NOT_FOUND" };

export function NotificationTargetModal({
  notification,
  onClose,
}: NotificationTargetModalProps) {
  const { isSuperAdmin } = useAdminAuth();
  const {
    serviceRequests,
    washRequests,
    enquiries,
    thirdPartyOrders,
    serviceFeedbacks,
  } = useAppStore();

  const [updateServiceTarget, setUpdateServiceTarget] =
    useState<ServiceRequest | null>(null);
  const [invoiceTarget, setInvoiceTarget] = useState<ServiceRequest | null>(
    null
  );
  const [updateWashTarget, setUpdateWashTarget] = useState<WashRequest | null>(
    null
  );
  const [waPreview, setWaPreview] = useState<WhatsAppPreviewPayload | null>(
    null
  );

  const profiles = useMemo(
    () => buildVehicleProfiles(serviceRequests, washRequests),
    [serviceRequests, washRequests]
  );

  const resolved: ResolvedTarget | null = useMemo(() => {
    if (!notification) return null;

    const rType = notification.recordType;
    const nType = notification.type;

    // 1. Billing / Invoice Update -> Vehicle Profile
    if (
      rType === "BILLING_SERVICE" ||
      rType === "BILLING_WASH" ||
      nType === NotificationType.BILLING_UPDATE
    ) {
      const matchedProfile = profiles.find((p) => {
        if (rType === "BILLING_WASH") {
          return p.washes.some(
            (w) =>
              (notification.recordId && w.id === notification.recordId) ||
              (notification.trackingCode &&
                w.trackingCode === notification.trackingCode)
          );
        }
        return (
          p.services.some(
            (s) =>
              (notification.recordId && s.id === notification.recordId) ||
              (notification.trackingCode &&
                s.trackingCode === notification.trackingCode)
          ) ||
          p.washes.some(
            (w) =>
              (notification.recordId && w.id === notification.recordId) ||
              (notification.trackingCode &&
                w.trackingCode === notification.trackingCode)
          )
        );
      });
      return matchedProfile
        ? { kind: "BILLING", profileId: matchedProfile.id }
        : { kind: "NOT_FOUND" };
    }

    // 2. Service / Walk-in Service
    if (
      rType === "SERVICE" ||
      nType === NotificationType.SERVICE_BOOKING ||
      nType === NotificationType.WALK_IN_SERVICE
    ) {
      const match = serviceRequests.find(
        (s) =>
          (notification.recordId && s.id === notification.recordId) ||
          (notification.trackingCode &&
            s.trackingCode === notification.trackingCode)
      );
      return match ? { kind: "SERVICE", record: match } : { kind: "NOT_FOUND" };
    }

    // 3. Wash / Walk-in Wash
    if (
      rType === "WASH" ||
      nType === NotificationType.WASH_BOOKING ||
      nType === NotificationType.WALK_IN_WASH
    ) {
      const match = washRequests.find(
        (w) =>
          (notification.recordId && w.id === notification.recordId) ||
          (notification.trackingCode &&
            w.trackingCode === notification.trackingCode)
      );
      return match ? { kind: "WASH", record: match } : { kind: "NOT_FOUND" };
    }

    // 4. Customer Enquiry
    if (
      rType === "ENQUIRY" ||
      nType === NotificationType.CAR_ENQUIRY ||
      nType === NotificationType.PART_ENQUIRY ||
      nType === NotificationType.GENERAL_ENQUIRY
    ) {
      const derivedEnquiryId = notification.id.replace(/^notif-/, "");
      const match = enquiries.find(
        (e) =>
          (notification.recordId && e.id === notification.recordId) ||
          e.id.toLowerCase() === derivedEnquiryId.toLowerCase()
      );
      return match ? { kind: "ENQUIRY", record: match } : { kind: "NOT_FOUND" };
    }

    // 5. Third-party spare order
    if (
      rType === "THIRD_PARTY_ORDER" ||
      nType === NotificationType.THIRD_PARTY_ORDER
    ) {
      const match = thirdPartyOrders.find(
        (o) =>
          (notification.recordId && o.id === notification.recordId) ||
          (notification.trackingCode &&
            o.orderCode === notification.trackingCode)
      );
      return match
        ? { kind: "THIRD_PARTY_ORDER", record: match }
        : { kind: "NOT_FOUND" };
    }

    // 6. Feedback
    if (rType === "FEEDBACK" || nType === NotificationType.FEEDBACK) {
      const match = serviceFeedbacks.find(
        (f) =>
          (notification.recordId && f.id === notification.recordId) ||
          (notification.trackingCode &&
            f.trackingCode === notification.trackingCode)
      );
      if (!match) return { kind: "NOT_FOUND" };
      const linkedService = serviceRequests.find(
        (s) => s.trackingCode === match.trackingCode
      );
      return { kind: "FEEDBACK", record: match, linkedService };
    }

    return { kind: "NOT_FOUND" };
  }, [
    notification,
    profiles,
    serviceRequests,
    washRequests,
    enquiries,
    thirdPartyOrders,
    serviceFeedbacks,
  ]);

  const billingProfile = useMemo(() => {
    if (resolved?.kind !== "BILLING") return null;
    return profiles.find((p) => p.id === resolved.profileId) ?? null;
  }, [resolved, profiles]);

  return (
    <>
      {/* Service Detail */}
      <ServiceDetailModal
        booking={resolved?.kind === "SERVICE" ? resolved.record : null}
        isOpen={Boolean(notification) && resolved?.kind === "SERVICE"}
        onClose={onClose}
        onOpenUpdate={(b) => {
          onClose();
          setUpdateServiceTarget(b);
        }}
        onOpenInvoice={(b) => {
          onClose();
          setInvoiceTarget(b);
        }}
      />

      {/* Wash Detail */}
      <WashDetailModal
        booking={resolved?.kind === "WASH" ? resolved.record : null}
        isOpen={Boolean(notification) && resolved?.kind === "WASH"}
        onClose={onClose}
        onOpenUpdate={(b) => {
          onClose();
          setUpdateWashTarget(b);
        }}
      />

      {/* Enquiry Detail */}
      <EnquiryDetailModal
        enquiry={resolved?.kind === "ENQUIRY" ? resolved.record : null}
        isOpen={Boolean(notification) && resolved?.kind === "ENQUIRY"}
        onClose={onClose}
      />

      {/* Billing / Vehicle Profile */}
      <VehicleProfileModal
        profile={billingProfile}
        isOpen={Boolean(notification) && resolved?.kind === "BILLING"}
        onClose={onClose}
      />

      {/* Third-Party Spare Order Detail */}
      <Modal
        isOpen={
          Boolean(notification) && resolved?.kind === "THIRD_PARTY_ORDER"
        }
        onClose={onClose}
        title={
          resolved?.kind === "THIRD_PARTY_ORDER"
            ? `Third-Party Spare Order • ${resolved.record.orderCode}`
            : "Spare Order Detail"
        }
        description="Exact third-party spare part order details."
        size="md"
        footer={
          <Button type="button" variant="primary" size="sm" onClick={onClose}>
            Return to Notifications
          </Button>
        }
      >
        {resolved?.kind === "THIRD_PARTY_ORDER" && (
          <div className="space-y-4 text-xs">
            <div className="rounded-2xl bg-[#0E2E48] p-4 flex items-center justify-between gap-2">
              <div>
                <p className="font-mono text-base font-bold text-white">
                  {resolved.record.orderCode}
                </p>
                <p className="text-white/90 flex items-center gap-1.5 mt-0.5">
                  <Package className="h-3.5 w-3.5" />
                  {resolved.record.partName}
                </p>
              </div>
              <Badge variant="info" dot>
                {resolved.record.status}
              </Badge>
            </div>

            <div className="rounded-xl bg-white/[0.06] border border-white/15 p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <span className="text-white/75 block">Customer</span>
                <p className="font-bold text-white">
                  {resolved.record.customerName || "Workshop Stock"}
                </p>
              </div>
              {resolved.record.whatsappNumber && (
                <div>
                  <span className="text-white/75 block">Mobile Number</span>
                  <a
                    href={`tel:${formatFullIndianMobile(resolved.record.whatsappNumber).replace(/\s+/g, "")}`}
                    className="font-mono font-bold text-white hover:underline inline-flex items-center gap-1"
                  >
                    <Phone className="h-3 w-3" />
                    {formatFullIndianMobile(resolved.record.whatsappNumber)}
                  </a>
                </div>
              )}
              <div>
                <span className="text-white/75 block">Supplier</span>
                <p className="font-semibold text-white">
                  {resolved.record.supplierName}
                </p>
              </div>
              {resolved.record.linkedTrackingCode && (
                <div>
                  <span className="text-white/75 block">Linked Service</span>
                  <p className="font-mono font-bold text-white">
                    {resolved.record.linkedTrackingCode}
                  </p>
                </div>
              )}
              {isSuperAdmin && (
                <>
                  <div>
                    <span className="text-white/75 block">
                      Product Price (Admin)
                    </span>
                    <p className="font-mono font-semibold text-white">
                      {formatInr(resolved.record.productPrice)}
                    </p>
                  </div>
                  <div>
                    <span className="text-white/75 block">
                      Transport Cost (Admin)
                    </span>
                    <p className="font-mono font-semibold text-white">
                      {formatInr(resolved.record.transportCost)}
                    </p>
                  </div>
                </>
              )}
              <div className="sm:col-span-2 pt-2 border-t border-white/12 flex items-center justify-between">
                <span className="font-bold text-white">
                  Customer Selling Total
                </span>
                <span className="font-mono text-sm font-extrabold text-white">
                  {formatInr(resolved.record.totalPrice)}
                </span>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Feedback Detail */}
      <Modal
        isOpen={Boolean(notification) && resolved?.kind === "FEEDBACK"}
        onClose={onClose}
        title={
          resolved?.kind === "FEEDBACK"
            ? `Service Feedback • ${resolved.record.trackingCode}`
            : "Feedback Detail"
        }
        description="Customer feedback linked to exact service record."
        size="md"
        footer={
          <Button type="button" variant="primary" size="sm" onClick={onClose}>
            Return to Notifications
          </Button>
        }
      >
        {resolved?.kind === "FEEDBACK" && (
          <div className="space-y-4 text-xs">
            <div className="rounded-xl bg-white/[0.06] border border-white/15 p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <span className="text-white/75 flex items-center gap-1">
                  <User className="h-3.5 w-3.5" /> Customer
                </span>
                <p className="font-bold text-white mt-0.5">
                  {resolved.record.customerName}
                </p>
              </div>
              {resolved.linkedService && (
                <div>
                  <span className="text-white/75 block">Mobile Number</span>
                  <a
                    href={`tel:${formatFullIndianMobile(resolved.linkedService.whatsappNumber).replace(/\s+/g, "")}`}
                    className="font-mono font-bold text-white hover:underline inline-flex items-center gap-1 mt-0.5"
                  >
                    <Phone className="h-3 w-3" />
                    {formatFullIndianMobile(
                      resolved.linkedService.whatsappNumber
                    )}
                  </a>
                </div>
              )}
              <div>
                <span className="text-white/75 block">Vehicle</span>
                <p className="font-semibold text-white mt-0.5">
                  {resolved.record.carModel}
                </p>
              </div>
              {resolved.linkedService?.registrationNumber && (
                <div>
                  <span className="text-white/75 block">Registration No.</span>
                  <p className="font-mono font-bold text-white mt-0.5">
                    {resolved.linkedService.registrationNumber}
                  </p>
                </div>
              )}
              <div>
                <span className="text-white/75 block">Rating</span>
                <p className="font-bold text-white flex items-center gap-1 mt-0.5">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {resolved.record.rating} / 5
                </p>
              </div>
              <div>
                <span className="text-white/75 block">Submitted At</span>
                <p className="font-mono text-white mt-0.5">
                  {formatDateTime(resolved.record.submittedAt)}
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-white/[0.06] border border-white/15 p-4">
              <span className="text-white/75 block font-bold mb-1">
                Customer Comment
              </span>
              <p className="text-white text-sm leading-relaxed">
                {resolved.record.comment}
              </p>
            </div>
          </div>
        )}
      </Modal>

      {/* Missing / Deleted Record */}
      <Modal
        isOpen={Boolean(notification) && resolved?.kind === "NOT_FOUND"}
        onClose={onClose}
        title="Record not found"
        description="The linked record is no longer available."
        size="sm"
        footer={
          <Button type="button" variant="primary" size="sm" onClick={onClose}>
            Return to Notifications
          </Button>
        }
      >
        <div className="flex items-start gap-3 text-xs text-white">
          <AlertCircle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold">
              Record not found for this notification.
            </p>
            <p className="text-white/80">
              It may have been deleted from LocalStorage. No unrelated customer
              record was opened.
            </p>
          </div>
        </div>
      </Modal>

      {/* Follow-up Modals */}
      <ServiceUpdateModal
        booking={updateServiceTarget}
        isOpen={Boolean(updateServiceTarget)}
        onClose={() => setUpdateServiceTarget(null)}
        onStatusUpdatedWithWhatsApp={(payload) => setWaPreview(payload)}
      />

      <ServiceInvoiceModal
        booking={invoiceTarget}
        isOpen={Boolean(invoiceTarget)}
        onClose={() => setInvoiceTarget(null)}
      />

      <WashUpdateModal
        booking={updateWashTarget}
        isOpen={Boolean(updateWashTarget)}
        onClose={() => setUpdateWashTarget(null)}
      />

      <WhatsAppPreviewModal
        payload={waPreview}
        isOpen={Boolean(waPreview)}
        onClose={() => setWaPreview(null)}
      />
    </>
  );
}
