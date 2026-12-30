import {
  CarAvailability,
  EnquiryStatus,
  FuelType,
  NotificationType,
  PartAvailability,
  PartCondition,
  ServiceStatus,
  ServiceTypeOption,
  ThirdPartyOrderStatus,
  TransmissionType,
  UserRole,
  WashPackage,
  WashStatus,
  WhatsAppDeliveryStatus,
} from "@shared/enums";
import { BRAND_INFO } from "@shared/constants/brand";
import type {
  AdminActivityLog,
  AdminNotification,
  AdminUser,
  Enquiry,
  ServiceFeedback,
  ServiceRequest,
  SparePart,
  ThirdPartyOrder,
  UsedCar,
  WashRequest,
  WhatsAppMessageLog,
  WorkshopSettings,
} from "@shared/types";

export const STORE_STORAGE_KEY = "rini_car_care_store_v1";
export const STORE_VERSION = 2;

export interface AppStoreState {
  version: number;
  serviceRequests: ServiceRequest[];
  washRequests: WashRequest[];
  usedCars: UsedCar[];
  spareParts: SparePart[];
  enquiries: Enquiry[];
  notifications: AdminNotification[];
  activityLogs: AdminActivityLog[];
  whatsappLogs: WhatsAppMessageLog[];
  workshopSettings: WorkshopSettings;
  staffUsers: AdminUser[];
  thirdPartyOrders: ThirdPartyOrder[];
  serviceFeedbacks: ServiceFeedback[];
}

export const INITIAL_SERVICE_REQUESTS: ServiceRequest[] = [
  {
    id: "srv-demo-1",
    trackingCode: "CS-8K4M2Q9P",
    customerId: "cust-demo-1",
    customerName: "Arun Kumar",
    whatsappNumber: "9876543210",
    carModel: "Hyundai Creta SX",
    vehicleBrand: "Hyundai",
    vehicleModel: "Creta SX",
    registrationNumber: "TN09CS8472",
    kmRun: 30420,
    estimatedDeliveryAt: "2026-12-17T17:30",
    labourCost: 2400,
    partsTotal: 4400,
    createdByRole: "CUSTOMER",
    servicesRequired: [
      ServiceTypeOption.GENERAL_SERVICE,
      ServiceTypeOption.OIL_CHANGE,
    ],
    notes: "Periodic 30,000 km checkup and synthetic oil change.",
    whatsappConsent: true,
    status: ServiceStatus.IN_PROGRESS,
    estimatedCompletionTime: "Today, 5:30 PM",
    estimatedCost: 6800,
    adminRemarks: "Engine oil drained; brake pad inspection underway.",
    statusHistory: [
      {
        id: "log-demo-1a",
        trackingCode: "CS-8K4M2Q9P",
        status: ServiceStatus.REGISTERED,
        remarks: "Booking registered online.",
        updatedBy: "Customer Portal",
        timestamp: "2026-12-16T09:15:00.000Z",
      },
      {
        id: "log-demo-1b",
        trackingCode: "CS-8K4M2Q9P",
        status: ServiceStatus.VEHICLE_RECEIVED,
        remarks: "Vehicle checked in at Bay 2.",
        updatedBy: "Rini Admin",
        timestamp: "2026-12-16T09:45:00.000Z",
      },
      {
        id: "log-demo-1c",
        trackingCode: "CS-8K4M2Q9P",
        status: ServiceStatus.INSPECTION,
        remarks: "Multi-point diagnostic completed.",
        updatedBy: "Rini Admin",
        timestamp: "2026-12-16T10:30:00.000Z",
      },
      {
        id: "log-demo-1d",
        trackingCode: "CS-8K4M2Q9P",
        status: ServiceStatus.IN_PROGRESS,
        remarks: "Engine oil drained; brake pad inspection underway.",
        updatedBy: "Rini Admin",
        timestamp: "2026-12-16T11:15:00.000Z",
      },
    ],
    createdAt: "2026-12-16T09:15:00.000Z",
    updatedAt: "2026-12-16T11:15:00.000Z",
  },
  {
    id: "srv-demo-2",
    trackingCode: "CS-7M2P9K4R",
    customerId: "cust-demo-2",
    customerName: "Priya Nair",
    whatsappNumber: "9840554433",
    carModel: "Maruti Suzuki Swift",
    vehicleBrand: "Maruti Suzuki",
    vehicleModel: "Swift ZXi+",
    registrationNumber: "TN07AB4412",
    kmRun: 22150,
    estimatedDeliveryAt: "2026-12-15T18:00",
    labourCost: 1800,
    partsTotal: 2950,
    estimatedCost: 4750,
    createdByRole: "ADMIN_WALK_IN",
    completedAt: "2026-12-15T17:40:00.000Z",
    feedbackToken: "FB-DEMO-7M2P",
    feedbackRequestedAt: "2026-12-17T17:40:00.000Z",
    servicesRequired: [
      ServiceTypeOption.GENERAL_SERVICE,
      ServiceTypeOption.BRAKE,
    ],
    notes: "Walk-in periodic brake pad replacement and general checkup.",
    whatsappConsent: true,
    status: ServiceStatus.COMPLETED,
    estimatedCompletionTime: "15 Dec 2026, 6:00 PM",
    adminRemarks: "Front brake pads replaced and road tested.",
    statusHistory: [
      {
        id: "log-demo-2a",
        trackingCode: "CS-7M2P9K4R",
        status: ServiceStatus.REGISTERED,
        remarks: "Walk-in Job Card created by Admin.",
        updatedBy: "Rini Super Admin",
        timestamp: "2026-12-15T09:30:00.000Z",
      },
      {
        id: "log-demo-2b",
        trackingCode: "CS-7M2P9K4R",
        status: ServiceStatus.COMPLETED,
        remarks: "Vehicle delivered to customer.",
        updatedBy: "Rini Super Admin",
        timestamp: "2026-12-15T17:40:00.000Z",
      },
    ],
    createdAt: "2026-12-15T09:30:00.000Z",
    updatedAt: "2026-12-15T17:40:00.000Z",
  },
];

