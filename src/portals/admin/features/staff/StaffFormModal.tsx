"use client";

import React, { useEffect, useState } from "react";
import { Shield } from "lucide-react";
import { getAdminCsrfToken } from "@portals/admin/utils/csrf";
import {
  Badge,
  Button,
  Checkbox,
  Input,
  Modal,
  useToast,
} from "@shared/components/ui";

export type StaffStatus = "PENDING" | "ACTIVE" | "DEACTIVATED";

export interface StaffMember {
  id: string;
  username: string;
  email: string;
  whatsappNumber: string;
  fullName: string;
  role: "SUPER_ADMIN" | "ADMIN_STAFF";
  status: StaffStatus;
  active: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

interface StaffFormModalProps {
  staff: StaffMember | null;
  isOpen: boolean;
  onClose: () => void;
  onSaved: (saved: StaffMember, isNew: boolean) => void;
}

export function StaffFormModal({
  staff,
  isOpen,
  onClose,
  onSaved,
}: StaffFormModalProps) {
  const { showToast } = useToast();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [active, setActive] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (staff) {
        setFullName(staff.fullName);
        setEmail(staff.email);
        setWhatsappNumber(staff.whatsappNumber);
        setActive(staff.active);
      } else {
        setFullName("");
        setEmail("");
        setWhatsappNumber("");
        setActive(true);
      }
      setError("");
      setIsSubmitting(false);
    });
    return () => cancelAnimationFrame(frame);
  }, [staff, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError("");

    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanWhatsapp = whatsappNumber.trim();

    if (cleanName.length < 2) {
      setError("Full name must be at least 2 characters.");
      return;
    }
    if (!cleanEmail.includes("@")) {
      setError("Enter a valid email address.");
      return;
    }
    if (cleanWhatsapp.replace(/\D/g, "").length < 8) {
      setError("Enter a valid WhatsApp number (at least 8 digits).");
      return;
    }

    setIsSubmitting(true);

    try {
      const url = staff ? `/api/admin/staff/${staff.id}` : "/api/admin/staff";
      const method = staff ? "PATCH" : "POST";
      const payload = staff
        ? {
            fullName: cleanName,
            email: cleanEmail,
            whatsappNumber: cleanWhatsapp,
            active,
          }
        : {
            fullName: cleanName,
            email: cleanEmail,
            whatsappNumber: cleanWhatsapp,
          };

      const res = await fetch(url, {
        method,
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "x-csrf-token": getAdminCsrfToken(),
        },
        body: JSON.stringify(payload),
      });

      const data = (await res.json().catch(() => ({}))) as {
        staff?: StaffMember;
        whatsappSent?: boolean;
        error?: string;
      };

      if (!res.ok || !data.staff) {
        setError(data.error ?? "Failed to save staff member.");
        setIsSubmitting(false);
        return;
      }

      if (staff) {
        showToast({
          type: "success",
          title: "Staff Updated",
          description: `${data.staff.fullName} has been updated.`,
        });
      } else {
        showToast({
          type: "success",
          title: "Staff Invited",
          description: `WhatsApp password setup link sent to ${data.staff.whatsappNumber}.`,
        });
      }

      onSaved(data.staff, !staff);
      onClose();
    } catch {
      setError("Unable to connect to the server. Please try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={staff ? `Edit Staff • ${staff.fullName}` : "Add Staff Member"}
      description={
        staff
          ? "Update staff profile details or account status."
          : "Creates a pending Admin/Staff account and sends a WhatsApp password setup link."
      }
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center justify-between rounded-xl bg-white/[0.06] border border-white/12 px-3.5 py-2.5">
          <span className="text-xs font-semibold text-white/80">Role</span>
          <Badge variant="silver" size="sm">
            <Shield className="h-3 w-3" />
            Admin/Staff
          </Badge>
        </div>

        <Input
          label="Full Name"
          placeholder="e.g. Karthik Advisor"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <Input
            label="WhatsApp Number (Login ID)"
            type="tel"
            placeholder="+91 98765 43210"
            value={whatsappNumber}
            onChange={(e) => setWhatsappNumber(e.target.value)}
            required
          />
          <Input
            label="Email (Login ID)"
            type="email"
            placeholder="advisor@rinicarcare.in"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <p className="text-xs text-white/75">
          Staff members sign in using either their <strong>Email</strong> or{" "}
          <strong>WhatsApp Number</strong> followed by WhatsApp OTP.
        </p>

        {staff && (
          <Checkbox
            label="Active account"
            description="Deactivated staff accounts cannot log in."
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
          />
        )}

        {error && (
          <div className="rounded-xl bg-red-500/15 border border-red-400/30 px-3.5 py-2 text-xs font-medium text-white">
            {error}
          </div>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={isSubmitting}>
            {staff ? "Save Changes" : "Add & Send Setup Link"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
