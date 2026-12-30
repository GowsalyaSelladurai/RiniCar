"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Edit3,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";
import { useAdminAuth } from "@portals/admin/context/AdminAuthContext";
import { getAdminCsrfToken } from "@portals/admin/utils/csrf";
import {
  Badge,
  Button,
  Card,
  Input,
  Modal,
  Skeleton,
  useToast,
} from "@shared/components/ui";
import { PageTransition } from "@shared/components/motion/MotionPrimitives";
import { StaffFormModal, type StaffMember, type StaffStatus } from "./StaffFormModal";

function getStatusBadgeProps(status: StaffStatus): {
  variant: "warning" | "success" | "danger";
  label: string;
} {
  switch (status) {
    case "PENDING":
      return { variant: "warning", label: "Pending" };
    case "ACTIVE":
      return { variant: "success", label: "Active" };
    case "DEACTIVATED":
      return { variant: "danger", label: "Deactivated" };
  }
}

export function AdminStaffView() {
  const { session } = useAdminAuth();
  const { showToast } = useToast();

  const [staffList, setStaffList] = useState<StaffMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<StaffMember | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<StaffMember | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [resendingId, setResendingId] = useState<string | null>(null);

  const fetchStaff = useCallback(async () => {
    setIsLoading(true);
    setLoadError("");
    try {
      const res = await fetch("/api/admin/staff", {
        method: "GET",
        credentials: "include",
      });
      const data = (await res.json().catch(() => ({}))) as {
        staff?: StaffMember[];
        error?: string;
      };
      if (!res.ok || !data.staff) {
        setLoadError(data.error ?? "Failed to load staff directory.");
        setStaffList([]);
      } else {
        setStaffList(data.staff);
      }
    } catch {
      setLoadError("Unable to reach the server.");
      setStaffList([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchStaff();
  }, [fetchStaff]);

  const filteredStaff = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return staffList;
    return staffList.filter((u) =>
      `${u.fullName} ${u.username} ${u.email} ${u.whatsappNumber} ${u.status}`
        .toLowerCase()
        .includes(q)
    );
  }, [staffList, search]);

  const handleSaved = (saved: StaffMember, isNew: boolean) => {
    if (isNew) {
      setStaffList((prev) => [saved, ...prev]);
    } else {
      setStaffList((prev) => prev.map((u) => (u.id === saved.id ? saved : u)));
    }
  };

  const handleResendSetup = async (user: StaffMember) => {
    if (resendingId) return;
    setResendingId(user.id);
    try {
      const res = await fetch(`/api/admin/staff/${user.id}/resend-setup`, {
        method: "POST",
        credentials: "include",
        headers: {
          "x-csrf-token": getAdminCsrfToken(),
        },
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        showToast({
          type: "error",
          title: "Resend Failed",
          description: data.error ?? "Could not resend setup link.",
        });
      } else {
        showToast({
          type: "success",
          title: "Setup Link Resent",
          description: `New WhatsApp setup link sent to ${user.whatsappNumber}.`,
        });
      }
    } catch {
      showToast({
        type: "error",
        title: "Resend Failed",
        description: "Unable to reach the server.",
      });
    } finally {
      setResendingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || isDeleting) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/admin/staff/${deleteTarget.id}`, {
        method: "DELETE",
        credentials: "include",
        headers: {
          "x-csrf-token": getAdminCsrfToken(),
        },
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        showToast({
          type: "error",
          title: "Deactivation Failed",
          description: data.error ?? "Could not deactivate staff member.",
        });
      } else {
        setStaffList((prev) =>
          prev.map((u) =>
            u.id === deleteTarget.id
              ? { ...u, active: false, status: "DEACTIVATED" }
              : u
          )
        );
        showToast({
          type: "info",
          title: "Staff Deactivated",
          description: `${deleteTarget.fullName} has been deactivated.`,
        });
      }
    } catch {
      showToast({
        type: "error",
        title: "Deactivation Failed",
        description: "Unable to reach the server.",
      });
    } finally {
      setIsDeleting(false);
      setDeleteTarget(null);
    }
  };

  return (
    <PageTransition>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="navy" size="sm">
                Super Admin Only
              </Badge>
              <Badge variant="silver" size="sm">
                {staffList.length} Staff Members
              </Badge>
            </div>
            <h1 className="text-white font-display text-2xl sm:text-3xl font-extrabold">
              Staff Management
            </h1>
            <p className="text-sm text-white mt-1">
              Invite workshop staff via WhatsApp password setup links and manage account access.
            </p>
          </div>

          <Button
            type="button"
            variant="primary"
            size="md"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => {
              setEditingStaff(null);
              setFormOpen(true);
            }}
          >
            Add Staff
          </Button>
        </div>

        {/* Search */}
        <Card variant="default" padding="md">
          <Input
            label="Search Staff"
            placeholder="Search by name, username, email, WhatsApp, or status..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
          />
        </Card>

        {/* List */}
        {isLoading ? (
          <Card variant="default" padding="md" className="space-y-3">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </Card>
        ) : loadError ? (
          <Card
            variant="default"
            padding="lg"
            className="text-center max-w-lg mx-auto space-y-3"
          >
            <p className="text-sm font-semibold text-white">{loadError}</p>
            <Button type="button" variant="outline" size="sm" onClick={fetchStaff}>
              Retry
            </Button>
          </Card>
        ) : filteredStaff.length === 0 ? (
          <Card
            variant="default"
            padding="lg"
            className="text-center max-w-lg mx-auto"
          >
            <div className="mx-auto h-12 w-12 rounded-2xl bg-[#0E2E48]/10 text-white flex items-center justify-center mb-3">
              <Users className="h-6 w-6" />
            </div>
            <h2 className="font-display text-lg font-bold text-white">
              No Staff Members Found
            </h2>
            <p className="text-sm text-white mt-1">
              Try another search term or add a new staff member.
            </p>
          </Card>
        ) : (
          <>
            {/* Desktop Table */}
            <Card
              variant="default"
              padding="none"
              className="hidden lg:block overflow-hidden"
            >
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-white/[0.06] border-b border-white/12 text-white">
                    <tr>
                      <th className="py-3.5 px-4 font-bold">Name</th>
                      <th className="py-3.5 px-4 font-bold">Username</th>
                      <th className="py-3.5 px-4 font-bold">Email</th>
                      <th className="py-3.5 px-4 font-bold">WhatsApp</th>
                      <th className="py-3.5 px-4 font-bold">Role</th>
                      <th className="py-3.5 px-4 font-bold">Status</th>
                      <th className="py-3.5 px-4 font-bold text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {filteredStaff.map((user) => {
                      const isSelf = session?.user.id === user.id;
                      const badge = getStatusBadgeProps(user.status);
                      return (
                        <tr
                          key={user.id}
                          className="hover:bg-white/[0.04] transition-colors"
                        >
                          <td className="py-3.5 px-4 font-bold text-white">
                            {user.fullName}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-white">
                            {user.username}
                          </td>
                          <td className="py-3.5 px-4 text-white">
                            {user.email}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-white">
                            {user.whatsappNumber}
                          </td>
                          <td className="py-3.5 px-4">
                            <Badge variant="silver" size="sm">
                              <ShieldCheck className="h-3 w-3" />
                              Admin/Staff
                            </Badge>
                          </td>
                          <td className="py-3.5 px-4">
                            <Badge variant={badge.variant} dot size="sm">
                              {badge.label}
                            </Badge>
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              {user.status === "PENDING" && (
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  isLoading={resendingId === user.id}
                                  onClick={() => handleResendSetup(user)}
                                  leftIcon={<Send className="h-3.5 w-3.5" />}
                                >
                                  Resend setup link
                                </Button>
                              )}
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setEditingStaff(user);
                                  setFormOpen(true);
                                }}
                                leftIcon={<Edit3 className="h-3.5 w-3.5" />}
                              >
                                Edit
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                disabled={isSelf || user.status === "DEACTIVATED"}
                                aria-label={`Deactivate ${user.fullName}`}
                                onClick={() => setDeleteTarget(user)}
                                className="text-white hover:bg-red-500/15"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Mobile Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:hidden">
              {filteredStaff.map((user) => {
                const isSelf = session?.user.id === user.id;
                const badge = getStatusBadgeProps(user.status);
                return (
                  <Card
                    key={user.id}
                    variant="default"
                    padding="md"
                    className="space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-bold text-white text-sm">
                          {user.fullName}
                        </p>
                        <p className="font-mono text-xs text-white">
                          @{user.username}
                        </p>
                      </div>
                      <Badge variant={badge.variant} dot size="sm">
                        {badge.label}
                      </Badge>
                    </div>

                    <div className="flex flex-col gap-1 text-xs text-white">
                      <span>{user.email}</span>
                      <span className="font-mono">{user.whatsappNumber}</span>
                    </div>

                    <div className="pt-2 border-t border-white/12 flex flex-wrap items-center justify-end gap-2">
                      {user.status === "PENDING" && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          isLoading={resendingId === user.id}
                          onClick={() => handleResendSetup(user)}
                          leftIcon={<Send className="h-3.5 w-3.5" />}
                        >
                          Resend setup link
                        </Button>
                      )}
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        onClick={() => {
                          setEditingStaff(user);
                          setFormOpen(true);
                        }}
                        leftIcon={<Edit3 className="h-3.5 w-3.5" />}
                      >
                        Edit
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={isSelf || user.status === "DEACTIVATED"}
                        aria-label={`Deactivate ${user.fullName}`}
                        onClick={() => setDeleteTarget(user)}
                        className="text-white hover:bg-red-500/15"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          </>
        )}
      </div>

      <StaffFormModal
        staff={editingStaff}
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingStaff(null);
        }}
        onSaved={handleSaved}
      />

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Deactivate Staff Member?"
        description="They will no longer be able to sign in to the Admin Portal."
        size="sm"
        footer={
          <>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              isLoading={isDeleting}
              onClick={handleConfirmDelete}
            >
              Deactivate
            </Button>
          </>
        }
      >
        <p className="text-sm text-white">
          Deactivate <strong className="text-white">{deleteTarget?.fullName}</strong>?
        </p>
      </Modal>
    </PageTransition>
  );
}
