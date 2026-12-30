"use client";

import React, { useEffect, useState } from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import {
  CarAvailability,
  FuelType,
  TransmissionType,
} from "@shared/enums";
import type { CarImage, UsedCar } from "@shared/types";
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

interface CarFormModalProps {
  car: UsedCar | null;
  isOpen: boolean;
  onClose: () => void;
}

const PRESET_CAR_IMAGES = [
  { label: "Maruti Swift", url: "/images/used-cars/maruti-swift.jpg" },
  { label: "Hyundai Creta", url: "/images/used-cars/hyundai-creta.jpg" },
  { label: "Honda City", url: "/images/used-cars/honda-city.jpg" },
  { label: "Tata Nexon", url: "/images/used-cars/tata-nexon.jpg" },
  { label: "Kia Seltos", url: "/images/used-cars/kia-seltos.jpg" },
  { label: "Interior Cabin", url: "/images/used-cars/car-interior-swift.jpg" },
];

const FUEL_OPTIONS: SelectOption[] = Object.values(FuelType).map((f) => ({
  label: f,
  value: f,
}));

const TRANSMISSION_OPTIONS: SelectOption[] = Object.values(
  TransmissionType
).map((t) => ({ label: t, value: t }));

const AVAILABILITY_OPTIONS: SelectOption[] = Object.values(
  CarAvailability
).map((a) => ({ label: a, value: a }));

