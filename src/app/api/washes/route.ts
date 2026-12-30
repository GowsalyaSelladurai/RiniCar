import { db } from "../../../prisma/db";
import { BigNumber } from "@prisma/orm-postgres/runtime";
import { TRACKING_PREFIX } from "../../../shared/constants/workflows";
import { generateTrackingCode } from "../../../shared/utils/tracking";
import { normalizeIndianMobile } from "../../../shared/utils/formatters";

import type { NextRequest } from "next/server";



const ALLOWED_PACKAGES = [
  "Basic Wash",
  "Interior Wash",
  "Full Wash",
  "Foam Wash",
] as const;

const ALLOWED_DAMAGE_AREAS = [
  "Front Bumper",
  "Rear Bumper",
  "Left Side",
  "Right Side",
  "Driver Door",
  "Passenger Door",
  "Left Mirror",
  "Right Mirror",
  "Bonnet",
  "Roof",
  "Boot",
  "Windshield / Glass",
  "Interior",
  "Other",
] as const;

type DamageInput = {
  area: string;
  description: string;
  photoUrl?: string;
};

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Record<string, unknown>;

    const customerName =
      typeof body.customerName === "string" ? body.customerName.trim() : "";

    const whatsappNumber =
      typeof body.whatsappNumber === "string"
        ? normalizeIndianMobile(body.whatsappNumber)
        : "";

    const carModel =
      typeof body.carModel === "string" ? body.carModel.trim() : "";

    const washPackage =
      typeof body.washPackage === "string" ? body.washPackage : "";

    if (!customerName || customerName.length > 120) {
      return Response.json(
        { ok: false, error: "Enter a valid customer name." },
        { status: 400 }
      );
    }

    if (!/^[6-9]\d{9}$/.test(whatsappNumber)) {
      return Response.json(
        { ok: false, error: "Enter a valid 10-digit Indian mobile number." },
        { status: 400 }
      );
    }

    if (!carModel || carModel.length > 120) {
      return Response.json(
        { ok: false, error: "Enter a valid car model." },
        { status: 400 }
      );
    }

    if (!ALLOWED_PACKAGES.includes(washPackage as (typeof ALLOWED_PACKAGES)[number])) {
      return Response.json(
        { ok: false, error: "Select a valid wash package." },
        { status: 400 }
      );
    }

    const rawDamages = Array.isArray(body.preExistingDamages)
      ? body.preExistingDamages
      : [];

    if (rawDamages.length > 30) {
      return Response.json(
        { ok: false, error: "Too many damage entries." },
        { status: 400 }
      );
    }

    const damages: DamageInput[] = [];

    for (const item of rawDamages) {
      if (!item || typeof item !== "object") {
        return Response.json(
          { ok: false, error: "Invalid damage entry." },
          { status: 400 }
        );
      }

      const damage = item as Record<string, unknown>;
      const area =
        typeof damage.area === "string" ? damage.area.trim() : "";
      const description =
        typeof damage.description === "string"
          ? damage.description.trim()
          : "";
      const photoUrl =
        typeof damage.photoUrl === "string"
          ? damage.photoUrl.trim()
          : undefined;

      if (
        !ALLOWED_DAMAGE_AREAS.includes(
          area as (typeof ALLOWED_DAMAGE_AREAS)[number]
        ) ||
        !description ||
        description.length > 1000
      ) {
        return Response.json(
          { ok: false, error: "Invalid damage area or description." },
          { status: 400 }
        );
      }

      damages.push({ area, description, photoUrl: photoUrl || undefined });
    }

    const kmRun =
      typeof body.kmRun === "number" &&
      Number.isInteger(body.kmRun) &&
      body.kmRun >= 0
        ? body.kmRun
        : null;

    const estimatedCost =
      typeof body.estimatedCost === "number" &&
      Number.isFinite(body.estimatedCost) &&
      body.estimatedCost >= 0
        ? body.estimatedCost
        : null;

    const createdByRole =
      body.createdByRole === "ADMIN_WALK_IN"
        ? "ADMIN_WALK_IN"
        : "CUSTOMER";

    const now = new Date();
    const duplicateWindowStart = new Date(now.getTime() - 5 * 60 * 1000);

    const existingBookings = await db.orm.public.WashBooking.all();

    const duplicate = existingBookings.find((booking) => {
      return (
        booking.status === "Registered" &&
        booking.createdAt >= duplicateWindowStart &&
        normalizeIndianMobile(booking.whatsappNumber) === whatsappNumber &&
        booking.carModel.trim().toLowerCase() === carModel.toLowerCase() &&
        booking.washPackage === washPackage
      );
    });

    if (duplicate) {
      return Response.json(
        {
          ok: false,
          error: `A matching wash booking (${duplicate.trackingCode}) was already submitted moments ago.`,
        },
        { status: 409 }
      );
    }

    const existingCodes = existingBookings.map(
      (booking) => booking.trackingCode
    );

    const trackingCode = generateTrackingCode(
      TRACKING_PREFIX.WASH,
      existingCodes
    );

    const registrationRemarks =
      createdByRole === "ADMIN_WALK_IN"
        ? "Walk-in / Phone car wash registered by Admin."
        : "Car wash booking registered via Customer Portal.";

    const result = await db.transaction(async (tx) => {
      const booking = await tx.orm.public.WashBooking.create({
        trackingCode,
        customerId: `cust-${whatsappNumber}`,
        customerName,
        whatsappNumber,
        carModel,
        vehicleBrand:
          typeof body.vehicleBrand === "string"
            ? body.vehicleBrand.trim() || null
            : null,
        vehicleModel:
          typeof body.vehicleModel === "string"
            ? body.vehicleModel.trim() || null
            : null,
        fuelType:
          typeof body.fuelType === "string"
            ? body.fuelType.trim() || null
            : null,
        registrationNumber:
          typeof body.registrationNumber === "string"
            ? body.registrationNumber.trim().toUpperCase().replace(/[^A-Z0-9]/g, "") || null
            : null,
        kmRun,
        estimatedCost: estimatedCost === null ? null : new BigNumber(String(estimatedCost)),
        createdByRole,
        washPackage,
        notes:
          typeof body.notes === "string"
            ? body.notes.trim() || null
            : null,
        whatsappConsent: body.whatsappConsent === true,
        status: "Registered",
      });

      const savedDamages = [];

      for (const damage of damages) {
        const saved = await tx.orm.public.WashDamage.create({
          bookingId: booking.id,
          area: damage.area,
          description: damage.description,
          photoUrl: damage.photoUrl ?? null,
        });

        savedDamages.push(saved);
      }

      const initialStatus = await tx.orm.public.WashStatusHistory.create({
        bookingId: booking.id,
        trackingCode,
        status: "Registered",
        remarks: registrationRemarks,
        updatedBy:
          createdByRole === "ADMIN_WALK_IN"
            ? "Rini Admin"
            : "Customer Portal",
      });

      return {
        booking,
        damages: savedDamages,
        statusHistory: [initialStatus],
      };
    });

    return Response.json(
      {
        ok: true,
        booking: result,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Car Wash booking creation failed:", error);

    return Response.json(
      {
        ok: false,
        error: "Unable to create the wash booking. Please try again.",
      },
      { status: 500 }
    );
  }
}



export async function GET() {
  try {
    const [bookings, damages, statusHistory] = await Promise.all([
      db.orm.public.WashBooking.all(),
      db.orm.public.WashDamage.all(),
      db.orm.public.WashStatusHistory.all(),
    ]);

    const result = bookings
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      )
      .map((booking) => ({
        booking: {
          ...booking,
          estimatedCost:
            booking.estimatedCost === null
              ? null
              : booking.estimatedCost.toString(),
        },
        damages: damages.filter(
          (damage) => damage.bookingId === booking.id
        ),
        statusHistory: statusHistory
          .filter((log) => log.bookingId === booking.id)
          .sort(
            (a, b) =>
              new Date(a.timestamp).getTime() -
              new Date(b.timestamp).getTime()
          ),
      }));

    return Response.json({
      ok: true,
      bookings: result,
    });
  } catch (error) {
    console.error("Car Wash booking retrieval failed:", error);

    return Response.json(
      {
        ok: false,
        error: "Unable to retrieve wash bookings.",
      },
      { status: 500 }
    );
  }
}
