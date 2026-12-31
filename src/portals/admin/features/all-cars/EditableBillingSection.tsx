
"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  FileText,
  History,
  Plus,
  Receipt,
  Save,
  Trash2,
} from "lucide-react";

import type {
  BillingPartItem,
  BillingServiceItem,
  InvoiceHistoryEntry,
  ServiceRequest,
} from "@shared/types";

import { formatDateTime, formatInr } from "@shared/utils/formatters";
import { useAdminAuth } from "@portals/admin/context/AdminAuthContext";

import {
  Button,
  Input,
  Modal,
  Select,
  useToast,
} from "@shared/components/ui";

import { ServiceInvoiceModal } from "@shared/components/invoice/ServiceInvoiceModal";

interface EditableBillingSectionProps {
  services: ServiceRequest[];
  washes: any[];
  linkedThirdPartyOrders: any[];
}

interface ServiceApiResponse {
  success?: boolean;
  service?: ServiceRequest;
  error?: string;
  message?: string;
}

export function EditableBillingSection({
  services,
}: EditableBillingSectionProps) {
  const { session } = useAdminAuth();
  const { showToast } = useToast();

  const [selectedServiceCode, setSelectedServiceCode] = useState(
    services[0]?.trackingCode ?? ""
  );

  const [savedService, setSavedService] =
    useState<ServiceRequest | null>(null);

  const [serviceItems, setServiceItems] =
    useState<BillingServiceItem[]>([]);

  const [labourCost, setLabourCost] = useState(0);

  const [spareParts, setSpareParts] =
    useState<BillingPartItem[]>([]);

  const [serviceDiscount, setServiceDiscount] = useState(0);

  const [serviceTaxPercent, setServiceTaxPercent] = useState(0);

  const [saving, setSaving] = useState(false);

  const [pendingDelete, setPendingDelete] = useState<{
    kind: "SERVICE_ITEM" | "PART_ITEM";
    id: string;
    label: string;
  } | null>(null);

  const [serviceInvoiceOpen, setServiceInvoiceOpen] =
    useState(false);

  // Initialize selected service when API data loads.
  useEffect(() => {
    if (services.length === 0) return;

    const selectedExists = services.some(
      (service) => service.trackingCode === selectedServiceCode
    );

    if (!selectedServiceCode || !selectedExists) {
      const firstService = services[0];

      setSelectedServiceCode(firstService.trackingCode);
      setSavedService(null);

      setServiceItems(
        firstService.billing?.serviceItems ??
          firstService.servicesRequired.map((name, index) => ({
            id: `srv-item-${index}-${firstService.trackingCode}`,
            name,
            rate: 0,
          }))
      );

      setLabourCost(
        firstService.billing?.labourCost ??
          firstService.labourCost ??
          0
      );

      setSpareParts(
        firstService.billing?.spareParts ??
          (firstService.partsTotal
            ? [
                {
                  id: `part-initial-${firstService.trackingCode}`,
                  name: "Spare Parts",
                  quantity: 1,
                  sellingRate: firstService.partsTotal,
                },
              ]
            : [])
      );

      setServiceDiscount(firstService.billing?.discount ?? 0);
      setServiceTaxPercent(firstService.billing?.taxPercent ?? 0);
    }
  }, [services, selectedServiceCode]);

  // Prefer the latest server-saved service.
  const activeService = useMemo(() => {
    if (
      savedService &&
      savedService.trackingCode === selectedServiceCode
    ) {
      return savedService;
    }

    return (
      services.find(
        (service) => service.trackingCode === selectedServiceCode
      ) ?? null
    );
  }, [services, selectedServiceCode, savedService]);

  // Load billing details for a selected service.
  const loadServiceDraft = (service: ServiceRequest) => {
    setSelectedServiceCode(service.trackingCode);

    setServiceItems(
      service.billing?.serviceItems ??
        service.servicesRequired.map((name, index) => ({
          id: `srv-item-${index}-${service.trackingCode}`,
          name,
          rate: 0,
        }))
    );

    setLabourCost(
      service.billing?.labourCost ??
        service.labourCost ??
        0
    );

    setSpareParts(
      service.billing?.spareParts ??
        (service.partsTotal
          ? [
              {
                id: `part-initial-${service.trackingCode}`,
                name: "Spare Parts",
                quantity: 1,
                sellingRate: service.partsTotal,
              },
            ]
          : [])
    );

    setServiceDiscount(service.billing?.discount ?? 0);
    setServiceTaxPercent(service.billing?.taxPercent ?? 0);
  };

  // Calculations.
  const serviceItemsTotal = serviceItems.reduce(
    (sum, item) =>
      sum + Math.max(0, Number(item.rate) || 0),
    0
  );

  const partsSellingTotal = spareParts.reduce(
    (sum, part) =>
      sum +
      Math.max(1, Number(part.quantity) || 1) *
        Math.max(0, Number(part.sellingRate) || 0),
    0
  );

  const safeLabourCost = Math.max(
    0,
    Number(labourCost) || 0
  );

  const safeDiscount = Math.max(
    0,
    Number(serviceDiscount) || 0
  );

  const safeTaxPercent = Math.max(
    0,
    Number(serviceTaxPercent) || 0
  );

  const serviceSubtotal =
    serviceItemsTotal +
    safeLabourCost +
    partsSellingTotal;

  const serviceAfterDiscount = Math.max(
    0,
    serviceSubtotal - safeDiscount
  );

  const serviceTaxAmount = Math.round(
    serviceAfterDiscount * (safeTaxPercent / 100)
  );

  const serviceGrandTotal =
    serviceAfterDiscount + serviceTaxAmount;

  // Delete selected line item.
  const handleConfirmDeleteItem = () => {
    if (!pendingDelete) return;

    if (pendingDelete.kind === "SERVICE_ITEM") {
      setServiceItems((previous) =>
        previous.filter(
          (item) => item.id !== pendingDelete.id
        )
      );
    }

    if (pendingDelete.kind === "PART_ITEM") {
      setSpareParts((previous) =>
        previous.filter(
          (part) => part.id !== pendingDelete.id
        )
      );
    }

    setPendingDelete(null);
  };

  // Save billing details to PostgreSQL.
  const handleSaveServiceBill = async () => {
    if (!activeService || !session) {
      showToast({
        type: "error",
        title: "Unable to Save",
        description:
          "Service record or admin session is missing.",
      });
      return;
    }

    if (saving) return;

    if (
      serviceItems.some((item) => !item.name.trim()) ||
      spareParts.some((part) => !part.name.trim())
    ) {
      showToast({
        type: "error",
        title: "Missing Item Name",
        description:
          "Please enter a name for every service and spare part.",
      });
      return;
    }

    if (safeDiscount > serviceSubtotal) {
      showToast({
        type: "error",
        title: "Invalid Discount",
        description:
          "Discount cannot be greater than the subtotal.",
      });
      return;
    }

    if (safeTaxPercent > 50) {
      showToast({
        type: "error",
        title: "Invalid Tax",
        description:
          "Tax percentage cannot exceed 50%.",
      });
      return;
    }

    setSaving(true);

    try {
      const now = new Date().toISOString();

      const billing = {
        serviceItems: serviceItems.map((item) => ({
          ...item,
          name: item.name.trim(),
          rate: Math.max(0, Number(item.rate) || 0),
        })),

        labourCost: safeLabourCost,

        spareParts: spareParts.map((part) => ({
          ...part,
          name: part.name.trim(),
          quantity: Math.max(
            1,
            Number(part.quantity) || 1
          ),
          sellingRate: Math.max(
            0,
            Number(part.sellingRate) || 0
          ),
        })),

        discount: safeDiscount,
        taxPercent: safeTaxPercent,
        subtotal: serviceSubtotal,
        grandTotal: serviceGrandTotal,
        updatedAt: now,
      };

      const previousHistory =
        activeService.invoiceHistory ?? [];

      const invoiceEntry: InvoiceHistoryEntry = {
        id: crypto.randomUUID(),
        grandTotal: serviceGrandTotal,
        savedAt: now,
        summary: `Service bill updated by ${session.user.fullName}`,
      };

      const invoiceHistory = [
        ...previousHistory,
        invoiceEntry,
      ];

      const response = await fetch(
        `/api/admin/services/${encodeURIComponent(
          activeService.trackingCode
        )}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            billing,
            labourCost: safeLabourCost,
            partsTotal: partsSellingTotal,
            estimatedCost: serviceGrandTotal,
            invoiceHistory,
          }),
        }
      );

      const result: ServiceApiResponse =
        await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          result.message ||
            result.error ||
            `Unable to save billing. Status: ${response.status}`
        );
      }

      // Use the actual updated record returned by the database API.
      if (!result.service) {
        throw new Error(
          "Save response did not contain the updated service record."
        );
      }

      const updatedService = result.service;

      // Keep selected service and invoice preview in sync.
      setSelectedServiceCode(updatedService.trackingCode);
      setSavedService(updatedService);

      // Synchronize editable inputs with saved values.
      setServiceItems(
        updatedService.billing?.serviceItems ?? []
      );

      setLabourCost(
        updatedService.billing?.labourCost ??
          updatedService.labourCost ??
          0
      );

      setSpareParts(
        updatedService.billing?.spareParts ?? []
      );

      setServiceDiscount(
        updatedService.billing?.discount ?? 0
      );

      setServiceTaxPercent(
        updatedService.billing?.taxPercent ?? 0
      );

      showToast({
        type: "success",
        title: "Service Bill Saved",
        description: `Invoice ${updatedService.trackingCode} saved successfully (${formatInr(
          serviceGrandTotal
        )}).`,
      });
    } catch (error) {
      console.error("Service billing save error:", error);

      showToast({
        type: "error",
        title: "Save Failed",
        description:
          error instanceof Error
            ? error.message
            : "Unable to save service billing.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (services.length === 0 || !activeService) {
    return (
      <div className="rounded-2xl bg-[#090E14]/70 border border-white/20 p-5">
        <p className="text-sm text-white/75">
          No service records available for billing.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* SERVICE BILLING */}
      <div className="rounded-2xl bg-[#090E14]/70 border border-white/20 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-bold text-white flex items-center gap-2">
              <Receipt className="h-4 w-4 shrink-0" />
              Editable Service Bill
            </p>

            <p className="text-xs text-white/75">
              Billing details are saved to the database and used in the
              customer invoice.
            </p>
          </div>

          {services.length > 1 && (
            <div className="w-full sm:w-56">
              <Select
                label="Select Service Record"
                options={services.map((service) => ({
                  label: `${service.trackingCode} (${service.status})`,
                  value: service.trackingCode,
                }))}
                value={activeService.trackingCode}
                onChange={(event) => {
                  const found = services.find(
                    (service) =>
                      service.trackingCode === event.target.value
                  );

                  if (found) {
                    const latestService =
                      savedService?.trackingCode ===
                      found.trackingCode
                        ? savedService
                        : found;

                    loadServiceDraft(latestService);
                  }
                }}
              />
            </div>
          )}
        </div>

        {/* SERVICE ITEMS */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-white">
              Service Items
            </span>

            <Button
              type="button"
              variant="outline"
              size="sm"
              leftIcon={<Plus className="h-3.5 w-3.5" />}
              onClick={() =>
                setServiceItems((previous) => [
                  ...previous,
                  {
                    id: `srv-${Date.now().toString(36)}`,
                    name: "",
                    rate: 0,
                  },
                ])
              }
            >
              Add Service
            </Button>
          </div>

          {serviceItems.map((item) => (
            <div
              key={item.id}
              className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center rounded-xl bg-white/[0.04] border border-white/12 p-2.5"
            >
              <div className="sm:col-span-7 min-w-0">
                <Input
                  placeholder="Service item name"
                  value={item.name}
                  onChange={(event) =>
                    setServiceItems((previous) =>
                      previous.map((service) =>
                        service.id === item.id
                          ? {
                              ...service,
                              name: event.target.value,
                            }
                          : service
                      )
                    )
                  }
                />
              </div>

              <div className="sm:col-span-4 min-w-0">
                <Input
                  type="number"
                  min={0}
                  placeholder="Rate ₹"
                  value={String(item.rate)}
                  onChange={(event) =>
                    setServiceItems((previous) =>
                      previous.map((service) =>
                        service.id === item.id
                          ? {
                              ...service,
                              rate: Math.max(
                                0,
                                Number(event.target.value) || 0
                              ),
                            }
                          : service
                      )
                    )
                  }
                />
              </div>

              <div className="sm:col-span-1 flex justify-end">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label="Remove service item"
                  onClick={() =>
                    setPendingDelete({
                      kind: "SERVICE_ITEM",
                      id: item.id,
                      label: item.name || "this service item",
                    })
                  }
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* SPARE PARTS */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-white">
              Spare Parts (Customer Selling Rates)
            </span>

            <Button
              type="button"
              variant="outline"
              size="sm"
              leftIcon={<Plus className="h-3.5 w-3.5" />}
              onClick={() =>
                setSpareParts((previous) => [
                  ...previous,
                  {
                    id: `prt-${Date.now().toString(36)}`,
                    name: "",
                    quantity: 1,
                    sellingRate: 0,
                  },
                ])
              }
            >
              Add Part
            </Button>
          </div>

          {spareParts.map((part) => (
            <div
              key={part.id}
              className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center rounded-xl bg-white/[0.04] border border-white/12 p-2.5"
            >
              <div className="sm:col-span-5 min-w-0">
                <Input
                  placeholder="Spare part name"
                  value={part.name}
                  onChange={(event) =>
                    setSpareParts((previous) =>
                      previous.map((current) =>
                        current.id === part.id
                          ? {
                              ...current,
                              name: event.target.value,
                            }
                          : current
                      )
                    )
                  }
                />
              </div>

              <div className="sm:col-span-3 min-w-0">
                <Input
                  type="number"
                  min={1}
                  placeholder="Qty"
                  value={String(part.quantity)}
                  onChange={(event) =>
                    setSpareParts((previous) =>
                      previous.map((current) =>
                        current.id === part.id
                          ? {
                              ...current,
                              quantity: Math.max(
                                1,
                                Number(event.target.value) || 1
                              ),
                            }
                          : current
                      )
                    )
                  }
                />
              </div>

              <div className="sm:col-span-3 min-w-0">
                <Input
                  type="number"
                  min={0}
                  placeholder="Rate ₹"
                  value={String(part.sellingRate)}
                  onChange={(event) =>
                    setSpareParts((previous) =>
                      previous.map((current) =>
                        current.id === part.id
                          ? {
                              ...current,
                              sellingRate: Math.max(
                                0,
                                Number(event.target.value) || 0
                              ),
                            }
                          : current
                      )
                    )
                  }
                />
              </div>

              <div className="sm:col-span-1 flex justify-end">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label="Remove spare part"
                  onClick={() =>
                    setPendingDelete({
                      kind: "PART_ITEM",
                      id: part.id,
                      label: part.name || "this spare part",
                    })
                  }
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* LABOUR, DISCOUNT & TAX */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Input
            label="Labour Cost (₹)"
            type="number"
            min={0}
            value={String(labourCost)}
            onChange={(event) =>
              setLabourCost(
                Math.max(0, Number(event.target.value) || 0)
              )
            }
          />

          <Input
            label="Discount (₹)"
            type="number"
            min={0}
            value={String(serviceDiscount)}
            onChange={(event) =>
              setServiceDiscount(
                Math.max(0, Number(event.target.value) || 0)
              )
            }
          />

          <Input
            label="Tax (%)"
            type="number"
            min={0}
            max={50}
            value={String(serviceTaxPercent)}
            onChange={(event) =>
              setServiceTaxPercent(
                Math.max(0, Number(event.target.value) || 0)
              )
            }
          />
        </div>

        {/* TOTALS */}
        <div className="rounded-xl bg-[#0E2E48]/70 border border-white/20 p-3.5 space-y-1.5 text-xs">
          <div className="flex justify-between">
            <span className="text-white/85">Service Items</span>
            <span className="font-mono font-semibold text-white">
              {formatInr(serviceItemsTotal)}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-white/85">Spare Parts</span>
            <span className="font-mono font-semibold text-white">
              {formatInr(partsSellingTotal)}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-white/85">Labour Cost</span>
            <span className="font-mono font-semibold text-white">
              {formatInr(safeLabourCost)}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-white/85">Subtotal</span>
            <span className="font-mono font-semibold text-white">
              {formatInr(serviceSubtotal)}
            </span>
          </div>

          {safeDiscount > 0 && (
            <div className="flex justify-between">
              <span className="text-white/85">Discount</span>
              <span className="font-mono text-white">
                -{formatInr(safeDiscount)}
              </span>
            </div>
          )}

          {safeTaxPercent > 0 && (
            <div className="flex justify-between">
              <span className="text-white/85">
                Tax ({safeTaxPercent}%)
              </span>
              <span className="font-mono text-white">
                {formatInr(serviceTaxAmount)}
              </span>
            </div>
          )}

          <div className="pt-2 border-t border-white/20 flex justify-between text-sm font-extrabold">
            <span className="text-white">Grand Total</span>
            <span className="font-mono text-white">
              {formatInr(serviceGrandTotal)}
            </span>
          </div>
        </div>

        {/* ACTIONS */}
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            leftIcon={<FileText className="h-3.5 w-3.5" />}
            onClick={() => setServiceInvoiceOpen(true)}
          >
            Preview / Print Invoice
          </Button>

          <Button
            type="button"
            variant="primary"
            size="sm"
            isLoading={saving}
            disabled={saving}
            leftIcon={<Save className="h-3.5 w-3.5" />}
            onClick={handleSaveServiceBill}
          >
            {saving ? "Saving..." : "Save Service Bill"}
          </Button>
        </div>

        {/* INVOICE HISTORY */}
        {activeService.invoiceHistory &&
          activeService.invoiceHistory.length > 0 && (
            <div className="pt-2 border-t border-white/12 space-y-2">
              <p className="text-xs font-bold text-white flex items-center gap-1.5">
                <History className="h-3.5 w-3.5" />
                Previous Invoice History
              </p>

              {[...activeService.invoiceHistory]
                .reverse()
                .map((history) => (
                  <div
                    key={history.id}
                    className="text-[11px] text-white/85 flex flex-wrap items-center justify-between gap-2"
                  >
                    <span>
                      {formatDateTime(history.savedAt)} •{" "}
                      {history.summary}
                    </span>

                    <span className="font-mono font-bold text-white">
                      {formatInr(history.grandTotal)}
                    </span>
                  </div>
                ))}
            </div>
          )}
      </div>

      {/* DELETE CONFIRMATION */}
      <Modal
        isOpen={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        title="Confirm Item Removal"
        description="Remove this line item from the editable bill?"
        size="sm"
        footer={
          <>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setPendingDelete(null)}
            >
              Cancel
            </Button>

            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={handleConfirmDeleteItem}
            >
              Remove Item
            </Button>
          </>
        }
      >
        <p className="text-sm text-white">
          Are you sure you want to remove{" "}
          <strong>{pendingDelete?.label}</strong>?
        </p>
      </Modal>

      {/* SERVICE INVOICE PREVIEW */}
      <ServiceInvoiceModal
        booking={activeService}
        isOpen={serviceInvoiceOpen}
        onClose={() => setServiceInvoiceOpen(false)}
        onUpdate={(updatedService) => {
          setSavedService(updatedService);
        }}
      />
    </div>
  );
}
