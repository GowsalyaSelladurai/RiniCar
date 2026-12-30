"use client";

import React from "react";
import { RotateCcw, Search } from "lucide-react";
import { CarAvailability, FuelType, TransmissionType } from "@shared/enums";
import {
  Button,
  Card,
  Input,
  Select,
  type SelectOption,
} from "@shared/components/ui";

export type UsedCarSortOption = "newest" | "price-asc" | "price-desc";

export interface UsedCarFilterState {
  search: string;
  brand: string;
  priceRange: string;
  year: string;
  fuelType: string;
  transmission: string;
  availability: string;
  sortBy: UsedCarSortOption;
}

interface UsedCarFiltersProps {
  filters: UsedCarFilterState;
  brands: string[];
  years: number[];
  resultsCount: number;
  totalCount: number;
  onChange: <K extends keyof UsedCarFilterState>(
    key: K,
    value: UsedCarFilterState[K]
  ) => void;
  onClear: () => void;
}

const PRICE_RANGE_OPTIONS: SelectOption[] = [
  { label: "All Budgets", value: "" },
  { label: "Under ₹7 Lakhs", value: "under-7" },
  { label: "₹7L – ₹10 Lakhs", value: "7-10" },
  { label: "Above ₹10 Lakhs", value: "above-10" },
];

const SORT_OPTIONS: SelectOption[] = [
  { label: "Newest Year First", value: "newest" },
  { label: "Price: Low to High", value: "price-asc" },
  { label: "Price: High to Low", value: "price-desc" },
];

export function UsedCarFilters({
  filters,
  brands,
  years,
  resultsCount,
  totalCount,
  onChange,
  onClear,
}: UsedCarFiltersProps) {
  const brandOptions: SelectOption[] = [
    { label: "All Brands", value: "" },
    ...brands.map((b) => ({ label: b, value: b })),
  ];

  const yearOptions: SelectOption[] = [
    { label: "All Years", value: "" },
    ...years.map((y) => ({ label: String(y), value: String(y) })),
  ];

  const fuelOptions: SelectOption[] = [
    { label: "All Fuel Types", value: "" },
    ...Object.values(FuelType).map((f) => ({ label: f, value: f })),
  ];

  const transmissionOptions: SelectOption[] = [
    { label: "All Transmissions", value: "" },
    ...Object.values(TransmissionType).map((t) => ({ label: t, value: t })),
  ];

  const availabilityOptions: SelectOption[] = [
    { label: "All Statuses", value: "" },
    ...Object.values(CarAvailability).map((a) => ({ label: a, value: a })),
  ];

  const hasActiveFilters =
    filters.search ||
    filters.brand ||
    filters.priceRange ||
    filters.year ||
    filters.fuelType ||
    filters.transmission ||
    filters.availability;

  return (
    <Card variant="default" padding="md" className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
        <div className="md:col-span-5">
          <Input
            label="Search Vehicles"
            placeholder="Search by make, model, or variant..."
            value={filters.search}
            onChange={(e) => onChange("search", e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
          />
        </div>
        <div className="md:col-span-3">
          <Select
            label="Brand"
            options={brandOptions}
            value={filters.brand}
            onChange={(e) => onChange("brand", e.target.value)}
          />
        </div>
        <div className="md:col-span-2">
          <Select
            label="Budget"
            options={PRICE_RANGE_OPTIONS}
            value={filters.priceRange}
            onChange={(e) => onChange("priceRange", e.target.value)}
          />
        </div>
        <div className="md:col-span-2">
          <Select
            label="Sort By"
            options={SORT_OPTIONS}
            value={filters.sortBy}
            onChange={(e) =>
              onChange("sortBy", e.target.value as UsedCarSortOption)
            }
          />
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <Select
          label="Year"
          options={yearOptions}
          value={filters.year}
          onChange={(e) => onChange("year", e.target.value)}
        />
        <Select
          label="Fuel Type"
          options={fuelOptions}
          value={filters.fuelType}
          onChange={(e) => onChange("fuelType", e.target.value)}
        />
        <Select
          label="Transmission"
          options={transmissionOptions}
          value={filters.transmission}
          onChange={(e) => onChange("transmission", e.target.value)}
        />
        <Select
          label="Availability"
          options={availabilityOptions}
          value={filters.availability}
          onChange={(e) => onChange("availability", e.target.value)}
        />
      </div>

      <div className="pt-3 border-t border-white/12 flex flex-wrap items-center justify-between gap-3 text-xs">
        <span className="text-white font-medium">
          Showing <strong className="text-white">{resultsCount}</strong> of{" "}
          <strong className="text-white">{totalCount}</strong> demo vehicles
        </span>

        {hasActiveFilters && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClear}
            leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
          >
            Clear All Filters
          </Button>
        )}
      </div>
    </Card>
  );
}
