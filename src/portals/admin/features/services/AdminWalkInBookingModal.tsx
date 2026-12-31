"use client";

import React, { useState } from "react";
import { Check, PlusCircle } from "lucide-react";
import { ServiceTypeOption } from "@shared/enums";
import type {
  JobCardPhotos,
  PreExistingDamageEntry,
  ServiceRequest,
} from "@shared/types";
import { SERVICE_OPTIONS } from "@shared/constants/workflows";
import { cn } from "@shared/utils/cn";
import {
  getLocalDateTimeMin,
  getTomorrowLocalDateMin,
  normalizeRegistrationNumber,
  validateCustomerName,
  validateEstimatedDeliveryDateTime,
  validateIndianMobile,
  validateKmRun,
  validateNextRecommendedServiceDate,
  validateRegistrationNumber,
} from "@shared/utils/validators";
import {
  Button,
  Input,
  Modal,
  Textarea,
  useToast,
} from "@shared/components/ui";
import { JobCardPhotosInput } from "@shared/components/common/JobCardPhotosInput";
import { PreExistingDamageInput } from "@shared/components/common/PreExistingDamageInput";
import { VehicleSelector } from "@shared/components/common/VehicleSelector";
import type { WhatsAppPreviewPayload } from "@shared/components/common/WhatsAppPreviewModal";

export interface WalkInInitialVehicle {
  customerName?: string;
  whatsappNumber?: string;
  vehicleBrand?: string;
  vehicleModel?: string;
  fuelType?: string;
  registrationNumber?: string;
  kmRun?: number;
}

interface AdminWalkInBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: (
    booking: ServiceRequest,
    waPayload: WhatsAppPreviewPayload
  ) => void;
  initialVehicle?: WalkInInitialVehicle | null;
}

