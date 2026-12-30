"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Settings, ShieldCheck, User } from "lucide-react";
import { useAdminAuth } from "@portals/admin/context/AdminAuthContext";
import { useAppStore } from "@shared/context/AppStoreContext";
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
import { PageTransition } from "@shared/components/motion/MotionPrimitives";

export function AdminSettingsView() {
  const { session } = useAdminAuth();
  const { isHydrated, workshopSettings, updateWorkshopSettings } =
    useAppStore();
  const { showToast } = useToast();

  const [workshopName, setWorkshopName] = useState(
    workshopSettings.workshopName
  );
  const [phone, setPhone] = useState(workshopSettings.phone);
  const [whatsapp, setWhatsapp] = useState(workshopSettings.whatsapp);
  const [email, setEmail] = useState(workshopSettings.email);
  const [address, setAddress] = useState(workshopSettings.address);
  const [operatingHours, setOperatingHours] = useState(
    workshopSettings.operatingHours
  );
  const [soundEnabled, setSoundEnabled] = useState(
    workshopSettings.notificationSoundEnabled
  );
  const [mockWaEnabled, setMockWaEnabled] = useState(
    workshopSettings.mockWhatsAppAlertsEnabled
  );
  const [mockEmailEnabled, setMockEmailEnabled] = useState(
    workshopSettings.mockEmailAlertsEnabled
  );
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isHydrated) return;
    const frame = requestAnimationFrame(() => {
      setWorkshopName(workshopSettings.workshopName);
      setPhone(workshopSettings.phone);
      setWhatsapp(workshopSettings.whatsapp);
      setEmail(workshopSettings.email);
      setAddress(workshopSettings.address);
      setOperatingHours(workshopSettings.operatingHours);
      setSoundEnabled(workshopSettings.notificationSoundEnabled);
      setMockWaEnabled(workshopSettings.mockWhatsAppAlertsEnabled);
      setMockEmailEnabled(workshopSettings.mockEmailAlertsEnabled);
    });
    return () => cancelAnimationFrame(frame);
  }, [isHydrated, workshopSettings]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (workshopName.trim().length < 2) {
      setError("Workshop name is required.");
      return;
    }
    if (!email.trim().includes("@")) {
      setError("Enter a valid contact email address.");
      return;
    }

    updateWorkshopSettings({
      workshopName: workshopName.trim(),
      phone: phone.trim(),
      whatsapp: whatsapp.trim(),
      email: email.trim(),
      address: address.trim(),
      operatingHours: operatingHours.trim(),
      notificationSoundEnabled: soundEnabled,
      mockWhatsAppAlertsEnabled: mockWaEnabled,
      mockEmailAlertsEnabled: mockEmailEnabled,
    });

    showToast({
      type: "success",
      title: "Workshop Settings Saved",
      description: "Preferences persisted to LocalStorage.",
    });
  };

  return (
    <PageTransition>
      <div className="space-y-6 max-w-4xl">
        {/* Header */}
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="navy" size="sm">
              Super Admin Only
            </Badge>
            <Badge variant="info" size="sm">
              LocalStorage Persisted
            </Badge>
          </div>
          <h1 className="text-white font-display text-2xl sm:text-3xl font-extrabold">
            Workshop Settings
          </h1>
          <p className="text-sm text-white mt-1">
            Manage workshop contact details, working hours, and demo booking
            alert preferences.
          </p>
        </div>

        {/* Admin Account Summary */}
        {session && (
          <Card variant="navy" padding="md">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-xl bg-[#14405F] border border-[#879EAF]/30 flex items-center justify-center text-white">
                  <User className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-display text-base font-bold text-white">
                    {session.user.fullName}
                  </p>
                  <p className="text-xs text-white">
                    @{session.user.username} • {session.user.email}
                  </p>
                </div>
              </div>
              <Badge
                variant="silver"
                className="bg-[#14405F] text-white border-[#879EAF]/30"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {session.user.role}
              </Badge>
            </div>
          </Card>
        )}

        {/* Workshop Settings Form */}
        <Card variant="metallic" padding="lg">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Settings className="h-5 w-5 text-white" />
              <CardTitle className="text-lg text-white">
                General Workshop &amp; Booking Preferences
              </CardTitle>
            </div>
            <CardDescription>
              Saved locally in your browser&apos;s mock store.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSave} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Workshop Name"
                  value={workshopName}
                  onChange={(e) => setWorkshopName(e.target.value)}
                  required
                />
                <Input
                  label="Email Address"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <Input
                  label="Contact Number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
                <Input
                  label="WhatsApp Number"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  required
                />
              </div>

              <Input
                label="Working Hours"
                value={operatingHours}
                onChange={(e) => setOperatingHours(e.target.value)}
                required
              />

              <Textarea
                label="Workshop Address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                rows={2}
                required
              />

              <div className="rounded-xl bg-white/[0.06] border border-white/12 p-4 space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-white">
                  Basic Booking &amp; Alert Preferences (Demo)
                </p>
                <Checkbox
                  label="Enable mock WhatsApp confirmation previews on bookings"
                  checked={mockWaEnabled}
                  onChange={(e) => setMockWaEnabled(e.target.checked)}
                />
                <Checkbox
                  label="Enable in-portal notification sound preference"
                  checked={soundEnabled}
                  onChange={(e) => setSoundEnabled(e.target.checked)}
                />
                <Checkbox
                  label="Enable mock owner email alert toggle"
                  checked={mockEmailEnabled}
                  onChange={(e) => setMockEmailEnabled(e.target.checked)}
                />
              </div>

              {error && (
                <p className="text-xs font-medium text-white">{error}</p>
              )}

              <div className="flex justify-end pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  leftIcon={<CheckCircle2 className="h-4 w-4" />}
                >
                  Save Settings
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </PageTransition>
  );
}
