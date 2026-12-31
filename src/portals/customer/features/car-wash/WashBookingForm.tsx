"use client";

import React, { useState } from "react";
import {
  Check,
  Droplets,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  SprayCan,
  User,
  Waves,
} from "lucide-react";
import { WashPackage } from "@shared/enums";
import { WASH_PACKAGE_OPTIONS } from "@shared/constants/workflows";
import { cn } from "@shared/utils/cn";
import { normalizeIndianMobile } from "@shared/utils/formatters";
import {
  normalizeRegistrationNumber,
  validateWashBookingForm,
  getTomorrowLocalDateMin,
  type WashBookingFieldErrors,
  type WashBookingFormValues,
} from "@shared/utils/validators";
import {
  useAppStore,
  type CreateWashBookingResult,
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
import { VehicleSelector } from "@shared/components/common/VehicleSelector";

const WASH_PACKAGE_META: Record<
  WashPackage,
  { icon: React.ReactNode; subtitle: string; highlight: string }
> = {
  [WashPackage.BASIC]: {
    icon: <Droplets className="h-5 w-5" />,
    subtitle: "High-pressure exterior rinse, shampoo & tyre shine",
    highlight: "Exterior Care",
  },
  [WashPackage.INTERIOR]: {
    icon: <SprayCan className="h-5 w-5" />,
    subtitle: "Deep cabin vacuuming, mats, dashboard & glass clean",
    highlight: "Cabin Hygiene",
  },
  [WashPackage.FULL]: {
    icon: <Sparkles className="h-5 w-5" />,
    subtitle: "Complete exterior wash paired with full interior detailing",
    highlight: "Complete Care",
  },
  [WashPackage.FOAM]: {
    icon: <Waves className="h-5 w-5" />,
    subtitle: "Thick snow-foam pre-soak for swirl-safe gloss finish",
    highlight: "Premium Gloss",
  },
};

interface WashBookingFormProps {
  preselectedPackage?: WashPackage | null;
  onSuccess: (
    result: Required<Pick<CreateWashBookingResult, "booking" | "whatsappPreview">>
  ) => void;
}

export function WashBookingForm({
  preselectedPackage,
  onSuccess,
}: WashBookingFormProps) {
  const { createWashBooking } = useAppStore();
  const { showToast } = useToast();

  const [values, setValues] = useState<WashBookingFormValues>({
    customerName: "",
    whatsappNumber: "",
    carModel: "",
    vehicleBrand: "",
    vehicleModel: "",
    fuelType: "",
    registrationNumber: "",
    washPackage: "",
    notes: "",
    whatsappConsent: false,
  });

  const [deliveryMethod, setDeliveryMethod] = useState<"DROP_OFF" | "PICKUP">("DROP_OFF");
  const [pickupAddress, setPickupAddress] = useState("");
  const [pickupLandmark, setPickupLandmark] = useState("");
  const [pickupDate, setPickupDate] = useState("");
  const [pickupTime, setPickupTime] = useState("");

  const [errors, setErrors] = useState<WashBookingFieldErrors>({});
  const [antiSpamChecked, setAntiSpamChecked] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [otpRequested, setOtpRequested] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [otpVerified, setOtpVerified] = useState(false);
  const [appliedPreselection, setAppliedPreselection] = useState<WashPackage | null>(
    preselectedPackage ?? null
  );

  if (preselectedPackage && preselectedPackage !== appliedPreselection) {
    setAppliedPreselection(preselectedPackage);
    setValues((prev) => ({ ...prev, washPackage: preselectedPackage }));
    if (errors.washPackage) {
      setErrors((prev) => ({ ...prev, washPackage: undefined }));
    }
  }

  const handleRequestMockOtp = () => {
    const digits = normalizeIndianMobile(values.whatsappNumber);
    if (!/^[6-9]\d{9}$/.test(digits)) {
      setErrors((prev) => ({
        ...prev,
        whatsappNumber:
          "Enter a valid 10-digit mobile number before requesting OTP.",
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const validation = validateWashBookingForm(values, antiSpamChecked);
    if (!validation.isValid || !values.washPackage) {
      setErrors(validation.errors);
      showToast({
        type: "error",
        title: "Please check the form",
        description: "Fix the highlighted fields before submitting.",
      });
      return;
    }

    if (deliveryMethod === "PICKUP") {
      if (!pickupAddress.trim() || !pickupDate || !pickupTime) {
        showToast({
          type: "error",
          title: "Pickup details required",
          description: "Enter your pickup address, date and preferred time.",
        });
        return;
      }

      const requestedDateTime = new Date(`${pickupDate}T${pickupTime}`);
      if (Number.isNaN(requestedDateTime.getTime()) || requestedDateTime <= new Date()) {
        showToast({
          type: "error",
          title: "Invalid pickup time",
          description: "Choose a future pickup date and time.",
        });
        return;
      }
    }

    const selectedPackage = values.washPackage;
    setErrors({});
    setIsSubmitting(true);

    try {
      const result = await createWashBooking({
        customerName: values.customerName,
        whatsappNumber: values.whatsappNumber,
        carModel:
          `${values.vehicleBrand ?? ""} ${values.vehicleModel ?? ""}`.trim() ||
          values.carModel,
        vehicleBrand: values.vehicleBrand,
        vehicleModel: values.vehicleModel,
        fuelType: values.fuelType,
        registrationNumber: values.registrationNumber || undefined,
        washPackage: selectedPackage,
        notes:
          deliveryMethod === "PICKUP"
            ? [
                "Delivery method: Request Pickup",
                `Pickup address: ${pickupAddress.trim()}`,
                `Landmark: ${pickupLandmark.trim() || "Not provided"}`,
                `Preferred pickup: ${pickupDate} at ${pickupTime}`,
                "Pickup status: Pending staff confirmation",
                values.notes.trim() ? `Additional notes: ${values.notes.trim()}` : "",
              ].filter(Boolean).join("\n")
            : values.notes,
        whatsappConsent: values.whatsappConsent,
      });

      if (!result.ok || !result.booking || !result.whatsappPreview) {
        showToast({
          type: "warning",
          title: "Booking Not Created",
          description: result.error ?? "Unable to create this wash booking.",
        });
        return;
      }

      showToast({
        type: "success",
        title: "Car Wash Booking Registered",
        description: `Tracking code ${result.booking.trackingCode} generated.`,
      });

      onSuccess({
        booking: result.booking,
        whatsappPreview: result.whatsappPreview,
      });
    } catch (error) {
      console.error("Customer wash booking failed:", error);
      showToast({
        type: "error",
        title: "Booking Failed",
        description: "Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  return (
    <Card variant="metallic" padding="lg">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant="navy">Step 1 of 1 • No Login Required</Badge>
          <Badge variant="info">Generates CW- Tracking Code</Badge>
        </div>
        <CardTitle className="text-2xl text-white pt-2">
          Book Your Car Wash
        </CardTitle>
        <CardDescription>
          Choose a wash package and enter your vehicle details to get an instant
          tracking code.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          {/* Customer Name & WhatsApp Number */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Input
              label="Customer Name"
              placeholder="e.g. Priya Nair"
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
                placeholder="9845012345"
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

          {/* Vehicle Brand, Model & Fuel Selection */}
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
              if (errors.carModel || errors.vehicleBrand || errors.vehicleModel) {
                setErrors((prev) => ({
                  ...prev,
                  carModel: undefined,
                  vehicleBrand: undefined,
                  vehicleModel: undefined,
                }));
              }
            }}
            brandError={errors.vehicleBrand}
            modelError={errors.vehicleModel ?? errors.carModel}
            fuelError={errors.fuelType}
          />

          <Input
            label="Vehicle Registration Number (Optional)"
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
          />

          {/* Interactive Wash Package Selection */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label className="block text-sm font-medium text-white">
                Select Wash Package <span className="text-red-500">*</span>
              </label>
              {values.washPackage && (
                <Badge variant="info" size="sm">
                  {values.washPackage}
                </Badge>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {WASH_PACKAGE_OPTIONS.map((pkg) => {
                const selected = values.washPackage === pkg;
                const meta = WASH_PACKAGE_META[pkg];

                return (
                  <button
                    key={pkg}
                    type="button"
                    onClick={() => {
                      setValues((prev) => ({ ...prev, washPackage: pkg }));
                      if (errors.washPackage) {
                        setErrors((prev) => ({
                          ...prev,
                          washPackage: undefined,
                        }));
                      }
                    }}
                    aria-pressed={selected}
                    className={cn(
                      "relative flex flex-col justify-between rounded-2xl border p-4 text-left transition-all duration-150 cursor-pointer",
                      selected
                        ? "bg-[#0E2E48] text-white border-[#0E2E48] shadow-md shadow-[#0E2E48]/20"
                        : "bg-white/[0.06]/[0.06] text-white border-white/15 hover:border-[#879EAF] hover:bg-white/[0.04]"
                    )}
                  >
                    <div className="flex items-start justify-between gap-3 mb-2.5">
                      <div
                        className={cn(
                          "h-10 w-10 rounded-xl flex items-center justify-center shrink-0",
                          selected
                            ? "bg-[#14405F] text-white"
                            : "bg-[#104E78]/10 text-white"
                        )}
                      >
                        {selected ? <Check className="h-5 w-5" /> : meta.icon}
                      </div>
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                          selected
                            ? "bg-[#14405F] text-white"
                            : "bg-white/[0.06] text-white"
                        )}
                      >
                        {meta.highlight}
                      </span>
                    </div>

                    <div>
                      <p className="font-display text-base font-bold">{pkg}</p>
                      <p
                        className={cn(
                          "text-xs mt-1 leading-relaxed",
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
            {errors.washPackage && (
              <p className="text-xs font-medium text-white">
                {errors.washPackage}
              </p>
            )}
          </div>

          {/* Vehicle Handover Method */}
          <div className="space-y-3">
            <div>
              <h3 className="text-sm font-semibold text-white">
                How would you like to send your car for washing?
              </h3>
              <p className="text-xs text-white/65 mt-1">
                Choose drop-off or request a pickup from our team.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setDeliveryMethod("DROP_OFF")}
                aria-pressed={deliveryMethod === "DROP_OFF"}
                className={cn(
                  "rounded-xl border p-4 text-left transition-all",
                  deliveryMethod === "DROP_OFF"
                    ? "border-[#bd9859] bg-[#bd9859]/15"
                    : "border-white/20 bg-white/[0.04] hover:border-white/40"
                )}
              >
                <span className="block text-sm font-semibold text-white">
                  I&apos;ll bring my car
                </span>
                <span className="block text-xs text-white/65 mt-1">
                  Self drop-off at the wash centre
                </span>
              </button>

              <button
                type="button"
                onClick={() => setDeliveryMethod("PICKUP")}
                aria-pressed={deliveryMethod === "PICKUP"}
                className={cn(
                  "rounded-xl border p-4 text-left transition-all",
                  deliveryMethod === "PICKUP"
                    ? "border-[#bd9859] bg-[#bd9859]/15"
                    : "border-white/20 bg-white/[0.04] hover:border-white/40"
                )}
              >
                <span className="block text-sm font-semibold text-white">
                  Pick up my car
                </span>
                <span className="block text-xs text-white/65 mt-1">
                  Request collection from your address
                </span>
              </button>
            </div>

            {deliveryMethod === "PICKUP" && (
              <div className="rounded-xl border border-[#bd9859]/40 bg-white/[0.04] p-4 space-y-4">
                <div>
                  <h4 className="text-sm font-semibold text-white">
                    Pickup Details
                  </h4>
                  <p className="text-xs text-white/65 mt-1">
                    Your request will remain pending until our staff confirms availability and charges.
                  </p>
                </div>

                <Textarea
                  label="Pickup Address"
                  placeholder="Enter your complete pickup address"
                  value={pickupAddress}
                  onChange={(e) => setPickupAddress(e.target.value)}
                  rows={2}
                  maxLength={300}
                  required
                />

                <Input
                  label="Landmark (Optional)"
                  placeholder="Nearby landmark"
                  value={pickupLandmark}
                  onChange={(e) => setPickupLandmark(e.target.value)}
                  maxLength={120}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Preferred Pickup Date"
                    type="date"
                    min={getTomorrowLocalDateMin()}
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    required
                  />

                  <Input
                    label="Preferred Pickup Time"
                    type="time"
                    value={pickupTime}
                    onChange={(e) => setPickupTime(e.target.value)}
                    required
                  />
                </div>

                <p className="text-xs text-amber-200/90">
                  Selecting a preferred time is a request only, not a confirmed pickup appointment.
                </p>
              </div>
            )}
          </div>

          {/* Additional Notes */}
          <Textarea
            label="Additional Notes (Optional)"
            placeholder="Mention pet hair removal, mud buildup, alloy care, or preferred drop-off window..."
            value={values.notes}
            onChange={(e) =>
              setValues((prev) => ({ ...prev, notes: e.target.value }))
            }
            rows={3}
            maxLength={500}
          />

          {/* Anti-spam Check */}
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
              label="I confirm this is a genuine wash booking and not an automated submission."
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
              description="Receive your CW- tracking code and wash completion updates (simulated preview in frontend demo)."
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
            variant="accent"
            size="lg"
            fullWidth
            isLoading={isSubmitting}
            leftIcon={<Droplets className="h-4 w-4" />}
          >
            {isSubmitting ? "Registering Wash..." : "Submit Car Wash Booking"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