export const INITIAL_WASH_REQUESTS: WashRequest[] = [
  {
    id: "wash-demo-1",
    trackingCode: "CW-7N3P5R2X",
    customerId: "cust-demo-2",
    customerName: "Priya Nair",
    whatsappNumber: "9845012345",
    carModel: "Tata Nexon XZ+",
    washPackage: WashPackage.FOAM,
    notes: "Focus on alloy wheels and front bumper.",
    whatsappConsent: true,
    status: WashStatus.WASHING_IN_PROGRESS,
    adminRemarks: "Snow-foam pre-soak applied; interior vacuum next.",
    statusHistory: [
      {
        id: "wlog-demo-1a",
        trackingCode: "CW-7N3P5R2X",
        status: WashStatus.REGISTERED,
        remarks: "Wash booking registered online.",
        updatedBy: "Customer Portal",
        timestamp: "2026-12-16T10:00:00.000Z",
      },
      {
        id: "wlog-demo-1b",
        trackingCode: "CW-7N3P5R2X",
        status: WashStatus.VEHICLE_RECEIVED,
        remarks: "Vehicle checked in at Wash Bay 1.",
        updatedBy: "Rini Admin",
        timestamp: "2026-12-16T10:20:00.000Z",
      },
      {
        id: "wlog-demo-1c",
        trackingCode: "CW-7N3P5R2X",
        status: WashStatus.WASHING_IN_PROGRESS,
        remarks: "Snow-foam pre-soak applied; interior vacuum next.",
        updatedBy: "Rini Admin",
        timestamp: "2026-12-16T10:35:00.000Z",
      },
    ],
    createdAt: "2026-12-16T10:00:00.000Z",
    updatedAt: "2026-12-16T10:35:00.000Z",
  },
];