export function AdminWalkInBookingModal({
  isOpen,
  onClose,
  onCreated,
  initialVehicle,
}: AdminWalkInBookingModalProps) {
  const { showToast } = useToast();

  const [customerName, setCustomerName] = useState(
    initialVehicle?.customerName ?? ""
  );
  const [whatsappNumber, setWhatsappNumber] = useState(
    initialVehicle?.whatsappNumber ?? ""
  );
  const [vehicleBrand, setVehicleBrand] = useState(
    initialVehicle?.vehicleBrand ?? ""
  );
  const [vehicleModel, setVehicleModel] = useState(
    initialVehicle?.vehicleModel ?? ""
  );
  const [fuelType, setFuelType] = useState(
    initialVehicle?.fuelType ?? ""
  );
  const [registrationNumber, setRegistrationNumber] = useState(
    initialVehicle?.registrationNumber
      ? normalizeRegistrationNumber(initialVehicle.registrationNumber)
      : ""
  );
  const [kmRun, setKmRun] = useState(
    initialVehicle?.kmRun !== undefined
      ? String(initialVehicle.kmRun)
      : ""
  );

  const [estimatedDeliveryAt, setEstimatedDeliveryAt] = useState("");
  const [nextRecommendedServiceDate, setNextRecommendedServiceDate] =
    useState("");
  const [reportedComplaints, setReportedComplaints] = useState("");

  const [servicesRequired, setServicesRequired] = useState<
    ServiceTypeOption[]
  >([ServiceTypeOption.GENERAL_SERVICE]);

  const [notes, setNotes] = useState("");
  const [vehiclePhotos, setVehiclePhotos] = useState<JobCardPhotos>({});
  const [preExistingDamages, setPreExistingDamages] = useState<
    PreExistingDamageEntry[]
  >([]);

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const toggleService = (opt: ServiceTypeOption) => {
    setServicesRequired((prev) =>
      prev.includes(opt)
        ? prev.filter((service) => service !== opt)
        : [...prev, opt]
    );
  };

  const resetForm = () => {
    setCustomerName("");
    setWhatsappNumber("");
    setVehicleBrand("");
    setVehicleModel("");
    setFuelType("");
    setRegistrationNumber("");
    setKmRun("");
    setEstimatedDeliveryAt("");
    setNextRecommendedServiceDate("");
    setReportedComplaints("");
    setServicesRequired([ServiceTypeOption.GENERAL_SERVICE]);
    setNotes("");
    setVehiclePhotos({});
    setPreExistingDamages([]);
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isSubmitting) return;

    setError("");

    const nameErr = validateCustomerName(customerName);
    if (nameErr) return setError(nameErr);

    const mobileErr = validateIndianMobile(whatsappNumber);
    if (mobileErr) return setError(mobileErr);

    if (!vehicleBrand.trim()) {
      return setError("Vehicle brand is required.");
    }

    if (!vehicleModel.trim()) {
      return setError("Vehicle model is required.");
    }

    if (!fuelType.trim()) {
      return setError("Vehicle fuel type is required.");
    }

    const normalizedRegistration =
      normalizeRegistrationNumber(registrationNumber);

    const regErr = validateRegistrationNumber(normalizedRegistration);
    if (regErr) return setError(regErr);

    const kmErr = validateKmRun(kmRun);
    if (kmErr) return setError(kmErr);

    const deliveryErr =
      validateEstimatedDeliveryDateTime(estimatedDeliveryAt);
    if (deliveryErr) return setError(deliveryErr);

    const nextServiceErr =
      validateNextRecommendedServiceDate(nextRecommendedServiceDate);
    if (nextServiceErr) return setError(nextServiceErr);

    if (servicesRequired.length === 0) {
      return setError("Select at least one service type.");
    }

    setIsSubmitting(true);

    try {
      const mobile = whatsappNumber.replace(/\D/g, "");

      const response = await fetch("/api/customer/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customerName: customerName.trim(),
          whatsappNumber: mobile,
          vehicleBrand: vehicleBrand.trim(),
          vehicleModel: vehicleModel.trim(),
          fuelType: fuelType.trim(),
          registrationNumber: normalizedRegistration,
          kmRun: Number(kmRun),
          servicesRequired,
          notes: notes.trim(),
          whatsappConsent: true,
          createdByRole: "ADMIN_WALK_IN",

          // Save six-angle vehicle photos
          jobCardPhotos: vehiclePhotos,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.booking) {
        throw new Error(
          result.error || "Unable to create walk-in service booking."
        );
      }

      const saved = result.booking;

      const created = {
        id: String(saved.id),
        trackingCode: saved.trackingCode,
        customerId: String(saved.customerId),
        customerName: customerName.trim(),
        whatsappNumber: mobile,
        carModel: `${vehicleBrand.trim()} ${vehicleModel.trim()}`,
        vehicleBrand: vehicleBrand.trim(),
        vehicleModel: vehicleModel.trim(),
        fuelType: fuelType.trim(),
        registrationNumber: normalizedRegistration,
        kmRun: Number(kmRun),
        servicesRequired,
        notes: notes.trim(),
        whatsappConsent: true,
        status: saved.status || "Registered",
        statusHistory: [],
        createdAt: saved.createdAt,
        updatedAt: saved.updatedAt,
        createdByRole: "ADMIN_WALK_IN",
      } as ServiceRequest;

      const messageBody = [
        `Hello ${customerName.trim()},`,
        "",
        "Your vehicle service has been registered successfully at RINI Car Care.",
        "",
        `Tracking Code: ${saved.trackingCode}`,
        `Vehicle: ${vehicleBrand.trim()} ${vehicleModel.trim()}`,
        `Registration: ${normalizedRegistration}`,
        `Services: ${servicesRequired.join(", ")}`,
        "",
        "Please keep your tracking code for future reference.",
        "Thank you for choosing RINI Car Care.",
      ].join("\n");

      const waPayload: WhatsAppPreviewPayload = {
        customerName: customerName.trim(),
        recipientNumber: mobile,
        trackingCode: saved.trackingCode,
        trigger: "Walk-In Service Registered",
        messageBody,
      };

      showToast({
        type: "success",
        title: "Walk-In Job Card Created",
        description: `Saved successfully. Tracking code: ${saved.trackingCode}`,
      });

      resetForm();
      onClose();
      onCreated(created, waPayload);
    } catch (err) {
      console.error("Walk-in booking creation error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to create walk-in service booking."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="New Walk-In / Phone Job Card"
      description="Create a service booking and Job Card on behalf of a customer."
      size="lg"
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            form="walkin-booking-form"
            variant="primary"
            size="sm"
            disabled={isSubmitting}
            leftIcon={<PlusCircle className="h-4 w-4" />}
          >
            {isSubmitting
              ? "Registering..."
              : "Create Job Card & Generate Code"}
          </Button>
        </>
      }
    >
      <form
        id="walkin-booking-form"
        onSubmit={handleSubmit}
        className="space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Customer Name"
            placeholder="e.g. Suresh Raina"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            required
          />

          <Input
            label="WhatsApp Number (+91)"
            placeholder="9876543210"
            value={whatsappNumber}
            onChange={(e) =>
              setWhatsappNumber(
                e.target.value.replace(/\D/g, "").slice(0, 10)
              )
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
            label="MAC / Registration No."
            placeholder="e.g. TN30AB2000"
            maxLength={10}
            value={registrationNumber}
            onChange={(e) =>
              setRegistrationNumber(
                normalizeRegistrationNumber(e.target.value)
              )
            }
            required
          />

          <Input
            label="KM Run / Odometer"
            type="number"
            min={0}
            placeholder="30500"
            value={kmRun}
            onChange={(e) => setKmRun(e.target.value)}
            required
          />

          <Input
            label="Est. Delivery Date & Time"
            type="datetime-local"
            min={getLocalDateTimeMin()}
            value={estimatedDeliveryAt}
            onChange={(e) => setEstimatedDeliveryAt(e.target.value)}
          />

          <Input
            label="Next Recommended Service Date"
            type="date"
            min={getTomorrowLocalDateMin()}
            value={nextRecommendedServiceDate}
            onChange={(e) =>
              setNextRecommendedServiceDate(e.target.value)
            }
          />
        </div>

        <div className="space-y-2">
          <span className="block text-sm font-medium text-white">
            Services Required *
          </span>

          <div className="flex flex-wrap gap-2">
            {SERVICE_OPTIONS.map((opt) => {
              const active = servicesRequired.includes(opt);

              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => toggleService(opt)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer",
                    active
                      ? "bg-[#104E78] border-white/60 text-white"
                      : "bg-[#090E14]/70 border-white/20 text-white hover:border-[#879EAF]"
                  )}
                >
                  {active && <Check className="h-3 w-3" />}
                  {opt}
                </button>
              );
            })}
          </div>
        </div>

        <JobCardPhotosInput
          value={vehiclePhotos}
          onChange={setVehiclePhotos}
        />

        <PreExistingDamageInput
          entries={preExistingDamages}
          onChange={setPreExistingDamages}
        />

        <Textarea
          label="Customer Reported Complaints (Admin Recorded)"
          rows={2}
          placeholder="Record vehicle complaints reported by the customer..."
          value={reportedComplaints}
          onChange={(e) => setReportedComplaints(e.target.value)}
        />

        <Textarea
          label="Customer / Workshop Notes"
          rows={2}
          placeholder="Walk-in inspection remarks or customer requests..."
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