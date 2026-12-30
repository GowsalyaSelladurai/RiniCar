"use client";

import React, { useMemo, useState } from "react";
import {
  FileText,
  History,
  Plus,
  Receipt,
  Save,
  Trash2,
} from "lucide-react";
import { WashPackage } from "@shared/enums";
import { WASH_PACKAGE_OPTIONS } from "@shared/constants/workflows";
import type {
  BillingPartItem,
  BillingServiceItem,
  ServiceRequest,
  ThirdPartyOrder,
  WashBillingItem,
  WashRequest,
} from "@shared/types";
import { formatDateTime, formatInr } from "@shared/utils/formatters";
import { useAdminAuth } from "@portals/admin/context/AdminAuthContext";
import { useAppStore } from "@shared/context/AppStoreContext";
import {
  Badge,
  Button,
  Input,
  Modal,
  Select,
  useToast,
} from "@shared/components/ui";
import { ServiceInvoiceModal } from "@shared/components/invoice/ServiceInvoiceModal";
import { WashInvoiceModal } from "./WashInvoiceModal";

interface EditableBillingSectionProps {
  services: ServiceRequest[];
  washes: WashRequest[];
  linkedThirdPartyOrders: ThirdPartyOrder[];
}

export function EditableBillingSection({
  services,
  washes,
  linkedThirdPartyOrders,
}: EditableBillingSectionProps) {
  const { session, isSuperAdmin } = useAdminAuth();
  const { saveServiceBilling, saveWashBilling, updateThirdPartyOrder } =
    useAppStore();
  const { showToast } = useToast();

  const [mode, setMode] = useState<"SERVICE" | "WASH">(
    services.length > 0 ? "SERVICE" : "WASH"
  );
  const [selectedServiceCode, setSelectedServiceCode] = useState(
    services[0]?.trackingCode ?? ""
  );
  const [selectedWashCode, setSelectedWashCode] = useState(
    washes[0]?.trackingCode ?? ""
  );

  const activeService = useMemo(
    () =>
      services.find((s) => s.trackingCode === selectedServiceCode) ??
      services[0] ??
      null,
    [services, selectedServiceCode]
  );

  const activeWash = useMemo(
    () =>
      washes.find((w) => w.trackingCode === selectedWashCode) ??
      washes[0] ??
      null,
    [washes, selectedWashCode]
  );

  // Service billing draft state
  const [serviceItems, setServiceItems] = useState<BillingServiceItem[]>(() =>
    activeService?.billing?.serviceItems ??
    (activeService?.servicesRequired ?? []).map((srv, idx) => ({
      id: `srv-item-${idx}`,
      name: srv,
      rate: 0,
    }))
  );
  const [labourCost, setLabourCost] = useState<number>(
    activeService?.billing?.labourCost ?? activeService?.labourCost ?? 0
  );
  const [spareParts, setSpareParts] = useState<BillingPartItem[]>(() =>
    activeService?.billing?.spareParts ??
    (activeService?.partsTotal
      ? [
          {
            id: "part-initial",
            name: "Spare Parts",
            quantity: 1,
            sellingRate: activeService.partsTotal,
          },
        ]
      : [])
  );
  const [serviceDiscount, setServiceDiscount] = useState<number>(
    activeService?.billing?.discount ?? 0
  );
  const [serviceTaxPercent, setServiceTaxPercent] = useState<number>(
    activeService?.billing?.taxPercent ?? 0
  );

  // Wash billing draft state
  const [washPkg, setWashPkg] = useState<WashPackage>(
    activeWash?.billing?.washPackage ??
      activeWash?.washPackage ??
      WashPackage.BASIC
  );
  const [washItems, setWashItems] = useState<WashBillingItem[]>(() =>
    activeWash?.billing?.items ??
    (activeWash
      ? [
          {
            id: "wash-base",
            name: activeWash.washPackage,
            rate: activeWash.estimatedCost ?? 0,
          },
        ]
      : [])
  );
  const [washDiscount, setWashDiscount] = useState<number>(
    activeWash?.billing?.discount ?? 0
  );

  // Confirmation modal for removing items
  const [pendingDelete, setPendingDelete] = useState<{
    kind: "SERVICE_ITEM" | "PART_ITEM" | "WASH_ITEM";
    id: string;
    label: string;
  } | null>(null);

  // Invoice preview modals
  const [serviceInvoiceOpen, setServiceInvoiceOpen] = useState(false);
  const [washInvoiceOpen, setWashInvoiceOpen] = useState(false);

  // Third-party order inline edit state
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null);
  const [tpProductPrice, setTpProductPrice] = useState("");
  const [tpTransportCost, setTpTransportCost] = useState("");

  const loadServiceDraft = (srv: ServiceRequest) => {
    setSelectedServiceCode(srv.trackingCode);
    setServiceItems(
      srv.billing?.serviceItems ??
        srv.servicesRequired.map((name, idx) => ({
          id: `srv-item-${idx}-${srv.trackingCode}`,
          name,
          rate: 0,
        }))
    );
    setLabourCost(srv.billing?.labourCost ?? srv.labourCost ?? 0);
    setSpareParts(
      srv.billing?.spareParts ??
        (srv.partsTotal
          ? [
              {
                id: `part-initial-${srv.trackingCode}`,
                name: "Spare Parts",
                quantity: 1,
                sellingRate: srv.partsTotal,
              },
            ]
          : [])
    );
    setServiceDiscount(srv.billing?.discount ?? 0);
    setServiceTaxPercent(srv.billing?.taxPercent ?? 0);
  };

  const loadWashDraft = (wash: WashRequest) => {
    setSelectedWashCode(wash.trackingCode);
    setWashPkg(wash.billing?.washPackage ?? wash.washPackage);
    setWashItems(
      wash.billing?.items ?? [
        {
          id: `wash-base-${wash.trackingCode}`,
          name: wash.washPackage,
          rate: wash.estimatedCost ?? 0,
        },
      ]
    );
    setWashDiscount(wash.billing?.discount ?? 0);
  };

  // Calculations
  const serviceItemsTotal = serviceItems.reduce(
    (sum, i) => sum + Math.max(0, Number(i.rate) || 0),
    0
  );
  const partsSellingTotal = spareParts.reduce(
    (sum, p) =>
      sum +
      Math.max(1, Number(p.quantity) || 1) *
        Math.max(0, Number(p.sellingRate) || 0),
    0
  );
  const serviceSubtotal =
    serviceItemsTotal + Math.max(0, labourCost) + partsSellingTotal;
  const serviceAfterDiscount = Math.max(
    0,
    serviceSubtotal - Math.max(0, serviceDiscount)
  );
  const serviceTaxAmount = Math.round(
    serviceAfterDiscount * (Math.max(0, serviceTaxPercent) / 100)
  );
  const serviceGrandTotal = serviceAfterDiscount + serviceTaxAmount;

  const washSubtotal = washItems.reduce(
    (sum, w) => sum + Math.max(0, Number(w.rate) || 0),
    0
  );
  const washGrandTotal = Math.max(0, washSubtotal - Math.max(0, washDiscount));

  const handleConfirmDeleteItem = () => {
    if (!pendingDelete) return;
    if (pendingDelete.kind === "SERVICE_ITEM") {
      setServiceItems((prev) => prev.filter((i) => i.id !== pendingDelete.id));
    } else if (pendingDelete.kind === "PART_ITEM") {
      setSpareParts((prev) => prev.filter((p) => p.id !== pendingDelete.id));
    } else {
      setWashItems((prev) => prev.filter((w) => w.id !== pendingDelete.id));
    }
    setPendingDelete(null);
  };

  const handleSaveServiceBill = () => {
    if (!activeService || !session) return;
    const res = saveServiceBilling({
      trackingCode: activeService.trackingCode,
      adminName: session.user.fullName,
      billing: {
        serviceItems,
        labourCost: Math.max(0, labourCost),
        spareParts,
        discount: Math.max(0, serviceDiscount),
        taxPercent: Math.max(0, serviceTaxPercent),
        subtotal: serviceSubtotal,
        grandTotal: serviceGrandTotal,
        updatedAt: new Date().toISOString(),
      },
    });
    if (res.ok) {
      showToast({
        type: "success",
        title: "Service Bill Saved",
        description: `Updated ${activeService.trackingCode} invoice (${formatInr(serviceGrandTotal)}).`,
      });
    }
  };

  const handleSaveWashBill = () => {
    if (!activeWash || !session) return;
    const res = saveWashBilling({
      trackingCode: activeWash.trackingCode,
      adminName: session.user.fullName,
      billing: {
        washPackage: washPkg,
        items: washItems,
        discount: Math.max(0, washDiscount),
        grandTotal: washGrandTotal,
        updatedAt: new Date().toISOString(),
      },
    });
    if (res.ok) {
      showToast({
        type: "success",
        title: "Wash Bill Saved",
        description: `Updated ${activeWash.trackingCode} invoice (${formatInr(washGrandTotal)}).`,
      });
    }
  };

  const handleSaveThirdPartyOrder = (order: ThirdPartyOrder) => {
    if (!session) return;
    const prod = Number(tpProductPrice);
    const trans = Number(tpTransportCost);
    if (Number.isNaN(prod) || prod < 0 || Number.isNaN(trans) || trans < 0) {
      showToast({
        type: "error",
        title: "Invalid Price",
        description: "Product price and transport cost must be valid numbers.",
      });
      return;
    }
    updateThirdPartyOrder({
      orderId: order.id,
      partName: order.partName,
      supplierName: order.supplierName,
      productPrice: prod,
      transportCost: trans,
      status: order.status,
      linkedTrackingCode: order.linkedTrackingCode,
      customerName: order.customerName,
      whatsappNumber: order.whatsappNumber,
      notes: order.notes,
      adminName: session.user.fullName,
    });
    setEditingOrderId(null);
    showToast({
      type: "success",
      title: "Third-Party Cost Updated",
      description: `Internal breakdown saved for ${order.orderCode}.`,
    });
  };

  return (
    <div className="space-y-5">
      {/* Mode Switch */}
      <div className="flex flex-wrap items-center gap-2">
        {services.length > 0 && (
          <Button
            type="button"
            variant={mode === "SERVICE" ? "primary" : "outline"}
            size="sm"
            onClick={() => setMode("SERVICE")}
          >
            Service Billing ({services.length})
          </Button>
        )}
        {washes.length > 0 && (
          <Button
            type="button"
            variant={mode === "WASH" ? "primary" : "outline"}
            size="sm"
            onClick={() => setMode("WASH")}
          >
            Wash Billing ({washes.length})
          </Button>
        )}
      </div>

      {/* SERVICE BILLING */}
      {mode === "SERVICE" && activeService && (
        <div className="rounded-2xl bg-[#090E14]/70 border border-white/20 p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-bold text-white flex items-center gap-2">
                <Receipt className="h-4 w-4 shrink-0" />
                Editable Service Bill
              </p>
              <p className="text-xs text-white/75">
                Changes sync to Customer Tracking &amp; Printable Invoice.
              </p>
            </div>

            {services.length > 1 && (
              <div className="w-full sm:w-56">
                <Select
                  label="Select Service Record"
                  options={services.map((s) => ({
                    label: `${s.trackingCode} (${s.status})`,
                    value: s.trackingCode,
                  }))}
                  value={activeService.trackingCode}
                  onChange={(e) => {
                    const found = services.find(
                      (s) => s.trackingCode === e.target.value
                    );
                    if (found) loadServiceDraft(found);
                  }}
                />
              </div>
            )}
          </div>

          {/* Service Items */}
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
                  setServiceItems((prev) => [
                    ...prev,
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
                    onChange={(e) =>
                      setServiceItems((prev) =>
                        prev.map((s) =>
                          s.id === item.id ? { ...s, name: e.target.value } : s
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
                    onChange={(e) =>
                      setServiceItems((prev) =>
                        prev.map((s) =>
                          s.id === item.id
                            ? { ...s, rate: Number(e.target.value) || 0 }
                            : s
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

          {/* Spare Parts */}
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
                  setSpareParts((prev) => [
                    ...prev,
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
                    onChange={(e) =>
                      setSpareParts((prev) =>
                        prev.map((p) =>
                          p.id === part.id ? { ...p, name: e.target.value } : p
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
                    onChange={(e) =>
                      setSpareParts((prev) =>
                        prev.map((p) =>
                          p.id === part.id
                            ? {
                                ...p,
                                quantity: Math.max(1, Number(e.target.value) || 1),
                              }
                            : p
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
                    onChange={(e) =>
                      setSpareParts((prev) =>
                        prev.map((p) =>
                          p.id === part.id
                            ? {
                                ...p,
                                sellingRate: Number(e.target.value) || 0,
                              }
                            : p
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

          {/* Labour, Discount & Tax */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              label="Labour Cost (₹)"
              type="number"
              min={0}
              value={String(labourCost)}
              onChange={(e) => setLabourCost(Number(e.target.value) || 0)}
            />
            <Input
              label="Discount (₹)"
              type="number"
              min={0}
              value={String(serviceDiscount)}
              onChange={(e) => setServiceDiscount(Number(e.target.value) || 0)}
            />
            <Input
              label="Tax (%)"
              type="number"
              min={0}
              max={50}
              value={String(serviceTaxPercent)}
              onChange={(e) =>
                setServiceTaxPercent(Number(e.target.value) || 0)
              }
            />
          </div>

          {/* Totals */}
          <div className="rounded-xl bg-[#0E2E48]/70 border border-white/20 p-3.5 space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-white/85">Subtotal</span>
              <span className="font-mono font-semibold text-white">
                {formatInr(serviceSubtotal)}
              </span>
            </div>
            {serviceDiscount > 0 && (
              <div className="flex justify-between">
                <span className="text-white/85">Discount</span>
                <span className="font-mono text-white">
                  -{formatInr(serviceDiscount)}
                </span>
              </div>
            )}
            {serviceTaxPercent > 0 && (
              <div className="flex justify-between">
                <span className="text-white/85">
                  Tax ({serviceTaxPercent}%)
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
              leftIcon={<Save className="h-3.5 w-3.5" />}
              onClick={handleSaveServiceBill}
            >
              Save Service Bill
            </Button>
          </div>

          {activeService.invoiceHistory &&
            activeService.invoiceHistory.length > 0 && (
              <div className="pt-2 border-t border-white/12 space-y-1.5">
                <p className="text-xs font-bold text-white flex items-center gap-1.5">
                  <History className="h-3.5 w-3.5" />
                  Previous Invoice History
                </p>
                {activeService.invoiceHistory.map((h) => (
                  <div
                    key={h.id}
                    className="text-[11px] text-white/85 flex items-center justify-between gap-2"
                  >
                    <span>
                      {formatDateTime(h.savedAt)} • {h.summary}
                    </span>
                    <span className="font-mono font-bold text-white">
                      {formatInr(h.grandTotal)}
                    </span>
                  </div>
                ))}
              </div>
            )}
        </div>
      )}

      {/* WASH BILLING */}
      {mode === "WASH" && activeWash && (
        <div className="rounded-2xl bg-[#090E14]/70 border border-white/20 p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-bold text-white flex items-center gap-2">
                <Receipt className="h-4 w-4 shrink-0" />
                Editable Wash Bill
              </p>
              <p className="text-xs text-white/75">
                Update wash package, add-ons, rates, and discount.
              </p>
            </div>
            {washes.length > 1 && (
              <div className="w-full sm:w-56">
                <Select
                  label="Select Wash Record"
                  options={washes.map((w) => ({
                    label: `${w.trackingCode} (${w.status})`,
                    value: w.trackingCode,
                  }))}
                  value={activeWash.trackingCode}
                  onChange={(e) => {
                    const found = washes.find(
                      (w) => w.trackingCode === e.target.value
                    );
                    if (found) loadWashDraft(found);
                  }}
                />
              </div>
            )}
          </div>

          <Select
            label="Wash Package"
            options={WASH_PACKAGE_OPTIONS.map((p) => ({ label: p, value: p }))}
            value={washPkg}
            onChange={(e) => setWashPkg(e.target.value as WashPackage)}
          />

          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-white">
                Wash Services &amp; Add-ons
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                leftIcon={<Plus className="h-3.5 w-3.5" />}
                onClick={() =>
                  setWashItems((prev) => [
                    ...prev,
                    {
                      id: `witem-${Date.now().toString(36)}`,
                      name: "",
                      rate: 0,
                    },
                  ])
                }
              >
                Add Wash Service
              </Button>
            </div>

            {washItems.map((item) => (
              <div
                key={item.id}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center rounded-xl bg-white/[0.04] border border-white/12 p-2.5"
              >
                <div className="sm:col-span-7 min-w-0">
                  <Input
                    placeholder="Wash service name"
                    value={item.name}
                    onChange={(e) =>
                      setWashItems((prev) =>
                        prev.map((w) =>
                          w.id === item.id ? { ...w, name: e.target.value } : w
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
                    onChange={(e) =>
                      setWashItems((prev) =>
                        prev.map((w) =>
                          w.id === item.id
                            ? { ...w, rate: Number(e.target.value) || 0 }
                            : w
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
                    aria-label="Remove wash item"
                    onClick={() =>
                      setPendingDelete({
                        kind: "WASH_ITEM",
                        id: item.id,
                        label: item.name || "this wash service",
                      })
                    }
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <Input
            label="Discount (₹)"
            type="number"
            min={0}
            value={String(washDiscount)}
            onChange={(e) => setWashDiscount(Number(e.target.value) || 0)}
          />

          <div className="rounded-xl bg-[#0E2E48]/70 border border-white/20 p-3.5 space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-white/85">Subtotal</span>
              <span className="font-mono font-semibold text-white">
                {formatInr(washSubtotal)}
              </span>
            </div>
            {washDiscount > 0 && (
              <div className="flex justify-between">
                <span className="text-white/85">Discount</span>
                <span className="font-mono text-white">
                  -{formatInr(washDiscount)}
                </span>
              </div>
            )}
            <div className="pt-2 border-t border-white/20 flex justify-between text-sm font-extrabold">
              <span className="text-white">Final Total</span>
              <span className="font-mono text-white">
                {formatInr(washGrandTotal)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              leftIcon={<FileText className="h-3.5 w-3.5" />}
              onClick={() => setWashInvoiceOpen(true)}
            >
              Preview / Print Invoice
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              leftIcon={<Save className="h-3.5 w-3.5" />}
              onClick={handleSaveWashBill}
            >
              Save Wash Bill
            </Button>
          </div>
        </div>
      )}

      {/* ADMIN-ONLY THIRD PARTY SPARE PARTS */}
      {linkedThirdPartyOrders.length > 0 && (
        <div className="rounded-2xl bg-[#090E14]/70 border border-white/20 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-white">
              Third-Party Spare Parts (Admin-Only Breakdown)
            </span>
            <Badge variant="silver" size="sm">
              Internal Only
            </Badge>
          </div>
          {linkedThirdPartyOrders.map((order) => (
            <div
              key={order.id}
              className="rounded-xl bg-white/[0.04] border border-white/15 p-3 space-y-2 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-white">
                    {order.partName} ({order.orderCode})
                  </p>
                  <p className="text-white/75">
                    Supplier: {order.supplierName} • Linked:{" "}
                    {order.linkedTrackingCode}
                  </p>
                </div>
                <span className="font-mono font-bold text-white">
                  Selling Total: {formatInr(order.totalPrice)}
                </span>
              </div>

              {isSuperAdmin && (
                editingOrderId === order.id ? (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-end pt-1">
                    <Input
                      label="Product Price (₹)"
                      type="number"
                      min={0}
                      value={tpProductPrice}
                      onChange={(e) => setTpProductPrice(e.target.value)}
                    />
                    <Input
                      label="Transport Cost (₹)"
                      type="number"
                      min={0}
                      value={tpTransportCost}
                      onChange={(e) => setTpTransportCost(e.target.value)}
                    />
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditingOrderId(null)}
                      >
                        Cancel
                      </Button>
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        onClick={() => handleSaveThirdPartyOrder(order)}
                      >
                        Save
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-2 text-white/85">
                    <span>
                      Product: {formatInr(order.productPrice)} • Transport:{" "}
                      {formatInr(order.transportCost)}
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditingOrderId(order.id);
                        setTpProductPrice(String(order.productPrice));
                        setTpTransportCost(String(order.transportCost));
                      }}
                    >
                      Edit Internal Cost
                    </Button>
                  </div>
                )
              )}
            </div>
          ))}
        </div>
      )}

      {/* Confirmation Dialog for Deleting Bill Item */}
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

      <ServiceInvoiceModal
        booking={activeService}
        isOpen={serviceInvoiceOpen}
        onClose={() => setServiceInvoiceOpen(false)}
      />

      <WashInvoiceModal
        booking={activeWash}
        isOpen={washInvoiceOpen}
        onClose={() => setWashInvoiceOpen(false)}
      />
    </div>
  );
}
