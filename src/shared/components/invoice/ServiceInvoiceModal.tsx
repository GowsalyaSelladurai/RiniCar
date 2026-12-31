"use client";

import React, { useEffect, useState } from "react";
import {
  Download,
  FileText,
  MessageCircle,
  Save,
  Plus,
  Trash2,
} from "lucide-react";

import { BRAND_INFO } from "@shared/constants/brand";
import type { ServiceRequest } from "@shared/types";
import { formatDateTime, formatInr } from "@shared/utils/formatters";
import { buildInvoiceWhatsAppPreview } from "@shared/utils/tracking";
import { downloadInvoicePdf } from "@shared/utils/downloadInvoicePdf";
import { Badge, Button, Modal } from "@shared/components/ui";
import { JOB_CARD_PHOTO_SLOTS } from "@shared/components/common/JobCardPhotosInput";
import { PreExistingDamageReport } from "@shared/components/common/PreExistingDamageInput";
import type { WhatsAppPreviewPayload } from "@shared/components/common/WhatsAppPreviewModal";

const INSPECTION_ITEMS = [
  "Engine condition",
  "Engine oil",
  "Coolant",
  "Brake system",
  "Battery",
  "Tyres",
  "Lights and indicators",
  "Air conditioning",
  "Wiper and washer",
  "Suspension",
  "Exterior body",
  "Interior condition",
];

type InspectionStatus = "Good" | "Needs Attention" | "Not Checked";

interface JobCardDraft {
  customerEmail: string;
  customerAddress: string;
  transmission: string;
  vin: string;
  serviceAdvisor: string;
  assignedTechnician: string;
  receivedDate: string;
  expectedDelivery: string;
  inspection: Record<string, InspectionStatus>;
  inspectionNotes: string;
  technicianObservations: string;
  additionalWork: string;
  approvalStatus: string;
  approvalDate: string;
  approvalNotes: string;
  qualityChecks: Record<string, boolean>;
  qualityInspector: string;
  qualityRemarks: string;
  deliveryDate: string;
  deliveredBy: string;
  customerReceivedVehicle: boolean;
  customerReceivedInvoice: boolean;
  nextServiceInfo: string;
  labourRows: Array<{
    id: string;
    description: string;
    quantity: number;
    rate: number;
  }>;
  partRows: Array<{
    id: string;
    description: string;
    quantity: number;
    rate: number;
  }>;
}

type BookingWithJobCard = ServiceRequest & {
  jobCardDraft?: JobCardDraft;
};

interface ServiceInvoiceModalProps {
  booking: ServiceRequest | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenWhatsApp?: (payload: WhatsAppPreviewPayload) => void;
  onUpdate?: (booking: ServiceRequest) => void;
  readOnly?: boolean;
}

const inputClass =
  "w-full rounded-lg border border-white/20 bg-[#091827] px-3 py-2 text-sm text-white placeholder:text-white/40 outline-none focus:border-sky-400";

const labelClass = "mb-1 block text-xs font-semibold text-white/75";

const sectionClass =
  "rounded-xl border border-white/15 bg-white/[0.05] p-4 space-y-3";

const defaultInspection = (): Record<string, InspectionStatus> =>
  Object.fromEntries(
    INSPECTION_ITEMS.map((item) => [item, "Not Checked"])
  ) as Record<string, InspectionStatus>;

