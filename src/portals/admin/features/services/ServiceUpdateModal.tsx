"use client";

import React, { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { ServiceStatus } from "@shared/enums";
import {
  SERVICE_SPECIAL_STATUSES,
  SERVICE_STATUS_FLOW,
} from "@shared/constants/workflows";
import type {
  JobCardPhotos,
  PreExistingDamageEntry,
  ServiceRequest,
} from "@shared/types";
import {
  getLocalDateTimeMin,
  getTomorrowLocalDateMin,
  normalizeRegistrationNumber,
  validateEstimatedDeliveryDateTime,
  validateNextRecommendedServiceDate,
  validateRegistrationNumber,
} from "@shared/utils/validators";
import { useAdminAuth } from "@portals/admin/context/AdminAuthContext";
import { useAppStore } from "@shared/context/AppStoreContext";
import { getNormalizedServiceItems } from "@shared/utils/vehicleProfiles";
import {
  Button,
  Input,
  Modal,
  Select,
  Textarea,
  useToast,
  type SelectOption,
} from "@shared/components/ui";
import {
  JobCardPhotosInput,
  JOB_CARD_PHOTO_SLOTS,
} from "@shared/components/common/JobCardPhotosInput";
import { PreExistingDamageInput } from "@shared/components/common/PreExistingDamageInput";
import { VehicleSelector } from "@shared/components/common/VehicleSelector";
import type { WhatsAppPreviewPayload } from "@shared/components/common/WhatsAppPreviewModal";

interface ServiceUpdateModalProps {
  booking: ServiceRequest | null;
  isOpen: boolean;
  onClose: () => void;
  onStatusUpdatedWithWhatsApp: (
    payload: WhatsAppPreviewPayload
  ) => void;
}

const ALL_STATUSES: ServiceStatus[] = [
  ...SERVICE_STATUS_FLOW,
  ...SERVICE_SPECIAL_STATUSES,
];

export function ServiceUpdateModal({
  booking,
  isOpen,
  onClose,
  onStatusUpdatedWithWhatsApp,
}: ServiceUpdateModalProps) {
  const { session } = useAdminAuth();

  const {
    updateServiceRequest,
    updateServiceJobCard,
  } = useAppStore();

  const { showToast } = useToast();

  const [newStatus, setNewStatus] = useState<ServiceStatus>(
    ServiceStatus.REGISTERED
  );

  const [adminRemarks, setAdminRemarks] = useState("");
  const [eta, setEta] = useState("");
  const [costInput, setCostInput] = useState("");

  const [vehicleBrand, setVehicleBrand] = useState("");
  const [vehicleModel, setVehicleModel] = useState("");
  const [fuelType, setFuelType] = useState("");
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [kmRun, setKmRun] = useState("");

  const [estimatedDeliveryAt, setEstimatedDeliveryAt] = useState("");
  const [nextRecommendedServiceDate, setNextRecommendedServiceDate] =
    useState("");

  const [reportedComplaints, setReportedComplaints] = useState("");
  const [labourCost, setLabourCost] = useState("");
  const [partsTotal, setPartsTotal] = useState("");

  const [vehiclePhotos, setVehiclePhotos] = useState<JobCardPhotos>({});
  // Database-la save aagirukkura photos
  const [savedPhotos, setSavedPhotos] = useState<JobCardPhotos>({});
  const [preExistingDamages, setPreExistingDamages] = useState<
    PreExistingDamageEntry[]
  >([]);

  const [confirmStep, setConfirmStep] = useState(false);
  const [overrideReason, setOverrideReason] = useState("");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!booking) return;

    const frame = requestAnimationFrame(() => {
      setNewStatus(booking.status);

      setAdminRemarks(booking.adminRemarks ?? "");
      setEta(booking.estimatedCompletionTime ?? "");

      setCostInput(
        typeof booking.estimatedCost === "number"
          ? String(booking.estimatedCost)
          : ""
      );

      setVehicleBrand(booking.vehicleBrand ?? "");
      setVehicleModel(booking.vehicleModel ?? "");
      setFuelType(booking.fuelType ?? "");

      setRegistrationNumber(booking.registrationNumber ?? "");

      setKmRun(
        typeof booking.kmRun === "number"
          ? String(booking.kmRun)
          : ""
      );

      setEstimatedDeliveryAt(booking.estimatedDeliveryAt ?? "");

      setNextRecommendedServiceDate(
        booking.nextRecommendedServiceDate ?? ""
      );

      setReportedComplaints(booking.reportedComplaints ?? "");

      setLabourCost(
        typeof booking.labourCost === "number"
          ? String(booking.labourCost)
          : ""
      );

      setPartsTotal(
        typeof booking.partsTotal === "number"
          ? String(booking.partsTotal)
          : ""
      );

      setPreExistingDamages(booking.preExistingDamages ?? []);

      setConfirmStep(false);
      setOverrideReason("");
      setError("");
      setIsSaving(false);
    });

    return () => cancelAnimationFrame(frame);
  }, [booking]);

  const trackingCode = booking?.trackingCode;

  // Modal open aagum podhu database-la irundhu photos load pannum
  useEffect(() => {
    if (!isOpen || !trackingCode) return;

    let cancelled = false;

    const loadPhotos = async () => {
      try {
        const res = await fetch(
          `/api/admin/services/${encodeURIComponent(trackingCode)}`,
          { cache: "no-store" }
        );

        const data = await res.json();

        if (!res.ok) throw new Error(data.error);
        if (cancelled) return;

        setSavedPhotos(data.photos);
        setVehiclePhotos((current) => ({
          ...data.photos,
          ...current,
        }));
      } catch (err) {
        console.error("Photo load error:", err);
        if (!cancelled) setError("Unable to load saved photos.");
      }
    };

    void loadPhotos();

    return () => {
      cancelled = true;
      setVehiclePhotos({});
      setSavedPhotos({});
    };
  }, [isOpen, trackingCode]);

  if (!booking || !session) return null;

  const statusOptions: SelectOption[] = ALL_STATUSES.map((status) => ({
    label: status,
    value: status,
  }));

  const statusChanged = newStatus !== booking.status;

  const unfinishedCount = getNormalizedServiceItems(booking).filter(
    (item) => item.status !== "Completed"
  ).length;

  const needsOverride =
    statusChanged &&
    newStatus === ServiceStatus.READY_FOR_DELIVERY &&
    unfinishedCount > 0;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isSaving) return;

    setError("");

    // Estimated cost validation
    const parsedCost =
      costInput.trim() === ""
        ? undefined
        : Number(costInput.trim());

    if (
      parsedCost !== undefined &&
      (!Number.isFinite(parsedCost) || parsedCost < 0)
    ) {
      setError(
        "Estimated cost must be a valid non-negative number."
      );
      return;
    }

    // KM validation
    if (
      kmRun.trim() !== "" &&
      (!Number.isInteger(Number(kmRun)) || Number(kmRun) < 0)
    ) {
      setError("KM Run must be a valid non-negative whole number.");
      return;
    }

    // Registration validation
    if (registrationNumber.trim()) {
      const regErr = validateRegistrationNumber(
        registrationNumber,
        false
      );

      if (regErr) {
        setError(regErr);
        return;
      }
    }

    // Delivery date validation
    if (
      estimatedDeliveryAt !==
      (booking.estimatedDeliveryAt ?? "")
    ) {
      const deliveryErr =
        validateEstimatedDeliveryDateTime(estimatedDeliveryAt);

      if (deliveryErr) {
        setError(deliveryErr);
        return;
      }
    }

    // Next service date validation
    if (
      nextRecommendedServiceDate !==
      (booking.nextRecommendedServiceDate ?? "")
    ) {
      const nextServiceErr =
        validateNextRecommendedServiceDate(
          nextRecommendedServiceDate
        );

      if (nextServiceErr) {
        setError(nextServiceErr);
        return;
      }
    }

    // Ready for Delivery override validation
    if (needsOverride && !overrideReason.trim()) {
      setError(
        `Cannot mark Ready for Delivery while ${unfinishedCount} service(s) remain Pending or In Progress. Complete them in All Cars → Current Job Card or enter an Admin Override Reason.`
      );
      return;
    }

    // First click asks for status confirmation
    if (statusChanged && !confirmStep) {
      setConfirmStep(true);
      return;
    }

    setIsSaving(true);

    // Maarina photos mattum anuppum; delete panna photo-ku null
    const photoChanges = Object.fromEntries(
      JOB_CARD_PHOTO_SLOTS.filter(
        ({ key }) => vehiclePhotos[key] !== savedPhotos[key]
      ).map(({ key }) => [key, vehiclePhotos[key] ?? null])
    );

    try {
      // Save supported fields to PostgreSQL
      const response = await fetch(
        `/api/admin/services/${encodeURIComponent(
          booking.trackingCode
        )}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            // Service status
            status: newStatus,
            jobCardPhotos: photoChanges,

            // Vehicle details
            vehicleBrand: vehicleBrand.trim(),
            vehicleModel: vehicleModel.trim(),
            fuelType,
            registrationNumber:
              normalizeRegistrationNumber(registrationNumber),
            kmRun: kmRun.trim()
              ? Number(kmRun)
              : null,

            // Job Card and service details
            adminRemarks: adminRemarks.trim() || null,
            estimatedCompletionTime: eta.trim() || null,
            estimatedCost: parsedCost ?? null,
            overrideReason: needsOverride
              ? overrideReason.trim()
              : null,

            estimatedDeliveryAt: estimatedDeliveryAt || null,
            nextRecommendedServiceDate:
              nextRecommendedServiceDate || null,
            reportedComplaints: reportedComplaints.trim() || null,

            // Cost details
            labourCost: labourCost.trim()
              ? Number(labourCost)
              : null,
            partsTotal: partsTotal.trim()
              ? Number(partsTotal)
              : null,

            // Audit information
            updatedBy: session.user.fullName,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error ?? "Unable to update service booking."
        );
      }

      // Update existing local store after database success
      const statusRes = updateServiceRequest({
        trackingCode: booking.trackingCode,
        newStatus,
        adminName: session.user.fullName,
        adminRole: session.user.role,
        adminRemarks,
        estimatedCompletionTime: eta,
        estimatedCost: parsedCost,
        overrideReason: needsOverride
          ? overrideReason
          : undefined,
      });

      const jobCardRes = updateServiceJobCard({
        trackingCode: booking.trackingCode,
        adminName: session.user.fullName,
        adminRole: session.user.role,
        vehicleBrand,
        vehicleModel,
        fuelType,
        registrationNumber,
        kmRun: kmRun.trim()
          ? Number(kmRun)
          : undefined,
        vehiclePhotos,
        preExistingDamages,
        estimatedDeliveryAt,
        nextRecommendedServiceDate,
        reportedComplaints,
        labourCost: labourCost.trim()
          ? Number(labourCost)
          : undefined,
        partsTotal: partsTotal.trim()
          ? Number(partsTotal)
          : undefined,
      });

      showToast({
        type: "success",
        title: "Service Job Card Updated",
        description: `${booking.trackingCode} saved successfully.`,
      });

      onClose();

      // WhatsApp preview
      if (
        jobCardRes.deliveryChanged &&
        jobCardRes.whatsappPreview
      ) {
        onStatusUpdatedWithWhatsApp({
          trackingCode: booking.trackingCode,
          customerName: booking.customerName,
          recipientNumber: booking.whatsappNumber,
          trigger: "Estimated Delivery Updated",
          messageBody: jobCardRes.whatsappPreview,
        });
      } else if (
        statusRes.statusChanged &&
        statusRes.whatsappPreview
      ) {
        onStatusUpdatedWithWhatsApp({
          trackingCode: booking.trackingCode,
          customerName: booking.customerName,
          recipientNumber: booking.whatsappNumber,
          trigger: `Service status updated: ${newStatus}`,
          messageBody: statusRes.whatsappPreview,
        });
      }
    } catch (err) {
      console.error("Service update error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to update service booking."
      );

      setConfirmStep(false);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Update Service & Job Card • ${booking.trackingCode}`}
      description={`${booking.carModel} — Current status: ${booking.status}`}
      size="lg"
    >
      <form onSubmit={handleSave} className="space-y-4">
        <Select
          label="Service Status"
          options={statusOptions}
          value={newStatus}
          onChange={(e) => {
            setNewStatus(e.target.value as ServiceStatus);
            setConfirmStep(false);
            setError("");
          }}
        />

        {needsOverride && (
          <div className="rounded-xl bg-amber-500/15 border border-amber-400/35 p-3.5 space-y-2 text-xs text-white">
            <p className="font-bold">
              {unfinishedCount} requested service(s) are still Pending or In Progress
            </p>

            <p className="text-white/85">
              Ready for Delivery is normally set automatically when all
              services are completed. To override, provide a reason
              (recorded in Activity History):
            </p>

            <Input
              label="Admin Override Reason"
              placeholder="e.g. Customer requested early pickup; remaining check deferred"
              value={overrideReason}
              onChange={(e) => setOverrideReason(e.target.value)}
            />
          </div>
        )}

        <VehicleSelector
          key={booking.trackingCode}
          compact
          required={false}
          value={{
            vehicleBrand,
            vehicleModel,
            fuelType,
          }}
          onChange={(next) => {
            setVehicleBrand(next.vehicleBrand);
            setVehicleModel(next.vehicleModel);
            setFuelType(next.fuelType);
          }}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <Input
            label="MAC / Registration Number"
            placeholder="e.g. TN30AB2000"
            maxLength={10}
            value={registrationNumber}
            onChange={(e) =>
              setRegistrationNumber(
                normalizeRegistrationNumber(e.target.value)
              )
            }
          />

          <Input
            label="KM Run / Odometer"
            type="number"
            min={0}
            value={kmRun}
            onChange={(e) => setKmRun(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <Input
            label="Estimated Delivery Date & Time"
            type="datetime-local"
            min={getLocalDateTimeMin()}
            value={estimatedDeliveryAt}
            onChange={(e) =>
              setEstimatedDeliveryAt(e.target.value)
            }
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

          <Input
            label="Estimated Completion Label (Optional)"
            placeholder="e.g. Today, 6:00 PM"
            value={eta}
            onChange={(e) => setEta(e.target.value)}
            maxLength={60}
          />

          <Input
            label="Labour Cost in ₹ (Optional)"
            inputMode="numeric"
            value={labourCost}
            onChange={(e) =>
              setLabourCost(
                e.target.value.replace(/[^\d]/g, "")
              )
            }
          />

          <Input
            label="Spare Parts Selling Total in ₹ (Optional)"
            inputMode="numeric"
            value={partsTotal}
            onChange={(e) =>
              setPartsTotal(
                e.target.value.replace(/[^\d]/g, "")
              )
            }
          />
        </div>

        <Input
          label="Total Estimated Cost in ₹ (Optional)"
          placeholder="e.g. 4500"
          inputMode="numeric"
          value={costInput}
          onChange={(e) =>
            setCostInput(
              e.target.value.replace(/[^\d]/g, "")
            )
          }
        />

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
          placeholder="Record vehicle issues/complaints reported by the customer..."
          value={reportedComplaints}
          onChange={(e) =>
            setReportedComplaints(e.target.value)
          }
          rows={2}
          maxLength={400}
        />

        <Textarea
          label="Workshop / Admin Remarks (Optional)"
          placeholder="Add technician notes or customer-facing progress update..."
          value={adminRemarks}
          onChange={(e) => setAdminRemarks(e.target.value)}
          rows={3}
          maxLength={400}
        />

        {confirmStep && statusChanged && (
          <div className="rounded-xl bg-amber-500/15 border border-amber-400/30 p-3.5 flex items-start gap-2.5 text-xs text-amber-100">
            <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />

            <div>
              <p className="font-bold">
                Confirm Status Transition
              </p>

              <p className="mt-0.5">
                Change <strong>{booking.trackingCode}</strong> from{" "}
                <strong>{booking.status}</strong> to{" "}
                <strong>{newStatus}</strong>? This will update Customer
                Tracking and generate a WhatsApp preview.
              </p>
            </div>
          </div>
        )}

        {error && (
          <p className="text-xs font-medium text-white">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button
            type="button"
            variant="ghost"
            disabled={isSaving}
            onClick={onClose}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            disabled={isSaving}
            variant={confirmStep ? "accent" : "primary"}
            leftIcon={
              <CheckCircle2 className="h-4 w-4" />
            }
          >
            {isSaving
              ? "Saving..."
              : confirmStep
                ? "Confirm & Save Update"
                : "Save Changes"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}