"use client";

import React, { useEffect, useState } from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import { PartAvailability, PartCondition } from "@shared/enums";
import type { SparePart } from "@shared/types";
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

interface PartFormModalProps {
  part: SparePart | null;
  isOpen: boolean;
  onClose: () => void;
}

const PRESET_PART_IMAGES = [
  { label: "Brake Caliper", url: "/images/spare-parts/brake-caliper.jpg" },
  { label: "Alternator", url: "/images/spare-parts/car-alternator.jpg" },
  { label: "Shock Absorber", url: "/images/spare-parts/shock-absorber.jpg" },
  { label: "Throttle Body", url: "/images/spare-parts/throttle-body.jpg" },
  { label: "LED Headlamp", url: "/images/spare-parts/led-headlamp.jpg" },
  { label: "Air Filter", url: "/images/spare-parts/air-filter.jpg" },
  { label: "Console Trim", url: "/images/spare-parts/center-console-trim.jpg" },
];

const CATEGORY_OPTIONS: SelectOption[] = [
  "Engine Components",
  "Brake Components",
  "Suspension",
  "Electrical Components",
  "Exterior Accessories",
  "Interior Accessories",
  "Filters & Consumables",
].map((c) => ({ label: c, value: c }));

const CONDITION_OPTIONS: SelectOption[] = Object.values(PartCondition).map(
  (c) => ({ label: c, value: c })
);

const AVAILABILITY_OPTIONS: SelectOption[] = Object.values(
  PartAvailability
).map((a) => ({ label: a, value: a }));

function compressPartImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      const maxW = 720;
      const scale = Math.min(1, maxW / img.width);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        URL.revokeObjectURL(objectUrl);
        reject(new Error("Canvas unavailable"));
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.78);
      URL.revokeObjectURL(objectUrl);
      resolve(dataUrl);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Invalid image"));
    };
    img.src = objectUrl;
  });
}