const createDraft = (booking: ServiceRequest): JobCardDraft => {
  const saved = (booking as BookingWithJobCard).jobCardDraft;

  if (saved) {
    return {
      customerEmail: saved.customerEmail ?? "",
      customerAddress: saved.customerAddress ?? "",
      transmission: saved.transmission ?? "",
      vin: saved.vin ?? "",
      serviceAdvisor: saved.serviceAdvisor ?? "",
      assignedTechnician: saved.assignedTechnician ?? "",
      receivedDate: saved.receivedDate ?? "",
      expectedDelivery: saved.expectedDelivery ?? "",
      inspection: {
        ...defaultInspection(),
        ...(saved.inspection ?? {}),
      },
      inspectionNotes: saved.inspectionNotes ?? "",
      technicianObservations: saved.technicianObservations ?? "",
      additionalWork: saved.additionalWork ?? "",
      approvalStatus: saved.approvalStatus ?? "Pending",
      approvalDate: saved.approvalDate ?? "",
      approvalNotes: saved.approvalNotes ?? "",
      qualityChecks: {
        workCompleted: false,
        roadTest: false,
        vehicleCleaned: false,
        toolsChecked: false,
        ...(saved.qualityChecks ?? {}),
      },
      qualityInspector: saved.qualityInspector ?? "",
      qualityRemarks: saved.qualityRemarks ?? "",
      deliveryDate: saved.deliveryDate ?? "",
      deliveredBy: saved.deliveredBy ?? "",
      customerReceivedVehicle: saved.customerReceivedVehicle ?? false,
      customerReceivedInvoice: saved.customerReceivedInvoice ?? false,
      nextServiceInfo: saved.nextServiceInfo ?? "",
      labourRows: saved.labourRows ?? [],
      partRows: saved.partRows ?? [],
    };
  }

  return {
    customerEmail: "",
    customerAddress: "",
    transmission: "",
    vin: "",
    serviceAdvisor: "",
    assignedTechnician: "",
    receivedDate: booking.createdAt?.slice(0, 16) ?? "",
    expectedDelivery: booking.estimatedDeliveryAt?.slice(0, 16) ?? "",
    inspection: defaultInspection(),
    inspectionNotes: "",
    technicianObservations: "",
    additionalWork: "",
    approvalStatus: "Pending",
    approvalDate: "",
    approvalNotes: "",
    qualityChecks: {
      workCompleted: false,
      roadTest: false,
      vehicleCleaned: false,
      toolsChecked: false,
    },
    qualityInspector: "",
    qualityRemarks: "",
    deliveryDate: booking.deliveredAt?.slice(0, 16) ?? "",
    deliveredBy: "",
    customerReceivedVehicle: false,
    customerReceivedInvoice: false,
    nextServiceInfo:
      booking.nextRecommendedServiceDate?.slice(0, 10) ?? "",
    labourRows: [],
    partRows: [],
  };
};

/* Reusable input: displays plain text in Customer view. */
function DraftInput({
  label,
  value,
  onChange,
  readOnly,
  type = "text",
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  readOnly: boolean;
  type?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <label className={labelClass}>{label}</label>
      {readOnly ? (
        <div className={`${inputClass} min-h-[38px] whitespace-pre-wrap break-words`}>
          {value || "Not recorded"}
        </div>
      ) : (
        <input
          className={inputClass}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
        />
      )}
    </div>
  );
}

/* Reusable textarea: displays plain text in Customer view. */
function DraftTextarea({
  label,
  value,
  onChange,
  readOnly,
  rows = 3,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  readOnly: boolean;
  rows?: number;
  placeholder?: string;
}) {
  return (
    <div>
      <label className={labelClass}>{label}</label>
      {readOnly ? (
        <div className={`${inputClass} min-h-[65px] whitespace-pre-wrap break-words`}>
          {value || "Not recorded"}
        </div>
      ) : (
        <textarea
          className={inputClass}
          rows={rows}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
        />
      )}
    </div>
  );
}

/* Reusable dropdown: plain text for Customer. */
function DraftSelect({
  label,
  value,
  options,
  onChange,
  readOnly,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  readOnly: boolean;
}) {
  return (
    <div>
      <label className={labelClass}>{label}</label>
      {readOnly ? (
        <div className={`${inputClass} min-h-[38px]`}>
          {value || "Not recorded"}
        </div>
      ) : (
        <select
          className={inputClass}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        >
          {options.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      )}
    </div>
  );
}

/* Reusable checkbox: status text for Customer. */
function DraftCheckbox({
  label,
  checked,
  onChange,
  readOnly,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  readOnly: boolean;
}) {
  if (readOnly) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-black/10 p-2 text-sm">
        <span>{label}</span>
        <span className={checked ? "text-emerald-300" : "text-white/60"}>
          {checked ? "Completed" : "Not completed"}
        </span>
      </div>
    );
  }

  return (
    <label className="flex items-center gap-2 text-sm">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 accent-sky-500"
      />
      {label}
    </label>
  );
}

