import { NextRequest, NextResponse } from "next/server";
import { randomInt } from "crypto";
import { prisma } from "@/backend/config/prisma";

const PHOTO_KEYS = [
  "front",
  "back",
  "top",
  "bottom",
  "rightSide",
  "leftSide",
] as const;

// Returns only valid photos. Throws if a photo is invalid.
function parsePhotos(value: unknown): Record<string, string> {
  const photos: Record<string, string> = {};

  if (value === undefined || value === null) return photos;

  if (typeof value !== "object" || Array.isArray(value)) {
    throw new Error("Invalid vehicle inspection photos.");
  }

  const incoming = value as Record<string, unknown>;

  for (const key of PHOTO_KEYS) {
    const photo = incoming[key];

    if (photo === undefined || photo === null || photo === "") continue;

    if (
      typeof photo !== "string" ||
      !/^data:image\/(jpeg|jpg|png|webp);base64,/i.test(photo)
    ) {
      throw new Error(`Invalid ${key} photo.`);
    }

    if (photo.length > 5 * 1024 * 1024) {
      throw new Error(`${key} photo is too large.`);
    }

    photos[key] = photo;
  }

  return photos;
}

function generateTrackingCode() {
  return `CS-${randomInt(100000, 1000000)}`;
}

function optionalText(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed || null;
}

function optionalNumber(value: unknown): number | null {
  if (value === undefined || value === null || value === "") return null;

  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

function optionalDate(value: unknown): Date | null {
  if (typeof value !== "string" || !value.trim()) return null;

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      customerName,
      whatsappNumber,
      vehicleBrand,
      vehicleModel,
      fuelType,
      registrationNumber,
      kmRun,
      servicesRequired,
      notes,
      whatsappConsent,
      createdByRole,
      estimatedDeliveryAt,
      nextRecommendedServiceDate,
      reportedComplaints,
      estimatedCompletionTime,
      estimatedCost,
    } = body;

    if (
      typeof customerName !== "string" ||
      !customerName.trim() ||
      typeof whatsappNumber !== "string" ||
      typeof vehicleBrand !== "string" ||
      !vehicleBrand.trim() ||
      typeof vehicleModel !== "string" ||
      !vehicleModel.trim() ||
      !Array.isArray(servicesRequired) ||
      servicesRequired.length === 0 ||
      !servicesRequired.every(
        (service: unknown) =>
          typeof service === "string" && service.trim().length > 0
      ) ||
      whatsappConsent !== true
    ) {
      return NextResponse.json(
        { error: "Please provide all required booking details." },
        { status: 400 }
      );
    }

    const mobile = whatsappNumber.replace(/\D/g, "");

    if (!/^[6-9]\d{9}$/.test(mobile)) {
      return NextResponse.json(
        { error: "Invalid WhatsApp number." },
        { status: 400 }
      );
    }

    const parsedKmRun = optionalNumber(kmRun);

    if (
      kmRun !== undefined &&
      kmRun !== null &&
      kmRun !== "" &&
      (parsedKmRun === null || !Number.isInteger(parsedKmRun))
    ) {
      return NextResponse.json(
        { error: "Please enter a valid whole-number kilometre reading." },
        { status: 400 }
      );
    }

    const parsedEstimatedCost = optionalNumber(estimatedCost);

    if (
      estimatedCost !== undefined &&
      estimatedCost !== null &&
      estimatedCost !== "" &&
      parsedEstimatedCost === null
    ) {
      return NextResponse.json(
        { error: "Please enter a valid estimated cost." },
        { status: 400 }
      );
    }

    const parsedEstimatedDeliveryAt =
      optionalDate(estimatedDeliveryAt);

    const parsedNextRecommendedServiceDate =
      optionalDate(nextRecommendedServiceDate);

    if (estimatedDeliveryAt && !parsedEstimatedDeliveryAt) {
      return NextResponse.json(
        { error: "Invalid estimated delivery date." },
        { status: 400 }
      );
    }

    if (
      nextRecommendedServiceDate &&
      !parsedNextRecommendedServiceDate
    ) {
      return NextResponse.json(
        { error: "Invalid next recommended service date." },
        { status: 400 }
      );
    }

    // Vehicle photos: accepts either field name from the form
    let photos: Record<string, string>;

    try {
      photos = parsePhotos(body.jobCardPhotos ?? body.vehiclePhotos);
    } catch (photoError) {
      return NextResponse.json(
        { error: (photoError as Error).message },
        { status: 400 }
      );
    }

    const bookingRole =
      createdByRole === "ADMIN_WALK_IN"
        ? "ADMIN_WALK_IN"
        : "CUSTOMER";

    // Generate a tracking code that is not already in use.
    let trackingCode = "";

    for (let attempt = 0; attempt < 10; attempt++) {
      const candidate = generateTrackingCode();

      const existing = await prisma.serviceBooking.findUnique({
        where: { trackingCode: candidate },
        select: { id: true },
      });

      if (!existing) {
        trackingCode = candidate;
        break;
      }
    }

    if (!trackingCode) {
      return NextResponse.json(
        { error: "Unable to generate a tracking code. Please try again." },
        { status: 503 }
      );
    }

    const booking = await prisma.$transaction(async (tx) => {
      const customer = await tx.customer.upsert({
        where: { whatsapp: mobile },
        update: { name: customerName.trim() },
        create: {
          name: customerName.trim(),
          whatsapp: mobile,
        },
      });

      const vehicle = await tx.vehicle.create({
        data: {
          customerId: customer.id,
          brand: vehicleBrand.trim(),
          model: vehicleModel.trim(),
          registration: optionalText(registrationNumber),
          fuelType: optionalText(fuelType),
          kmRun: parsedKmRun,
        },
      });

      const newBooking = await tx.serviceBooking.create({
        data: {
          trackingCode,
          customerId: customer.id,
          vehicleId: vehicle.id,
          servicesRequired: servicesRequired.map(
            (service: string) => service.trim()
          ),
          notes: optionalText(notes),
          whatsappConsent: true,
          createdByRole: bookingRole,

          estimatedDeliveryAt: parsedEstimatedDeliveryAt,
          nextRecommendedServiceDate:
            parsedNextRecommendedServiceDate,
          reportedComplaints: optionalText(reportedComplaints),
          estimatedCompletionTime:
            optionalText(estimatedCompletionTime),
          estimatedCost: parsedEstimatedCost,
          jobCardPhotos: photos,
        },
        include: {
          customer: true,
          vehicle: true,
        },
      });

      // Save the initial status in the history table.
      await tx.serviceStatusHistory.create({
        data: {
          trackingCode: newBooking.trackingCode,
          status: newBooking.status,
          remarks: "Service booking created.",
          updatedBy: bookingRole,
        },
      });

      return tx.serviceBooking.findUniqueOrThrow({
        where: { id: newBooking.id },
        include: {
          customer: true,
          vehicle: true,
          statusHistory: {
            orderBy: { timestamp: "asc" },
          },
        },
      });
    });

    return NextResponse.json(
      {
        message: "Service booking created successfully.",
        booking,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Service booking error:", error);

    return NextResponse.json(
      { error: "Unable to create service booking." },
      { status: 500 }
    );
  }
}