"use client";

import React from "react";
import { RotateCcw, Search } from "lucide-react";
import { PartAvailability, PartCondition } from "@shared/enums";
import {
  Button,
  Card,
  Input,
  Select,
  type SelectOption,
} from "@shared/components/ui";

export type SparePartSortOption =
  | "recent"
  | "price-asc"
  | "price-desc"
  | "name-asc";

export interface SparePartFilterState {
  search: string;
  category: string;
  make: string;
  condition: string;
  priceRange: string;
  availability: string;
  sortBy: SparePartSortOption;
}

interface SparePartFiltersProps {
  filters: SparePartFilterState;
  categories: string[];
  makes: string[];
  resultsCount: number;
  totalCount: number;
  onChange: <K extends keyof SparePartFilterState>(
    key: K,
    value: SparePartFilterState[K]
  ) => void;
  onClear: () => void;
}

const PRICE_OPTIONS: SelectOption[] = [
  { label: "All Prices", value: "" },
  { label: "Under ₹3,000", value: "under-3000" },
  { label: "₹3,000 – ₹6,000", value: "3000-6000" },
  { label: "Above ₹6,000", value: "above-6000" },
];

const SORT_OPTIONS: SelectOption[] = [
  { label: "Recently Added", value: "recent" },
  { label: "Price: Low to High", value: "price-asc" },
  { label: "Price: High to Low", value: "price-desc" },
  { label: "Name: A to Z", value: "name-asc" },
];

export function SparePartFilters({
  filters,
  categories,
  makes,
  resultsCount,
  totalCount,
  onChange,
  onClear,
}: SparePartFiltersProps) {
  const categoryOptions: SelectOption[] = [
    { label: "All Categories", value: "" },
    ...categories.map((c) => ({ label: c, value: c })),
  ];

  const makeOptions: SelectOption[] = [
    { label: "All Car Makes", value: "" },
    ...makes.map((m) => ({ label: m, value: m })),
  ];

  const conditionOptions: SelectOption[] = [
    { label: "All Conditions", value: "" },
    ...Object.values(PartCondition).map((c) => ({ label: c, value: c })),
  ];

  const availabilityOptions: SelectOption[] = [
    { label: "All Stock Statuses", value: "" },
    ...Object.values(PartAvailability).map((a) => ({ label: a, value: a })),
  ];

  const hasActiveFilters =
    filters.search ||
    filters.category ||
    filters.make ||
    filters.condition ||
    filters.priceRange ||
    filters.availability;

  return (
    <Card variant="default" padding="md" className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
        <div className="md:col-span-5">
          <Input
            label="Search Spare Parts"
            placeholder="Search by part name, SKU, or compatible car..."
            value={filters.search}
            onChange={(e) => onChange("search", e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
          />
        </div>
        <div className="md:col-span-3">
          <Select
            label="Category"
            options={categoryOptions}
            value={filters.category}
            onChange={(e) => onChange("category", e.target.value)}
          />
        </div>
        <div className="md:col-span-2">
          <Select
            label="Car Make"
            options={makeOptions}
            value={filters.make}
            onChange={(e) => onChange("make", e.target.value)}
          />
        </div>
        <div className="md:col-span-2">
          <Select
            label="Sort By"
            options={SORT_OPTIONS}
            value={filters.sortBy}
            onChange={(e) =>
              onChange("sortBy", e.target.value as SparePartSortOption)
            }
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <Select
          label="Condition"
          options={conditionOptions}
          value={filters.condition}
          onChange={(e) => onChange("condition", e.target.value)}
        />
        <Select
          label="Price Range"
          options={PRICE_OPTIONS}
          value={filters.priceRange}
          onChange={(e) => onChange("priceRange", e.target.value)}
        />
        <Select
          label="Stock Status"
          options={availabilityOptions}
          value={filters.availability}
          onChange={(e) => onChange("availability", e.target.value)}
        />
      </div>

      <div className="pt-3 border-t border-white/12 flex flex-wrap items-center justify-between gap-3 text-xs">
        <span className="text-white font-medium">
          Showing <strong className="text-white">{resultsCount}</strong> of{" "}
          <strong className="text-white">{totalCount}</strong> demo spare
          parts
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
