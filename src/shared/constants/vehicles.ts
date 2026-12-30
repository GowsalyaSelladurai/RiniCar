import type { VehicleFuelType } from "@shared/types";

export interface VehicleModelEntry {
  name: string;
  fuels: VehicleFuelType[];
}

export interface VehicleBrandEntry {
  id: string;
  name: string;
  logoPath: string;
  isOther?: boolean;
  models: VehicleModelEntry[];
}

export const VEHICLE_FUEL_OPTIONS: VehicleFuelType[] = [
  "Petrol",
  "Diesel",
  "CNG",
  "Electric",
  "Hybrid",
  "Petrol + CNG",
];

export const VEHICLE_BRANDS: VehicleBrandEntry[] = [
  {
    id: "maruti-suzuki",
    name: "Maruti Suzuki",
    logoPath: "/images/brands/maruti-suzuki.svg",
    models: [
      { name: "Alto K10", fuels: ["Petrol", "Petrol + CNG"] },
      { name: "S-Presso", fuels: ["Petrol", "Petrol + CNG"] },
      { name: "Celerio", fuels: ["Petrol", "Petrol + CNG"] },
      { name: "WagonR", fuels: ["Petrol", "Petrol + CNG"] },
      { name: "Swift", fuels: ["Petrol", "Petrol + CNG"] },
      { name: "Dzire", fuels: ["Petrol", "Petrol + CNG"] },
      { name: "Baleno", fuels: ["Petrol", "Petrol + CNG"] },
      { name: "Fronx", fuels: ["Petrol", "Petrol + CNG"] },
      { name: "Victoris", fuels: ["Petrol", "Hybrid", "Petrol + CNG"] },
      { name: "Brezza", fuels: ["Petrol", "Petrol + CNG"] },
      { name: "Ertiga", fuels: ["Petrol", "Petrol + CNG"] },
      { name: "XL6", fuels: ["Petrol", "Petrol + CNG"] },
      { name: "Grand Vitara", fuels: ["Petrol", "Hybrid", "Petrol + CNG"] },
      { name: "Invicto", fuels: ["Hybrid"] },
      { name: "Jimny", fuels: ["Petrol"] },
      { name: "e Vitara", fuels: ["Electric"] },
      { name: "Ignis", fuels: ["Petrol"] },
      { name: "Ciaz", fuels: ["Petrol"] },
      { name: "Eeco", fuels: ["Petrol", "Petrol + CNG"] },
    ],
  },
  {
    id: "hyundai",
    name: "Hyundai",
    logoPath: "/images/brands/hyundai.svg",
    models: [
      { name: "Grand i10 Nios", fuels: ["Petrol", "Petrol + CNG"] },
      { name: "Aura", fuels: ["Petrol", "Petrol + CNG"] },
      { name: "i20", fuels: ["Petrol"] },
      { name: "i20 N Line", fuels: ["Petrol"] },
      { name: "Exter", fuels: ["Petrol", "Petrol + CNG"] },
      { name: "Venue", fuels: ["Petrol", "Diesel"] },
      { name: "Venue N Line", fuels: ["Petrol"] },
      { name: "Creta", fuels: ["Petrol", "Diesel"] },
      { name: "Creta N Line", fuels: ["Petrol"] },
      { name: "Creta Electric", fuels: ["Electric"] },
      { name: "Alcazar", fuels: ["Petrol", "Diesel"] },
      { name: "Verna", fuels: ["Petrol"] },
      { name: "Tucson", fuels: ["Petrol", "Diesel"] },
      { name: "Ioniq 5", fuels: ["Electric"] },
    ],
  },
  {
    id: "tata-motors",
    name: "Tata Motors",
    logoPath: "/images/brands/tata-motors.svg",
    models: [
      { name: "Tiago", fuels: ["Petrol", "Petrol + CNG"] },
      { name: "Tiago.ev", fuels: ["Electric"] },
      { name: "Tigor", fuels: ["Petrol", "Petrol + CNG"] },
      { name: "Tigor.ev", fuels: ["Electric"] },
      { name: "Altroz", fuels: ["Petrol", "Diesel", "Petrol + CNG"] },
      { name: "Punch", fuels: ["Petrol", "Petrol + CNG"] },
      { name: "Punch.ev", fuels: ["Electric"] },
      { name: "Nexon", fuels: ["Petrol", "Diesel", "Petrol + CNG"] },
      { name: "Nexon.ev", fuels: ["Electric"] },
      { name: "Curvv", fuels: ["Petrol", "Diesel"] },
      { name: "Curvv.ev", fuels: ["Electric"] },
      { name: "Harrier", fuels: ["Diesel"] },
      { name: "Safari", fuels: ["Diesel"] },
    ],
  },
  {
    id: "mahindra",
    name: "Mahindra",
    logoPath: "/images/brands/mahindra.svg",
    models: [
      { name: "XUV 3XO", fuels: ["Petrol", "Diesel"] },
      { name: "XUV 7XO", fuels: ["Petrol", "Diesel"] },
      { name: "XUV700", fuels: ["Petrol", "Diesel"] },
      { name: "Scorpio-N", fuels: ["Petrol", "Diesel"] },
      { name: "Scorpio Classic", fuels: ["Diesel"] },
      { name: "Thar", fuels: ["Petrol", "Diesel"] },
      { name: "Thar ROXX", fuels: ["Petrol", "Diesel"] },
      { name: "Bolero", fuels: ["Diesel"] },
      { name: "Bolero Neo", fuels: ["Diesel"] },
      { name: "Bolero Neo Plus", fuels: ["Diesel"] },
      { name: "XUV400", fuels: ["Electric"] },
      { name: "BE 6", fuels: ["Electric"] },
      { name: "XEV 9e", fuels: ["Electric"] },
      { name: "Marazzo", fuels: ["Diesel"] },
    ],
  },
  {
    id: "kia",
    name: "Kia",
    logoPath: "/images/brands/kia.svg",
    models: [
      { name: "Sonet", fuels: ["Petrol", "Diesel"] },
      { name: "Syros", fuels: ["Petrol", "Diesel"] },
      { name: "Seltos", fuels: ["Petrol", "Diesel"] },
      { name: "Carens", fuels: ["Petrol", "Diesel"] },
      { name: "Carnival", fuels: ["Diesel"] },
      { name: "EV6", fuels: ["Electric"] },
      { name: "EV9", fuels: ["Electric"] },
    ],
  },
  {
    id: "toyota",
    name: "Toyota",
    logoPath: "/images/brands/toyota.svg",
    models: [
      { name: "Glanza", fuels: ["Petrol", "Petrol + CNG"] },
      { name: "Urban Cruiser Taisor", fuels: ["Petrol", "Petrol + CNG"] },
      {
        name: "Urban Cruiser Hyryder",
        fuels: ["Petrol", "Hybrid", "Petrol + CNG"],
      },
      { name: "Rumion", fuels: ["Petrol", "Petrol + CNG"] },
      { name: "Innova Crysta", fuels: ["Diesel"] },
      { name: "Innova Hycross", fuels: ["Petrol", "Hybrid"] },
      { name: "Fortuner", fuels: ["Petrol", "Diesel"] },
      { name: "Fortuner Legender", fuels: ["Diesel"] },
      { name: "Hilux", fuels: ["Diesel"] },
      { name: "Camry", fuels: ["Hybrid"] },
      { name: "Vellfire", fuels: ["Hybrid"] },
      { name: "Land Cruiser 300", fuels: ["Diesel"] },
    ],
  },
  {
    id: "honda",
    name: "Honda",
    logoPath: "/images/brands/honda.svg",
    models: [
      { name: "Amaze", fuels: ["Petrol"] },
      { name: "City", fuels: ["Petrol"] },
      { name: "City e:HEV", fuels: ["Hybrid"] },
      { name: "Elevate", fuels: ["Petrol"] },
      { name: "Brio", fuels: ["Petrol"] },
      { name: "Jazz", fuels: ["Petrol", "Diesel"] },
      { name: "Civic", fuels: ["Petrol", "Diesel"] },
      { name: "Accord", fuels: ["Petrol"] },
      { name: "CR-V", fuels: ["Petrol", "Diesel"] },
      { name: "Mobilio", fuels: ["Petrol", "Diesel"] },
      { name: "BR-V", fuels: ["Petrol", "Diesel"] },
      { name: "ZR-V", fuels: ["Hybrid"] },
      { name: "Honda ALPHA", fuels: ["Electric"] },
      { name: "WR-V", fuels: ["Petrol", "Diesel"] },
    ],
  },
  {
    id: "renault",
    name: "Renault",
    logoPath: "/images/brands/renault.svg",
    models: [
      { name: "Kwid", fuels: ["Petrol"] },
      { name: "Triber", fuels: ["Petrol"] },
      { name: "Kiger", fuels: ["Petrol"] },
      { name: "Duster", fuels: ["Petrol", "Diesel"] },
      { name: "Scala", fuels: ["Petrol", "Diesel"] },
      { name: "Pulse", fuels: ["Petrol", "Diesel"] },
      { name: "Lodgy", fuels: ["Diesel"] },
      { name: "Koleos", fuels: ["Diesel"] },
      { name: "Fluence", fuels: ["Petrol", "Diesel"] },
      { name: "Captur", fuels: ["Petrol", "Diesel"] },
    ],
  },
  {
    id: "nissan",
    name: "Nissan",
    logoPath: "/images/brands/nissan.svg",
    models: [
      { name: "Magnite", fuels: ["Petrol", "Petrol + CNG"] },
      { name: "Kicks", fuels: ["Petrol", "Diesel"] },
      { name: "X-Trail", fuels: ["Petrol", "Hybrid"] },
      { name: "Gravite", fuels: ["Petrol", "Petrol + CNG"] },
      { name: "Tekton", fuels: ["Petrol"] },
      { name: "GT-R", fuels: ["Petrol"] },
      { name: "370Z", fuels: ["Petrol"] },
      { name: "Teana", fuels: ["Petrol"] },
      { name: "Evalia", fuels: ["Diesel"] },
      { name: "Terrano", fuels: ["Petrol", "Diesel"] },
      { name: "Sunny", fuels: ["Petrol", "Diesel"] },
      { name: "Micra", fuels: ["Petrol", "Diesel"] },
    ],
  },
  {
    id: "volkswagen",
    name: "Volkswagen",
    logoPath: "/images/brands/volkswagen.svg",
    models: [
      { name: "Virtus", fuels: ["Petrol"] },
      { name: "Taigun", fuels: ["Petrol"] },
      { name: "Tiguan", fuels: ["Petrol"] },
      { name: "Polo", fuels: ["Petrol", "Diesel"] },
      { name: "Cross Polo", fuels: ["Petrol", "Diesel"] },
      { name: "Tiguan Allspace", fuels: ["Petrol"] },
      { name: "T-Roc", fuels: ["Petrol"] },
      { name: "Phaeton", fuels: ["Petrol"] },
      { name: "Touareg", fuels: ["Diesel"] },
      { name: "Beetle", fuels: ["Petrol"] },
      { name: "Passat", fuels: ["Petrol", "Diesel"] },
      { name: "Jetta", fuels: ["Petrol", "Diesel"] },
      { name: "Ameo", fuels: ["Petrol", "Diesel"] },
      { name: "Vento", fuels: ["Petrol", "Diesel"] },
      { name: "Golf GTI", fuels: ["Petrol"] },
      { name: "Tayron", fuels: ["Petrol"] },
    ],
  },
  {
    id: "skoda",
    name: "Skoda",
    logoPath: "/images/brands/skoda.svg",
    models: [
      { name: "Slavia", fuels: ["Petrol"] },
      { name: "Kushaq", fuels: ["Petrol"] },
      { name: "Kylaq", fuels: ["Petrol"] },
      { name: "Kodiaq", fuels: ["Petrol", "Diesel"] },
      { name: "Superb", fuels: ["Petrol", "Diesel"] },
      { name: "Karoq", fuels: ["Petrol"] },
      { name: "Yeti", fuels: ["Diesel"] },
      { name: "Laura", fuels: ["Petrol", "Diesel"] },
      { name: "Fabia", fuels: ["Petrol", "Diesel"] },
      { name: "Rapid", fuels: ["Petrol", "Diesel"] },
      { name: "Octavia RS", fuels: ["Petrol"] },
      { name: "Octavia", fuels: ["Petrol", "Diesel"] },
    ],
  },
  {
    id: "mg",
    name: "MG",
    logoPath: "/images/brands/mg.svg",
    models: [
      { name: "Comet EV", fuels: ["Electric"] },
      { name: "Astor", fuels: ["Petrol"] },
      { name: "Hector", fuels: ["Petrol", "Diesel"] },
      { name: "Hector Plus", fuels: ["Petrol", "Diesel"] },
      { name: "ZS EV", fuels: ["Electric"] },
      { name: "Windsor EV", fuels: ["Electric"] },
      { name: "Gloster", fuels: ["Diesel"] },
      { name: "Hector Tomahawk PHEV", fuels: ["Hybrid"] },
      { name: "Hector Tomahawk EV", fuels: ["Electric"] },
      { name: "M9", fuels: ["Electric"] },
      { name: "Cyberster", fuels: ["Electric"] },
      { name: "Majestor", fuels: ["Diesel"] },
    ],
  },
  {
    id: "citroen",
    name: "Citroen",
    logoPath: "/images/brands/citroen.svg",
    models: [
      { name: "C3", fuels: ["Petrol"] },
      { name: "eC3", fuels: ["Electric"] },
      { name: "C3 Aircross", fuels: ["Petrol"] },
      { name: "Basalt", fuels: ["Petrol"] },
      { name: "C5 Aircross", fuels: ["Diesel"] },
      { name: "BasaltX", fuels: ["Petrol", "Petrol + CNG"] },
      { name: "AircrossX", fuels: ["Petrol", "Petrol + CNG"] },
      { name: "ë-C3X", fuels: ["Electric"] },
      { name: "C3X", fuels: ["Petrol", "Petrol + CNG"] },
    ],
  },
  {
    id: "jeep",
    name: "Jeep",
    logoPath: "/images/brands/jeep.svg",
    models: [
      { name: "Compass", fuels: ["Petrol", "Diesel"] },
      { name: "Meridian", fuels: ["Diesel"] },
      { name: "Wrangler", fuels: ["Petrol"] },
      { name: "Grand Cherokee", fuels: ["Petrol"] },
    ],
  },
  {
    id: "byd",
    name: "BYD",
    logoPath: "/images/brands/byd.svg",
    models: [
      { name: "Atto 3", fuels: ["Electric"] },
      { name: "Seal", fuels: ["Electric"] },
      { name: "eMAX 7", fuels: ["Electric"] },
      { name: "e6", fuels: ["Electric"] },
    ],
  },
  {
    id: "bmw",
    name: "BMW",
    logoPath: "/images/brands/bmw.svg",
    models: [
      { name: "2 Series Gran Coupe", fuels: ["Petrol", "Diesel"] },
      { name: "3 Series Gran Limousine", fuels: ["Petrol", "Diesel"] },
      { name: "5 Series", fuels: ["Petrol"] },
      { name: "7 Series", fuels: ["Petrol", "Diesel"] },
      { name: "X1", fuels: ["Petrol", "Diesel"] },
      { name: "X3", fuels: ["Petrol", "Diesel"] },
      { name: "X5", fuels: ["Petrol", "Diesel"] },
      { name: "X7", fuels: ["Petrol", "Diesel"] },
      { name: "iX1", fuels: ["Electric"] },
      { name: "i4", fuels: ["Electric"] },
      { name: "i7", fuels: ["Electric"] },
    ],
  },
  {
    id: "mercedes-benz",
    name: "Mercedes-Benz",
    logoPath: "/images/brands/mercedes-benz.svg",
    models: [
      { name: "A-Class Limousine", fuels: ["Petrol", "Diesel"] },
      { name: "C-Class", fuels: ["Petrol", "Diesel"] },
      { name: "E-Class", fuels: ["Petrol", "Diesel"] },
      { name: "S-Class", fuels: ["Petrol", "Diesel"] },
      { name: "GLA", fuels: ["Petrol", "Diesel"] },
      { name: "GLC", fuels: ["Petrol", "Diesel"] },
      { name: "GLE", fuels: ["Petrol", "Diesel"] },
      { name: "GLS", fuels: ["Petrol", "Diesel"] },
      { name: "EQA", fuels: ["Electric"] },
      { name: "EQB", fuels: ["Electric"] },
      { name: "EQS", fuels: ["Electric"] },
    ],
  },
  {
    id: "audi",
    name: "Audi",
    logoPath: "/images/brands/audi.svg",
    models: [
      { name: "A4", fuels: ["Petrol"] },
      { name: "A6", fuels: ["Petrol"] },
      { name: "Q3", fuels: ["Petrol"] },
      { name: "Q5", fuels: ["Petrol"] },
      { name: "Q7", fuels: ["Petrol"] },
      { name: "Q8", fuels: ["Petrol"] },
      { name: "Q8 e-tron", fuels: ["Electric"] },
      { name: "e-tron GT", fuels: ["Electric"] },
    ],
  },
  {
    id: "volvo",
    name: "Volvo",
    logoPath: "/images/brands/volvo.svg",
    models: [
      { name: "XC40 Recharge", fuels: ["Electric"] },
      { name: "EX40", fuels: ["Electric"] },
      { name: "XC60", fuels: ["Petrol", "Hybrid"] },
      { name: "XC90", fuels: ["Petrol", "Hybrid"] },
    ],
  },
  {
    id: "lexus",
    name: "Lexus",
    logoPath: "/images/brands/lexus.svg",
    models: [
      { name: "ES 300h", fuels: ["Hybrid"] },
      { name: "NX 350h", fuels: ["Hybrid"] },
      { name: "RX", fuels: ["Hybrid"] },
      { name: "LX", fuels: ["Diesel"] },
    ],
  },
  {
    id: "land-rover",
    name: "Land Rover",
    logoPath: "/images/brands/land-rover.svg",
    models: [
      { name: "Range Rover Evoque", fuels: ["Petrol", "Diesel"] },
      { name: "Discovery Sport", fuels: ["Petrol", "Diesel"] },
      { name: "Range Rover Velar", fuels: ["Petrol", "Diesel"] },
      { name: "Defender", fuels: ["Petrol", "Diesel"] },
      { name: "Range Rover", fuels: ["Petrol", "Diesel"] },
    ],
  },
  {
    id: "jaguar",
    name: "Jaguar",
    logoPath: "/images/brands/jaguar.svg",
    models: [
      { name: "XF", fuels: ["Petrol", "Diesel"] },
      { name: "F-PACE", fuels: ["Petrol", "Diesel"] },
      { name: "I-PACE", fuels: ["Electric"] },
    ],
  },
  {
    id: "porsche",
    name: "Porsche",
    logoPath: "/images/brands/porsche.svg",
    models: [
      { name: "Macan", fuels: ["Petrol", "Electric"] },
      { name: "Cayenne", fuels: ["Petrol", "Hybrid"] },
      { name: "Panamera", fuels: ["Petrol"] },
      { name: "Taycan", fuels: ["Electric"] },
    ],
  },
  {
    id: "mini",
    name: "MINI",
    logoPath: "/images/brands/mini.svg",
    models: [
      { name: "Cooper", fuels: ["Petrol"] },
      { name: "Cooper SE", fuels: ["Electric"] },
      { name: "Countryman", fuels: ["Petrol", "Electric"] },
    ],
  },
  {
    id: "force-motors",
    name: "Force Motors",
    logoPath: "/images/brands/force-motors.svg",
    models: [
      { name: "Gurkha", fuels: ["Diesel"] },
      { name: "Trax Cruiser", fuels: ["Diesel"] },
      { name: "Urbania", fuels: ["Diesel"] },
    ],
  },
  {
    id: "isuzu",
    name: "Isuzu",
    logoPath: "/images/brands/isuzu.svg",
    models: [
      { name: "D-MAX V-Cross", fuels: ["Diesel"] },
      { name: "Hi-Lander", fuels: ["Diesel"] },
      { name: "mu-X", fuels: ["Diesel"] },
    ],
  },
  {
    id: "ashok-leyland",
    name: "Ashok Leyland",
    logoPath: "/images/brands/ashok-leyland.svg",
    models: [
      { name: "Dost+", fuels: ["Diesel", "CNG"] },
      { name: "Bada Dost", fuels: ["Diesel"] },
      { name: "Partner", fuels: ["Diesel"] },
    ],
  },
  {
    id: "other",
    name: "Other",
    logoPath: "/images/brands/other.svg",
    isOther: true,
    models: [],
  },
];

export function findVehicleBrand(brandName?: string): VehicleBrandEntry | undefined {
  const q = brandName?.trim().toLowerCase();
  if (!q) return undefined;
  return VEHICLE_BRANDS.find((b) => b.name.toLowerCase() === q);
}

export function findVehicleModel(
  brandName?: string,
  modelName?: string
): VehicleModelEntry | undefined {
  const brand = findVehicleBrand(brandName);
  const q = modelName?.trim().toLowerCase();
  if (!brand || !q) return undefined;
  return brand.models.find((m) => m.name.toLowerCase() === q);
}

export function getSupportedFuelsForVehicle(
  brandName?: string,
  modelName?: string
): VehicleFuelType[] {
  const model = findVehicleModel(brandName, modelName);
  return model ? model.fuels : [];
}