function compressImageFile(file: File): Promise<string> {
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
        reject(new Error("Canvas not available"));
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

export function CarFormModal({ car, isOpen, onClose }: CarFormModalProps) {
  const { addUsedCar, updateUsedCar } = useAppStore();
  const { showToast } = useToast();

  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [variant, setVariant] = useState("");
  const [year, setYear] = useState("2022");
  const [price, setPrice] = useState("");
  const [fuelType, setFuelType] = useState<FuelType>(FuelType.PETROL);
  const [transmission, setTransmission] = useState<TransmissionType>(
    TransmissionType.MANUAL
  );
  const [kilometresDriven, setKilometresDriven] = useState("");
  const [ownerCount, setOwnerCount] = useState("1");
  const [availability, setAvailability] = useState<CarAvailability>(
    CarAvailability.AVAILABLE
  );
  const [description, setDescription] = useState("");
  const [images, setImages] = useState<CarImage[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (car) {
        setMake(car.make);
        setModel(car.model);
        setVariant(car.variant ?? "");
        setYear(String(car.year));
        setPrice(String(car.price));
        setFuelType(car.fuelType);
        setTransmission(car.transmission);
        setKilometresDriven(String(car.kilometresDriven));
        setOwnerCount(String(car.ownerCount));
        setAvailability(car.availability);
        setDescription(car.description ?? "");
        setImages(car.images);
      } else {
        setMake("");
        setModel("");
        setVariant("");
        setYear("2022");
        setPrice("");
        setFuelType(FuelType.PETROL);
        setTransmission(TransmissionType.MANUAL);
        setKilometresDriven("");
        setOwnerCount("1");
        setAvailability(CarAvailability.AVAILABLE);
        setDescription("");
        setImages([
          {
            id: `preset-${Date.now()}`,
            url: "/images/used-cars/maruti-swift.jpg",
            alt: "Front View",
            isPrimary: true,
          },
        ]);
      }
      setError("");
    });
    return () => cancelAnimationFrame(frame);
  }, [car, isOpen]);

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
        const compressed = await compressImageFile(file);
        setImages((prev) => [
          ...prev,
          {
            id: `up-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            url: compressed,
            alt: file.name,
            isPrimary: prev.length === 0,
          },
        ]);
        setError("");
      } catch {
        setError("Could not process one of the selected images.");
      }
    }
  };

  const handleAddPreset = (url: string, label: string) => {
    setImages((prev) => [
      ...prev,
      {
        id: `pre-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        url,
        alt: label,
        isPrimary: prev.length === 0,
      },
    ]);
  };

  const handleRemoveImage = (id: string) => {
    setImages((prev) => {
      const next = prev.filter((img) => img.id !== id);
      if (next.length > 0 && !next.some((i) => i.isPrimary)) {
        next[0] = { ...next[0], isPrimary: true };
      }
      return next;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const parsedYear = Number(year);
    const parsedPrice = Number(price);
    const parsedKm = Number(kilometresDriven || 0);
    const parsedOwners = Number(ownerCount || 1);

    if (!make.trim() || !model.trim()) {
      setError("Brand and model are required.");
      return;
    }
    if (Number.isNaN(parsedYear) || parsedYear < 1995 || parsedYear > 2027) {
      setError("Enter a valid manufacturing year.");
      return;
    }
    if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      setError("Enter a valid selling price in INR.");
      return;
    }
    if (Number.isNaN(parsedKm) || parsedKm < 0) {
      setError("Kilometres driven must be 0 or greater.");
      return;
    }

    const finalImages: CarImage[] =
      images.length > 0
        ? images
        : [
            {
              id: "default-car",
              url: "/images/used-cars/maruti-swift.jpg",
              alt: `${make.trim()} ${model.trim()}`,
              isPrimary: true,
            },
          ];

    const payload: Omit<UsedCar, "id" | "createdAt"> = {
      make: make.trim(),
      model: model.trim(),
      variant: variant.trim() || undefined,
      year: parsedYear,
      price: parsedPrice,
      fuelType,
      transmission,
      kilometresDriven: parsedKm,
      ownerCount: Math.max(1, parsedOwners),
      availability,
      description: description.trim() || undefined,
      images: finalImages,
    };

    if (car) {
      updateUsedCar(car.id, payload);
      showToast({
        type: "success",
        title: "Vehicle Updated",
        description: `${payload.make} ${payload.model} updated in LocalStorage.`,
      });
    } else {
      addUsedCar(payload);
      showToast({
        type: "success",
        title: "Vehicle Added",
        description: `${payload.make} ${payload.model} added to Used Cars.`,
      });
    }

    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={car ? `Edit Vehicle • ${car.make} ${car.model}` : "Add Used Car"}
      description="Changes persist in LocalStorage and reflect on the Customer Used Cars page."
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <Input
            label="Brand (Make)"
            placeholder="e.g. Hyundai"
            value={make}
            onChange={(e) => setMake(e.target.value)}
            required
          />
          <Input
            label="Model"
            placeholder="e.g. Creta"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            required
          />
          <Input
            label="Variant (Optional)"
            placeholder="e.g. SX (DEMO)"
            value={variant}
            onChange={(e) => setVariant(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
          <Input
            label="Year"
            inputMode="numeric"
            value={year}
            onChange={(e) => setYear(e.target.value.replace(/\D/g, "").slice(0, 4))}
            required
          />
          <Input
            label="Price (₹)"
            inputMode="numeric"
            placeholder="e.g. 850000"
            value={price}
            onChange={(e) => setPrice(e.target.value.replace(/\D/g, ""))}
            required
          />
          <Input
            label="Kilometres"
            inputMode="numeric"
            placeholder="e.g. 24000"
            value={kilometresDriven}
            onChange={(e) =>
              setKilometresDriven(e.target.value.replace(/\D/g, ""))
            }
            required
          />
          <Input
            label="Owners"
            inputMode="numeric"
            value={ownerCount}
            onChange={(e) =>
              setOwnerCount(e.target.value.replace(/\D/g, "").slice(0, 1))
            }
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <Select
            label="Fuel Type"
            options={FUEL_OPTIONS}
            value={fuelType}
            onChange={(e) => setFuelType(e.target.value as FuelType)}
          />
          <Select
            label="Transmission"
            options={TRANSMISSION_OPTIONS}
            value={transmission}
            onChange={(e) => setTransmission(e.target.value as TransmissionType)}
          />
          <Select
            label="Availability"
            options={AVAILABILITY_OPTIONS}
            value={availability}
            onChange={(e) => setAvailability(e.target.value as CarAvailability)}
          />
        </div>

        <Textarea
          label="Description (Optional)"
          placeholder="Inspection highlights, service history, or key features..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
        />

        {/* Images */}
        <div className="space-y-2.5 rounded-xl bg-white/[0.06] border border-white/12 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-white">
              Vehicle Images ({images.length})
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
            {PRESET_CAR_IMAGES.map((preset) => (
              <button
                key={preset.url}
                type="button"
                onClick={() => handleAddPreset(preset.url, preset.label)}
                className="rounded-full bg-white/[0.06]/[0.06] border border-white/15 px-2.5 py-1 text-[11px] font-medium text-white hover:border-[#0E2E48] cursor-pointer"
              >
                + {preset.label}
              </button>
            ))}
          </div>

          {images.length > 0 && (
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5 pt-1">
              {images.map((img) => (
                <div
                  key={img.id}
                  className="relative aspect-[16/10] rounded-lg overflow-hidden border border-white/12 bg-[#0E2E48] group"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.url}
                    alt={img.alt}
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(img.id)}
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
            {car ? "Save Changes" : "Add Vehicle"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
