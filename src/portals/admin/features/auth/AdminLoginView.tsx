"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  ShieldCheck,
  User,
} from "lucide-react";
import { BRAND_INFO } from "@shared/constants/brand";
import { DEMO_ADMIN_CREDENTIALS } from "@portals/admin/services/adminAuthMock";
import { useAdminAuth } from "@portals/admin/context/AdminAuthContext";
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
  Modal,
  useToast,
} from "@shared/components/ui";
import { PageTransition } from "@shared/components/motion/MotionPrimitives";

export function AdminLoginView() {
  const router = useRouter();
  const { isAuthHydrated, isAuthenticated, login } = useAdminAuth();
  const { showToast } = useToast();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{
    username?: string;
    password?: string;
    form?: string;
  }>({});
  const [forgotModalOpen, setForgotModalOpen] = useState(false);

  useEffect(() => {
    if (isAuthHydrated && isAuthenticated) {
      router.replace("/admin");
    }
  }, [isAuthHydrated, isAuthenticated, router]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const errors: { username?: string; password?: string } = {};
    if (!username.trim()) errors.username = "Username is required.";
    if (!password) errors.password = "Password is required.";

    if (errors.username || errors.password) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    setTimeout(() => {
      const res = login({ username, password, rememberMe });
      setIsSubmitting(false);

      if (!res.ok) {
        setFieldErrors({ form: res.error });
        return;
      }

      showToast({
        type: "success",
        title: "Signed In (Demo Session)",
        description: "Redirecting to RINI CAR CARE Admin Portal...",
      });
      router.replace("/admin");
    }, 350);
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
            DEMO AUTH ONLY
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
                Admin Portal Login
              </CardTitle>
              <CardDescription>
                {BRAND_INFO.name} • Workshop &amp; Inventory Management
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-5">
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <Input
                  label="Username"
                  placeholder="Enter demo username"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (fieldErrors.username || fieldErrors.form) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        username: undefined,
                        form: undefined,
                      }));
                    }
                  }}
                  error={fieldErrors.username}
                  leftIcon={<User className="h-4 w-4" />}
                  autoComplete="username"
                  required
                />

                <Input
                  label="Password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter demo password"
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

                <div className="flex items-center justify-between gap-2">
                  <Checkbox
                    label="Remember me"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <button
                    type="button"
                    onClick={() => setForgotModalOpen(true)}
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

              {/* Documented Demo Credentials */}
              <div className="rounded-2xl bg-white/[0.06]/5 border border-white/12 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white">
                    <KeyRound className="h-3.5 w-3.5 text-white" />
                    Demo Credentials (Frontend Only)
                  </span>
                  <Badge variant="info" size="sm">
                    DEMO
                  </Badge>
                </div>

                <div className="space-y-2">
                  {DEMO_ADMIN_CREDENTIALS.map((cred) => (
                    <div
                      key={cred.id}
                      className="rounded-xl bg-[#090E14]/70 border border-white/12 p-2.5 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-white">{cred.role}</p>
                        <p className="font-mono text-[11px] text-white truncate">
                          {cred.username} / {cred.password}
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setUsername(cred.username);
                          setPassword(cred.password);
                          setFieldErrors({});
                        }}
                      >
                        Use
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </PageTransition>
      </div>

      <Modal
        isOpen={forgotModalOpen}
        onClose={() => setForgotModalOpen(false)}
        title="Forgot Password (Demo)"
        description="Frontend-only mock authentication."
        size="sm"
      >
        <div className="space-y-4 text-sm text-white">
          <p>
            Password recovery requires a backend email/OTP service. For this
            frontend-only demo, please use one of the documented demo accounts
            on the login card.
          </p>
          <div className="flex justify-end">
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => setForgotModalOpen(false)}
            >
              Got It
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