export function ServiceInvoiceModal({
  booking,
  isOpen,
  onClose,
  onOpenWhatsApp,
  onUpdate,
  readOnly = false,
}: ServiceInvoiceModalProps) {
  const [draft, setDraft] = useState<JobCardDraft | null>(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);

  // Latest photos used for display only.
  const [displayPhotos, setDisplayPhotos] = useState(
    booking?.vehiclePhotos ?? {}
  );

  /*
   * Admin:
   * Fetch latest data from admin API.
   *
   * Customer:
   * Do not call admin API.
   * Use jobCardDraft supplied by the customer tracking API.
   */
  useEffect(() => {
    if (!isOpen || !booking?.trackingCode) return;

    let cancelled = false;

    const loadData = async () => {
      setDraft(createDraft(booking));

      // Initially show photos from the supplied booking.
      setDisplayPhotos(booking.vehiclePhotos ?? {});

      if (readOnly) {
        return;
      }

      setLoading(true);

      try {
        const response = await fetch("/api/admin/services", {
          method: "GET",
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.error || "Unable to load Job Card details."
          );
        }

        const latestService = result.services?.find(
          (service: BookingWithJobCard) =>
            service.trackingCode === booking.trackingCode
        );

        if (!latestService) {
          throw new Error("Service booking was not found.");
        }

        if (cancelled) return;

        setDraft(createDraft(latestService));

        // Update photos with the latest photos returned by the API.
        setDisplayPhotos(latestService.vehiclePhotos ?? {});

        onUpdate?.(latestService as ServiceRequest);
      } catch (error) {
        console.error("Job Card load error:", error);

        if (!cancelled) {
          alert(
            error instanceof Error
              ? error.message
              : "Unable to load Job Card details."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      cancelled = true;
    };
  }, [isOpen, booking?.trackingCode, readOnly]);

  if (!booking || !draft) return null;

  const update = <K extends keyof JobCardDraft,>(
    key: K,
    value: JobCardDraft[K]
  ) => {
    if (readOnly) return;

    setDraft((previous) =>
      previous ? { ...previous, [key]: value } : previous
    );
  };

  const updateInspection = (
    item: string,
    value: InspectionStatus
  ) => {
    if (readOnly) return;

    setDraft((previous) =>
      previous
        ? {
            ...previous,
            inspection: {
              ...previous.inspection,
              [item]: value,
            },
          }
        : previous
    );
  };

  const updateQuality = (key: string, checked: boolean) => {
    if (readOnly) return;

    setDraft((previous) =>
      previous
        ? {
            ...previous,
            qualityChecks: {
              ...previous.qualityChecks,
              [key]: checked,
            },
          }
        : previous
    );
  };

  const billingData = booking.billing as
    | {
        serviceItems?: Array<{
          id?: string;
          name: string;
          rate: number;
        }>;
        spareParts?: Array<{
          id: string;
          name: string;
          quantity: number;
          sellingRate: number;
        }>;
        labourCost?: number;
        partsTotal?: number;
        discount?: number;
        taxPercent?: number;
        subtotal?: number;
        grandTotal?: number;
      }
    | null
    | undefined;

  const serviceItems = billingData?.serviceItems ?? [];
  const spareParts = billingData?.spareParts ?? [];

  const serviceItemsTotal = serviceItems.reduce(
    (sum, item) => sum + (Number(item.rate) || 0),
    0
  );

  const labourCost =
    Number(
      billingData?.labourCost ??
        booking.labourCost ??
        serviceItemsTotal
    ) || 0;

  const calculatedPartsTotal = spareParts.reduce(
    (sum, part) =>
      sum +
      (Number(part.quantity) || 0) *
        (Number(part.sellingRate) || 0),
    0
  );

  const partsTotal =
    Number(
      billingData?.partsTotal ??
        booking.partsTotal ??
        calculatedPartsTotal
    ) || 0;

  const discount = Number(billingData?.discount) || 0;
  const taxPercent = Number(billingData?.taxPercent) || 0;

  const subtotal = Number(
    billingData?.subtotal ??
      serviceItemsTotal + labourCost + partsTotal
  );

  const taxAmount = Math.round(
    Math.max(0, subtotal - discount) * (taxPercent / 100)
  );

  const grandTotal = Number(
    billingData?.grandTotal ??
      Math.max(0, subtotal - discount) + taxAmount
  );

  const labourRowsTotal = draft.labourRows.reduce(
    (sum, row) => sum + row.quantity * row.rate,
    0
  );

  const partRowsTotal = draft.partRows.reduce(
    (sum, row) => sum + row.quantity * row.rate,
    0
  );

  // Use the latest photo data for the Job Card display.
  const uploadedPhotos = JOB_CARD_PHOTO_SLOTS.filter(
    (slot) => Boolean(displayPhotos?.[slot.key])
  );

  const handleApplyChanges = async () => {
    if (readOnly || !booking || !draft || saving) return;

    try {
      setSaving(true);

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
            jobCardDraft: draft,
            estimatedDeliveryAt: draft.expectedDelivery
              ? new Date(draft.expectedDelivery).toISOString()
              : null,
            nextRecommendedServiceDate: draft.nextServiceInfo
              ? new Date(
                  `${draft.nextServiceInfo}T00:00:00`
                ).toISOString()
              : null,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Unable to save Job Card details."
        );
      }

      if (!result.service) {
        throw new Error(
          "Updated Job Card data was not returned by the API."
        );
      }

      const savedService = result.service as BookingWithJobCard;

      setDraft(createDraft(savedService));

      // Keep latest photos after saving other Job Card details.
      setDisplayPhotos(savedService.vehiclePhotos ?? displayPhotos);

      onUpdate?.(savedService);

      alert("Job Card details saved successfully!");
      onClose();
    } catch (error) {
      console.error("Job Card save error:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Failed to save Job Card details."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadPdf = () => {
    const amounts: Array<[string, number]> = [];

    if (serviceItems.length > 0) {
      amounts.push(["Service Items Total", serviceItemsTotal]);
    }

    amounts.push(["Labour Cost", labourCost]);
    amounts.push(["Spare Parts (Selling Total)", partsTotal]);

    if (discount > 0) {
      amounts.push(["Discount", -discount]);
    }

    if (taxPercent > 0) {
      amounts.push([`Tax (${taxPercent}%)`, taxAmount]);
    }

    const currentBooking = {
      ...booking,
      estimatedDeliveryAt: draft.expectedDelivery
        ? new Date(draft.expectedDelivery).toISOString()
        : booking.estimatedDeliveryAt,
      nextRecommendedServiceDate: draft.nextServiceInfo
        ? new Date(
            `${draft.nextServiceInfo}T00:00:00`
          ).toISOString()
        : booking.nextRecommendedServiceDate,
      deliveredAt: draft.deliveryDate
        ? new Date(draft.deliveryDate).toISOString()
        : booking.deliveredAt,
    };

    downloadInvoicePdf({
      fileName: `Invoice-${booking.trackingCode}.pdf`,
      brandName: BRAND_INFO.name,
      brandTagline: BRAND_INFO.tagline,
      brandAddress: BRAND_INFO.address,
      trackingCode: booking.trackingCode,
      date: formatDateTime(booking.updatedAt),

      details: [
        ["Customer", booking.customerName],
        ["Customer Email", draft.customerEmail || "Not recorded"],
        ["Customer Address", draft.customerAddress || "Not recorded"],
        ["Vehicle", booking.carModel],
        ["Fuel Type", booking.fuelType || "Not recorded"],
        ["Registration No.", booking.registrationNumber || "Not recorded"],
        [
          "KM Run",
          booking.kmRun !== undefined
            ? `${booking.kmRun.toLocaleString("en-IN")} km`
            : "Not recorded",
        ],
        ["Transmission", draft.transmission || "Not recorded"],
        ["VIN / Chassis Number", draft.vin || "Not recorded"],
        ["Service Advisor", draft.serviceAdvisor || "Not assigned"],
        [
          "Assigned Technician",
          draft.assignedTechnician || "Not assigned",
        ],
        ["Vehicle Received", draft.receivedDate || "Not recorded"],
        [
          "Estimated Delivery",
          currentBooking.estimatedDeliveryAt
            ? formatDateTime(currentBooking.estimatedDeliveryAt)
            : booking.estimatedCompletionTime || "To be confirmed",
        ],
        [
          "Next Recommended Service",
          currentBooking.nextRecommendedServiceDate?.slice(0, 10) ||
            "To be advised",
        ],
        ["Approval Status", draft.approvalStatus || "Pending"],
        ["Approval Date", draft.approvalDate || "Not recorded"],
        ["Quality Inspector", draft.qualityInspector || "Not recorded"],
        ["Delivery Date", draft.deliveryDate || "Not recorded"],
        ["Delivered By", draft.deliveredBy || "Not recorded"],
      ],

      complaints: booking.reportedComplaints,

      services:
        serviceItems.length > 0
          ? serviceItems.map((item) => item.name)
          : booking.servicesRequired,

      parts: spareParts.map(
        (part): [string, number] => [
          `${part.name} x ${part.quantity}`,
          part.quantity * part.sellingRate,
        ]
      ),

      amounts,
      grandTotal,

      photos: uploadedPhotos.map((slot) => ({
        label: slot.label,
        src: displayPhotos?.[slot.key] as string,
      })),

      jobCardDraft: draft,
    });
  };

  const handleWhatsAppShare = () => {
    if (readOnly || !onOpenWhatsApp) return;

    onOpenWhatsApp({
      customerName: booking.customerName,
      recipientNumber: booking.whatsappNumber,
      trackingCode: booking.trackingCode,
      trigger: "Invoice Summary",
      messageBody: buildInvoiceWhatsAppPreview({
        customerName: booking.customerName,
        trackingCode: booking.trackingCode,
        carModel: booking.carModel,
        grandTotal,
      }),
    });
  };

  const addLabourRow = () => {
    if (readOnly) return;

    update("labourRows", [
      ...draft.labourRows,
      {
        id: crypto.randomUUID(),
        description: "",
        quantity: 1,
        rate: 0,
      },
    ]);
  };

  const addPartRow = () => {
    if (readOnly) return;

    update("partRows", [
      ...draft.partRows,
      {
        id: crypto.randomUUID(),
        description: "",
        quantity: 1,
        rate: 0,
      },
    ]);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={saving ? () => {} : onClose}
      title={`Professional Service Job Card • ${booking.trackingCode}`}
      description={
        readOnly
          ? "View your vehicle service, inspection, approval and delivery details."
          : "Complete vehicle service, inspection, approval, billing and delivery details."
      }
      size="lg"
      footer={
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={saving}
          >
            Close
          </Button>

          {!readOnly && onOpenWhatsApp && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={handleWhatsAppShare}
              leftIcon={<MessageCircle className="h-4 w-4" />}
              disabled={saving}
            >
              WhatsApp Invoice Preview
            </Button>
          )}

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleDownloadPdf}
            leftIcon={<Download className="h-4 w-4" />}
            disabled={saving || loading}
          >
            Download Invoice PDF
          </Button>

          {!readOnly && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={handleApplyChanges}
              leftIcon={<Save className="h-4 w-4" />}
              disabled={saving || loading}
            >
              {loading
                ? "Loading..."
                : saving
                  ? "Saving..."
                  : "Apply Job Card Changes"}
            </Button>
          )}
        </div>
      }
    >
      <div className="space-y-4 text-sm text-white">
        {loading && (
          <div className="rounded-lg border border-sky-400/30 bg-sky-500/10 p-3 text-center text-xs text-sky-200">
            Loading latest saved Job Card details...
          </div>
        )}

        {/* PROFESSIONAL HEADER */}
        <div className="rounded-2xl border border-white/15 bg-[#0E2E48] p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                <h3 className="text-lg font-extrabold">
                  {BRAND_INFO.name}
                </h3>
              </div>
              <p className="mt-1 text-xs text-white/75">
                {BRAND_INFO.tagline}
              </p>
              <p className="text-xs text-white/75">
                {BRAND_INFO.address}
              </p>
            </div>

            <div className="text-right">
              <Badge variant="info">WORK ORDER</Badge>
              <p className="mt-1 font-mono font-bold">
                {booking.trackingCode}
              </p>
              <p className="text-xs text-white/75">
                Status: {booking.status}
              </p>
            </div>
          </div>
        </div>

        {/* 1. CUSTOMER INFORMATION */}
        <section className={sectionClass}>
          <h4 className="font-bold uppercase tracking-wide">
            1. Customer Information
          </h4>

          <div className="grid gap-3 sm:grid-cols-2">
            <DraftInput
              label="Customer Name"
              value={booking.customerName}
              onChange={() => {}}
              readOnly
            />

            <DraftInput
              label="Mobile Number"
              value={booking.whatsappNumber}
              onChange={() => {}}
              readOnly
            />

            <DraftInput
              label="Email Address"
              value={draft.customerEmail}
              onChange={(v) => update("customerEmail", v)}
              readOnly={readOnly}
              type="email"
              placeholder="Customer email"
            />

            <DraftInput
              label="Address"
              value={draft.customerAddress}
              onChange={(v) => update("customerAddress", v)}
              readOnly={readOnly}
              placeholder="Customer address"
            />
          </div>
        </section>

        {/* 2. VEHICLE INFORMATION */}
        <section className={sectionClass}>
          <h4 className="font-bold uppercase tracking-wide">
            2. Vehicle Information
          </h4>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ["Registration Number", booking.registrationNumber || "Not recorded"],
              ["Make / Brand", booking.vehicleBrand || "Not recorded"],
              ["Model", booking.vehicleModel || booking.carModel],
              ["Fuel Type", booking.fuelType || "Not recorded"],
              [
                "Odometer",
                booking.kmRun !== undefined
                  ? `${booking.kmRun} km`
                  : "Not recorded",
              ],
            ].map(([label, value]) => (
              <DraftInput
                key={label}
                label={label}
                value={value}
                onChange={() => {}}
                readOnly
              />
            ))}

            <DraftInput
              label="Transmission"
              value={draft.transmission}
              onChange={(v) => update("transmission", v)}
              readOnly={readOnly}
              placeholder="Manual / Automatic"
            />

            <div className="sm:col-span-2 lg:col-span-3">
              <DraftInput
                label="VIN / Chassis Number"
                value={draft.vin}
                onChange={(v) => update("vin", v)}
                readOnly={readOnly}
                placeholder="Enter VIN / chassis number"
              />
            </div>
          </div>
        </section>

        {/* 3. CUSTOMER COMPLAINT */}
        <section className={sectionClass}>
          <h4 className="font-bold uppercase tracking-wide">
            3. Customer Complaint / Service Request
          </h4>

          <DraftTextarea
            label="Reported Complaint"
            value={booking.reportedComplaints || booking.notes || ""}
            onChange={() => {}}
            readOnly
          />
        </section>

        {/* 4. WORKSHOP ASSIGNMENT */}
        <section className={sectionClass}>
          <h4 className="font-bold uppercase tracking-wide">
            4. Workshop Assignment
          </h4>

          <div className="grid gap-3 sm:grid-cols-2">
            <DraftInput
              label="Service Advisor"
              value={draft.serviceAdvisor}
              onChange={(v) => update("serviceAdvisor", v)}
              readOnly={readOnly}
              placeholder="Advisor name"
            />

            <DraftInput
              label="Assigned Technician"
              value={draft.assignedTechnician}
              onChange={(v) => update("assignedTechnician", v)}
              readOnly={readOnly}
              placeholder="Technician name"
            />

            <DraftInput
              label="Vehicle Received Date"
              type="datetime-local"
              value={draft.receivedDate}
              onChange={(v) => update("receivedDate", v)}
              readOnly={readOnly}
            />

            <DraftInput
              label="Expected Delivery"
              type="datetime-local"
              value={draft.expectedDelivery}
              onChange={(v) => update("expectedDelivery", v)}
              readOnly={readOnly}
            />
          </div>
        </section>

        {/* 5. INSPECTION CHECKLIST */}
        <section className={sectionClass}>
          <h4 className="font-bold uppercase tracking-wide">
            5. Vehicle Inspection Checklist
          </h4>

          <div className="space-y-2">
            {INSPECTION_ITEMS.map((item) => (
              <div
                key={item}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-black/10 p-2"
              >
                <span>{item}</span>

                <DraftSelect
                  label=""
                  value={draft.inspection[item] || "Not Checked"}
                  options={["Not Checked", "Good", "Needs Attention"]}
                  onChange={(v) =>
                    updateInspection(item, v as InspectionStatus)
                  }
                  readOnly={readOnly}
                />
              </div>
            ))}
          </div>
        </section>

        {/* 6. INSPECTION NOTES */}
        <section className={sectionClass}>
          <h4 className="font-bold uppercase tracking-wide">
            6. Inspection Notes & Technician Observations
          </h4>

          <DraftTextarea
            label="Inspection Notes"
            value={draft.inspectionNotes}
            onChange={(v) => update("inspectionNotes", v)}
            readOnly={readOnly}
          />

          <DraftTextarea
            label="Technician Observations"
            value={draft.technicianObservations}
            onChange={(v) => update("technicianObservations", v)}
            readOnly={readOnly}
          />

          <DraftTextarea
            label="Additional Work Recommended"
            value={draft.additionalWork}
            onChange={(v) => update("additionalWork", v)}
            readOnly={readOnly}
          />
        </section>

        {/* 7. VEHICLE PHOTOS */}
        <section className={sectionClass}>
          <h4 className="font-bold uppercase tracking-wide">
            7. Vehicle Photos
          </h4>

          {uploadedPhotos.length > 0 ? (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {uploadedPhotos.map((slot) => (
                <div
                  key={slot.key}
                  className="overflow-hidden rounded-lg border border-white/15 bg-[#0E2E48]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={displayPhotos?.[slot.key]}
                    alt={slot.label}
                    className="aspect-[16/10] w-full object-cover"
                  />
                  <p className="p-1 text-center text-[10px]">
                    {slot.label}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-white/60">
              No vehicle photos uploaded.
            </p>
          )}
        </section>

        {/* 8. EXISTING DAMAGE */}
        <section className={sectionClass}>
          <h4 className="font-bold uppercase tracking-wide">
            8. Existing Vehicle Damage
          </h4>

          <PreExistingDamageReport
            entries={booking.preExistingDamages}
          />
        </section>

        {/* 9. LABOUR */}
        <section className={sectionClass}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-bold uppercase tracking-wide">
              9. Labour & Service Items
            </h4>

            {!readOnly && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={addLabourRow}
              >
                <Plus className="mr-1 h-3.5 w-3.5" />
                Add Labour
              </Button>
            )}
          </div>

          {draft.labourRows.length === 0 && (
            <p className="text-xs text-white/60">
              No additional labour rows recorded.
            </p>
          )}

          {draft.labourRows.map((row) => (
            <div
              key={row.id}
              className="grid gap-2 sm:grid-cols-12"
            >
              <div className="sm:col-span-6">
                <DraftInput
                  label="Description"
                  value={row.description}
                  onChange={(v) =>
                    update(
                      "labourRows",
                      draft.labourRows.map((r) =>
                        r.id === row.id ? { ...r, description: v } : r
                      )
                    )
                  }
                  readOnly={readOnly}
                />
              </div>

              <div className="sm:col-span-2">
                <DraftInput
                  label="Quantity"
                  type="number"
                  value={String(row.quantity)}
                  onChange={(v) =>
                    update(
                      "labourRows",
                      draft.labourRows.map((r) =>
                        r.id === row.id
                          ? { ...r, quantity: Math.max(1, Number(v) || 1) }
                          : r
                      )
                    )
                  }
                  readOnly={readOnly}
                />
              </div>

              <div className="sm:col-span-3">
                <DraftInput
                  label="Rate"
                  type="number"
                  value={String(row.rate)}
                  onChange={(v) =>
                    update(
                      "labourRows",
                      draft.labourRows.map((r) =>
                        r.id === row.id
                          ? { ...r, rate: Math.max(0, Number(v) || 0) }
                          : r
                      )
                    )
                  }
                  readOnly={readOnly}
                />
              </div>

              {!readOnly && (
                <button
                  type="button"
                  className="flex justify-center rounded-lg p-2 text-red-300 hover:bg-red-500/10"
                  onClick={() =>
                    update(
                      "labourRows",
                      draft.labourRows.filter((r) => r.id !== row.id)
                    )
                  }
                  aria-label="Remove labour item"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}

          <div className="text-right text-xs text-white/80">
            Additional labour rows total:{" "}
            <strong>{formatInr(labourRowsTotal)}</strong>
          </div>

          <p className="text-xs text-white/60">
            Existing invoice labour cost: {formatInr(labourCost)}
          </p>
        </section>

        {/* 10. PARTS */}
        <section className={sectionClass}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-bold uppercase tracking-wide">
              10. Spare Parts & Materials
            </h4>

            {!readOnly && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={addPartRow}
              >
                <Plus className="mr-1 h-3.5 w-3.5" />
                Add Part
              </Button>
            )}
          </div>

          {draft.partRows.length === 0 && (
            <p className="text-xs text-white/60">
              No additional parts recorded.
            </p>
          )}

          {draft.partRows.map((row) => (
            <div
              key={row.id}
              className="grid gap-2 sm:grid-cols-12"
            >
              <div className="sm:col-span-6">
                <DraftInput
                  label="Description"
                  value={row.description}
                  onChange={(v) =>
                    update(
                      "partRows",
                      draft.partRows.map((r) =>
                        r.id === row.id ? { ...r, description: v } : r
                      )
                    )
                  }
                  readOnly={readOnly}
                />
              </div>

              <div className="sm:col-span-2">
                <DraftInput
                  label="Quantity"
                  type="number"
                  value={String(row.quantity)}
                  onChange={(v) =>
                    update(
                      "partRows",
                      draft.partRows.map((r) =>
                        r.id === row.id
                          ? { ...r, quantity: Math.max(1, Number(v) || 1) }
                          : r
                      )
                    )
                  }
                  readOnly={readOnly}
                />
              </div>

              <div className="sm:col-span-3">
                <DraftInput
                  label="Rate"
                  type="number"
                  value={String(row.rate)}
                  onChange={(v) =>
                    update(
                      "partRows",
                      draft.partRows.map((r) =>
                        r.id === row.id
                          ? { ...r, rate: Math.max(0, Number(v) || 0) }
                          : r
                      )
                    )
                  }
                  readOnly={readOnly}
                />
              </div>

              {!readOnly && (
                <button
                  type="button"
                  className="flex justify-center rounded-lg p-2 text-red-300 hover:bg-red-500/10"
                  onClick={() =>
                    update(
                      "partRows",
                      draft.partRows.filter((r) => r.id !== row.id)
                    )
                  }
                  aria-label="Remove part"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}

          <div className="text-right text-xs text-white/80">
            Additional parts rows total:{" "}
            <strong>{formatInr(partRowsTotal)}</strong>
          </div>

          <p className="text-xs text-white/60">
            Existing invoice parts total: {formatInr(partsTotal)}
          </p>
        </section>

        {/* 11. COST SUMMARY */}
        <section className={sectionClass}>
          <h4 className="font-bold uppercase tracking-wide">
            11. Job Cost Summary
          </h4>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Service Items</span>
              <strong>{formatInr(serviceItemsTotal)}</strong>
            </div>

            <div className="flex justify-between">
              <span>Labour</span>
              <strong>{formatInr(labourCost)}</strong>
            </div>

            <div className="flex justify-between">
              <span>Spare Parts</span>
              <strong>{formatInr(partsTotal)}</strong>
            </div>

            <div className="flex justify-between">
              <span>Discount</span>
              <strong>{formatInr(discount)}</strong>
            </div>

            <div className="flex justify-between">
              <span>Tax ({taxPercent}%)</span>
              <strong>{formatInr(taxAmount)}</strong>
            </div>

            <div className="flex justify-between border-t border-white/20 pt-3 text-base font-extrabold">
              <span>Grand Total</span>
              <span>{formatInr(grandTotal)}</span>
            </div>
          </div>
        </section>

        {/* 12. CUSTOMER APPROVAL */}
        <section className={sectionClass}>
          <h4 className="font-bold uppercase tracking-wide">
            12. Customer Work Approval
          </h4>

          <div className="grid gap-3 sm:grid-cols-2">
            <DraftSelect
              label="Approval Status"
              value={draft.approvalStatus}
              options={[
                "Pending",
                "Approved",
                "Partially Approved",
                "Rejected",
              ]}
              onChange={(v) => update("approvalStatus", v)}
              readOnly={readOnly}
            />

            <DraftInput
              label="Approval Date"
              type="date"
              value={draft.approvalDate}
              onChange={(v) => update("approvalDate", v)}
              readOnly={readOnly}
            />
          </div>

          <DraftTextarea
            label="Customer Approval Notes"
            value={draft.approvalNotes}
            onChange={(v) => update("approvalNotes", v)}
            readOnly={readOnly}
            placeholder="Approval details / customer instructions"
          />
        </section>

        {/* 13. QUALITY CHECK */}
        <section className={sectionClass}>
          <h4 className="font-bold uppercase tracking-wide">
            13. Final Quality Check
          </h4>

          <DraftCheckbox
            label="Approved work completed"
            checked={Boolean(draft.qualityChecks.workCompleted)}
            onChange={(v) => updateQuality("workCompleted", v)}
            readOnly={readOnly}
          />

          <DraftCheckbox
            label="Road test completed"
            checked={Boolean(draft.qualityChecks.roadTest)}
            onChange={(v) => updateQuality("roadTest", v)}
            readOnly={readOnly}
          />

          <DraftCheckbox
            label="Vehicle cleaned"
            checked={Boolean(draft.qualityChecks.vehicleCleaned)}
            onChange={(v) => updateQuality("vehicleCleaned", v)}
            readOnly={readOnly}
          />

          <DraftCheckbox
            label="Tools and personal items checked"
            checked={Boolean(draft.qualityChecks.toolsChecked)}
            onChange={(v) => updateQuality("toolsChecked", v)}
            readOnly={readOnly}
          />

          <DraftInput
            label="Quality Inspector"
            value={draft.qualityInspector}
            onChange={(v) => update("qualityInspector", v)}
            readOnly={readOnly}
            placeholder="Inspector name"
          />

          <DraftTextarea
            label="Quality Remarks"
            value={draft.qualityRemarks}
            onChange={(v) => update("qualityRemarks", v)}
            readOnly={readOnly}
            rows={2}
          />
        </section>

        {/* 14. DELIVERY */}
        <section className={sectionClass}>
          <h4 className="font-bold uppercase tracking-wide">
            14. Vehicle Delivery
          </h4>

          <div className="grid gap-3 sm:grid-cols-2">
            <DraftInput
              label="Delivery Date & Time"
              type="datetime-local"
              value={draft.deliveryDate}
              onChange={(v) => update("deliveryDate", v)}
              readOnly={readOnly}
            />

            <DraftInput
              label="Delivered By"
              value={draft.deliveredBy}
              onChange={(v) => update("deliveredBy", v)}
              readOnly={readOnly}
              placeholder="Staff name"
            />
          </div>

          <DraftCheckbox
            label="Customer received vehicle"
            checked={draft.customerReceivedVehicle}
            onChange={(v) => update("customerReceivedVehicle", v)}
            readOnly={readOnly}
          />

          <DraftCheckbox
            label="Customer received invoice"
            checked={draft.customerReceivedInvoice}
            onChange={(v) => update("customerReceivedInvoice", v)}
            readOnly={readOnly}
          />

          <DraftInput
            label="Next Recommended Service"
            type="date"
            value={draft.nextServiceInfo}
            onChange={(v) => update("nextServiceInfo", v)}
            readOnly={readOnly}
          />
        </section>

        {/* INVOICE DETAILS */}
        <section className={sectionClass}>
          <h4 className="font-bold uppercase tracking-wide">
            Invoice Details
          </h4>

          <div className="flex flex-wrap gap-2">
            {(serviceItems.length > 0
              ? serviceItems.map(
                  (item) => `${item.name} (${formatInr(item.rate)})`
                )
              : booking.servicesRequired
            ).map((service, index) => (
              <span
                key={`${service}-${index}`}
                className="rounded-full border border-white/20 bg-[#0E2E48] px-3 py-1 text-xs"
              >
                {service}
              </span>
            ))}
          </div>

          {spareParts.length > 0 && (
            <div className="space-y-1 text-xs">
              <p className="font-semibold text-white/75">
                Saved Spare Parts
              </p>

              {spareParts.map((part, index) => (
                <div
                  key={part.id || `${part.name}-${index}`}
                  className="flex justify-between gap-3"
                >
                  <span>
                    {part.name} × {part.quantity}
                  </span>
                  <strong>
                    {formatInr(part.quantity * part.sellingRate)}
                  </strong>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </Modal>
  );
}