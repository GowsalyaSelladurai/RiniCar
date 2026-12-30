"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  History,
  RotateCcw,
  UserCheck,
} from "lucide-react";
import {
  Badge,
  Button,
  Card,
  Input,
  Select,
  Skeleton,
  type SelectOption,
} from "@shared/components/ui";
import { PageTransition } from "@shared/components/motion/MotionPrimitives";

interface ActivityLogItem {
  id: string;
  adminUserId: string | null;
  adminName: string;
  action: string;
  targetType: string | null;
  targetId: string | null;
  details: string | null;
  createdAt: string;
}

interface StaffOption {
  id: string;
  fullName: string;
  username: string;
}

const PAGE_SIZE = 25;

const ACTION_OPTIONS: SelectOption[] = [
  { label: "All Actions", value: "" },
  { label: "LOGIN", value: "LOGIN" },
  { label: "LOGOUT", value: "LOGOUT" },
  { label: "PASSWORD_CHANGED", value: "PASSWORD_CHANGED" },
  { label: "STAFF_INVITED", value: "STAFF_INVITED" },
  { label: "STAFF_UPDATED", value: "STAFF_UPDATED" },
  { label: "STAFF_DEACTIVATED", value: "STAFF_DEACTIVATED" },
  { label: "STAFF_DELETED", value: "STAFF_DELETED" },
  { label: "STAFF_SETUP_RESENT", value: "STAFF_SETUP_RESENT" },
  { label: "ACCOUNT_ACTIVATED", value: "ACCOUNT_ACTIVATED" },
];

function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function getActionBadgeVariant(
  action: string
): "success" | "danger" | "warning" | "info" | "silver" {
  if (action === "LOGIN" || action === "ACCOUNT_ACTIVATED") return "success";
  if (action === "LOGIN_FAILED" || action === "STAFF_DELETED") return "danger";
  if (action === "STAFF_DEACTIVATED" || action === "PASSWORD_CHANGED")
    return "warning";
  if (action.startsWith("STAFF_")) return "info";
  return "silver";
}