export const INITIAL_USED_CARS: UsedCar[] = [
  {
    id: "car-demo-1",
    slug: "maruti-suzuki-swift-zxi-plus-2021",
    make: "Maruti Suzuki",
    model: "Swift",
    variant: "ZXi+ Dual Tone (DEMO)",
    year: 2021,
    fuelType: FuelType.PETROL,
    transmission: TransmissionType.MANUAL,
    kilometresDriven: 32400,
    ownerCount: 1,
    price: 685000,
    availability: CarAvailability.AVAILABLE,
    exteriorColor: "Pearl Arctic White",
    interiorDetails: "Black fabric upholstery with SmartPlay Studio infotainment",
    description:
      "DEMO listing — Well-maintained single-owner hatchback with complete multi-point workshop inspection.",
    images: [
      { id: "img-1a", url: "/images/used-cars/maruti-swift.jpg", alt: "Maruti Suzuki Swift Front View", isPrimary: true },
      { id: "img-1c", url: "/images/used-cars/car-interior-swift.jpg", alt: "Maruti Suzuki Swift Interior Dashboard" },
    ],
    createdAt: "2026-12-10T10:00:00.000Z",
  },
  {
    id: "car-demo-2",
    slug: "hyundai-creta-sx-diesel-2022",
    make: "Hyundai",
    model: "Creta",
    variant: "SX 1.5 CRDi AT (DEMO)",
    year: 2022,
    fuelType: FuelType.DIESEL,
    transmission: TransmissionType.AUTOMATIC,
    kilometresDriven: 28900,
    ownerCount: 1,
    price: 1340000,
    availability: CarAvailability.RESERVED,
    exteriorColor: "Titan Grey",
    interiorDetails: "Dual-tone black & greige cabin with panoramic sunroof",
    description:
      "DEMO listing — Feature-packed compact SUV inspected for engine, suspension, and transmission health.",
    images: [
      { id: "img-2a", url: "/images/used-cars/hyundai-creta.jpg", alt: "Hyundai Creta Front View", isPrimary: true },
    ],
    createdAt: "2026-12-11T10:00:00.000Z",
  },
  {
    id: "car-demo-3",
    slug: "honda-city-zx-cvt-2020",
    make: "Honda",
    model: "City",
    variant: "ZX i-VTEC CVT (DEMO)",
    year: 2020,
    fuelType: FuelType.PETROL,
    transmission: TransmissionType.AUTOMATIC,
    kilometresDriven: 41200,
    ownerCount: 1,
    price: 975000,
    availability: CarAvailability.AVAILABLE,
    exteriorColor: "Radiant Red Metallic",
    interiorDetails: "Ivory leatherette seats with lane-watch camera",
    description:
      "DEMO listing — Executive sedan with verified periodic service records and smooth CVT response.",
    images: [
      { id: "img-3a", url: "/images/used-cars/honda-city.jpg", alt: "Honda City Front View", isPrimary: true },
    ],
    createdAt: "2026-12-12T10:00:00.000Z",
  },
  {
    id: "car-demo-4",
    slug: "tata-nexon-xz-plus-2023",
    make: "Tata",
    model: "Nexon",
    variant: "XZ+ (S) Turbo Petrol (DEMO)",
    year: 2023,
    fuelType: FuelType.PETROL,
    transmission: TransmissionType.MANUAL,
    kilometresDriven: 18500,
    ownerCount: 1,
    price: 920000,
    availability: CarAvailability.AVAILABLE,
    exteriorColor: "Daytona Grey",
    interiorDetails: "Charcoal cabin with Harman touchscreen and sunroof",
    description:
      "DEMO listing — Low-mileage compact SUV with 5-star safety rating and fresh service.",
    images: [
      { id: "img-4a", url: "/images/used-cars/tata-nexon.jpg", alt: "Tata Nexon Front View", isPrimary: true },
    ],
    createdAt: "2026-12-13T10:00:00.000Z",
  },
  {
    id: "car-demo-5",
    slug: "kia-seltos-htx-2021",
    make: "Kia",
    model: "Seltos",
    variant: "HTX 1.5 Petrol (DEMO)",
    year: 2021,
    fuelType: FuelType.PETROL,
    transmission: TransmissionType.MANUAL,
    kilometresDriven: 36700,
    ownerCount: 2,
    price: 1125000,
    availability: CarAvailability.SOLD,
    exteriorColor: "Intense Red",
    interiorDetails: "Beige leatherette upholstery with ambient lighting",
    description:
      "DEMO listing — Previously sold vehicle retained to demonstrate Sold badge handling.",
    images: [
      { id: "img-5a", url: "/images/used-cars/kia-seltos.jpg", alt: "Kia Seltos Front View", isPrimary: true },
    ],
    createdAt: "2026-12-14T10:00:00.000Z",
  },
];

