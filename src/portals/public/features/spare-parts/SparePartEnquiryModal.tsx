"use client";

import React, { useState } from "react";
import {
  CarFront,
  CheckCircle2,
  MessageCircle,
  Send,
  User,
} from "lucide-react";
import type { SparePart } from "@shared/types";
import {
  validateCarModel,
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

interface SparePartEnquiryModalProps {
  part: SparePart | null;
  isOpen: boolean;
  onClose: () => void;
}

export function SparePartEnquiryModal({
  part,
  isOpen,
  onClose,
}: SparePartEnquiryModalProps) {
  const { createEnquiry } = useAppStore();
  const { showToast } = useToast();

  const [customerName, setCustomerName] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [vehicleModel, setVehicleModel] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<{
    customerName?: string;
    whatsappNumber?: string;
    vehicleModel?: string;
    message?: string;
  }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedPreview, setSubmittedPreview] = useState<string | null>(null);

  if (!part) return null;

  const partLabel = `${part.name}${part.sku ? ` (${part.sku})` : ""}`;

  const handleClose = () => {
    setSubmittedPreview(null);
    setErrors({});
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const nameErr = validateCustomerName(customerName);
    const mobileErr = validateIndianMobile(whatsappNumber);
    const vehicleErr = validateCarModel(vehicleModel);
    const msgErr =
      message.trim().length < 5
        ? "Please enter a brief availability question (min 5 characters)."
        : undefined;

    if (nameErr || mobileErr || vehicleErr || msgErr) {
      setErrors({
        customerName: nameErr,
        whatsappNumber: mobileErr,
        vehicleModel: vehicleErr,
        message: msgErr,
      });
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    setTimeout(() => {
      createEnquiry({
        type: "PART",
        targetId: part.id,
        targetLabel: partLabel,
        vehicleModel,
        customerName,
        whatsappNumber,
        message,
      });

      const preview = `Hi ${customerName.trim()}, your spare part enquiry for "${part.name}" (${vehicleModel.trim()}) has been logged with RINI CAR CARE. Our parts desk will confirm stock & fitment shortly.`;

      setIsSubmitting(false);
      setSubmittedPreview(preview);
      setCustomerName("");
      setWhatsappNumber("");
      setVehicleModel("");
      setMessage("");

      showToast({
        type: "success",
        title: "Part Enquiry Submitted",
        description: "Saved in LocalStorage for Admin Enquiry Management.",
      });
    }, 350);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={
        submittedPreview
          ? "Part Enquiry Confirmed"
          : "Check Spare Part Availability"
      }
      description={
        submittedPreview
          ? "Your enquiry has been saved locally."
          : "Verify compatibility and current workshop stock for your vehicle."
      }
      size="md"
    >
      {submittedPreview ? (
        <div className="space-y-4">
          <div className="flex items-center gap-3 rounded-xl bg-emerald-500/15 border border-emerald-400/30 p-4 text-emerald-100">
            <CheckCircle2 className="h-6 w-6 text-emerald-600 shrink-0" />
            <div className="text-sm">
              <p className="font-bold">Enquiry Recorded (PART)</p>
              <p className="text-xs opacity-90">
                Saved to shared store and LocalStorage.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/150/12 p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-100">
                <MessageCircle className="h-4 w-4 text-emerald-600" />
                Mock WhatsApp Preview
              </span>
              <Badge variant="info" size="sm">
                DEMO PREVIEW
              </Badge>
            </div>
            <p className="rounded-lg bg-[#090E14]/70 border border-emerald-400/25 p-3 text-xs text-white leading-relaxed">
              {submittedPreview}
            </p>
          </div>

          <div className="flex justify-end">
            <Button type="button" variant="primary" onClick={handleClose}>
              Done
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="rounded-xl bg-white/[0.06] border border-white/12 p-3.5 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-white font-semibold">
                Selected Part
              </p>
              <p className="text-sm font-bold text-white truncate">
                {partLabel}
              </p>
            </div>
            <Badge variant="info" size="sm">
              DEMO
            </Badge>
          </div>

          <Input
            label="Your Name"
            placeholder="e.g. Karthik Raman"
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
              setWhatsappNumber(
                e.target.value.replace(/\D/g, "").slice(0, 10)
              );
              if (errors.whatsappNumber) {
                setErrors((prev) => ({ ...prev, whatsappNumber: undefined }));
              }
            }}
            error={errors.whatsappNumber}
            leftIcon={
              <span className="text-xs font-bold text-white">+91</span>
            }
            required
          />

          <Input
            label="Your Vehicle Make & Model"
            placeholder="e.g. Hyundai i20 2021 Petrol"
            value={vehicleModel}
            onChange={(e) => {
              setVehicleModel(e.target.value);
              if (errors.vehicleModel) {
                setErrors((prev) => ({ ...prev, vehicleModel: undefined }));
              }
            }}
            error={errors.vehicleModel}
            leftIcon={<CarFront className="h-4 w-4" />}
            maxLength={80}
            required
          />

          <Textarea
            label="Message"
            placeholder="Ask about exact variant fitment, part condition, or pickup availability..."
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
              <Button type="button" variant="ghost" onClick={handleClose}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                isLoading={isSubmitting}
                leftIcon={<Send className="h-4 w-4" />}
              >
                Check Availability
              </Button>
            </div>
          </div>
        </form>
      )}
    </Modal>
  );
}
