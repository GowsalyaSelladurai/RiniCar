"use client";

import React, { useEffect, useState } from "react";
import { UserRole } from "@shared/enums";
import type { AdminUser } from "@shared/types";
import { useAppStore } from "@shared/context/AppStoreContext";
import {
  Button,
  Checkbox,
  Input,
  Modal,
  Select,
  useToast,
  type SelectOption,
} from "@shared/components/ui";

interface StaffFormModalProps {
  staff: AdminUser | null;
  isOpen: boolean;
  onClose: () => void;
}

const ROLE_OPTIONS: SelectOption[] = [
  { label: "Super Admin", value: UserRole.SUPER_ADMIN },
  { label: "Admin/Staff", value: UserRole.ADMIN_STAFF },
];

export function StaffFormModal({ staff, isOpen, onClose }: StaffFormModalProps) {
  const { staffUsers, addStaffUser, updateStaffUser } = useAppStore();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<UserRole>(UserRole.ADMIN_STAFF);
  const [active, setActive] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (staff) {
        setFullName(staff.fullName);
        setUsername(staff.username);
        setEmail(staff.email);
        setRole(staff.role);
        setActive(staff.active);
      } else {
        setFullName("");
        setUsername("");
        setEmail("");
        setRole(UserRole.ADMIN_STAFF);
        setActive(true);
      }
      setError("");
    });
    return () => cancelAnimationFrame(frame);
  }, [staff, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const cleanName = fullName.trim();
    const cleanUser = username.trim().toLowerCase();
    const cleanEmail = email.trim();

    if (cleanName.length < 2) {
      setError("Full name must be at least 2 characters.");
      return;
    }
    if (cleanUser.length < 3) {
      setError("Username must be at least 3 characters.");
      return;
    }
    if (!cleanEmail.includes("@")) {
      setError("Enter a valid email address.");
      return;
    }

    const duplicateUser = staffUsers.find(
      (u) => u.username.toLowerCase() === cleanUser && u.id !== staff?.id
    );
    if (duplicateUser) {
      setError("A staff member with this username already exists.");
      return;
    }

    if (staff) {
      updateStaffUser(staff.id, {
        fullName: cleanName,
        username: cleanUser,
        email: cleanEmail,
        role,
        active,
      });
      showToast({
        type: "success",
        title: "Staff Updated",
        description: `${cleanName} updated in LocalStorage.`,
      });
    } else {
      addStaffUser({
        fullName: cleanName,
        username: cleanUser,
        email: cleanEmail,
        role,
        active,
      });
      showToast({
        type: "success",
        title: "Staff Added",
        description: `${cleanName} added to demo staff directory.`,
      });
    }

    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={staff ? `Edit Staff • ${staff.fullName}` : "Add Staff Member"}
      description="Demo staff directory entry (does not alter hardcoded demo login accounts)."
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Full Name"
          placeholder="e.g. Karthik Advisor"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <Input
            label="Username"
            placeholder="e.g. advisor2"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
          <Select
            label="Role"
            options={ROLE_OPTIONS}
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
          />
        </div>

        <Input
          label="Email"
          type="email"
          placeholder="advisor@rinicarcare.in"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <Checkbox
          label="Active account"
          description="Inactive staff accounts are marked as disabled in the directory."
          checked={active}
          onChange={(e) => setActive(e.target.checked)}
        />

        {error && <p className="text-xs font-medium text-white">{error}</p>}

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            {staff ? "Save Changes" : "Add Staff"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