export const INITIAL_ENQUIRIES: Enquiry[] = [
  {
    id: "enq-demo-1",
    type: "CAR",
    targetId: "car-demo-1",
    targetLabel: "Maruti Suzuki Swift ZXi+ Dual Tone (DEMO)",
    customerName: "Suresh Babu",
    whatsappNumber: "9840123456",
    message: "Is the vehicle available for a test inspection this weekend?",
    status: EnquiryStatus.NEW,
    createdAt: "2026-12-16T08:30:00.000Z",
    updatedAt: "2026-12-16T08:30:00.000Z",
  },
];

export const INITIAL_SPARE_PARTS: SparePart[] = [
  {
    id: "part-demo-1",
    slug: "hyundai-front-brake-caliper-assembly",
    sku: "RCC-BRK-104",
    name: "Front Brake Caliper Assembly (DEMO)",
    category: "Brake Components",
    compatibleMake: "Hyundai",
    compatibleModel: "i20 / Venue",
    compatibleYearRange: "2018 – 2023",
    condition: PartCondition.REFURBISHED,
    price: 4200,
    quantity: 4,
    availability: PartAvailability.IN_STOCK,
    images: [
      "/images/spare-parts/brake-caliper.jpg",
    ],
    description:
      "DEMO listing — Bench-tested OEM front brake caliper assembly with replaced seals and dust boots.",
    specifications: {
      Position: "Front Left / Right",
      Material: "Cast Iron Housing",
      Warranty: "Demo 30-day check",
    },
    createdAt: "2026-12-10T09:00:00.000Z",
  },
  {
    id: "part-demo-2",
    slug: "maruti-oem-alternator-unit",
    sku: "RCC-ELC-208",
    name: "OEM Alternator Unit 12V (DEMO)",
    category: "Electrical Components",
    compatibleMake: "Maruti Suzuki",
    compatibleModel: "Baleno / Dzire / Swift",
    compatibleYearRange: "2017 – 2022",
    condition: PartCondition.USED,
    price: 5800,
    quantity: 2,
    availability: PartAvailability.LOW_STOCK,
    images: [
      "/images/spare-parts/car-alternator.jpg",
    ],
    description:
      "DEMO listing — Load-tested 12V alternator unit pulled from low-mileage donor vehicle.",
    specifications: {
      Voltage: "12V",
      Output: "90A",
      Pulley: "Multi-rib serpentine",
    },
    createdAt: "2026-12-11T09:00:00.000Z",
  },
  {
    id: "part-demo-3",
    slug: "tata-nexon-front-strut-shock-absorber",
    sku: "RCC-SUS-312",
    name: "Front Strut & Shock Absorber Pair (DEMO)",
    category: "Suspension",
    compatibleMake: "Tata",
    compatibleModel: "Nexon",
    compatibleYearRange: "2019 – 2024",
    condition: PartCondition.REFURBISHED,
    price: 6400,
    quantity: 5,
    availability: PartAvailability.IN_STOCK,
    images: [
      "/images/spare-parts/shock-absorber.jpg",
    ],
    description:
      "DEMO listing — Reconditioned gas-charged front struts inspected for rebound damping and leak-free seals.",
    specifications: {
      Type: "Gas-Charged McPherson Strut",
      Axle: "Front Pair",
    },
    createdAt: "2026-12-12T09:00:00.000Z",
  },
  {
    id: "part-demo-4",
    slug: "honda-city-throttle-body-assembly",
    sku: "RCC-ENG-401",
    name: "Electronic Throttle Body Assembly (DEMO)",
    category: "Engine Components",
    compatibleMake: "Honda",
    compatibleModel: "City i-VTEC",
    compatibleYearRange: "2017 – 2022",
    condition: PartCondition.USED,
    price: 7200,
    quantity: 1,
    availability: PartAvailability.LOW_STOCK,
    images: [
      "/images/spare-parts/throttle-body.jpg",
    ],
    description:
      "DEMO listing — Ultrasonic-cleaned OEM throttle body with tested TPS sensor response.",
    specifications: {
      Engine: "1.5L i-VTEC Petrol",
      Connector: "6-Pin OEM",
    },
    createdAt: "2026-12-13T09:00:00.000Z",
  },
  {
    id: "part-demo-5",
    slug: "kia-seltos-led-headlamp-housing",
    sku: "RCC-EXT-515",
    name: "Right LED Headlamp Housing (DEMO)",
    category: "Exterior Accessories",
    compatibleMake: "Kia",
    compatibleModel: "Seltos",
    compatibleYearRange: "2020 – 2023",
    condition: PartCondition.USED,
    price: 9500,
    quantity: 0,
    availability: PartAvailability.OUT_OF_STOCK,
    images: [
      "/images/spare-parts/led-headlamp.jpg",
    ],
    description:
      "DEMO listing — Intact mounting tabs and clear polycarbonate lens (currently out of stock for demo).",
    specifications: {
      Side: "Right (Driver Side)",
      Lighting: "LED DRL + Projector",
    },
    createdAt: "2026-12-14T09:00:00.000Z",
  },
  {
    id: "part-demo-6",
    slug: "hyundai-creta-cabin-air-filter-housing",
    sku: "RCC-FLT-602",
    name: "Air Filter Box & Intake Duct (DEMO)",
    category: "Filters & Consumables",
    compatibleMake: "Hyundai",
    compatibleModel: "Creta",
    compatibleYearRange: "2020 – 2024",
    condition: PartCondition.REFURBISHED,
    price: 2100,
    quantity: 7,
    availability: PartAvailability.IN_STOCK,
    images: [
      "/images/spare-parts/air-filter.jpg",
    ],
    description:
      "DEMO listing — Cleaned OEM air filter housing with intact clips and fresh sealing gasket.",
    specifications: {
      Material: "Reinforced Polypropylene",
      Includes: "Upper & Lower Housing",
    },
    createdAt: "2026-12-15T09:00:00.000Z",
  },
  {
    id: "part-demo-7",
    slug: "maruti-swift-infotainment-bezel-trim",
    sku: "RCC-INT-709",
    name: "Center Console Bezel & AC Vent Trim (DEMO)",
    category: "Interior Accessories",
    compatibleMake: "Maruti Suzuki",
    compatibleModel: "Swift",
    compatibleYearRange: "2018 – 2023",
    condition: PartCondition.USED,
    price: 1850,
    quantity: 3,
    availability: PartAvailability.IN_STOCK,
    images: [
      "/images/spare-parts/center-console-trim.jpg",
    ],
    description:
      "DEMO listing — Scratch-free dashboard center bezel with functional AC louvers.",
    specifications: {
      Finish: "Matte Charcoal",
      Fitment: "Direct OEM Clip-In",
    },
    createdAt: "2026-12-16T08:00:00.000Z",
  },
];

