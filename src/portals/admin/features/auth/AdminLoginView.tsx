"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  MessageSquareCode,
  Phone,
  RefreshCw,
  ShieldCheck,
  User,
} from "lucide-react";
import { BRAND_INFO } from "@shared/constants/brand";
import {
  getPasswordRequirementChecks,
  isStrongPassword,
} from "@shared/utils/validators";
import { useAdminAuth } from "@portals/admin/context/AdminAuthContext";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Modal,
  useToast,
} from "@shared/components/ui";
import { PageTransition } from "@shared/components/motion/MotionPrimitives";

const RESEND_COOLDOWN_SECONDS = 30;

export function AdminLoginView() {
  const router = useRouter();
  const { isAuthHydrated, isAuthenticated, login, verifyOtp, resendOtp } =
    useAdminAuth();
  const { showToast } = useToast();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{
    identifier?: string;
    password?: string;
    form?: string;
  }>({});
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [forgotStep, setForgotStep] = useState<
    "phone" | "otp" | "new_password" | "success"
  >("phone");
  const [forgotWhatsapp, setForgotWhatsapp] = useState("");
  const [forgotResetToken, setForgotResetToken] = useState("");
  const [forgotWhatsappHint, setForgotWhatsappHint] = useState("");
  const [forgotOtp, setForgotOtp] = useState("");
  const [forgotVerifiedToken, setForgotVerifiedToken] = useState("");
  const [forgotNewPassword, setForgotNewPassword] = useState("");
  const [forgotConfirmPassword, setForgotConfirmPassword] = useState("");
  const [forgotShowPassword, setForgotShowPassword] = useState(false);
  const [forgotError, setForgotError] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotResendCooldown, setForgotResendCooldown] = useState(0);

  // OTP second-factor state
  const [otpStep, setOtpStep] = useState<{
    otpToken: string;
    whatsappNumberHint: string;
  } | null>(null);
  const [otpCode, setOtpCode] = useState("");
  const [otpError, setOtpError] = useState("");
  const [needsRestartOrResend, setNeedsRestartOrResend] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [isResendingOtp, setIsResendingOtp] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (isAuthHydrated && isAuthenticated) {
      router.replace("/admin");
    }
  }, [isAuthHydrated, isAuthenticated, router]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  useEffect(() => {
    if (forgotResendCooldown <= 0) return;
    const timer = setInterval(() => {
      setForgotResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [forgotResendCooldown]);

  const openForgotModal = () => {
    setForgotStep("phone");
    setForgotWhatsapp("");
    setForgotResetToken("");
    setForgotWhatsappHint("");
    setForgotOtp("");
    setForgotVerifiedToken("");
    setForgotNewPassword("");
    setForgotConfirmPassword("");
    setForgotShowPassword(false);
    setForgotError("");
    setForgotLoading(false);
    setForgotResendCooldown(0);
    setForgotModalOpen(true);
  };

  const handleForgotRequestOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (forgotLoading) return;

    const cleanPhone = forgotWhatsapp.trim();
    if (cleanPhone.replace(/\D/g, "").length < 8) {
      setForgotError("Enter a valid registered WhatsApp number.");
      return;
    }

    setForgotError("");
    setForgotLoading(true);
    try {
      const res = await fetch("/api/admin/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ whatsappNumber: cleanPhone }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        otpRequired?: boolean;
        resetToken?: string;
        whatsappNumberHint?: string;
        error?: string;
      };
      if (!res.ok || !data.resetToken) {
        setForgotError(data.error ?? "Unable to send reset OTP.");
        setForgotLoading(false);
        return;
      }

      setForgotResetToken(data.resetToken);
      setForgotWhatsappHint(data.whatsappNumberHint ?? "...");
      setForgotOtp("");
      setForgotResendCooldown(RESEND_COOLDOWN_SECONDS);
      setForgotStep("otp");
    } catch {
      setForgotError("Unable to reach the server. Please try again.");
    } finally {
      setForgotLoading(false);
    }
  };

  const handleForgotVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (forgotLoading) return;

    const cleanCode = forgotOtp.trim();
    if (!/^\d{6}$/.test(cleanCode)) {
      setForgotError("Please enter the 6-digit verification code.");
      return;
    }

    setForgotError("");
    setForgotLoading(true);
    try {
      const res = await fetch("/api/admin/auth/forgot-password/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resetToken: forgotResetToken,
          code: cleanCode,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        verifiedResetToken?: string;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.verifiedResetToken) {
        setForgotError(data.error ?? "Verification failed.");
        setForgotLoading(false);
        return;
      }

      setForgotVerifiedToken(data.verifiedResetToken);
      setForgotNewPassword("");
      setForgotConfirmPassword("");
      setForgotStep("new_password");
    } catch {
      setForgotError("Unable to reach the server. Please try again.");
    } finally {
      setForgotLoading(false);
    }
  };

  const forgotPasswordChecks = getPasswordRequirementChecks(forgotNewPassword);
  const forgotPasswordStrong = isStrongPassword(forgotNewPassword);
  const forgotPasswordsMatch =
    forgotConfirmPassword.length > 0 &&
    forgotNewPassword === forgotConfirmPassword;
  const canSubmitForgotReset =
    forgotPasswordStrong && forgotPasswordsMatch && !forgotLoading;

  const handleForgotResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (forgotLoading) return;

    if (!forgotPasswordStrong) {
      setForgotError("Please satisfy all password requirements below.");
      return;
    }
    if (forgotNewPassword !== forgotConfirmPassword) {
      setForgotError("Passwords do not match.");
      return;
    }

    setForgotError("");
    setForgotLoading(true);
    try {
      const res = await fetch("/api/admin/auth/forgot-password/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          verifiedResetToken: forgotVerifiedToken,
          newPassword: forgotNewPassword,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setForgotError(data.error ?? "Unable to update password.");
        setForgotLoading(false);
        return;
      }

      setForgotStep("success");
      showToast({
        type: "success",
        title: "Password Updated",
        description: "You can now sign in with your new password.",
      });
    } catch {
      setForgotError("Unable to reach the server. Please try again.");
    } finally {
      setForgotLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const errors: { identifier?: string; password?: string } = {};
    if (!identifier.trim())
      errors.identifier = "Email or WhatsApp number is required.";
    if (!password) errors.password = "Password is required.";

    if (errors.identifier || errors.password) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    const res = await login({ identifier, password });
    setIsSubmitting(false);

    if (!res.ok) {
      if (typeof res.retryAfterSeconds === "number") {
        const minutes = Math.max(1, Math.ceil(res.retryAfterSeconds / 60));
        setFieldErrors({
          form: `Too many failed attempts. Please try again in ${minutes} ${
            minutes === 1 ? "minute" : "minutes"
          }.`,
        });
      } else {
        setFieldErrors({ form: res.error });
      }
      return;
    }

    if (res.otpRequired && res.otpToken) {
      setOtpStep({
        otpToken: res.otpToken,
        whatsappNumberHint: res.whatsappNumberHint ?? "...",
      });
      setOtpCode("");
      setOtpError("");
      setNeedsRestartOrResend(false);
      setResendCooldown(RESEND_COOLDOWN_SECONDS);
      return;
    }

    showToast({
      type: "success",
      title: "Signed In",
      description: "Redirecting to RINI CAR CARE Admin Portal...",
    });
    router.replace("/admin");
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpStep || isVerifyingOtp) return;

    const cleanCode = otpCode.trim();
    if (!/^\d{6}$/.test(cleanCode)) {
      setOtpError("Please enter the 6-digit verification code.");
      return;
    }

    setOtpError("");
    setNeedsRestartOrResend(false);
    setIsVerifyingOtp(true);

    const res = await verifyOtp({
      otpToken: otpStep.otpToken,
      code: cleanCode,
    });
    setIsVerifyingOtp(false);

    if (!res.ok) {
      if (res.reason === "too_many_attempts" || res.reason === "expired") {
        setNeedsRestartOrResend(true);
      }
      setOtpError(res.error ?? "Verification failed.");
      return;
    }

    showToast({
      type: "success",
      title: "Signed In",
      description: "Redirecting to RINI CAR CARE Admin Portal...",
    });
    router.replace("/admin");
  };

  const handleResendOtp = async () => {
    if (!otpStep || isResendingOtp || resendCooldown > 0) return;

    setIsResendingOtp(true);
    setOtpError("");

    const res = await resendOtp({ otpToken: otpStep.otpToken });
    setIsResendingOtp(false);

    if (!res.ok) {
      setOtpError(res.error ?? "Unable to resend verification code.");
      setNeedsRestartOrResend(true);
      return;
    }

    setOtpCode("");
    setNeedsRestartOrResend(false);
    setResendCooldown(RESEND_COOLDOWN_SECONDS);
    showToast({
      type: "info",
      title: "Code Resent",
      description: `A new 6-digit code was sent to WhatsApp ending in ${otpStep.whatsappNumberHint}.`,
    });
  };

  const handleRestartLogin = () => {
    setOtpStep(null);
    setOtpCode("");
    setOtpError("");
    setNeedsRestartOrResend(false);
    setResendCooldown(0);
    setPassword("");
    setFieldErrors({});
  };

  return (
    <div className="min-h-screen bg-black/15 flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Customer Website</span>
          </Link>
          <Badge
            variant="silver"
            size="sm"
            className="bg-[#14405F] text-white border-[#879EAF]/30"
          >
            STAFF &amp; ADMIN ACCESS
          </Badge>
        </div>

        <PageTransition>
          <Card variant="metallic" padding="lg">
            <CardHeader className="text-center items-center">
              <div className="mx-auto relative h-14 w-14 rounded-2xl overflow-hidden border border-[#879EAF]/50 bg-[#D8DDE2] shadow-md mb-2">
                <Image
                  src={BRAND_INFO.logoSrc}
                  alt={BRAND_INFO.name}
                  fill
                  sizes="56px"
                  className="object-cover scale-110"
                  priority
                />
              </div>
              <CardTitle className="text-2xl text-white">
                {otpStep ? "Two-Factor Verification" : "Admin Portal Login"}
              </CardTitle>
              <CardDescription>
                {otpStep
                  ? `Code sent to WhatsApp ending in ${otpStep.whatsappNumberHint}`
                  : `${BRAND_INFO.name} • Workshop & Inventory Management`}
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-5">
              {otpStep ? (
                <form
                  onSubmit={handleVerifyOtp}
                  noValidate
                  className="space-y-4"
                >
                  <div className="rounded-xl bg-white/[0.06] border border-white/12 px-3.5 py-2.5 flex items-center gap-2.5 text-xs text-white/90">
                    <MessageSquareCode className="h-4 w-4 shrink-0 text-white" />
                    <span>
                      Enter the 6-digit verification code sent to your WhatsApp
                      ending in <strong>{otpStep.whatsappNumberHint}</strong>.
                    </span>
                  </div>

                  <Input
                    label="6-Digit Verification Code"
                    placeholder="000000"
                    value={otpCode}
                    onChange={(e) => {
                      const digitsOnly = e.target.value
                        .replace(/\D/g, "")
                        .slice(0, 6);
                      setOtpCode(digitsOnly);
                      if (otpError) setOtpError("");
                    }}
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    leftIcon={<KeyRound className="h-4 w-4" />}
                    required
                  />

                  {otpError && (
                    <div className="rounded-xl bg-red-500/15 border border-red-400/30 px-3.5 py-2.5 text-xs font-medium text-white space-y-1">
                      <p>{otpError}</p>
                      {needsRestartOrResend && (
                        <p className="text-white/80">
                          Click &ldquo;Resend code&rdquo; below or restart your
                          login.
                        </p>
                      )}
                    </div>
                  )}

                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    fullWidth
                    isLoading={isVerifyingOtp}
                    leftIcon={<ShieldCheck className="h-4 w-4" />}
                  >
                    {isVerifyingOtp ? "Verifying..." : "Verify & Sign In"}
                  </Button>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleRestartLogin}
                      className="text-xs font-semibold text-white/80 hover:text-white cursor-pointer"
                    >
                      Back to login
                    </button>

                    <button
                      type="button"
                      onClick={handleResendOtp}
                      disabled={isResendingOtp || resendCooldown > 0}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:text-white disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <RefreshCw
                        className={`h-3.5 w-3.5 ${isResendingOtp ? "animate-spin" : ""}`}
                      />
                      {resendCooldown > 0
                        ? `Resend code (${resendCooldown}s)`
                        : isResendingOtp
                          ? "Resending..."
                          : "Resend code"}
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <Input
                    label="Email or Number"
                    placeholder="Enter your email or Number"
                    value={identifier}
                    onChange={(e) => {
                      setIdentifier(e.target.value);
                      if (fieldErrors.identifier || fieldErrors.form) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          identifier: undefined,
                          form: undefined,
                        }));
                      }
                    }}
                    error={fieldErrors.identifier}
                    leftIcon={<User className="h-4 w-4" />}
                    autoComplete="username"
                    required
                  />

                  <Input
                    label="Password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (fieldErrors.password || fieldErrors.form) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          password: undefined,
                          form: undefined,
                        }));
                      }
                    }}
                    error={fieldErrors.password}
                    leftIcon={<Lock className="h-4 w-4" />}
                    rightElement={
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        className="text-white hover:text-white cursor-pointer"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    }
                    autoComplete="current-password"
                    required
                  />

                  <div className="flex items-center justify-end">
                    <button
                      type="button"
                      onClick={openForgotModal}
                      className="text-xs font-semibold text-white hover:text-white cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>

                  {fieldErrors.form && (
                    <div className="rounded-xl bg-red-500/15 border border-red-400/30 px-3.5 py-2.5 text-xs font-medium text-white">
                      {fieldErrors.form}
                    </div>
                  )}

                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    fullWidth
                    isLoading={isSubmitting}
                    leftIcon={<ShieldCheck className="h-4 w-4" />}
                  >
                    {isSubmitting ? "Signing In..." : "Sign In to Admin Portal"}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </PageTransition>
      </div>

      <Modal
        isOpen={forgotModalOpen}
        onClose={() => setForgotModalOpen(false)}
        title={
          forgotStep === "phone"
            ? "Forgot Password"
            : forgotStep === "otp"
              ? "Verify WhatsApp OTP"
              : forgotStep === "new_password"
                ? "Create New Password"
                : "Password Updated"
        }
        description={
          forgotStep === "phone"
            ? "Enter your registered WhatsApp number to receive a 6-digit recovery OTP."
            : forgotStep === "otp"
              ? `Enter the 6-digit code sent to WhatsApp ending in ${forgotWhatsappHint}.`
              : forgotStep === "new_password"
                ? "Choose a strong new password (at least 8 characters)."
                : "Your password has been updated and older sessions have been signed out."
        }
        size="sm"
      >
        {forgotStep === "phone" && (
          <form onSubmit={handleForgotRequestOtp} noValidate className="space-y-4">
            <Input
              label="Registered WhatsApp Number"
              type="tel"
              placeholder="+91 98765 43210"
              value={forgotWhatsapp}
              onChange={(e) => {
                setForgotWhatsapp(e.target.value);
                if (forgotError) setForgotError("");
              }}
              leftIcon={<Phone className="h-4 w-4" />}
              required
            />

            {forgotError && (
              <div className="rounded-xl bg-red-500/15 border border-red-400/30 px-3.5 py-2 text-xs font-medium text-white">
                {forgotError}
              </div>
            )}

            <div className="flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setForgotModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                isLoading={forgotLoading}
              >
                Send OTP
              </Button>
            </div>
          </form>
        )}

        {forgotStep === "otp" && (
          <form onSubmit={handleForgotVerifyOtp} noValidate className="space-y-4">
            <Input
              label="6-Digit Verification Code"
              placeholder="000000"
              value={forgotOtp}
              onChange={(e) => {
                setForgotOtp(e.target.value.replace(/\D/g, "").slice(0, 6));
                if (forgotError) setForgotError("");
              }}
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              leftIcon={<KeyRound className="h-4 w-4" />}
              required
            />

            {forgotError && (
              <div className="rounded-xl bg-red-500/15 border border-red-400/30 px-3.5 py-2 text-xs font-medium text-white">
                {forgotError}
              </div>
            )}

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setForgotError("");
                  setForgotStep("phone");
                }}
                className="text-xs font-semibold text-white/80 hover:text-white cursor-pointer"
              >
                Back
              </button>

              <button
                type="button"
                disabled={forgotLoading || forgotResendCooldown > 0}
                onClick={() => void handleForgotRequestOtp()}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:text-white disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${forgotLoading ? "animate-spin" : ""}`}
                />
                {forgotResendCooldown > 0
                  ? `Resend (${forgotResendCooldown}s)`
                  : "Resend OTP"}
              </button>
            </div>

            <div className="flex justify-end">
              <Button
                type="submit"
                variant="primary"
                size="sm"
                fullWidth
                isLoading={forgotLoading}
              >
                Verify OTP
              </Button>
            </div>
          </form>
        )}

        {forgotStep === "new_password" && (
          <form onSubmit={handleForgotResetPassword} noValidate className="space-y-4">
            <Input
              label="New Password"
              type={forgotShowPassword ? "text" : "password"}
              placeholder="Minimum 8 characters"
              value={forgotNewPassword}
              onChange={(e) => {
                setForgotNewPassword(e.target.value);
                if (forgotError) setForgotError("");
              }}
              leftIcon={<Lock className="h-4 w-4" />}
              rightElement={
                <button
                  type="button"
                  onClick={() => setForgotShowPassword((prev) => !prev)}
                  aria-label={
                    forgotShowPassword ? "Hide password" : "Show password"
                  }
                  className="text-white hover:text-white cursor-pointer"
                >
                  {forgotShowPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              }
              autoComplete="new-password"
              required
            />

            <div className="rounded-xl bg-white/[0.05] border border-white/10 p-3 space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-white/75">
                Password Requirements
              </p>
              <ul className="space-y-1">
                {forgotPasswordChecks.map((rule) => (
                  <li
                    key={rule.key}
                    className={`flex items-center gap-2 text-xs ${
                      rule.met ? "text-emerald-300" : "text-white/65"
                    }`}
                  >
                    {rule.met ? (
                      <Check className="h-3.5 w-3.5 shrink-0" />
                    ) : (
                      <Circle className="h-3.5 w-3.5 shrink-0" />
                    )}
                    <span>{rule.label}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Input
              label="Confirm New Password"
              type={forgotShowPassword ? "text" : "password"}
              placeholder="Re-enter new password"
              value={forgotConfirmPassword}
              onChange={(e) => {
                setForgotConfirmPassword(e.target.value);
                if (forgotError) setForgotError("");
              }}
              error={
                forgotConfirmPassword.length > 0 &&
                forgotNewPassword !== forgotConfirmPassword
                  ? "Passwords do not match."
                  : undefined
              }
              leftIcon={<KeyRound className="h-4 w-4" />}
              rightElement={
                <button
                  type="button"
                  onClick={() => setForgotShowPassword((prev) => !prev)}
                  aria-label={
                    forgotShowPassword ? "Hide password" : "Show password"
                  }
                  className="text-white hover:text-white cursor-pointer"
                >
                  {forgotShowPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              }
              autoComplete="new-password"
              required
            />

            {forgotError && (
              <div className="rounded-xl bg-red-500/15 border border-red-400/30 px-3.5 py-2 text-xs font-medium text-white">
                {forgotError}
              </div>
            )}

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setForgotError("");
                  setForgotStep("phone");
                }}
                className="text-xs font-semibold text-white/80 hover:text-white cursor-pointer"
              >
                Start over
              </button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={!canSubmitForgotReset}
                isLoading={forgotLoading}
              >
                Update Password
              </Button>
            </div>
          </form>
        )}

        {forgotStep === "success" && (
          <div className="space-y-4 text-center">
            <CheckCircle2 className="h-9 w-9 text-emerald-400 mx-auto" />
            <p className="text-sm text-white">
              Your password has been updated. Please sign in with your new password.
            </p>
            <Button
              type="button"
              variant="primary"
              size="sm"
              fullWidth
              onClick={() => setForgotModalOpen(false)}
            >
              Return to Login
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
}
