"use client";

import React from "react";
import { ShieldCheck } from "lucide-react";
import { useAdminAuth } from "@portals/admin/context/AdminAuthContext";
import { useAppStore } from "@shared/context/AppStoreContext";
import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@shared/components/ui";
import { PageTransition } from "@shared/components/motion/MotionPrimitives";

export function AdminShellPlaceholder() {
  const { session, isSuperAdmin } = useAdminAuth();
  const { notifications, serviceRequests, washRequests, enquiries } =
    useAppStore();

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <PageTransition>
      <div className="max-w-4xl space-y-6">
        <Card variant="metallic" padding="lg">
          <CardHeader>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <Badge variant="success" dot>
                Authenticated Demo Session
              </Badge>
              <Badge variant="navy">{session?.user.role}</Badge>
            </div>
            <CardTitle className="text-2xl text-white">
              Welcome, {session?.user.fullName}
            </CardTitle>
            <CardDescription>
              Admin Shell and role-based access control are active. Full
              Dashboard KPIs, charts, and management modules will be implemented
              in the upcoming Phase 5 steps.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="rounded-xl bg-white/[0.06] border border-white/12 p-3.5">
                <span className="text-white block">Service Bookings</span>
                <span className="font-mono text-xl font-bold text-white">
                  {serviceRequests.length}
                </span>
              </div>
              <div className="rounded-xl bg-white/[0.06] border border-white/12 p-3.5">
                <span className="text-white block">Wash Bookings</span>
                <span className="font-mono text-xl font-bold text-white">
                  {washRequests.length}
                </span>
              </div>
              <div className="rounded-xl bg-white/[0.06] border border-white/12 p-3.5">
                <span className="text-white block">Enquiries</span>
                <span className="font-mono text-xl font-bold text-white">
                  {enquiries.length}
                </span>
              </div>
              <div className="rounded-xl bg-white/[0.06] border border-white/12 p-3.5">
                <span className="text-white block">Unread Alerts</span>
                <span className="font-mono text-xl font-bold text-white">
                  {unreadCount}
                </span>
              </div>
            </div>

            <div className="rounded-xl bg-[#0E2E48]/5 border border-[#0E2E48]/15 p-4 flex items-start gap-3 text-xs text-white">
              <ShieldCheck className="h-4 w-4 text-white shrink-0 mt-0.5" />
              <span>
                <strong>Role Permissions:</strong>{" "}
                {isSuperAdmin
                  ? "Super Admin has full access to all 10 sidebar modules including Staff and Settings."
                  : "Admin/Staff has access to Service, Wash, Inventory, Enquiries, Notifications, and Reports. Staff & Settings are restricted."}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </PageTransition>
  );
}
