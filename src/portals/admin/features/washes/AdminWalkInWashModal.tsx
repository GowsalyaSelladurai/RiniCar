"use client";

import React, { useState } from "react";
import { Droplets, PlusCircle } from "lucide-react";
import { WashPackage } from "@shared/enums";
import { WASH_PACKAGE_OPTIONS } from "@shared/constants/workflows";
import type { PreExistingDamageEntry, WashRequest } from "@shared/types";
import { cn } from "@shared/utils/cn";
import {
  normalizeRegistrationNumber,
  validateCustomerName,
  validateIndianMobile,
  validateKmRun,
  validateRegistrationNumber,
} from "@shared/utils/validators";
import { useAppStore } from "@shared/context/AppStoreContext";
import {
  Button,
  Input,
  Modal,
  Textarea,
  useToast,
} from "@shared/components/ui";
import { PreExistingDamageInput } from "@shared/components/common/PreExistingDamageInput";
import { VehicleSelector } from "@shared/components/common/VehicleSelector";
import type { WhatsAppPreviewPayload } from "@shared/components/common/WhatsAppPreviewModal";

interface AdminWalkInWashModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: (
    booking: WashRequest,
    waPayload: WhatsAppPreviewPayload
  ) => void;
}

export function AdminWalkInWashModal({
  isOpen,
  onClose,
  onCreated,
}: AdminWalkInWashModalProps) {
  const { createWashBooking } = useAppStore();
  const { showToast } = useToast();

  const [customerName, setCustomerName] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [vehicleBrand, setVehicleBrand] = useState("");
  const [vehicleModel, setVehicleModel] = useState("");
  const [fuelType, setFuelType] = useState("");
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [kmRun, setKmRun] = useState("");
  const [washPackage, setWashPackage] = useState<WashPackage>(WashPackage.BASIC);
  const [estimatedCost, setEstimatedCost] = useState("");
  const [preExistingDamages, setPreExistingDamages] = useState<
    PreExistingDamageEntry[]
  >([]);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  const resetForm = () => {
    setCustomerName("");
    setWhatsappNumber("");
    setVehicleBrand("");
    setVehicleModel("");
    setFuelType("");
    setRegistrationNumber("");
    setKmRun("");
    setWashPackage(WashPackage.BASIC);
    setEstimatedCost("");
    setPreExistingDamages([]);
    setNotes("");
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const nameErr = validateCustomerName(customerName);
    if (nameErr) return setError(nameErr);

    const mobileErr = validateIndianMobile(whatsappNumber);
    if (mobileErr) return setError(mobileErr);

    if (!vehicleBrand.trim()) return setError("Vehicle brand is required.");
    if (!vehicleModel.trim()) return setError("Vehicle model is required.");
    if (!fuelType.trim()) return setError("Vehicle fuel type is required.");

    const regErr = validateRegistrationNumber(registrationNumber);
    if (regErr) return setError(regErr);

    if (kmRun.trim()) {
      const kmErr = validateKmRun(kmRun);
      if (kmErr) return setError(kmErr);
    }

    const parsedCost =
      estimatedCost.trim() === "" ? undefined : Number(estimatedCost.trim());

    if (
      parsedCost !== undefined &&
      (!Number.isFinite(parsedCost) || parsedCost < 0)
    ) {
      return setError("Wash price must be a valid non-negative number.");
    }

    const combinedModel = `${vehicleBrand.trim()} ${vehicleModel.trim()}`;

    try {
      const res = await createWashBooking({
        customerName,
        whatsappNumber,
        carModel: combinedModel,
        vehicleBrand,
        vehicleModel,
        fuelType,
        registrationNumber,
        kmRun: kmRun.trim() ? Number(kmRun.trim()) : undefined,
        preExistingDamages:
          preExistingDamages.length > 0 ? preExistingDamages : undefined,
        estimatedCost: parsedCost,
        createdByRole: "ADMIN_WALK_IN",
        washPackage,
        notes,
        whatsappConsent: true,
      });

      if (!res.ok || !res.booking || !res.whatsappPreview) {
        setError(res.error ?? "Unable to create walk-in wash entry.");
        return;
      }

      showToast({
        type: "success",
        title: "Walk-In Wash Entry Created",
        description: `Generated tracking code ${res.booking.trackingCode}.`,
      });

      const created = res.booking;
      const waPayload: WhatsAppPreviewPayload = {
        customerName: created.customerName,
        recipientNumber: created.whatsappNumber,
        trackingCode: created.trackingCode,
        trigger: `Walk-In Wash Registered (${created.washPackage})`,
        messageBody: res.whatsappPreview,
      };

      resetForm();
      onClose();
      onCreated(created, waPayload);
    } catch (error) {
      console.error("Admin walk-in wash booking failed:", error);
      setError("Unable to create walk-in wash entry. Please try again.");
    }
  };
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="New Walk-in Wash Entry"
      description="Register a walk-in or phone car wash booking and generate a CW- tracking code."
      size="lg"
      footer={
        <>
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="walkin-wash-form"
            variant="primary"
            size="sm"
            leftIcon={<PlusCircle className="h-4 w-4" />}
          >
            Create Wash Entry &amp; Generate Code
          </Button>
        </>
      }
    >
      <form
        id="walkin-wash-form"
        onSubmit={handleSubmit}
        className="space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Customer Full Name"
            placeholder="e.g. Suresh Raina"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            required
          />
          <Input
            label="Mobile Number (+91)"
            placeholder="e.g. 9876543210"
            value={whatsappNumber}
            onChange={(e) =>
              setWhatsappNumber(e.target.value.replace(/\D/g, "").slice(0, 10))
            }
            required
          />
        </div>

        <VehicleSelector
          compact
          value={{ vehicleBrand, vehicleModel, fuelType }}
          onChange={(next) => {
            setVehicleBrand(next.vehicleBrand);
            setVehicleModel(next.vehicleModel);
            setFuelType(next.fuelType);
          }}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Registration Number"
            placeholder="e.g. TN30AB2000"
            maxLength={10}
            value={registrationNumber}
            onChange={(e) =>
              setRegistrationNumber(normalizeRegistrationNumber(e.target.value))
            }
            required
          />
          <Input
            label="KM Run (If applicable)"
            type="number"
            min={0}
            placeholder="e.g. 30500"
            value={kmRun}
            onChange={(e) => setKmRun(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
          <div className="space-y-2 min-w-0">
            <span className="block text-sm font-medium text-white">
              Wash Type *
            </span>
            <div className="flex flex-wrap gap-2">
              {WASH_PACKAGE_OPTIONS.map((pkg) => {
                const active = washPackage === pkg;
                return (
                  <button
                    key={pkg}
                    type="button"
                    onClick={() => setWashPackage(pkg)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer",
                      active
                        ? "bg-[#104E78] border-white/60 text-white"
                        : "bg-[#090E14]/70 border-white/20 text-white hover:border-[#879EAF]"
                    )}
                  >
                    {active && <Droplets className="h-3 w-3" />}
                    {pkg}
                  </button>
                );
              })}
            </div>
          </div>

          <Input
            label="Wash Price in ₹ (Optional)"
            placeholder="e.g. 799"
            inputMode="numeric"
            value={estimatedCost}
            onChange={(e) =>
              setEstimatedCost(e.target.value.replace(/[^\d]/g, ""))
            }
          />
        </div>

        <PreExistingDamageInput
          entries={preExistingDamages}
          onChange={setPreExistingDamages}
        />

        <Textarea
          label="Customer Requests / Remarks"
          rows={2}
          placeholder="e.g. Extra attention to alloy wheels, pet hair removal..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

        {error && (
          <p className="rounded-xl bg-red-900/60 border border-red-400/50 px-3 py-2 text-xs font-medium text-white">
            {error}
          </p>
        )}
      </form>
    </Modal>
  );
}
