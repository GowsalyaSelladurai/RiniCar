"use client";

import React, { useState } from "react";
import {
  AirVent,
  BatteryCharging,
  CarFront,
  Check,
  Disc,
  Droplet,
  Gauge,
  MessageCircle,
  ShieldCheck,
  User,
  Wrench,
} from "lucide-react";
import { ServiceTypeOption } from "@shared/enums";
import type { JobCardPhotos } from "@shared/types";
import { SERVICE_OPTIONS } from "@shared/constants/workflows";
import { cn } from "@shared/utils/cn";
import { normalizeIndianMobile } from "@shared/utils/formatters";
import {
  normalizeRegistrationNumber,
  validateServiceBookingForm,
  type ServiceBookingFieldErrors,
  type ServiceBookingFormValues,
} from "@shared/utils/validators";
import {
  useAppStore,
  type CreateServiceBookingResult,
} from "@shared/context/AppStoreContext";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Checkbox,
  Input,
  Textarea,
  useToast,
} from "@shared/components/ui";
import { JobCardPhotosInput } from "@shared/components/common/JobCardPhotosInput";
import { VehicleSelector } from "@shared/components/common/VehicleSelector";

const POPULAR_CAR_MODELS = [
  "Hyundai Creta",
  "Maruti Suzuki Swift",
  "Tata Nexon",
  "Honda City",
  "Kia Seltos",
  "Mahindra XUV700",
];

const SERVICE_META: Record<
  ServiceTypeOption,
  { icon: React.ReactNode; subtitle: string }
> = {
  [ServiceTypeOption.GENERAL_SERVICE]: {
    icon: <Wrench className="h-4 w-4" />,
    subtitle: "Full multi-point checkup",
  },
  [ServiceTypeOption.OIL_CHANGE]: {
    icon: <Droplet className="h-4 w-4" />,
    subtitle: "Engine oil & filter",
  },
  [ServiceTypeOption.BRAKE]: {
    icon: <Disc className="h-4 w-4" />,
    subtitle: "Pads, discs & fluid",
  },
  [ServiceTypeOption.AC]: {
    icon: <AirVent className="h-4 w-4" />,
    subtitle: "Cooling & gas service",
  },
  [ServiceTypeOption.TYRE]: {
    icon: <Gauge className="h-4 w-4" />,
    subtitle: "Alignment & balancing",
  },
  [ServiceTypeOption.BATTERY]: {
    icon: <BatteryCharging className="h-4 w-4" />,
    subtitle: "Health test & replace",
  },
  [ServiceTypeOption.OTHER]: {
    icon: <CarFront className="h-4 w-4" />,
    subtitle: "Custom repair request",
  },
};

interface ServiceBookingFormProps {
  onSuccess: (result: Required<Pick<CreateServiceBookingResult, "booking" | "whatsappPreview">>) => void;
}

