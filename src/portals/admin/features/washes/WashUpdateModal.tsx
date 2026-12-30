"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { WashStatus } from "@shared/enums";
import { WASH_STATUS_FLOW } from "@shared/constants/workflows";
import type { PreExistingDamageEntry, WashRequest } from "@shared/types";
import {
  normalizeRegistrationNumber,
  validateRegistrationNumber,
} from "@shared/utils/validators";
import { useAdminAuth } from "@portals/admin/context/AdminAuthContext";
import { useAppStore } from "@shared/context/AppStoreContext";
import {
  Button,
  Input,
  Modal,
  Select,
  Textarea,
  useToast,
  type SelectOption,
} from "@shared/components/ui";
import { PreExistingDamageInput } from "@shared/components/common/PreExistingDamageInput";
import { VehicleSelector } from "@shared/components/common/VehicleSelector";

interface WashUpdateModalProps {
  booking: WashRequest | null;
  isOpen: boolean;
  onClose: () => void;
}

const STATUS_OPTIONS: SelectOption[] = WASH_STATUS_FLOW.map((s) => ({
  label: s,
  value: s,
}));

export function WashUpdateModal({
  booking,
  isOpen,
  onClose,
}: WashUpdateModalProps) {
  const { session } = useAdminAuth();
  const { updateWashStatus } = useAppStore();
  const { showToast } = useToast();

  const [newStatus, setNewStatus] = useState<WashStatus>(WashStatus.REGISTERED);
  const [adminRemarks, setAdminRemarks] = useState("");
  const [vehicleBrand, setVehicleBrand] = useState("");
  const [vehicleModel, setVehicleModel] = useState("");
  const [fuelType, setFuelType] = useState("");
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [kmRun, setKmRun] = useState("");
  const [preExistingDamages, setPreExistingDamages] = useState<
    PreExistingDamageEntry[]
  >([]);

  useEffect(() => {
    if (!booking) return;
    const frame = requestAnimationFrame(() => {
      setNewStatus(booking.status);
      setAdminRemarks(booking.adminRemarks ?? "");
      setVehicleBrand(booking.vehicleBrand ?? "");
      setVehicleModel(booking.vehicleModel ?? "");
      setFuelType(booking.fuelType ?? "");
      setRegistrationNumber(booking.registrationNumber ?? "");
      setKmRun(typeof booking.kmRun === "number" ? String(booking.kmRun) : "");
      setPreExistingDamages(booking.preExistingDamages ?? []);
    });
    return () => cancelAnimationFrame(frame);
  }, [booking]);

  if (!booking || !session) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (registrationNumber.trim()) {
      const regErr = validateRegistrationNumber(registrationNumber, false);

      if (regErr) {
        showToast({
          type: "error",
          title: "Invalid Registration Number",
          description: regErr,
        });
        return;
      }
    }

    const res = await updateWashStatus({
      trackingCode: booking.trackingCode,
      newStatus,
      adminName: session.user.fullName,
      adminRemarks,
      vehicleBrand,
      vehicleModel,
      fuelType,
      registrationNumber,
      kmRun: kmRun.trim() ? Number(kmRun) : undefined,
      preExistingDamages,
    });

    if (!res.ok) {
      showToast({
        type: "error",
        title: "Update Failed",
        description: res.error ?? "Unable to update wash status.",
      });
      return;
    }

    showToast({
      type: "success",
      title: "Wash Status Updated",
      description: `${booking.trackingCode} is now ${newStatus}.`,
    });

    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Update Wash Status • ${booking.trackingCode}`}
      description={`${booking.carModel} • ${booking.washPackage}`}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Select
          label="Wash Status"
          options={STATUS_OPTIONS}
          value={newStatus}
          onChange={(e) => setNewStatus(e.target.value as WashStatus)}
        />

        <VehicleSelector
          key={booking.trackingCode}
          compact
          required={false}
          value={{ vehicleBrand, vehicleModel, fuelType }}
          onChange={(next) => {
            setVehicleBrand(next.vehicleBrand);
            setVehicleModel(next.vehicleModel);
            setFuelType(next.fuelType);
          }}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <Input
            label="Registration Number"
            placeholder="e.g. TN30AB2000"
            maxLength={10}
            value={registrationNumber}
            onChange={(e) =>
              setRegistrationNumber(normalizeRegistrationNumber(e.target.value))
            }
          />
          <Input
            label="KM Run (Optional)"
            type="number"
            min={0}
            value={kmRun}
            onChange={(e) => setKmRun(e.target.value)}
          />
        </div>

        <PreExistingDamageInput
          entries={preExistingDamages}
          onChange={setPreExistingDamages}
        />

        <Textarea
          label="Admin Remarks (Optional)"
          placeholder="Add wash bay notes..."
          value={adminRemarks}
          onChange={(e) => setAdminRemarks(e.target.value)}
          rows={3}
          maxLength={300}
        />

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            leftIcon={<CheckCircle2 className="h-4 w-4" />}
          >
            Save Status
          </Button>
        </div>
      </form>
    </Modal>
  );
}
