"use client";

import React, { useMemo, useState } from "react";
import {
  Edit3,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";
import { UserRole } from "@shared/enums";
import type { AdminUser } from "@shared/types";
import { useAdminAuth } from "@portals/admin/context/AdminAuthContext";
import { useAppStore } from "@shared/context/AppStoreContext";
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
import { StaffFormModal } from "./StaffFormModal";

export function AdminStaffView() {
  const { session } = useAdminAuth();
  const { isHydrated, staffUsers, deleteStaffUser } = useAppStore();
  const { showToast } = useToast();

  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<AdminUser | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminUser | null>(null);

  const filteredStaff = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return staffUsers;
    return staffUsers.filter((u) =>
      `${u.fullName} ${u.username} ${u.email} ${u.role}`
        .toLowerCase()
        .includes(q)
    );
  }, [staffUsers, search]);

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    deleteStaffUser(deleteTarget.id);
    showToast({
      type: "info",
      title: "Staff Removed",
      description: `${deleteTarget.fullName} removed from demo directory.`,
    });
    setDeleteTarget(null);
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
                {staffUsers.length} Staff Members
              </Badge>
            </div>
            <h1 className="text-white font-display text-2xl sm:text-3xl font-extrabold">
              Staff Management
            </h1>
            <p className="text-sm text-white mt-1">
              Manage workshop admin and staff directory roles (frontend demo).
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
            placeholder="Search by name, username, email, or role..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
          />
        </Card>

        {/* List */}
        {!isHydrated ? (
          <Card variant="default" padding="md" className="space-y-3">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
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
                      <th className="py-3.5 px-4 font-bold">Role</th>
                      <th className="py-3.5 px-4 font-bold">Status</th>
                      <th className="py-3.5 px-4 font-bold text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {filteredStaff.map((user) => {
                      const isSelf = session?.user.username === user.username;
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
                          <td className="py-3.5 px-4">
                            <Badge
                              variant={
                                user.role === UserRole.SUPER_ADMIN
                                  ? "navy"
                                  : "silver"
                              }
                              size="sm"
                            >
                              <ShieldCheck className="h-3 w-3" />
                              {user.role}
                            </Badge>
                          </td>
                          <td className="py-3.5 px-4">
                            <Badge
                              variant={user.active ? "success" : "danger"}
                              dot
                              size="sm"
                            >
                              {user.active ? "Active" : "Inactive"}
                            </Badge>
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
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
                                disabled={isSelf}
                                aria-label={`Delete ${user.fullName}`}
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
                const isSelf = session?.user.username === user.username;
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
                      <Badge
                        variant={user.active ? "success" : "danger"}
                        dot
                        size="sm"
                      >
                        {user.active ? "Active" : "Inactive"}
                      </Badge>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-white">
                      <Badge
                        variant={
                          user.role === UserRole.SUPER_ADMIN
                            ? "navy"
                            : "silver"
                        }
                        size="sm"
                      >
                        {user.role}
                      </Badge>
                      <span>{user.email}</span>
                    </div>

                    <div className="pt-2 border-t border-white/12 flex items-center justify-end gap-2">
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
                        disabled={isSelf}
                        aria-label={`Delete ${user.fullName}`}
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
      />

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Staff Member?"
        description="This removes the staff entry from LocalStorage."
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
              onClick={handleConfirmDelete}
            >
              Delete Staff
            </Button>
          </>
        }
      >
        <p className="text-sm text-white">
          Remove <strong className="text-white">{deleteTarget?.fullName}</strong>{" "}
          from the staff directory?
        </p>
      </Modal>
    </PageTransition>
  );
}