export function ServiceBookingForm({ onSuccess }: ServiceBookingFormProps) {
  const { createServiceBooking } = useAppStore();
  const { showToast } = useToast();

  const [values, setValues] = useState<ServiceBookingFormValues>({
    customerName: "",
    whatsappNumber: "",
    carModel: "",
    vehicleBrand: "",
    vehicleModel: "",
    fuelType: "",
    registrationNumber: "",
    kmRun: "",
    servicesRequired: [],
    notes: "",
    whatsappConsent: false,
  });
  const [vehiclePhotos, setVehiclePhotos] = useState<JobCardPhotos>({});

  const [errors, setErrors] = useState<ServiceBookingFieldErrors>({});
  const [antiSpamChecked, setAntiSpamChecked] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Optional Mock OTP verification state
  const [otpRequested, setOtpRequested] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [otpVerified, setOtpVerified] = useState(false);

  const toggleService = (option: ServiceTypeOption) => {
    setValues((prev) => {
      const exists = prev.servicesRequired.includes(option);
      const next = exists
        ? prev.servicesRequired.filter((item) => item !== option)
        : [...prev.servicesRequired, option];
      return { ...prev, servicesRequired: next };
    });
    if (errors.servicesRequired) {
      setErrors((prev) => ({ ...prev, servicesRequired: undefined }));
    }
  };

  const handleRequestMockOtp = () => {
    const digits = normalizeIndianMobile(values.whatsappNumber);
    if (!/^[6-9]\d{9}$/.test(digits)) {
      setErrors((prev) => ({
        ...prev,
        whatsappNumber: "Enter a valid 10-digit mobile number before requesting OTP.",
      }));
      return;
    }
    setOtpRequested(true);
    setOtpVerified(false);
    showToast({
      type: "info",
      title: "Mock OTP Sent (DEMO)",
      description: "Use demo code 4821 to verify your WhatsApp number.",
    });
  };

  const handleVerifyMockOtp = () => {
    if (otpCode.trim() === "4821") {
      setOtpVerified(true);
      showToast({
        type: "success",
        title: "Number Verified (DEMO)",
        description: "Mock OTP verification succeeded.",
      });
    } else {
      showToast({
        type: "error",
        title: "Invalid Demo OTP",
        description: "Please enter 4821 for this frontend-only demo.",
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const validation = validateServiceBookingForm(values, antiSpamChecked);
    if (!validation.isValid) {
      setErrors(validation.errors);
      showToast({
        type: "error",
        title: "Please check the form",
        description: "Fix the highlighted fields before submitting.",
      });
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    // Brief simulated processing state for responsive UX
    setTimeout(() => {
      const combinedCarModel = `${(values.vehicleBrand ?? "").trim()} ${(values.vehicleModel ?? "").trim()}`.trim() || values.carModel.trim();
      const result = createServiceBooking({
        customerName: values.customerName,
        whatsappNumber: values.whatsappNumber,
        carModel: combinedCarModel,
        vehicleBrand: values.vehicleBrand,
        vehicleModel: values.vehicleModel,
        fuelType: values.fuelType,
        registrationNumber: values.registrationNumber,
        kmRun: values.kmRun ? Number(values.kmRun) : undefined,
        vehiclePhotos:
          Object.values(vehiclePhotos).some(Boolean) ? vehiclePhotos : undefined,
        createdByRole: "CUSTOMER",
        servicesRequired: values.servicesRequired,
        notes: values.notes,
        whatsappConsent: values.whatsappConsent,
      });

      setIsSubmitting(false);

      if (!result.ok || !result.booking || !result.whatsappPreview) {
        showToast({
          type: "warning",
          title: "Duplicate Booking Prevented",
          description:
            result.error ?? "This service booking was already submitted.",
        });
        return;
      }

      showToast({
        type: "success",
        title: "Service Booking Registered",
        description: `Tracking code ${result.booking.trackingCode} generated.`,
      });

      onSuccess({
        booking: result.booking,
        whatsappPreview: result.whatsappPreview,
      });
    }, 450);
  };

  return (
    <Card variant="metallic" padding="lg">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant="navy">Step 1 of 1 • No Login Required</Badge>
          <Badge variant="silver">Generates CS- Tracking Code</Badge>
        </div>
        <CardTitle className="text-2xl text-white pt-2">
          Book Your Car Service
        </CardTitle>
        <CardDescription>
          Fill in your vehicle and service details below to receive an instant
          tracking code.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          {/* Customer Name & WhatsApp Number */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Input
              label="Customer Name"
              placeholder="e.g. Rajesh Kumar"
              value={values.customerName}
              onChange={(e) => {
                setValues((prev) => ({ ...prev, customerName: e.target.value }));
                if (errors.customerName) {
                  setErrors((prev) => ({ ...prev, customerName: undefined }));
                }
              }}
              error={errors.customerName}
              leftIcon={<User className="h-4 w-4" />}
              maxLength={60}
              required
            />

            <div className="space-y-2">
              <Input
                label="WhatsApp Number"
                placeholder="9876543210"
                type="tel"
                inputMode="numeric"
                value={values.whatsappNumber}
                onChange={(e) => {
                  const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 10);
                  setValues((prev) => ({ ...prev, whatsappNumber: digitsOnly }));
                  setOtpVerified(false);
                  if (errors.whatsappNumber) {
                    setErrors((prev) => ({ ...prev, whatsappNumber: undefined }));
                  }
                }}
                error={errors.whatsappNumber}
                leftIcon={
                  <span className="text-xs font-bold text-white">+91</span>
                }
                rightElement={
                  otpVerified ? (
                    <Badge variant="success" size="sm">
                      Verified
                    </Badge>
                  ) : (
                    <button
                      type="button"
                      onClick={handleRequestMockOtp}
                      className="text-[11px] font-semibold text-white hover:text-white cursor-pointer"
                    >
                      Verify (Demo)
                    </button>
                  )
                }
                helperText="10-digit Indian mobile number (optional demo OTP)"
                required
              />

              {otpRequested && !otpVerified && (
                <div className="flex items-center gap-2 rounded-xl bg-white/[0.06] border border-white/12 p-2.5">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    placeholder="Enter 4821"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                    className="h-9 w-full rounded-lg bg-white/[0.06]/[0.06] border border-white/15 px-3 text-xs font-mono text-white focus:outline-none focus:border-[#104E78]"
                    aria-label="Mock OTP code"
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={handleVerifyMockOtp}
                  >
                    Verify
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Job Card Vehicle Details */}
          <div className="space-y-4">
            <VehicleSelector
              value={{
                vehicleBrand: values.vehicleBrand ?? "",
                vehicleModel: values.vehicleModel ?? "",
                fuelType: values.fuelType ?? "",
              }}
              onChange={(next) => {
                setValues((prev) => ({
                  ...prev,
                  vehicleBrand: next.vehicleBrand,
                  vehicleModel: next.vehicleModel,
                  fuelType: next.fuelType,
                  carModel: `${next.vehicleBrand} ${next.vehicleModel}`.trim(),
                }));
                if (
                  errors.vehicleBrand ||
                  errors.vehicleModel ||
                  errors.fuelType
                ) {
                  setErrors((prev) => ({
                    ...prev,
                    vehicleBrand: undefined,
                    vehicleModel: undefined,
                    fuelType: undefined,
                  }));
                }
              }}
              brandError={errors.vehicleBrand}
              modelError={errors.vehicleModel}
              fuelError={errors.fuelType}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="MAC / Vehicle Registration Number"
                placeholder="e.g. TN30AB2000"
                value={values.registrationNumber ?? ""}
                onChange={(e) => {
                  const reg = normalizeRegistrationNumber(e.target.value);
                  setValues((prev) => ({ ...prev, registrationNumber: reg }));
                  if (errors.registrationNumber) {
                    setErrors((prev) => ({
                      ...prev,
                      registrationNumber: undefined,
                    }));
                  }
                }}
                error={errors.registrationNumber}
                maxLength={10}
                required
              />
              <Input
                label="KM Run / Odometer Reading"
                placeholder="e.g. 30500"
                type="number"
                min={0}
                max={1000000}
                value={values.kmRun ?? ""}
                onChange={(e) => {
                  setValues((prev) => ({ ...prev, kmRun: e.target.value }));
                  if (errors.kmRun) {
                    setErrors((prev) => ({ ...prev, kmRun: undefined }));
                  }
                }}
                error={errors.kmRun}
                leftIcon={<Gauge className="h-4 w-4" />}
                required
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-medium text-white mr-1">
                Quick pick:
              </span>
              {POPULAR_CAR_MODELS.map((preset) => {
                const [brand, ...rest] = preset.split(" ");
                const model = rest.join(" ");
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setValues((prev) => ({
                        ...prev,
                        vehicleBrand: brand,
                        vehicleModel: model,
                        carModel: preset,
                      }));
                      setErrors((prev) => ({
                        ...prev,
                        vehicleBrand: undefined,
                        vehicleModel: undefined,
                        carModel: undefined,
                      }));
                    }}
                    className={cn(
                      "rounded-full px-2.5 py-1 text-[11px] font-medium border transition-colors cursor-pointer",
                      values.carModel === preset
                        ? "bg-[#0E2E48] text-white border-[#0E2E48]"
                        : "bg-white/[0.06] text-white border-white/12 hover:border-[#879EAF]"
                    )}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional 6-Angle Vehicle Photos */}
          <JobCardPhotosInput
            value={vehiclePhotos}
            onChange={setVehiclePhotos}
          />

          {/* Service Required (Multi-Select) */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label className="block text-sm font-medium text-white">
                Service Required <span className="text-red-500">*</span>
              </label>
              <span className="text-xs text-white">
                {values.servicesRequired.length} selected
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {SERVICE_OPTIONS.map((option) => {
                const selected = values.servicesRequired.includes(option);
                const meta = SERVICE_META[option];

                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => toggleService(option)}
                    aria-pressed={selected}
                    className={cn(
                      "flex items-start gap-3 rounded-xl border p-3 text-left transition-all duration-150 cursor-pointer",
                      selected
                        ? "bg-[#0E2E48] text-white border-[#0E2E48] shadow-sm shadow-[#0E2E48]/20"
                        : "bg-white/[0.06]/[0.06] text-white border-white/15 hover:border-[#879EAF] hover:bg-white/[0.04]"
                    )}
                  >
                    <div
                      className={cn(
                        "h-8 w-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5",
                        selected
                          ? "bg-[#14405F] text-white"
                          : "bg-white/[0.06] text-white"
                      )}
                    >
                      {selected ? <Check className="h-4 w-4" /> : meta.icon}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold leading-tight">{option}</p>
                      <p
                        className={cn(
                          "text-[11px] mt-0.5 leading-snug",
                          selected ? "text-white" : "text-white"
                        )}
                      >
                        {meta.subtitle}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
            {errors.servicesRequired && (
              <p className="text-xs font-medium text-white">
                {errors.servicesRequired}
              </p>
            )}
          </div>

          {/* Additional Notes */}
          <Textarea
            label="Additional Notes (Optional)"
            placeholder="Describe any unusual noise, warning lights, preferred drop-off time, or specific instructions..."
            value={values.notes}
            onChange={(e) =>
              setValues((prev) => ({ ...prev, notes: e.target.value }))
            }
            rows={3}
            maxLength={500}
          />

          {/* Anti-spam / Human Verification */}
          <div className="rounded-xl bg-white/[0.06] border border-white/12 p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-white">
                <ShieldCheck className="h-4 w-4 text-white" />
                Anti-Spam Check (Demo)
              </span>
              <Badge variant="silver" size="sm">
                Frontend Guard
              </Badge>
            </div>
            <Checkbox
              label="I confirm this is a genuine service request and not an automated submission."
              checked={antiSpamChecked}
              onChange={(e) => {
                setAntiSpamChecked(e.target.checked);
                if (errors.antiSpam) {
                  setErrors((prev) => ({ ...prev, antiSpam: undefined }));
                }
              }}
              error={errors.antiSpam}
            />
          </div>

          {/* WhatsApp Consent */}
          <div className="rounded-xl bg-[#104E78]/5 border border-[#104E78]/20 p-4">
            <Checkbox
              label={
                <span className="inline-flex items-center gap-1.5">
                  <MessageCircle className="h-4 w-4 text-emerald-600 inline shrink-0" />
                  <span>I agree to receive updates on WhatsApp</span>
                </span>
              }
              description="Receive your tracking code and stage-by-stage workshop notifications (simulated preview in frontend demo)."
              checked={values.whatsappConsent}
              onChange={(e) => {
                setValues((prev) => ({
                  ...prev,
                  whatsappConsent: e.target.checked,
                }));
                if (errors.whatsappConsent) {
                  setErrors((prev) => ({ ...prev, whatsappConsent: undefined }));
                }
              }}
              error={errors.whatsappConsent}
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            isLoading={isSubmitting}
            leftIcon={<Wrench className="h-4 w-4" />}
          >
            {isSubmitting ? "Registering Booking..." : "Submit Service Booking"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
