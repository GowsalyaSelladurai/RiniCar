"use client";

import React, { useMemo, useState } from "react";
import {
  Check,
  ChevronDown,
  Fuel,
  Search,
  Sparkles,
} from "lucide-react";
import {
  VEHICLE_BRANDS,
  VEHICLE_FUEL_OPTIONS,
  findVehicleBrand,
  getSupportedFuelsForVehicle,
  type VehicleBrandEntry,
} from "@shared/constants/vehicles";
import { cn } from "@shared/utils/cn";
import { Badge, Input } from "@shared/components/ui";

export interface VehicleSelectionValue {
  vehicleBrand: string;
  vehicleModel: string;
  fuelType: string;
}

interface VehicleSelectorProps {
  value: VehicleSelectionValue;
  onChange: (next: VehicleSelectionValue) => void;
  brandError?: string;
  modelError?: string;
  fuelError?: string;
  required?: boolean;
  compact?: boolean;
}

export function VehicleSelector({
  value,
  onChange,
  brandError,
  modelError,
  fuelError,
  required = true,
  compact = false,
}: VehicleSelectorProps) {
  const [brandSearch, setBrandSearch] = useState("");
  const [brandPickerOpen, setBrandPickerOpen] = useState(!value.vehicleBrand);
  const [isCustomBrand, setIsCustomBrand] = useState(() => {
    if (!value.vehicleBrand) return false;
    return !findVehicleBrand(value.vehicleBrand);
  });

  const [modelSearch, setModelSearch] = useState("");
  const [modelDropdownOpen, setModelDropdownOpen] = useState(false);
  const [isCustomModel, setIsCustomModel] = useState(() => {
    if (!value.vehicleBrand || !value.vehicleModel) return false;
    const brand = findVehicleBrand(value.vehicleBrand);
    if (!brand || brand.isOther) return true;
    return !brand.models.some(
      (m) => m.name.toLowerCase() === value.vehicleModel.trim().toLowerCase()
    );
  });
  const [showAllFuels, setShowAllFuels] = useState(false);

  const selectedBrandEntry: VehicleBrandEntry | undefined = useMemo(
    () => findVehicleBrand(value.vehicleBrand),
    [value.vehicleBrand]
  );

  const filteredBrands = useMemo(() => {
    const q = brandSearch.trim().toLowerCase();
    if (!q) return VEHICLE_BRANDS;
    return VEHICLE_BRANDS.filter((b) => b.name.toLowerCase().includes(q));
  }, [brandSearch]);

  const brandModels = useMemo(
    () => selectedBrandEntry?.models ?? [],
    [selectedBrandEntry]
  );

  const filteredModels = useMemo(() => {
    const q = modelSearch.trim().toLowerCase();
    if (!q) return brandModels;
    return brandModels.filter((m) => m.name.toLowerCase().includes(q));
  }, [brandModels, modelSearch]);

  const supportedFuels = useMemo(() => {
    if (isCustomBrand || isCustomModel) return [];
    return getSupportedFuelsForVehicle(value.vehicleBrand, value.vehicleModel);
  }, [isCustomBrand, isCustomModel, value.vehicleBrand, value.vehicleModel]);

  const displayedFuelOptions = useMemo(() => {
    if (showAllFuels || supportedFuels.length === 0) {
      return VEHICLE_FUEL_OPTIONS;
    }
    return supportedFuels;
  }, [showAllFuels, supportedFuels]);

  const handleSelectBrand = (brand: VehicleBrandEntry) => {
    setBrandSearch("");
    setModelSearch("");
    setShowAllFuels(false);

    if (brand.isOther) {
      setIsCustomBrand(true);
      setIsCustomModel(true);
      setBrandPickerOpen(false);
      setModelDropdownOpen(false);
      onChange({
        vehicleBrand: "",
        vehicleModel: "",
        fuelType: "",
      });
      return;
    }

    setIsCustomBrand(false);
    setIsCustomModel(false);
    setBrandPickerOpen(false);
    setModelDropdownOpen(true);
    onChange({
      vehicleBrand: brand.name,
      vehicleModel: "",
      fuelType: "",
    });
  };

  const handleSelectModel = (modelName: string) => {
    setModelSearch("");
    setModelDropdownOpen(false);
    setIsCustomModel(false);
    setShowAllFuels(false);

    const fuels = getSupportedFuelsForVehicle(value.vehicleBrand, modelName);
    const autoFuel =
      fuels.length === 1
        ? fuels[0]
        : fuels.includes(value.fuelType as (typeof fuels)[number])
          ? value.fuelType
          : "";

    onChange({
      vehicleBrand: value.vehicleBrand,
      vehicleModel: modelName,
      fuelType: autoFuel,
    });
  };

  const handleSelectOtherModel = () => {
    setModelSearch("");
    setModelDropdownOpen(false);
    setIsCustomModel(true);
    setShowAllFuels(true);
    onChange({
      vehicleBrand: value.vehicleBrand,
      vehicleModel: "",
      fuelType: "",
    });
  };

  return (
    <div className="space-y-4 min-w-0">
      {/* 1. Vehicle Brand Selector */}
      <div className="space-y-2.5 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="block text-sm font-medium text-white">
            Vehicle Brand {required && <span className="text-white ml-0.5">*</span>}
          </label>
          {(value.vehicleBrand || isCustomBrand) && !brandPickerOpen && (
            <button
              type="button"
              onClick={() => setBrandPickerOpen(true)}
              className="text-xs font-semibold text-white/90 hover:text-white underline cursor-pointer"
            >
              Change Brand
            </button>
          )}
        </div>

        {/* Selected Brand Pill */}
        {!brandPickerOpen && (value.vehicleBrand || isCustomBrand) && (
          <div className="rounded-xl bg-[#090E14]/84 border border-white/25 px-3.5 py-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={
                  selectedBrandEntry?.logoPath ?? "/images/brands/other.svg"
                }
                alt={value.vehicleBrand || "Other Brand"}
                className="h-8 w-8 rounded-lg object-contain shrink-0 border border-white/15 bg-[#0E2E48]"
              />
              <div className="min-w-0">
                <p className="text-sm font-bold text-white truncate">
                  {isCustomBrand
                    ? value.vehicleBrand || "Other Brand"
                    : value.vehicleBrand}
                </p>
                <p className="text-[11px] text-white/75">
                  {isCustomBrand
                    ? "Custom vehicle brand"
                    : `${brandModels.length} Indian-market models available`}
                </p>
              </div>
            </div>
            <Badge variant="info" size="sm">
              Selected
            </Badge>
          </div>
        )}

        {/* Searchable Brand Logo Grid */}
        {brandPickerOpen && (
          <div className="rounded-2xl bg-[#090E14]/75 border border-white/20 p-3 space-y-3 min-w-0">
            <Input
              placeholder="Search car brand (e.g. Maruti Suzuki, Hyundai, Mahindra, BMW)..."
              value={brandSearch}
              onChange={(e) => setBrandSearch(e.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
            />

            <div
              className={cn(
                "scrollbar-blue grid gap-2 max-h-60 overflow-y-auto overflow-x-hidden pr-1",
                compact
                  ? "grid-cols-2 sm:grid-cols-4"
                  : "grid-cols-2 sm:grid-cols-4 md:grid-cols-5"
              )}
            >
              {filteredBrands.map((brand) => {
                const isSelected =
                  !isCustomBrand &&
                  value.vehicleBrand.toLowerCase() === brand.name.toLowerCase();
                return (
                  <button
                    key={brand.id}
                    type="button"
                    onClick={() => handleSelectBrand(brand)}
                    className={cn(
                      "rounded-xl p-2.5 border text-center flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer min-w-0",
                      isSelected
                        ? "bg-[#104E78] border-white/70 text-white shadow-md"
                        : "bg-white/[0.04] border-white/15 text-white hover:bg-white/[0.09] hover:border-[#879EAF]/60"
                    )}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={brand.logoPath}
                      alt={brand.name}
                      className="h-9 w-9 rounded-lg object-contain shrink-0"
                    />
                    <span className="text-[11px] font-semibold leading-tight text-white break-words w-full">
                      {brand.name}
                    </span>
                  </button>
                );
              })}
            </div>

            {filteredBrands.length === 0 && (
              <p className="text-xs text-white/80 text-center py-2">
                No matching brand found. Clear search or choose &ldquo;Other&rdquo;.
              </p>
            )}
          </div>
        )}

        {/* Custom Brand Input when "Other" is active */}
        {isCustomBrand && (
          <Input
            label="Custom Vehicle Brand"
            placeholder="e.g. Chevrolet, Fiat, Datsun"
            value={value.vehicleBrand}
            onChange={(e) =>
              onChange({
                ...value,
                vehicleBrand: e.target.value,
              })
            }
            error={brandError}
            required={required}
          />
        )}

        {!isCustomBrand && brandError && (
          <p className="text-xs font-medium text-white bg-red-900/60 border border-red-400/50 rounded-md px-2 py-0.5 inline-block">
            {brandError}
          </p>
        )}
      </div>

      {/* 2. Dynamic Vehicle Model Selector */}
      {(value.vehicleBrand || isCustomBrand) && (
        <div className="space-y-2.5 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="block text-sm font-medium text-white">
              Vehicle Model {required && <span className="text-white ml-0.5">*</span>}
            </label>
            {!isCustomBrand && !isCustomModel && (
              <button
                type="button"
                onClick={handleSelectOtherModel}
                className="text-xs font-semibold text-white/85 hover:text-white underline cursor-pointer"
              >
                Other Model
              </button>
            )}
            {!isCustomBrand && isCustomModel && (
              <button
                type="button"
                onClick={() => {
                  setIsCustomModel(false);
                  setModelDropdownOpen(true);
                  onChange({
                    ...value,
                    vehicleModel: "",
                    fuelType: "",
                  });
                }}
                className="text-xs font-semibold text-white/85 hover:text-white underline cursor-pointer"
              >
                Choose from {value.vehicleBrand} list
              </button>
            )}
          </div>

          {isCustomBrand || isCustomModel ? (
            <Input
              placeholder={`Enter ${value.vehicleBrand || "vehicle"} model & variant (e.g. XUV 3XO AX5)`}
              value={value.vehicleModel}
              onChange={(e) =>
                onChange({
                  ...value,
                  vehicleModel: e.target.value,
                })
              }
              error={modelError}
              required={required}
            />
          ) : (
            <div className="relative space-y-2 min-w-0">
              <button
                type="button"
                onClick={() => setModelDropdownOpen((prev) => !prev)}
                className={cn(
                  "w-full h-11 rounded-xl bg-[#090E14]/84 backdrop-blur-md px-3.5 text-sm text-left border flex items-center justify-between gap-2 transition-colors cursor-pointer",
                  modelError
                    ? "border-red-400/80"
                    : "border-white/25 hover:border-[#879EAF]/60 focus:border-[#104E78]"
                )}
              >
                <span
                  className={cn(
                    "truncate",
                    value.vehicleModel ? "text-white font-medium" : "text-white/45"
                  )}
                >
                  {value.vehicleModel ||
                    `Select ${value.vehicleBrand} model...`}
                </span>
                <ChevronDown className="h-4 w-4 text-white shrink-0" />
              </button>

              {modelDropdownOpen && (
                <div className="rounded-2xl bg-[#090E14]/95 border border-white/25 p-3 space-y-2.5 shadow-xl min-w-0">
                  <Input
                    placeholder={`Search ${value.vehicleBrand} models...`}
                    value={modelSearch}
                    onChange={(e) => setModelSearch(e.target.value)}
                    leftIcon={<Search className="h-4 w-4" />}
                  />
                  <div className="scrollbar-blue max-h-48 overflow-y-auto overflow-x-hidden space-y-1 pr-1">
                    {filteredModels.map((model) => {
                      const active =
                        value.vehicleModel.toLowerCase() ===
                        model.name.toLowerCase();
                      return (
                        <button
                          key={model.name}
                          type="button"
                          onClick={() => handleSelectModel(model.name)}
                          className={cn(
                            "w-full rounded-xl px-3 py-2 text-left text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer",
                            active
                              ? "bg-[#104E78] text-white font-bold"
                              : "text-white hover:bg-white/10"
                          )}
                        >
                          <span className="truncate">{model.name}</span>
                          <span className="text-[11px] text-white/75 shrink-0">
                            {model.fuels.join(" / ")}
                          </span>
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={handleSelectOtherModel}
                      className="w-full rounded-xl px-3 py-2 text-left text-xs font-semibold text-white bg-white/[0.05] hover:bg-white/[0.12] border border-dashed border-white/25 cursor-pointer"
                    >
                      + Other Model (Enter manually)
                    </button>
                  </div>
                </div>
              )}

              {modelError && (
                <p className="text-xs font-medium text-white bg-red-900/60 border border-red-400/50 rounded-md px-2 py-0.5 inline-block">
                  {modelError}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* 3. Automatic / Selectable Fuel Type */}
      {(value.vehicleModel || isCustomBrand || isCustomModel) && (
        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-sm font-medium text-white flex items-center gap-1.5">
              <Fuel className="h-4 w-4 text-white shrink-0" />
              <span>Fuel Type {required && "*"}</span>
            </label>
            {supportedFuels.length > 0 && !showAllFuels && (
              <button
                type="button"
                onClick={() => setShowAllFuels(true)}
                className="text-xs font-semibold text-white/80 hover:text-white underline cursor-pointer"
              >
                Manual / Other Fuel
              </button>
            )}
          </div>

          {supportedFuels.length === 1 && !showAllFuels && (
            <p className="text-xs text-white/85 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              Auto-selected for {value.vehicleModel} ({supportedFuels[0]}).
            </p>
          )}
          {supportedFuels.length > 1 && !value.fuelType && (
            <p className="text-xs text-white/90">
              Multiple fuel variants exist for {value.vehicleModel} — please
              select the correct fuel type:
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            {displayedFuelOptions.map((fuel) => {
              const active = value.fuelType === fuel;
              return (
                <button
                  key={fuel}
                  type="button"
                  onClick={() =>
                    onChange({
                      ...value,
                      fuelType: fuel,
                    })
                  }
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors cursor-pointer",
                    active
                      ? "bg-[#104E78] border-white/70 text-white"
                      : "bg-[#090E14]/75 border-white/25 text-white hover:border-[#879EAF]"
                  )}
                >
                  {active && <Check className="h-3 w-3" />}
                  {fuel}
                </button>
              );
            })}
          </div>

          {fuelError && (
            <p className="text-xs font-medium text-white bg-red-900/60 border border-red-400/50 rounded-md px-2 py-0.5 inline-block">
              {fuelError}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
