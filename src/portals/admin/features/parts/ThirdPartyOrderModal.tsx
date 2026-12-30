"use client";

import React, { useEffect, useState } from "react";
import { PackagePlus } from "lucide-react";
import { ThirdPartyOrderStatus } from "@shared/enums";
import type { ThirdPartyOrder } from "@shared/types";
import { formatInr } from "@shared/utils/formatters";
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
import type { WhatsAppPreviewPayload } from "@shared/components/common/WhatsAppPreviewModal";

const STATUS_OPTIONS: SelectOption[] = Object.values(ThirdPartyOrderStatus).map(
  (s) => ({ label: s, value: s })
);

interface ThirdPartyOrderModalProps {
  order?: ThirdPartyOrder | null;
  isOpen: boolean;
  onClose: () => void;
  onCreatedWithWhatsApp: (payload: WhatsAppPreviewPayload) => void;
}

export function ThirdPartyOrderModal({
  order,
  isOpen,
  onClose,
  onCreatedWithWhatsApp,
}: ThirdPartyOrderModalProps) {
  const { session, isSuperAdmin } = useAdminAuth();
  const { createThirdPartyOrder, updateThirdPartyOrder } = useAppStore();
  const { showToast } = useToast();

  const [partName, setPartName] = useState("");
  const [supplierName, setSupplierName] = useState("");
  const [productPriceInput, setProductPriceInput] = useState("400");
  const [transportCostInput, setTransportCostInput] = useState("50");
  const [status, setStatus] = useState<ThirdPartyOrderStatus>(
    ThirdPartyOrderStatus.ORDERED
  );
  const [linkedTrackingCode, setLinkedTrackingCode] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (order) {
        setPartName(order.partName);
        setSupplierName(order.supplierName);
        setProductPriceInput(String(order.productPrice));
        setTransportCostInput(String(order.transportCost));
        setStatus(order.status);
        setLinkedTrackingCode(order.linkedTrackingCode ?? "");
        setCustomerName(order.customerName ?? "");
        setWhatsappNumber(order.whatsappNumber ?? "");
        setNotes(order.notes ?? "");
      } else {
        setPartName("");
        setSupplierName("");
        setProductPriceInput("400");
        setTransportCostInput("50");
        setStatus(ThirdPartyOrderStatus.ORDERED);
        setLinkedTrackingCode("");
        setCustomerName("");
        setWhatsappNumber("");
        setNotes("");
      }
      setError("");
    });
    return () => cancelAnimationFrame(frame);
  }, [order, isOpen]);

  const productPrice = Number(productPriceInput) || 0;
  const transportCost = Number(transportCostInput) || 0;
  const totalPrice = productPrice + transportCost;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!partName.trim()) return setError("Product / Spare Part Name is required.");
    if (!supplierName.trim()) return setError("Supplier Name is required.");
    if (productPrice <= 0) return setError("Product Price must be greater than 0.");
    if (transportCost < 0) return setError("Transport Cost cannot be negative.");

    if (order) {
      const res = updateThirdPartyOrder({
        orderId: order.id,
        partName,
        supplierName,
        productPrice,
        transportCost,
        status,
        linkedTrackingCode,
        customerName,
        whatsappNumber,
        notes,
        adminName: session?.user.fullName ?? "Rini Admin",
      });
      if (!res.ok || !res.order) {
        return setError("Unable to update third-party spare order.");
      }
      showToast({
        type: "success",
        title: "Third-Party Order Updated",
        description: `${res.order.orderCode} updated (Total: ${formatInr(res.order.totalPrice)}).`,
      });
      onClose();
      return;
    }

    const res = createThirdPartyOrder({
      partName,
      supplierName,
      productPrice,
      transportCost,
      status,
      linkedTrackingCode,
      customerName,
      whatsappNumber,
      notes,
      adminName: session?.user.fullName ?? "Rini Admin",
    });

    if (!res.ok || !res.order) {
      return setError("Unable to create third-party spare order.");
    }

    showToast({
      type: "success",
      title: "Third-Party Order Created",
      description: `${res.order.orderCode} saved (Total: ${formatInr(res.order.totalPrice)}).`,
    });

    const created = res.order;
    const waBody = res.whatsappPreview ?? "";
    setPartName("");
    setSupplierName("");
    setProductPriceInput("400");
    setTransportCostInput("50");
    setStatus(ThirdPartyOrderStatus.ORDERED);
    setLinkedTrackingCode("");
    setCustomerName("");
    setWhatsappNumber("");
    setNotes("");
    onClose();

    if (waBody) {
      onCreatedWithWhatsApp({
        customerName: created.customerName ?? "Customer",
        recipientNumber: created.whatsappNumber || "9876543210",
        trackingCode: created.orderCode,
        trigger: `Third-Party Order ${created.status}`,
        messageBody: waBody,
      });
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        order ? `Edit Third-Party Order • ${order.orderCode}` : "Create Third-Party Spare Order"
      }
      description="Admin-only supplier & transport breakdown. Customer views show only the final total."
      size="md"
      footer={
        <>
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="third-party-order-form"
            variant="primary"
            size="sm"
            leftIcon={<PackagePlus className="h-4 w-4" />}
          >
            Save Order
          </Button>
        </>
      }
    >
      <form
        id="third-party-order-form"
        onSubmit={handleSubmit}
        className="space-y-4"
      >
        <Input
          label="Product / Spare Part Name"
          placeholder="e.g. OEM Radiator Cooling Fan Motor"
          value={partName}
          onChange={(e) => setPartName(e.target.value)}
          required
        />

        <Input
          label="Supplier Name (Admin Only)"
          placeholder="e.g. Sri Balaji Auto Spares"
          value={supplierName}
          onChange={(e) => setSupplierName(e.target.value)}
          required
        />

        <div className={isSuperAdmin ? "grid grid-cols-1 sm:grid-cols-3 gap-3" : ""}>
          {isSuperAdmin && (
            <>
              <Input
                label="Product Price (₹)"
                type="number"
                min={1}
                value={productPriceInput}
                onChange={(e) => setProductPriceInput(e.target.value)}
                required
              />
              <Input
                label="Transport Cost (₹)"
                type="number"
                min={0}
                value={transportCostInput}
                onChange={(e) => setTransportCostInput(e.target.value)}
                required
              />
            </>
          )}
          <div className="space-y-1.5">
            <span className="block text-sm font-medium text-white">
              Total (Auto)
            </span>
            <div className="h-11 rounded-xl bg-[#104E78]/60 border border-white/25 px-3.5 flex items-center font-mono text-sm font-bold text-white">
              {formatInr(totalPrice)}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Select
            label="Order Status"
            options={STATUS_OPTIONS}
            value={status}
            onChange={(e) => setStatus(e.target.value as ThirdPartyOrderStatus)}
          />
          <Input
            label="Linked CS- Code (Optional)"
            placeholder="e.g. CS-8K4M2Q9P"
            value={linkedTrackingCode}
            onChange={(e) =>
              setLinkedTrackingCode(e.target.value.toUpperCase())
            }
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Customer Name (Optional)"
            placeholder="e.g. Arun Kumar"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
          />
          <Input
            label="Customer WhatsApp (Optional)"
            placeholder="9876543210"
            value={whatsappNumber}
            onChange={(e) =>
              setWhatsappNumber(e.target.value.replace(/\D/g, "").slice(0, 10))
            }
          />
        </div>

        <Textarea
          label="Supplier / Order Notes (Admin Only)"
          rows={2}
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
