"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Copy,
  MessageCircle,
  RefreshCw,
  Send,
} from "lucide-react";
import { WhatsAppDeliveryStatus } from "@shared/enums";
import { maskMobileNumber } from "@shared/utils/formatters";
import { useAppStore } from "@shared/context/AppStoreContext";
import {
  Badge,
  Button,
  Modal,
  useToast,
  type BadgeVariant,
} from "@shared/components/ui";

export interface WhatsAppPreviewPayload {
  trackingCode: string;
  customerName: string;
  recipientNumber: string;
  trigger: string;
  messageBody: string;
}

interface WhatsAppPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  payload: WhatsAppPreviewPayload | null;
}

function getDeliveryBadgeVariant(
  status: WhatsAppDeliveryStatus
): BadgeVariant {
  switch (status) {
    case WhatsAppDeliveryStatus.DELIVERED:
    case WhatsAppDeliveryStatus.READ:
    case WhatsAppDeliveryStatus.SENT:
      return "success";
    case WhatsAppDeliveryStatus.FAILED:
      return "danger";
    case WhatsAppDeliveryStatus.PENDING:
      return "warning";
    default:
      return "info";
  }
}

export function WhatsAppPreviewModal({
  isOpen,
  onClose,
  payload,
}: WhatsAppPreviewModalProps) {
  const { logWhatsAppPreview } = useAppStore();
  const { showToast } = useToast();
  const [deliveryStatus, setDeliveryStatus] = useState<WhatsAppDeliveryStatus>(
    WhatsAppDeliveryStatus.PREVIEWED
  );

  if (!payload) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(payload.messageBody);
      showToast({
        type: "success",
        title: "Message Copied",
        description: "Mock WhatsApp message copied to clipboard.",
      });
    } catch {
      showToast({
        type: "info",
        title: "Copy Message",
        description: "Select and copy the preview text.",
      });
    }
  };

  const handleSimulateSend = (nextStatus: WhatsAppDeliveryStatus) => {
    setDeliveryStatus(nextStatus);
    logWhatsAppPreview({
      trackingCode: payload.trackingCode,
      recipientName: payload.customerName,
      recipientNumber: payload.recipientNumber,
      trigger: payload.trigger,
      messageBody: payload.messageBody,
      deliveryStatus: nextStatus,
    });
    showToast({
      type: nextStatus === WhatsAppDeliveryStatus.FAILED ? "warning" : "success",
      title: `Mock WhatsApp: ${nextStatus.toUpperCase()}`,
      description: `Logged in LocalStorage for ${payload.trackingCode} (DEMO PREVIEW).`,
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="WhatsApp Message Preview"
      description="Simulated template preview — no real WhatsApp API request is sent."
      size="md"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/[0.06] border border-white/12 p-3.5 text-xs">
          <div>
            <p className="font-bold text-white">{payload.customerName}</p>
            <p className="font-mono text-white mt-0.5">
              {maskMobileNumber(payload.recipientNumber)} •{" "}
              <span className="font-semibold text-white">
                {payload.trackingCode}
              </span>
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <Badge variant="info" size="sm">
              DEMO PREVIEW
            </Badge>
            <Badge
              variant={getDeliveryBadgeVariant(deliveryStatus)}
              dot
              size="sm"
            >
              {deliveryStatus}
            </Badge>
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/150/12 p-4 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-emerald-100">
            <span className="inline-flex items-center gap-1.5">
              <MessageCircle className="h-4 w-4 text-emerald-600" />
              Trigger: {payload.trigger}
            </span>
          </div>
          <div className="rounded-xl bg-[#090E14]/70 border border-emerald-400/25 p-3.5 text-sm text-white leading-relaxed">
            {payload.messageBody}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCopy}
            leftIcon={<Copy className="h-3.5 w-3.5" />}
          >
            Copy Message
          </Button>

          <div className="flex flex-wrap items-center gap-2">
            {deliveryStatus === WhatsAppDeliveryStatus.FAILED ? (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() =>
                  handleSimulateSend(WhatsAppDeliveryStatus.DELIVERED)
                }
                leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
              >
                Retry Mock Send
              </Button>
            ) : (
              <>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    handleSimulateSend(WhatsAppDeliveryStatus.FAILED)
                  }
                >
                  Simulate Fail
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() =>
                    handleSimulateSend(WhatsAppDeliveryStatus.SENT)
                  }
                  leftIcon={
                    deliveryStatus === WhatsAppDeliveryStatus.SENT ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <Send className="h-3.5 w-3.5" />
                    )
                  }
                >
                  Log Mock Send
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
