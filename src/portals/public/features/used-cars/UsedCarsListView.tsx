"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Car } from "lucide-react";
import type { UsedCar } from "@shared/types";
import { useAppStore } from "@shared/context/AppStoreContext";
import {
  Badge,
  Button,
  Card,
  CardSkeleton,
} from "@shared/components/ui";
import { PageTransition } from "@shared/components/motion/MotionPrimitives";
import { UsedCarCard } from "./UsedCarCard";
import {
  UsedCarFilters,
  type UsedCarFilterState,
} from "./UsedCarFilters";
import { UsedCarEnquiryModal } from "./UsedCarEnquiryModal";

const INITIAL_FILTERS: UsedCarFilterState = {
  search: "",
  brand: "",
  priceRange: "",
  year: "",
  fuelType: "",
  transmission: "",
  availability: "",
  sortBy: "newest",
};

export function UsedCarsListView() {
  const { isHydrated, usedCars } = useAppStore();
  const [filters, setFilters] = useState<UsedCarFilterState>(INITIAL_FILTERS);
  const [selectedCarForEnquiry, setSelectedCarForEnquiry] =
    useState<UsedCar | null>(null);

  const brands = useMemo(
    () => Array.from(new Set(usedCars.map((c) => c.make))).sort(),
    [usedCars]
  );

  const years = useMemo(
    () => Array.from(new Set(usedCars.map((c) => c.year))).sort((a, b) => b - a),
    [usedCars]
  );

  const filteredCars = useMemo(() => {
    const query = filters.search.trim().toLowerCase();

    const list = usedCars.filter((car) => {
      if (query) {
        const hay = `${car.make} ${car.model} ${car.variant ?? ""}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      if (filters.brand && car.make !== filters.brand) return false;
      if (filters.year && String(car.year) !== filters.year) return false;
      if (filters.fuelType && car.fuelType !== filters.fuelType) return false;
      if (filters.transmission && car.transmission !== filters.transmission)
        return false;
      if (filters.availability && car.availability !== filters.availability)
        return false;

      if (filters.priceRange === "under-7" && car.price >= 700000) return false;
      if (
        filters.priceRange === "7-10" &&
        (car.price < 700000 || car.price > 1000000)
      )
        return false;
      if (filters.priceRange === "above-10" && car.price <= 1000000)
        return false;

      return true;
    });

    return [...list].sort((a, b) => {
      if (filters.sortBy === "price-asc") return a.price - b.price;
      if (filters.sortBy === "price-desc") return b.price - a.price;
      return b.year - a.year;
    });
  }, [usedCars, filters]);

  const handleFilterChange = <K extends keyof UsedCarFilterState>(
    key: K,
    value: UsedCarFilterState[K]
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="bg-black/10 min-h-screen">
      {/* Page Header */}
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
              Module 03 • Second-Hand Cars
            </Badge>
            <Badge variant="info" size="sm">
              DEMO INVENTORY
            </Badge>
          </div>
          <h1 className="text-white font-display text-3xl sm:text-4xl font-extrabold tracking-tight">
            Certified Pre-Owned Vehicles
          </h1>
          <p className="text-sm sm:text-base text-white mt-2 max-w-2xl">
            Browse inspected pre-owned cars by brand, budget, fuel type,
            transmission, and availability—and submit enquiries directly.
          </p>
        </div>
      </section>

      {/* Filters + Listing */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
        <PageTransition className="space-y-8">
          <UsedCarFilters
            filters={filters}
            brands={brands}
            years={years}
            resultsCount={filteredCars.length}
            totalCount={usedCars.length}
            onChange={handleFilterChange}
            onClear={() => setFilters(INITIAL_FILTERS)}
          />

          {!isHydrated ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
            </div>
          ) : filteredCars.length === 0 ? (
            <Card variant="default" padding="lg" className="text-center max-w-lg mx-auto">
              <div className="mx-auto h-12 w-12 rounded-2xl bg-[#0E2E48]/10 text-white flex items-center justify-center mb-3">
                <Car className="h-6 w-6" />
              </div>
              <h2 className="font-display text-xl font-bold text-white">
                No Matching Vehicles Found
              </h2>
              <p className="text-sm text-white mt-1.5">
                Try adjusting your search keywords or clearing one or more
                filters.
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
              {filteredCars.map((car) => (
                <UsedCarCard
                  key={car.id}
                  car={car}
                  onEnquire={(c) => setSelectedCarForEnquiry(c)}
                />
              ))}
            </div>
          )}
        </PageTransition>
      </section>

      <UsedCarEnquiryModal
        car={selectedCarForEnquiry}
        isOpen={Boolean(selectedCarForEnquiry)}
        onClose={() => setSelectedCarForEnquiry(null)}
      />
    </div>
  );
}