export const INITIAL_NOTIFICATIONS: AdminNotification[] = [
  {
    id: "notif-demo-1",
    type: NotificationType.SERVICE_BOOKING,
    customerName: "Arun Kumar",
    carModel: "Hyundai Creta SX",
    trackingCode: "CS-8K4M2Q9P",
    recordId: "srv-demo-1",
    recordType: "SERVICE",
    targetRoute: "/admin/services",
    read: false,
    createdAt: "2026-12-16T09:15:00.000Z",
  },
  {
    id: "notif-demo-2",
    type: NotificationType.WASH_BOOKING,
    customerName: "Priya Nair",
    carModel: "Tata Nexon XZ+",
    trackingCode: "CW-7N3P5R2X",
    recordId: "wash-demo-1",
    recordType: "WASH",
    targetRoute: "/admin/washes",
    read: false,
    createdAt: "2026-12-16T10:00:00.000Z",
  },
  {
    id: "notif-demo-3",
    type: NotificationType.CAR_ENQUIRY,
    customerName: "Suresh Babu",
    carModel: "Maruti Suzuki Swift ZXi+ Dual Tone (DEMO)",
    recordId: "enq-demo-1",
    recordType: "ENQUIRY",
    targetRoute: "/admin/enquiries",
    read: true,
    createdAt: "2026-12-16T08:30:00.000Z",
  },
];

export const INITIAL_ACTIVITY_LOGS: AdminActivityLog[] = [
  {
    id: "act-demo-1",
    actorName: "Rini Admin",
    actorRole: UserRole.SUPER_ADMIN,
    action: "Status Updated",
    module: "SERVICE",
    targetId: "CS-8K4M2Q9P",
    details: "Updated CS-8K4M2Q9P to In Progress.",
    timestamp: "2026-12-16T11:15:00.000Z",
  },
  {
    id: "act-demo-2",
    actorName: "Rini Admin",
    actorRole: UserRole.SUPER_ADMIN,
    action: "Status Updated",
    module: "WASH",
    targetId: "CW-7N3P5R2X",
    details: "Updated CW-7N3P5R2X to Washing in Progress.",
    timestamp: "2026-12-16T10:35:00.000Z",
  },
];

