"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Activity, ArrowRight, Bell, ExternalLink } from "lucide-react";
import type { AdminNotification } from "@shared/types";
import { useAppStore } from "@shared/context/AppStoreContext";
import { formatDateTime } from "@shared/utils/formatters";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@shared/components/ui";
import { NotificationTargetModal } from "@portals/admin/features/notifications/NotificationTargetModal";

export function DashboardActivityAndNotifications() {
  const { activityLogs, notifications, toggleNotificationRead } = useAppStore();
  const [openNotif, setOpenNotif] = useState<AdminNotification | null>(null);

  const recentActivities = activityLogs.slice(0, 6);
  const recentNotifications = notifications.slice(0, 5);
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Recent Activity */}
      <Card variant="default" padding="md">
        <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-white" />
            <CardTitle className="text-base text-white">
              Recent Activity
            </CardTitle>
          </div>
          <Link href="/admin/notifications">
            <Button
              variant="ghost"
              size="sm"
              rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
            >
              View All
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {recentActivities.length === 0 ? (
            <p className="text-sm text-white py-6 text-center">
              No activity recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-white/10">
              {recentActivities.map((act) => (
                <div key={act.id} className="py-3 space-y-1 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="silver" size="sm">
                        {act.module}
                      </Badge>
                      <span className="font-bold text-white">
                        {act.action}
                      </span>
                      {act.targetId && (
                        <span className="font-mono text-white">
                          {act.targetId}
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-[11px] text-white">
                      {formatDateTime(act.timestamp)}
                    </span>
                  </div>
                  <p className="text-white">{act.details}</p>
                  <p className="text-[11px] text-white">
                    By: {act.actorName}
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Notifications Preview */}
      <Card variant="default" padding="md">
        <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-white" />
            <CardTitle className="text-base text-white">
              Notifications Preview
            </CardTitle>
            {unreadCount > 0 && (
              <Badge variant="warning" size="sm">
                {unreadCount} Unread
              </Badge>
            )}
          </div>
          <Link href="/admin/notifications">
            <Button
              variant="ghost"
              size="sm"
              rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
            >
              View All
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {recentNotifications.length === 0 ? (
            <p className="text-sm text-white py-6 text-center">
              No notifications yet.
            </p>
          ) : (
            <div className="divide-y divide-white/10">
              {recentNotifications.map((notif) => (
                <div
                  key={notif.id}
                  className="py-3 flex items-start justify-between gap-3 text-xs"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span
                      aria-label={notif.read ? "Read" : "Unread"}
                      className={`mt-1.5 h-2 w-2 rounded-full shrink-0 ${
                        notif.read ? "bg-[#DCE3EA]" : "bg-amber-500/150"
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="font-bold text-white">
                        {notif.type}
                        {notif.trackingCode && (
                          <span className="font-mono text-white ml-1.5">
                            {notif.trackingCode}
                          </span>
                        )}
                      </p>
                      <p className="text-white truncate mt-0.5">
                        {notif.customerName}
                        {notif.carModel ? ` • ${notif.carModel}` : ""}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono text-[11px] text-white">
                      {formatDateTime(notif.createdAt)}
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      leftIcon={<ExternalLink className="h-3 w-3" />}
                      onClick={() => {
                        if (!notif.read) {
                          toggleNotificationRead(notif.id, true);
                        }
                        setOpenNotif(notif);
                      }}
                    >
                      Open
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <NotificationTargetModal
        notification={openNotif}
        onClose={() => setOpenNotif(null)}
      />
    </div>
  );
}
