"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Clock, MessageSquare, User } from "lucide-react";
import { EnquiryStatus } from "@shared/enums";
import type { Enquiry } from "@shared/types";
import {
  formatDateTime,
  formatFullIndianMobile,
} from "@shared/utils/formatters";
import { useAppStore } from "@shared/context/AppStoreContext";
import {
  Badge,
  Button,
  Modal,
  Select,
  useToast,
  type BadgeVariant,
  type SelectOption,
} from "@shared/components/ui";

interface EnquiryDetailModalProps {
  enquiry: Enquiry | null;
  isOpen: boolean;
  onClose: () => void;
}

const STATUS_OPTIONS: SelectOption[] = Object.values(EnquiryStatus).map(
  (s) => ({ label: s, value: s })
);

export function getEnquiryStatusBadgeVariant(
  status: EnquiryStatus
): BadgeVariant {
  switch (status) {
    case EnquiryStatus.NEW:
      return "info";
    case EnquiryStatus.CONTACTED:
      return "warning";
    case EnquiryStatus.CONVERTED:
      return "navy";
    case EnquiryStatus.CLOSED:
      return "success";
  }
}

export function formatEnquiryTypeLabel(type: Enquiry["type"]): string {
  switch (type) {
    case "CAR":
      return "Used Car";
    case "PART":
      return "Spare Parts";
    default:
      return "General";
  }
}

export function EnquiryDetailModal({
  enquiry,
  isOpen,
  onClose,
}: EnquiryDetailModalProps) {
  const { updateEnquiryStatus } = useAppStore();
  const { showToast } = useToast();
  const [selectedStatus, setSelectedStatus] = useState<EnquiryStatus>(
    EnquiryStatus.NEW
  );

  useEffect(() => {
    if (!enquiry) return;
    const frame = requestAnimationFrame(() => {
      setSelectedStatus(enquiry.status);
    });
    return () => cancelAnimationFrame(frame);
  }, [enquiry]);

  if (!enquiry) return null;

  const handleSaveStatus = () => {
    updateEnquiryStatus(enquiry.id, selectedStatus);
    showToast({
      type: "success",
      title: "Enquiry Status Updated",
      description: `Marked as ${selectedStatus} in LocalStorage.`,
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Enquiry Details • ${enquiry.id}`}
      description="Customer enquiry record and status control."
      size="md"
    >
      <div className="space-y-4 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#0E2E48] text-white p-4">
          <div>
            <p className="text-xs text-white">
              {formatEnquiryTypeLabel(enquiry.type)} Enquiry
            </p>
            <p className="font-bold text-base">
              {enquiry.targetLabel ?? enquiry.vehicleModel ?? "General Query"}
            </p>
          </div>
          <Badge variant={getEnquiryStatusBadgeVariant(enquiry.status)} dot>
            {enquiry.status}
          </Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl bg-white/[0.06] border border-white/12 p-4 text-xs">
          <div>
            <span className="text-white flex items-center gap-1">
              <User className="h-3.5 w-3.5" /> Customer
            </span>
            <p className="font-bold text-white mt-0.5">
              {enquiry.customerName}
            </p>
          </div>
          <div>
            <span className="text-white">Masked Mobile</span>
            <p className="font-mono font-bold text-white mt-0.5">
              <a href={`tel:${formatFullIndianMobile(enquiry.whatsappNumber).replace(/\s+/g, "")}`} className="hover:underline">{formatFullIndianMobile(enquiry.whatsappNumber)}</a>
            </p>
          </div>
          <div>
            <span className="text-white flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" /> Submitted
            </span>
            <p className="font-semibold text-white mt-0.5">
              {formatDateTime(enquiry.createdAt)}
            </p>
          </div>
          {enquiry.vehicleModel && (
            <div>
              <span className="text-white">Customer Vehicle</span>
              <p className="font-semibold text-white mt-0.5">
                {enquiry.vehicleModel}
              </p>
            </div>
          )}
        </div>

        <div className="rounded-xl bg-white/[0.06] border border-white/12 p-4 space-y-1.5">
          <p className="text-xs font-bold text-white flex items-center gap-1.5">
            <MessageSquare className="h-3.5 w-3.5 text-white" />
            Message
          </p>
          <p className="text-xs text-white leading-relaxed">
            {enquiry.message}
          </p>
        </div>

        <div className="pt-2 border-t border-white/12 flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
          <div className="flex-1">
            <Select
              label="Update Status"
              options={STATUS_OPTIONS}
              value={selectedStatus}
              onChange={(e) =>
                setSelectedStatus(e.target.value as EnquiryStatus)
              }
            />
          </div>
          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={handleSaveStatus}
            leftIcon={<CheckCircle2 className="h-4 w-4" />}
          >
            Save Status
          </Button>
        </div>
      </div>
    </Modal>
  );
}
