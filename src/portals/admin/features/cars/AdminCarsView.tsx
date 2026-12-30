"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Car,
  Edit3,
  ExternalLink,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react";
import { CarAvailability } from "@shared/enums";
import type { UsedCar } from "@shared/types";
import { formatInr } from "@shared/utils/formatters";
import { useAppStore } from "@shared/context/AppStoreContext";
import {
  Badge,
  Button,
  Card,
  Input,
  Modal,
  Select,
  Skeleton,
  useToast,
  type BadgeVariant,
  type SelectOption,
} from "@shared/components/ui";
import { PageTransition } from "@shared/components/motion/MotionPrimitives";
import { CarFormModal } from "./CarFormModal";

const AVAILABILITY_OPTIONS: SelectOption[] = [
  { label: "All Statuses", value: "" },
  ...Object.values(CarAvailability).map((a) => ({ label: a, value: a })),
];

function getCarBadgeVariant(status: CarAvailability): BadgeVariant {
  switch (status) {
    case CarAvailability.AVAILABLE:
      return "success";
    case CarAvailability.RESERVED:
      return "warning";
    case CarAvailability.SOLD:
      return "danger";
  }
}

export function AdminCarsView() {
  const { isHydrated, usedCars, deleteUsedCar } = useAppStore();
  const { showToast } = useToast();

  const [search, setSearch] = useState("");
  const [availabilityFilter, setAvailabilityFilter] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editingCar, setEditingCar] = useState<UsedCar | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<UsedCar | null>(null);

  const filteredCars = useMemo(() => {
    const q = search.trim().toLowerCase();
    return usedCars.filter((car) => {
      if (q) {
        const hay = `${car.make} ${car.model} ${car.variant ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (availabilityFilter && car.availability !== availabilityFilter)
        return false;
      return true;
    });
  }, [usedCars, search, availabilityFilter]);

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    deleteUsedCar(deleteTarget.id);
    showToast({
      type: "info",
      title: "Vehicle Deleted",
      description: `${deleteTarget.make} ${deleteTarget.model} removed.`,
    });
    setDeleteTarget(null);
  };

  return (
    <PageTransition>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="navy" size="sm">
                Inventory
              </Badge>
              <Badge variant="silver" size="sm">
                {usedCars.length} Vehicles
              </Badge>
            </div>
            <h1 className="text-white font-display text-2xl sm:text-3xl font-extrabold">
              Used Cars Management
            </h1>
            <p className="text-sm text-white mt-1">
              Add, edit, or remove pre-owned vehicles. Updates reflect
              immediately on the customer Used Cars portal.
            </p>
          </div>

          <Button
            type="button"
            variant="primary"
            size="md"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => {
              setEditingCar(null);
              setFormOpen(true);
            }}
          >
            Add Car
          </Button>
        </div>

        {/* Search & Filter */}
        <Card variant="default" padding="md" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
            <div className="md:col-span-7">
              <Input
                label="Search Vehicles"
                placeholder="Search by brand or model..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                leftIcon={<Search className="h-4 w-4" />}
              />
            </div>
            <div className="md:col-span-5">
              <Select
                label="Availability"
                options={AVAILABILITY_OPTIONS}
                value={availabilityFilter}
                onChange={(e) => setAvailabilityFilter(e.target.value)}
              />
            </div>
          </div>

          <div className="pt-3 border-t border-white/12 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="text-white font-medium">
              Showing{" "}
              <strong className="text-white">{filteredCars.length}</strong>{" "}
              of <strong className="text-white">{usedCars.length}</strong>{" "}
              vehicles
            </span>
            {(search || availabilityFilter) && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearch("");
                  setAvailabilityFilter("");
                }}
                leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
              >
                Clear Filters
              </Button>
            )}
          </div>
        </Card>

        {/* Table / Cards */}
        {!isHydrated ? (
          <Card variant="default" padding="md" className="space-y-3">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </Card>
        ) : filteredCars.length === 0 ? (
          <Card
            variant="default"
            padding="lg"
            className="text-center max-w-lg mx-auto"
          >
            <div className="mx-auto h-12 w-12 rounded-2xl bg-[#0E2E48]/10 text-white flex items-center justify-center mb-3">
              <Car className="h-6 w-6" />
            </div>
            <h2 className="font-display text-lg font-bold text-white">
              No Used Cars Found
            </h2>
            <p className="text-sm text-white mt-1">
              Adjust your search/filter or add a new vehicle.
            </p>
          </Card>
        ) : (
          <>
            {/* Desktop Table */}
            <Card
              variant="default"
              padding="none"
              className="hidden lg:block overflow-hidden"
            >
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-white/[0.06] border-b border-white/12 text-white">
                    <tr>
                      <th className="py-3.5 px-4 font-bold">Vehicle</th>
                      <th className="py-3.5 px-4 font-bold">Year</th>
                      <th className="py-3.5 px-4 font-bold">Fuel</th>
                      <th className="py-3.5 px-4 font-bold">Transmission</th>
                      <th className="py-3.5 px-4 font-bold">Price</th>
                      <th className="py-3.5 px-4 font-bold">Availability</th>
                      <th className="py-3.5 px-4 font-bold text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {filteredCars.map((car) => {
                      const thumb =
                        car.images[0]?.url ??
                        "/images/used-cars/maruti-swift.jpg";
                      return (
                        <tr
                          key={car.id}
                          className="hover:bg-white/[0.04] transition-colors"
                        >
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={thumb}
                                alt={`${car.make} ${car.model}`}
                                className="h-11 w-16 rounded-lg object-cover bg-[#0E2E48] border border-white/12 shrink-0"
                              />
                              <div>
                                <p className="font-bold text-white">
                                  {car.make} {car.model}
                                </p>
                                {car.variant && (
                                  <p className="text-[11px] text-white">
                                    {car.variant}
                                  </p>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4 font-semibold text-white">
                            {car.year}
                          </td>
                          <td className="py-3 px-4 text-white">
                            {car.fuelType}
                          </td>
                          <td className="py-3 px-4 text-white">
                            {car.transmission}
                          </td>
                          <td className="py-3 px-4 font-mono font-bold text-white">
                            {formatInr(car.price)}
                          </td>
                          <td className="py-3 px-4">
                            <Badge
                              variant={getCarBadgeVariant(car.availability)}
                              dot
                              size="sm"
                            >
                              {car.availability}
                            </Badge>
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              <Link
                                href={`/used-cars/${car.slug ?? car.id}`}
                                target="_blank"
                              >
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  leftIcon={
                                    <ExternalLink className="h-3.5 w-3.5" />
                                  }
                                >
                                  View
                                </Button>
                              </Link>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setEditingCar(car);
                                  setFormOpen(true);
                                }}
                                leftIcon={<Edit3 className="h-3.5 w-3.5" />}
                              >
                                Edit
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                aria-label={`Delete ${car.make} ${car.model}`}
                                onClick={() => setDeleteTarget(car)}
                                className="text-white hover:bg-red-500/15"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Mobile / Tablet Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:hidden">
              {filteredCars.map((car) => {
                const thumb =
                  car.images[0]?.url ?? "/images/used-cars/maruti-swift.jpg";
                return (
                  <Card
                    key={car.id}
                    variant="default"
                    padding="md"
                    className="space-y-3"
                  >
                    <div className="flex items-start gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={thumb}
                        alt={`${car.make} ${car.model}`}
                        className="h-14 w-20 rounded-lg object-cover bg-[#0E2E48] shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-bold text-white text-sm truncate">
                            {car.make} {car.model}
                          </p>
                          <Badge
                            variant={getCarBadgeVariant(car.availability)}
                            size="sm"
                          >
                            {car.availability}
                          </Badge>
                        </div>
                        <p className="text-xs text-white">
                          {car.year} • {car.fuelType} • {car.transmission}
                        </p>
                        <p className="font-mono font-bold text-sm text-white mt-1">
                          {formatInr(car.price)}
                        </p>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-white/12 flex items-center justify-end gap-2">
                      <Link
                        href={`/used-cars/${car.slug ?? car.id}`}
                        target="_blank"
                      >
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          leftIcon={<ExternalLink className="h-3.5 w-3.5" />}
                        >
                          View
                        </Button>
                      </Link>
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        onClick={() => {
                          setEditingCar(car);
                          setFormOpen(true);
                        }}
                        leftIcon={<Edit3 className="h-3.5 w-3.5" />}
                      >
                        Edit
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        aria-label={`Delete ${car.make} ${car.model}`}
                        onClick={() => setDeleteTarget(car)}
                        className="text-white hover:bg-red-500/15"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          </>
        )}
      </div>

      <CarFormModal
        car={editingCar}
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingCar(null);
        }}
      />

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Vehicle?"
        description="This removes the vehicle from LocalStorage and the Customer Used Cars listing."
        size="sm"
        footer={
          <>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={handleConfirmDelete}
            >
              Delete Vehicle
            </Button>
          </>
        }
      >
        <p className="text-sm text-white">
          Are you sure you want to delete{" "}
          <strong className="text-white">
            {deleteTarget?.year} {deleteTarget?.make} {deleteTarget?.model}
          </strong>
          ?
        </p>
      </Modal>
    </PageTransition>
  );
}
