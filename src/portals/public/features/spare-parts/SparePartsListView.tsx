"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Cog } from "lucide-react";
import type { SparePart } from "@shared/types";
import { useAppStore } from "@shared/context/AppStoreContext";
import {
  Badge,
  Button,
  Card,
  CardSkeleton,
} from "@shared/components/ui";
import { PageTransition } from "@shared/components/motion/MotionPrimitives";
import { SparePartCard } from "./SparePartCard";
import {
  SparePartFilters,
  type SparePartFilterState,
} from "./SparePartFilters";
import { SparePartEnquiryModal } from "./SparePartEnquiryModal";

const INITIAL_FILTERS: SparePartFilterState = {
  search: "",
  category: "",
  make: "",
  condition: "",
  priceRange: "",
  availability: "",
  sortBy: "recent",
};

export function SparePartsListView() {
  const { isHydrated, spareParts } = useAppStore();
  const [filters, setFilters] = useState<SparePartFilterState>(INITIAL_FILTERS);
  const [selectedPart, setSelectedPart] = useState<SparePart | null>(null);

  const categories = useMemo(
    () =>
      Array.from(
        new Set(spareParts.map((p) => p.category).filter((c): c is string => Boolean(c)))
      ).sort(),
    [spareParts]
  );

  const makes = useMemo(
    () => Array.from(new Set(spareParts.map((p) => p.compatibleMake))).sort(),
    [spareParts]
  );

  const filteredParts = useMemo(() => {
    const query = filters.search.trim().toLowerCase();

    const list = spareParts.filter((part) => {
      if (query) {
        const hay =
          `${part.name} ${part.sku ?? ""} ${part.compatibleMake} ${part.compatibleModel}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      if (filters.category && part.category !== filters.category) return false;
      if (filters.make && part.compatibleMake !== filters.make) return false;
      if (filters.condition && part.condition !== filters.condition)
        return false;
      if (filters.availability && part.availability !== filters.availability)
        return false;

      if (filters.priceRange === "under-3000" && part.price >= 3000)
        return false;
      if (
        filters.priceRange === "3000-6000" &&
        (part.price < 3000 || part.price > 6000)
      )
        return false;
      if (filters.priceRange === "above-6000" && part.price <= 6000)
        return false;

      return true;
    });

    return [...list].sort((a, b) => {
      if (filters.sortBy === "price-asc") return a.price - b.price;
      if (filters.sortBy === "price-desc") return b.price - a.price;
      if (filters.sortBy === "name-asc") return a.name.localeCompare(b.name);
      return (
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    });
  }, [spareParts, filters]);

  const handleFilterChange = <K extends keyof SparePartFilterState>(
    key: K,
    value: SparePartFilterState[K]
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="bg-black/10 min-h-screen">
      {/* Header */}
      <section className="bg-[#0E2E48]/74 backdrop-blur-xl text-white border-b border-[#879EAF]/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-normal text-white hover:underline transition-colors mb-4"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Home</span>
          </Link>
          <div className="flex flex-wrap items-center gap-2 mb-2.5">
            <Badge
              variant="silver"
              className="bg-[#14405F] text-white border-[#879EAF]/40"
            >
              Module 04 • Spare Parts
            </Badge>
            <Badge variant="info" size="sm">
              DEMO INVENTORY
            </Badge>
          </div>
          <h1 className="text-white font-display text-3xl sm:text-4xl font-extrabold tracking-tight">
            Used &amp; Refurbished Spare Parts
          </h1>
          <p className="text-sm sm:text-base text-white mt-2 max-w-2xl">
            Search quality-tested OEM spare parts by part name, SKU, or
            compatible vehicle model and check availability directly.
          </p>
        </div>
      </section>

      {/* Filters + Grid */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
        <PageTransition className="space-y-8">
          <SparePartFilters
            filters={filters}
            categories={categories}
            makes={makes}
            resultsCount={filteredParts.length}
            totalCount={spareParts.length}
            onChange={handleFilterChange}
            onClear={() => setFilters(INITIAL_FILTERS)}
          />

          {!isHydrated ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
            </div>
          ) : filteredParts.length === 0 ? (
            <Card
              variant="default"
              padding="lg"
              className="text-center max-w-lg mx-auto"
            >
              <div className="mx-auto h-12 w-12 rounded-2xl bg-[#0E2E48]/10 text-white flex items-center justify-center mb-3">
                <Cog className="h-6 w-6" />
              </div>
              <h2 className="font-display text-xl font-bold text-white">
                No Matching Spare Parts Found
              </h2>
              <p className="text-sm text-white mt-1.5">
                Try another part name, SKU, or clear your active filters.
              </p>
              <div className="mt-5">
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => setFilters(INITIAL_FILTERS)}
                >
                  Reset Filters
                </Button>
              </div>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredParts.map((part) => (
                <SparePartCard
                  key={part.id}
                  part={part}
                  onEnquire={(p) => setSelectedPart(p)}
                />
              ))}
            </div>
          )}
        </PageTransition>
      </section>

      <SparePartEnquiryModal
        part={selectedPart}
        isOpen={Boolean(selectedPart)}
        onClose={() => setSelectedPart(null)}
      />
    </div>
  );
}
