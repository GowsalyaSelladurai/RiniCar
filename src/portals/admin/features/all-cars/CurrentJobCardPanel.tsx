"use client";

import React, { useState } from "react";
import {
  CheckCheck,
  CheckCircle2,
  Clock,
  Plus,
  PlusCircle,
  Save,
  Trash2,
  Truck,
  Wrench,
} from "lucide-react";
import { ServiceStatus } from "@shared/enums";
import type {
  ServiceItemPartUsed,
  ServiceItemStatus,
  ServiceRequest,
  ServiceTaskItem,
} from "@shared/types";
import { formatDateTime, formatInr } from "@shared/utils/formatters";
import { getNormalizedServiceItems } from "@shared/utils/vehicleProfiles";
import { useAdminAuth } from "@portals/admin/context/AdminAuthContext";
import { useAppStore } from "@shared/context/AppStoreContext";
import {
  Badge,
  Button,
  Input,
  Select,
  Textarea,
  useToast,
} from "@shared/components/ui";
import {
  WhatsAppPreviewModal,
  type WhatsAppPreviewPayload,
} from "@shared/components/common/WhatsAppPreviewModal";
import { getServiceStatusBadgeVariant } from "@portals/admin/features/services/ServiceDetailModal";

const ITEM_STATUS_OPTIONS = [
  { label: "Pending", value: "Pending" },
  { label: "In Progress", value: "In Progress" },
  { label: "Completed", value: "Completed" },
];

interface CurrentJobCardPanelProps {
  jobCard: ServiceRequest | null;
  onStartNewVisit: () => void;
}