export const INITIAL_WHATSAPP_LOGS: WhatsAppMessageLog[] = [
  {
    id: "wa-demo-1",
    trackingCode: "CS-8K4M2Q9P",
    recipientName: "Arun Kumar",
    recipientNumber: "9876543210",
    trigger: "Registration confirmed",
    messageBody:
      "Hi Arun Kumar, your service request for Hyundai Creta SX is registered. Tracking code: CS-8K4M2Q9P. Track: https://rinicarcare.in/track?code=CS-8K4M2Q9P",
    deliveryStatus: WhatsAppDeliveryStatus.DELIVERED,
    sentAt: "2026-12-16T09:15:05.000Z",
  },
];

export const INITIAL_WORKSHOP_SETTINGS: WorkshopSettings = {
  workshopName: BRAND_INFO.name,
  tagline: BRAND_INFO.tagline,
  phone: BRAND_INFO.phone,
  whatsapp: BRAND_INFO.whatsapp,
  email: BRAND_INFO.email,
  address: BRAND_INFO.address,
  operatingHours: BRAND_INFO.hours,
  currency: "INR",
  timezone: "Asia/Kolkata",
  notificationSoundEnabled: false,
  mockWhatsAppAlertsEnabled: true,
  mockEmailAlertsEnabled: false,
};

export const INITIAL_STAFF_USERS: AdminUser[] = [
  {
    id: "staff-1",
    username: "superadmin",
    fullName: "Rini Super Admin",
    email: "admin@rinicarcare.in",
    role: UserRole.SUPER_ADMIN,
    active: true,
    lastLoginAt: "2026-12-16T09:00:00.000Z",
  },
  {
    id: "staff-2",
    username: "advisor1",
    fullName: "Vikram Service Advisor",
    email: "advisor@rinicarcare.in",
    role: UserRole.ADMIN_STAFF,
    active: true,
    lastLoginAt: "2026-12-16T09:10:00.000Z",
  },
];

export const INITIAL_THIRD_PARTY_ORDERS: ThirdPartyOrder[] = [
  {
    id: "tp-demo-1",
    orderCode: "TP-400501",
    partName: "OEM Radiator Cooling Fan Motor (DEMO)",
    supplierName: "Sri Balaji Auto Spares",
    productPrice: 400,
    transportCost: 50,
    totalPrice: 450,
    status: ThirdPartyOrderStatus.ORDERED,
    linkedTrackingCode: "CS-8K4M2Q9P",
    customerName: "Arun Kumar",
    whatsappNumber: "9876543210",
    notes: "Sourced externally as in-house stock was unavailable.",
    createdAt: "2026-12-16T12:00:00.000Z",
    updatedAt: "2026-12-16T12:00:00.000Z",
  },
];

export const INITIAL_SERVICE_FEEDBACKS: ServiceFeedback[] = [
  {
    id: "fb-demo-1",
    trackingCode: "CS-9X2L4P8N",
    token: "FB-USED-9X2L",
    customerName: "Karthik Raja",
    carModel: "Honda City VX",
    rating: 5,
    comment: "Transparent job card updates and clean delivery on time.",
    eligibleAt: "2026-12-14T10:00:00.000Z",
    submittedAt: "2026-12-14T14:20:00.000Z",
  },
];

export const INITIAL_STORE_STATE: AppStoreState = {
  version: STORE_VERSION,
  serviceRequests: INITIAL_SERVICE_REQUESTS,
  washRequests: INITIAL_WASH_REQUESTS,
  usedCars: INITIAL_USED_CARS,
  spareParts: INITIAL_SPARE_PARTS,
  enquiries: INITIAL_ENQUIRIES,
  notifications: INITIAL_NOTIFICATIONS,
  activityLogs: INITIAL_ACTIVITY_LOGS,
  whatsappLogs: INITIAL_WHATSAPP_LOGS,
  workshopSettings: INITIAL_WORKSHOP_SETTINGS,
  staffUsers: INITIAL_STAFF_USERS,
  thirdPartyOrders: INITIAL_THIRD_PARTY_ORDERS,
  serviceFeedbacks: INITIAL_SERVICE_FEEDBACKS,
};
