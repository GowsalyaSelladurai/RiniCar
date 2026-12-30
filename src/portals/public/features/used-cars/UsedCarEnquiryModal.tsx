"use client";

import React, { useState } from "react";
import { MessageCircle, Send, User } from "lucide-react";
import type { UsedCar } from "@shared/types";
import {
  validateCustomerName,
  validateIndianMobile,
} from "@shared/utils/validators";
import { useAppStore } from "@shared/context/AppStoreContext";
import {
  Badge,
  Button,
  Input,
  Modal,
  Textarea,
  useToast,
} from "@shared/components/ui";

interface UsedCarEnquiryModalProps {
  car: UsedCar | null;
  isOpen: boolean;
  onClose: () => void;
}

export function UsedCarEnquiryModal({
  car,
  isOpen,
  onClose,
}: UsedCarEnquiryModalProps) {
  const { createEnquiry } = useAppStore();
  const { showToast } = useToast();

  const [customerName, setCustomerName] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<{
    customerName?: string;
    whatsappNumber?: string;
    message?: string;
  }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!car) return null;

  const vehicleLabel = `${car.year} ${car.make} ${car.model}${car.variant ? ` ${car.variant}` : ""}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const nameErr = validateCustomerName(customerName);
    const mobileErr = validateIndianMobile(whatsappNumber);
    const msgErr =
      message.trim().length < 5
        ? "Please enter a brief enquiry message (min 5 characters)."
        : undefined;

    if (nameErr || mobileErr || msgErr) {
      setErrors({
        customerName: nameErr,
        whatsappNumber: mobileErr,
        message: msgErr,
      });
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    setTimeout(() => {
      createEnquiry({
        type: "CAR",
        targetId: car.id,
        targetLabel: vehicleLabel,
        customerName,
        whatsappNumber,
        message,
      });

      setIsSubmitting(false);
      setCustomerName("");
      setWhatsappNumber("");
      setMessage("");
      onClose();

      showToast({
        type: "success",
        title: "Vehicle Enquiry Submitted",
        description:
          "Saved in LocalStorage for Admin Enquiry Management (frontend demo).",
      });
    }, 350);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Enquire About This Vehicle"
      description="Submit your contact details to check availability or schedule a viewing."
      size="md"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="rounded-xl bg-white/[0.06] border border-white/12 p-3.5 flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-white font-semibold">
              Interested Vehicle
            </p>
            <p className="text-sm font-bold text-white">{vehicleLabel}</p>
          </div>
          <Badge variant="info" size="sm">
            DEMO
          </Badge>
        </div>

        <Input
          label="Your Name"
          placeholder="e.g. Suresh Babu"
          value={customerName}
          onChange={(e) => {
            setCustomerName(e.target.value);
            if (errors.customerName) {
              setErrors((prev) => ({ ...prev, customerName: undefined }));
            }
          }}
          error={errors.customerName}
          leftIcon={<User className="h-4 w-4" />}
          maxLength={60}
          required
        />

        <Input
          label="WhatsApp Number"
          placeholder="9876543210"
          type="tel"
          inputMode="numeric"
          value={whatsappNumber}
          onChange={(e) => {
            setWhatsappNumber(e.target.value.replace(/\D/g, "").slice(0, 10));
            if (errors.whatsappNumber) {
              setErrors((prev) => ({ ...prev, whatsappNumber: undefined }));
            }
          }}
          error={errors.whatsappNumber}
          leftIcon={<span className="text-xs font-bold text-white">+91</span>}
          required
        />

        <Textarea
          label="Message"
          placeholder="Ask about inspection report, test drive slot, or vehicle availability..."
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            if (errors.message) {
              setErrors((prev) => ({ ...prev, message: undefined }));
            }
          }}
          error={errors.message}
          rows={3}
          required
        />

        <div className="flex items-center justify-between gap-3 pt-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] text-white">
            <MessageCircle className="h-3.5 w-3.5 text-emerald-600" />
            Frontend-only mock enquiry
          </span>
          <div className="flex items-center gap-2">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              isLoading={isSubmitting}
              leftIcon={<Send className="h-4 w-4" />}
            >
              Send Enquiry
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