export function AdminActivityLogView() {
  const [items, setItems] = useState<ActivityLogItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const [staffOptions, setStaffOptions] = useState<StaffOption[]>([]);
  const [staffLoading, setStaffLoading] = useState(true);
  const [adminUserId, setAdminUserId] = useState("");
  const [action, setAction] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function loadStaff() {
      setStaffLoading(true);
      try {
        const res = await fetch("/api/admin/staff", {
          method: "GET",
          credentials: "include",
        });
        if (!res.ok) return;
        const data = (await res.json()) as { staff?: StaffOption[] };
        if (!cancelled && Array.isArray(data.staff)) {
          setStaffOptions(data.staff);
        }
      } catch {
        // Handled by empty dropdown state
      } finally {
        if (!cancelled) setStaffLoading(false);
      }
    }
    void loadStaff();
    return () => {
      cancelled = true;
    };
  }, []);

  const staffFilterOptions: SelectOption[] = useMemo(() => {
    const opts: SelectOption[] = [
      {
        label: staffLoading ? "Loading staff..." : "Select a staff member...",
        value: "",
      },
    ];
    for (const member of staffOptions) {
      opts.push({
        label: `${member.fullName} (@${member.username})`,
        value: member.id,
      });
    }
    return opts;
  }, [staffOptions, staffLoading]);

  const fetchLogs = useCallback(async () => {
    if (!adminUserId) {
      setItems([]);
      setTotal(0);
      setError("");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError("");

    const params = new URLSearchParams({
      adminUserId,
      page: String(page),
      pageSize: String(PAGE_SIZE),
    });
    if (action) params.set("action", action);
    if (fromDate) params.set("from", `${fromDate}T00:00:00.000Z`);
    if (toDate) params.set("to", `${toDate}T23:59:59.999Z`);

    try {
      const res = await fetch(`/api/admin/activity-log?${params.toString()}`, {
        method: "GET",
        credentials: "include",
      });
      const data = (await res.json().catch(() => ({}))) as {
        items?: ActivityLogItem[];
        total?: number;
        error?: string;
      };
      if (!res.ok || !Array.isArray(data.items)) {
        setError(data.error ?? "Failed to load activity log.");
        setItems([]);
        setTotal(0);
      } else {
        setItems(data.items);
        setTotal(data.total ?? data.items.length);
      }
    } catch {
      setError("Unable to reach the server.");
      setItems([]);
      setTotal(0);
    } finally {
      setIsLoading(false);
    }
  }, [page, action, adminUserId, fromDate, toDate]);

  useEffect(() => {
    void fetchLogs();
  }, [fetchLogs]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const handleResetFilters = () => {
    setAdminUserId("");
    setAction("");
    setFromDate("");
    setToDate("");
    setPage(1);
  };

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="navy" size="sm">
                Super Admin Only
              </Badge>
              {adminUserId && (
                <Badge variant="silver" size="sm">
                  {total} Events
                </Badge>
              )}
            </div>
            <h1 className="text-white font-display text-2xl sm:text-3xl font-extrabold">
              Staff Activity Log
            </h1>
            <p className="text-sm text-white mt-1">
              Select a staff member to audit their authentication and account activity.
            </p>
          </div>
        </div>

        {/* Filters */}
        <Card variant="default" padding="md">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 items-end">
            <Select
              label="Staff Member"
              options={staffFilterOptions}
              value={adminUserId}
              onChange={(e) => {
                setAdminUserId(e.target.value);
                setPage(1);
              }}
            />
            <Select
              label="Action"
              options={ACTION_OPTIONS}
              value={action}
              onChange={(e) => {
                setAction(e.target.value);
                setPage(1);
              }}
              disabled={!adminUserId}
            />
            <Input
              label="From Date"
              type="date"
              value={fromDate}
              onChange={(e) => {
                setFromDate(e.target.value);
                setPage(1);
              }}
              disabled={!adminUserId}
            />
            <Input
              label="To Date"
              type="date"
              value={toDate}
              onChange={(e) => {
                setToDate(e.target.value);
                setPage(1);
              }}
              disabled={!adminUserId}
            />
            <Button
              type="button"
              variant="outline"
              size="md"
              leftIcon={<RotateCcw className="h-4 w-4" />}
              onClick={handleResetFilters}
            >
              Reset
            </Button>
          </div>
        </Card>

        {/* Table / Prompt */}
        {!adminUserId ? (
          <Card
            variant="default"
            padding="lg"
            className="text-center max-w-lg mx-auto"
          >
            <div className="mx-auto h-12 w-12 rounded-2xl bg-[#0E2E48]/10 text-white flex items-center justify-center mb-3">
              <UserCheck className="h-6 w-6" />
            </div>
            <h2 className="font-display text-lg font-bold text-white">
              Select a staff member to view their activity
            </h2>
            <p className="text-sm text-white/80 mt-1">
              Choose an Admin/Staff account from the Staff Member dropdown above.
            </p>
          </Card>
        ) : isLoading ? (
          <Card variant="default" padding="md" className="space-y-3">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </Card>
        ) : error ? (
          <Card
            variant="default"
            padding="lg"
            className="text-center max-w-lg mx-auto space-y-3"
          >
            <p className="text-sm font-semibold text-white">{error}</p>
            <Button type="button" variant="outline" size="sm" onClick={fetchLogs}>
              Retry
            </Button>
          </Card>
        ) : items.length === 0 ? (
          <Card
            variant="default"
            padding="lg"
            className="text-center max-w-lg mx-auto"
          >
            <div className="mx-auto h-12 w-12 rounded-2xl bg-[#0E2E48]/10 text-white flex items-center justify-center mb-3">
              <History className="h-6 w-6" />
            </div>
            <h2 className="font-display text-lg font-bold text-white">
              No Activity Events Found
            </h2>
            <p className="text-sm text-white mt-1">
              No audit events match the selected staff member and filters.
            </p>
          </Card>
        ) : (
          <Card variant="default" padding="none" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-white/[0.06] border-b border-white/12 text-white">
                  <tr>
                    <th className="py-3.5 px-4 font-bold">Timestamp</th>
                    <th className="py-3.5 px-4 font-bold">Admin Name</th>
                    <th className="py-3.5 px-4 font-bold">Action</th>
                    <th className="py-3.5 px-4 font-bold">Target</th>
                    <th className="py-3.5 px-4 font-bold">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {items.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-white/[0.04] transition-colors"
                    >
                      <td className="py-3.5 px-4 whitespace-nowrap text-white/85">
                        {formatTimestamp(item.createdAt)}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-white">
                        {item.adminName}
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge
                          variant={getActionBadgeVariant(item.action)}
                          size="sm"
                        >
                          {item.action}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-white/85">
                        {item.targetType
                          ? `${item.targetType}${item.targetId ? `:${item.targetId}` : ""}`
                          : "—"}
                      </td>
                      <td className="py-3.5 px-4 text-white/85">
                        {item.details ?? "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between px-4 py-3 border-t border-white/12 text-xs text-white">
              <span>
                Page {page} of {totalPages} ({total} total)
              </span>
              <div className="inline-flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  leftIcon={<ChevronLeft className="h-3.5 w-3.5" />}
                >
                  Previous
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  rightIcon={<ChevronRight className="h-3.5 w-3.5" />}
                >
                  Next
                </Button>
              </div>
            </div>
          </Card>
        )}
      </div>
    </PageTransition>
  );
}