export function PartFormModal({ part, isOpen, onClose }: PartFormModalProps) {
  const { addSparePart, updateSparePart } = useAppStore();
  const { showToast } = useToast();

  const [name, setName] = useState("");
  const [category, setCategory] = useState("Engine Components");
  const [compatibleMake, setCompatibleMake] = useState("");
  const [compatibleModel, setCompatibleModel] = useState("");
  const [compatibleYearRange, setCompatibleYearRange] = useState("2018 – 2024");
  const [sku, setSku] = useState("");
  const [condition, setCondition] = useState<PartCondition>(
    PartCondition.REFURBISHED
  );
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [availability, setAvailability] = useState<PartAvailability>(
    PartAvailability.IN_STOCK
  );
  const [description, setDescription] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (part) {
        setName(part.name);
        setCategory(part.category ?? "Engine Components");
        setCompatibleMake(part.compatibleMake);
        setCompatibleModel(part.compatibleModel);
        setCompatibleYearRange(part.compatibleYearRange);
        setSku(part.sku ?? "");
        setCondition(part.condition);
        setPrice(String(part.price));
        setQuantity(String(part.quantity));
        setAvailability(part.availability);
        setDescription(part.description ?? "");
        setImages(part.images);
      } else {
        setName("");
        setCategory("Engine Components");
        setCompatibleMake("");
        setCompatibleModel("");
        setCompatibleYearRange("2018 – 2024");
        setSku("");
        setCondition(PartCondition.REFURBISHED);
        setPrice("");
        setQuantity("1");
        setAvailability(PartAvailability.IN_STOCK);
        setDescription("");
        setImages(["/images/spare-parts/throttle-body.jpg"]);
      }
      setError("");
    });
    return () => cancelAnimationFrame(frame);
  }, [part, isOpen]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0) return;

    for (const file of files) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        setError("Only JPG, PNG, or WebP images are supported.");
        continue;
      }
      if (file.size > 2 * 1024 * 1024) {
        setError("Each image must be 2 MB or smaller.");
        continue;
      }
      try {
        const compressed = await compressPartImage(file);
        setImages((prev) => [...prev, compressed]);
        setError("");
      } catch {
        setError("Could not process selected image.");
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const parsedPrice = Number(price);
    const parsedQty = Number(quantity);

    if (!name.trim()) {
      setError("Part name is required.");
      return;
    }
    if (!compatibleMake.trim()) {
      setError("Compatible car brand is required.");
      return;
    }
    if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      setError("Enter a valid selling price in INR.");
      return;
    }
    if (Number.isNaN(parsedQty) || parsedQty < 0) {
      setError("Stock quantity must be 0 or greater.");
      return;
    }

    const finalImages =
      images.length > 0 ? images : ["/images/spare-parts/brake-caliper.jpg"];

    const payload: Omit<SparePart, "id" | "createdAt"> = {
      name: name.trim(),
      category,
      sku: sku.trim().toUpperCase() || undefined,
      compatibleMake: compatibleMake.trim(),
      compatibleModel: compatibleModel.trim() || "Universal / Multiple",
      compatibleYearRange: compatibleYearRange.trim() || "2018 – 2024",
      condition,
      price: parsedPrice,
      quantity: parsedQty,
      availability,
      description: description.trim() || undefined,
      images: finalImages,
    };

    if (part) {
      updateSparePart(part.id, payload);
      showToast({
        type: "success",
        title: "Spare Part Updated",
        description: `${payload.name} updated in LocalStorage.`,
      });
    } else {
      addSparePart(payload);
      showToast({
        type: "success",
        title: "Spare Part Added",
        description: `${payload.name} added to Spare Parts inventory.`,
      });
    }

    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={part ? `Edit Part • ${part.name}` : "Add Spare Part"}
      description="Changes persist in LocalStorage and update the Customer Spare Parts portal."
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div className="sm:col-span-2">
            <Input
              label="Part Name"
              placeholder="e.g. Front Brake Caliper Assembly"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <Input
            label="Part Number / SKU"
            placeholder="e.g. RCC-BRK-104"
            value={sku}
            onChange={(e) => setSku(e.target.value.toUpperCase())}
            className="font-mono uppercase"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <Select
            label="Category"
            options={CATEGORY_OPTIONS}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          />
          <Input
            label="Brand (Car Make)"
            placeholder="e.g. Hyundai"
            value={compatibleMake}
            onChange={(e) => setCompatibleMake(e.target.value)}
            required
          />
          <Input
            label="Compatible Model"
            placeholder="e.g. i20 / Venue"
            value={compatibleModel}
            onChange={(e) => setCompatibleModel(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
          <Input
            label="Model Years"
            placeholder="2018 – 2024"
            value={compatibleYearRange}
            onChange={(e) => setCompatibleYearRange(e.target.value)}
          />
          <Input
            label="Price (₹)"
            inputMode="numeric"
            placeholder="e.g. 4200"
            value={price}
            onChange={(e) => setPrice(e.target.value.replace(/\D/g, ""))}
            required
          />
          <Input
            label="Stock Quantity"
            inputMode="numeric"
            value={quantity}
            onChange={(e) => {
              const val = e.target.value.replace(/\D/g, "");
              setQuantity(val);
              const n = Number(val || 0);
              if (n === 0) setAvailability(PartAvailability.OUT_OF_STOCK);
              else if (n <= 2) setAvailability(PartAvailability.LOW_STOCK);
              else setAvailability(PartAvailability.IN_STOCK);
            }}
            required
          />
          <Select
            label="Condition"
            options={CONDITION_OPTIONS}
            value={condition}
            onChange={(e) => setCondition(e.target.value as PartCondition)}
          />
        </div>

        <Select
          label="Availability Status"
          options={AVAILABILITY_OPTIONS}
          value={availability}
          onChange={(e) => setAvailability(e.target.value as PartAvailability)}
        />

        <Textarea
          label="Description (Optional)"
          placeholder="Condition notes, OEM fitment details, or inspection summary..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
        />

        {/* Images */}
        <div className="space-y-2.5 rounded-xl bg-white/[0.06] border border-white/12 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-white">
              Part Images ({images.length})
            </span>
            <label className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.06]/[0.06] border border-white/15 px-3 py-1.5 text-xs font-semibold text-white hover:border-[#879EAF] cursor-pointer">
              <ImagePlus className="h-3.5 w-3.5 text-white" />
              <span>Upload Image</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handleFileUpload}
                className="sr-only"
              />
            </label>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {PRESET_PART_IMAGES.map((preset) => (
              <button
                key={preset.url}
                type="button"
                onClick={() => setImages((prev) => [...prev, preset.url])}
                className="rounded-full bg-white/[0.06]/[0.06] border border-white/15 px-2.5 py-1 text-[11px] font-medium text-white hover:border-[#0E2E48] cursor-pointer"
              >
                + {preset.label}
              </button>
            ))}
          </div>

          {images.length > 0 && (
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5 pt-1">
              {images.map((url, idx) => (
                <div
                  key={`${url.slice(0, 32)}-${idx}`}
                  className="relative aspect-[16/10] rounded-lg overflow-hidden border border-white/12 bg-[#0E2E48]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={url}
                    alt={`Part preview ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setImages((prev) => prev.filter((_, i) => i !== idx))
                    }
                    aria-label="Remove image"
                    className="absolute top-1 right-1 rounded-md bg-red-600 text-white p-1 opacity-90 hover:opacity-100 cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {error && <p className="text-xs font-medium text-white">{error}</p>}

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            {part ? "Save Changes" : "Add Spare Part"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