function ServiceTaskRow({
  trackingCode,
  item,
  disabled,
  onReadyPreview,
}: {
  trackingCode: string;
  item: ServiceTaskItem;
  disabled: boolean;
  onReadyPreview: (msg: string) => void;
}) {
  const { session } = useAdminAuth();
  const { updateJobCardServiceItem } = useAppStore();
  const { showToast } = useToast();

  const [status, setStatus] = useState<ServiceItemStatus>(item.status);
  const [workNotes, setWorkNotes] = useState(item.workNotes ?? "");
  const [quantity, setQuantity] = useState(String(item.quantity ?? 1));
  const [unit, setUnit] = useState(item.unit ?? "Job");
  const [cost, setCost] = useState(String(item.cost ?? 0));
  const [partsUsed, setPartsUsed] = useState<ServiceItemPartUsed[]>(
    item.partsUsed ?? []
  );

  const handleSaveItem = () => {
    if (!session) return;
    const res = updateJobCardServiceItem({
      trackingCode,
      itemId: item.id,
      adminName: session.user.fullName,
      adminRole: session.user.role,
      updates: {
        status,
        workNotes: workNotes.trim() || undefined,
        quantity: Math.max(1, Number(quantity) || 1),
        unit: unit.trim() || "Job",
        cost: Math.max(0, Number(cost) || 0),
        partsUsed,
      },
    });
    if (!res.ok) {
      showToast({
        type: "error",
        title: "Update Failed",
        description: res.error ?? "Unable to update service item.",
      });
      return;
    }
    showToast({
      type: "success",
      title: "Service Item Saved",
      description: `${item.name} updated to ${status}.`,
    });
    if (res.readyForDeliveryPreview) {
      onReadyPreview(res.readyForDeliveryPreview);
    }
  };

  return (
    <div className="rounded-2xl bg-white/[0.05] border border-white/15 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-sm font-bold text-white flex items-center gap-2">
            <Wrench className="h-3.5 w-3.5 shrink-0" />
            <span>{item.name}</span>
          </p>
          {item.completedAt && (
            <p className="text-[11px] text-white/75 flex items-center gap-1 mt-0.5">
              <Clock className="h-3 w-3" />
              Completed: {formatDateTime(item.completedAt)}
            </p>
          )}
        </div>
        <Badge
          variant={
            item.status === "Completed"
              ? "success"
              : item.status === "In Progress"
                ? "info"
                : "silver"
          }
          dot
          size="sm"
        >
          Service: {item.status}
        </Badge>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <Select
          label="Service Status"
          options={ITEM_STATUS_OPTIONS}
          value={status}
          disabled={disabled}
          onChange={(e) => setStatus(e.target.value as ServiceItemStatus)}
        />
        <Input
          label="Qty"
          type="number"
          min={1}
          disabled={disabled}
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
        />
        <Input
          label="Unit"
          placeholder="Job / Ltr / Nos"
          disabled={disabled}
          value={unit}
          onChange={(e) => setUnit(e.target.value)}
        />
        <Input
          label="Cost (₹)"
          type="number"
          min={0}
          disabled={disabled}
          value={cost}
          onChange={(e) => setCost(e.target.value)}
        />
      </div>

      <Textarea
        label="Work Notes"
        rows={2}
        disabled={disabled}
        placeholder="Technician observations, parts replaced, torque/fluid notes..."
        value={workNotes}
        onChange={(e) => setWorkNotes(e.target.value)}
      />

      {/* Parts Used */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-white/85">
            Parts Used ({partsUsed.length})
          </span>
          {!disabled && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              leftIcon={<Plus className="h-3 w-3" />}
              onClick={() =>
                setPartsUsed((prev) => [
                  ...prev,
                  { name: "", quantity: 1, cost: 0 },
                ])
              }
            >
              Add Part Used
            </Button>
          )}
        </div>

        {partsUsed.map((part, idx) => (
          <div
            key={`${item.id}-part-${idx}`}
            className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center rounded-xl bg-[#090E14]/60 border border-white/12 p-2"
          >
            <div className="sm:col-span-6 min-w-0">
              <Input
                placeholder="Part name"
                disabled={disabled}
                value={part.name}
                onChange={(e) =>
                  setPartsUsed((prev) =>
                    prev.map((p, i) =>
                      i === idx ? { ...p, name: e.target.value } : p
                    )
                  )
                }
              />
            </div>
            <div className="sm:col-span-2 min-w-0">
              <Input
                type="number"
                min={1}
                placeholder="Qty"
                disabled={disabled}
                value={String(part.quantity)}
                onChange={(e) =>
                  setPartsUsed((prev) =>
                    prev.map((p, i) =>
                      i === idx
                        ? {
                            ...p,
                            quantity: Math.max(1, Number(e.target.value) || 1),
                          }
                        : p
                    )
                  )
                }
              />
            </div>
            <div className="sm:col-span-3 min-w-0">
              <Input
                type="number"
                min={0}
                placeholder="Cost ₹"
                disabled={disabled}
                value={String(part.cost)}
                onChange={(e) =>
                  setPartsUsed((prev) =>
                    prev.map((p, i) =>
                      i === idx
                        ? { ...p, cost: Number(e.target.value) || 0 }
                        : p
                    )
                  )
                }
              />
            </div>
            <div className="sm:col-span-1 flex justify-end">
              {!disabled && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label="Remove part used"
                  onClick={() =>
                    setPartsUsed((prev) => prev.filter((_, i) => i !== idx))
                  }
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>

      {!disabled && (
        <div className="flex justify-end">
          <Button
            type="button"
            variant="primary"
            size="sm"
            leftIcon={<Save className="h-3.5 w-3.5" />}
            onClick={handleSaveItem}
          >
            Save Service Item
          </Button>
        </div>
      )}
    </div>
  );
}

export function CurrentJobCardPanel({
  jobCard,
  onStartNewVisit,
}: CurrentJobCardPanelProps) {
  const { session } = useAdminAuth();
  const { markAllJobCardServicesCompleted, markJobCardDelivered } =
    useAppStore();
  const { showToast } = useToast();
  const [waPreview, setWaPreview] = useState<WhatsAppPreviewPayload | null>(
    null
  );

  if (!jobCard) {
    return (
      <div className="rounded-2xl bg-white/[0.05] border border-white/15 p-6 text-center space-y-3">
        <p className="text-sm text-white">
          No service Job Card found for this vehicle yet.
        </p>
        <Button
          type="button"
          variant="primary"
          size="sm"
          leftIcon={<PlusCircle className="h-4 w-4" />}
          onClick={onStartNewVisit}
        >
          New Job Card (New Visit)
        </Button>
      </div>
    );
  }

  const items = getNormalizedServiceItems(jobCard);
  const completedCount = items.filter((i) => i.status === "Completed").length;
  const totalCount = items.length;
  const progressPct =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const isDelivered =
    jobCard.status === ServiceStatus.DELIVERED ||
    jobCard.deliveryStatus === "Delivered";
  const isCancelled = jobCard.status === ServiceStatus.CANCELLED;
  const hasUnfinished = items.some((i) => i.status !== "Completed");

  const triggerReadyPreview = (messageBody: string) => {
    setWaPreview({
      customerName: jobCard.customerName,
      recipientNumber: jobCard.whatsappNumber,
      trackingCode: jobCard.trackingCode,
      trigger: "Ready for Delivery",
      messageBody,
    });
  };

  const handleMarkAllCompleted = () => {
    if (!session) return;
    const res = markAllJobCardServicesCompleted({
      trackingCode: jobCard.trackingCode,
      adminName: session.user.fullName,
      adminRole: session.user.role,
    });
    if (!res.ok) {
      showToast({
        type: "error",
        title: "Action Failed",
        description: res.error ?? "Unable to complete remaining services.",
      });
      return;
    }
    showToast({
      type: "success",
      title: "All Services Completed",
      description: `${jobCard.trackingCode} is now Ready for Delivery.`,
    });
    if (res.readyForDeliveryPreview) {
      triggerReadyPreview(res.readyForDeliveryPreview);
    }
  };

  const handleMarkDelivered = () => {
    if (!session) return;
    const res = markJobCardDelivered({
      trackingCode: jobCard.trackingCode,
      adminName: session.user.fullName,
      adminRole: session.user.role,
    });
    if (!res.ok) {
      showToast({
        type: "error",
        title: "Delivery Update Failed",
        description: res.error ?? "Unable to mark Job Card Delivered.",
      });
      return;
    }
    showToast({
      type: "success",
      title: "Job Card Marked Delivered",
      description: `${jobCard.trackingCode} marked Delivered. Complete service history preserved.`,
    });
  };

  return (
    <div className="space-y-4">
      {/* Job Card Header & Progress */}
      <div className="rounded-2xl bg-[#0E2E48] border border-white/20 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-base font-bold text-white">
              Job Card • {jobCard.trackingCode}
            </p>
            <p className="text-xs text-white/80">
              Opened: {formatDateTime(jobCard.createdAt)}
              {jobCard.deliveredAt &&
                ` • Delivered: ${formatDateTime(jobCard.deliveredAt)}`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant={getServiceStatusBadgeVariant(jobCard.status)}
              dot
              size="sm"
            >
              Job Card: {jobCard.status}
            </Badge>
            <Badge variant="silver" size="sm">
              Delivery:{" "}
              {isDelivered
                ? "Delivered"
                : jobCard.status === ServiceStatus.READY_FOR_DELIVERY
                  ? "Ready for Delivery"
                  : "Pending"}
            </Badge>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-white">
            <span>
              Service Progress:{" "}
              <strong>
                {completedCount} / {totalCount} Completed
              </strong>
            </span>
            <span className="font-mono font-bold">{progressPct}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full bg-[#38BDF8] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Actions */}
        <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/15">
          <Button
            type="button"
            variant="outline"
            size="sm"
            leftIcon={<PlusCircle className="h-3.5 w-3.5" />}
            onClick={onStartNewVisit}
          >
            New Job Card (New Visit)
          </Button>

          <div className="flex flex-wrap gap-2">
            {!isDelivered && !isCancelled && hasUnfinished && (
              <Button
                type="button"
                variant="primary"
                size="sm"
                leftIcon={<CheckCheck className="h-3.5 w-3.5" />}
                onClick={handleMarkAllCompleted}
              >
                Mark All as Completed
              </Button>
            )}
            {!isDelivered &&
              !isCancelled &&
              (jobCard.status === ServiceStatus.READY_FOR_DELIVERY ||
                jobCard.status === ServiceStatus.COMPLETED) && (
                <Button
                  type="button"
                  variant="accent"
                  size="sm"
                  leftIcon={<Truck className="h-3.5 w-3.5" />}
                  onClick={handleMarkDelivered}
                >
                  Mark Delivered
                </Button>
              )}
            {isDelivered && (
              <Badge variant="success" size="sm">
                <CheckCircle2 className="h-3.5 w-3.5 mr-1 inline" />
                Delivered ({formatInr(jobCard.estimatedCost ?? 0)})
              </Badge>
            )}
          </div>
        </div>
      </div>

      {/* Individual Service Items */}
      <div className="space-y-3">
        {items.map((item) => (
          <ServiceTaskRow
            key={`${jobCard.trackingCode}-${item.id}-${item.status}`}
            trackingCode={jobCard.trackingCode}
            item={item}
            disabled={isDelivered || isCancelled}
            onReadyPreview={triggerReadyPreview}
          />
        ))}
      </div>

      <WhatsAppPreviewModal
        payload={waPreview}
        isOpen={Boolean(waPreview)}
        onClose={() => setWaPreview(null)}
      />
    </div>
  );
}
