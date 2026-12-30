"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
} from "lucide-react";
import { BRAND_INFO } from "@shared/constants/brand";
import {
  getPasswordRequirementChecks,
  isStrongPassword,
} from "@shared/utils/validators";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  useToast,
} from "@shared/components/ui";
import { PageTransition } from "@shared/components/motion/MotionPrimitives";

export function SetupPasswordView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();

  const token = searchParams.get("token")?.trim() ?? "";

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const passwordChecks = getPasswordRequirementChecks(newPassword);
  const passwordStrong = isStrongPassword(newPassword);
  const passwordsMatch =
    confirmPassword.length > 0 && newPassword === confirmPassword;
  const canSubmit = passwordStrong && passwordsMatch && !isSubmitting && !success;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || success) return;

    if (!token) {
      setError("Missing setup token. Please use the full link sent to your WhatsApp.");
      return;
    }

    if (!passwordStrong) {
      setError("Please satisfy all password requirements below.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setError("");
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/admin/setup-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setError(data.error ?? "Unable to set password. The link may be invalid or expired.");
        setIsSubmitting(false);
        return;
      }

      setSuccess(true);
      showToast({
        type: "success",
        title: "Account Activated",
        description: "Your password has been set. Redirecting to login...",
      });
      setTimeout(() => {
        router.replace("/admin/login");
      }, 1200);
    } catch {
      setError("Unable to reach the server. Please try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-black/15 flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/admin/login"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Login</span>
          </Link>
          <Badge
            variant="silver"
            size="sm"
            className="bg-[#14405F] text-white border-[#879EAF]/30"
          >
            ACCOUNT SETUP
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
                Set Your Password
              </CardTitle>
              <CardDescription>
                {BRAND_INFO.name} • Activate Your Staff Account
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-5">
              {success ? (
                <div className="rounded-2xl bg-emerald-500/15 border border-emerald-400/30 p-5 text-center space-y-3">
                  <CheckCircle2 className="h-8 w-8 text-emerald-400 mx-auto" />
                  <p className="text-sm font-bold text-white">
                    Password Set &amp; Account Activated
                  </p>
                  <p className="text-xs text-white/80">
                    Redirecting you to the admin login page...
                  </p>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() => router.replace("/admin/login")}
                  >
                    Go to Login
                  </Button>
                </div>
              ) : !token ? (
                <div className="rounded-2xl bg-red-500/15 border border-red-400/30 p-5 text-center space-y-3">
                  <p className="text-sm font-bold text-white">Invalid Setup Link</p>
                  <p className="text-xs text-white/80">
                    No setup token was found in the URL. Please open the full link
                    sent to your WhatsApp or ask your Super Admin to resend it.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => router.replace("/admin/login")}
                  >
                    Back to Login
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <Input
                    label="New Password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Minimum 8 characters"
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      if (error) setError("");
                    }}
                    leftIcon={<Lock className="h-4 w-4" />}
                    rightElement={
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        className="text-white hover:text-white cursor-pointer"
                      >
                        {showPassword ? (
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
                      {passwordChecks.map((rule) => (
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
                    label="Confirm Password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (error) setError("");
                    }}
                    error={
                      confirmPassword.length > 0 &&
                      newPassword !== confirmPassword
                        ? "Passwords do not match."
                        : undefined
                    }
                    leftIcon={<KeyRound className="h-4 w-4" />}
                    rightElement={
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        className="text-white hover:text-white cursor-pointer"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    }
                    autoComplete="new-password"
                    required
                  />

                  {error && (
                    <div className="rounded-xl bg-red-500/15 border border-red-400/30 px-3.5 py-2.5 text-xs font-medium text-white">
                      {error}
                    </div>
                  )}

                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    fullWidth
                    disabled={!canSubmit}
                    isLoading={isSubmitting}
                  >
                    {isSubmitting ? "Activating Account..." : "Activate Account"}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </PageTransition>
      </div>
    </div>
  );
}
