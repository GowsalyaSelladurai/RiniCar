import {
  CarAvailability,
  FuelType,
  PartAvailability,
  PartCondition,
  ServiceTypeOption,
  TransmissionType,
  WashPackage,
} from "@shared/enums";
import type { SparePart, UsedCar } from "@shared/types";

export const DEMO_TRACKING_PREVIEW = {
  label: "DEMO PREVIEW",
  trackingCode: "CS-8K4M2Q",
  carModel: "Hyundai Creta SX",
  currentStatus: "In Progress",
  stepIndex: 4,
  totalSteps: 6,
  updatedAt: "Sample Timeline",
} as const;

export const SERVICE_CATEGORY_HIGHLIGHTS: Array<{
  title: ServiceTypeOption;
  summary: string;
}> = [
  {
    title: ServiceTypeOption.GENERAL_SERVICE,
    summary: "Periodic multi-point inspection, fluids & filters",
  },
  {
    title: ServiceTypeOption.OIL_CHANGE,
    summary: "Synthetic & mineral engine oil with filter replacement",
  },
  {
    title: ServiceTypeOption.BRAKE,
    summary: "Brake pads, rotors, calipers & hydraulic fluid check",
  },
  {
    title: ServiceTypeOption.AC,
    summary: "Cooling diagnostics, gas top-up & cabin filter care",
  },
  {
    title: ServiceTypeOption.TYRE,
    summary: "Wheel alignment, balancing, rotation & puncture repair",
  },
  {
    title: ServiceTypeOption.BATTERY,
    summary: "Load testing, terminal cleaning & battery replacement",
  },
  {
    title: ServiceTypeOption.OTHER,
    summary: "Custom electrical, suspension & diagnostic requests",
  },
];

export const WASH_PACKAGE_HIGHLIGHTS: Array<{
  name: WashPackage;
  summary: string;
}> = [
  {
    name: WashPackage.BASIC,
    summary: "High-pressure exterior rinse, shampoo & wheel cleaning",
  },
  {
    name: WashPackage.INTERIOR,
    summary: "Deep cabin vacuuming, dashboard & upholstery care",
  },
  {
    name: WashPackage.FULL,
    summary: "Complete exterior wash paired with thorough interior detailing",
  },
  {
    name: WashPackage.FOAM,
    summary: "Thick snow-foam pre-wash for swirl-safe gloss finish",
  },
];

export const DEMO_USED_CARS_PREVIEW: UsedCar[] = [
  {
    id: "demo-car-1",
    make: "Maruti Suzuki",
    model: "Swift ZXi+ (DEMO)",
    year: 2021,
    fuelType: FuelType.PETROL,
    transmission: TransmissionType.MANUAL,
    kilometresDriven: 32400,
    ownerCount: 1,
    price: 685000,
    availability: CarAvailability.AVAILABLE,
    description: "Sample listing for preview — inspected multi-brand hatchback.",
    images: [],
    createdAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "demo-car-2",
    make: "Hyundai",
    model: "Creta SX (DEMO)",
    year: 2022,
    fuelType: FuelType.DIESEL,
    transmission: TransmissionType.AUTOMATIC,
    kilometresDriven: 28900,
    ownerCount: 1,
    price: 1340000,
    availability: CarAvailability.RESERVED,
    description: "Sample listing for preview — compact SUV with service history.",
    images: [],
    createdAt: "2026-01-01T00:00:00Z",
  },
];

export const DEMO_SPARE_PARTS_PREVIEW: SparePart[] = [
  {
    id: "demo-part-1",
    name: "Front Brake Caliper Assembly (DEMO)",
    compatibleMake: "Hyundai",
    compatibleModel: "i20 / Venue",
    compatibleYearRange: "2018 – 2023",
    condition: PartCondition.REFURBISHED,
    price: 4200,
    quantity: 4,
    availability: PartAvailability.IN_STOCK,
    images: [],
    description: "Sample spare part listing for preview.",
    createdAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "demo-part-2",
    name: "OEM Alternator Unit (DEMO)",
    compatibleMake: "Maruti Suzuki",
    compatibleModel: "Baleno / Dzire",
    compatibleYearRange: "2017 – 2022",
    condition: PartCondition.USED,
    price: 5800,
    quantity: 2,
    availability: PartAvailability.LOW_STOCK,
    images: [],
    description: "Sample spare part listing for preview.",
    createdAt: "2026-01-01T00:00:00Z",
  },
];
