"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  Check,
  Clock,
  XCircle,
} from "lucide-react";
import { ServiceStatus, WashStatus } from "@shared/enums";
import {
  SERVICE_STATUS_FLOW,
  WASH_STATUS_FLOW,
} from "@shared/constants/workflows";
import type { StatusLogEntry } from "@shared/types";
import { cn } from "@shared/utils/cn";
import { formatDateTime } from "@shared/utils/formatters";
import { AUTOMOTIVE_EASE } from "@shared/components/motion/MotionPrimitives";

interface TrackStatusTimelineProps {
  module: "SERVICE" | "WASH";
  currentStatus: ServiceStatus | WashStatus;
  statusHistory: StatusLogEntry[];
}

export function TrackStatusTimeline({
  module,
  currentStatus,
  statusHistory,
}: TrackStatusTimelineProps) {
  const prefersReduced = useReducedMotion();
  const stages: Array<ServiceStatus | WashStatus> =
    module === "SERVICE" ? SERVICE_STATUS_FLOW : WASH_STATUS_FLOW;

  const isSpecialStatus =
    currentStatus === ServiceStatus.ON_HOLD ||
    currentStatus === ServiceStatus.CANCELLED;

  const currentStageIndex = stages.indexOf(currentStatus);

  // Map latest log entry per status
  const logByStatus = new Map<string, StatusLogEntry>();
  for (const entry of statusHistory) {
    logByStatus.set(entry.status, entry);
  }

  const specialLog = isSpecialStatus ? logByStatus.get(currentStatus) : undefined;

  return (
    <div className="space-y-4">
      {isSpecialStatus && (
        <div
          className={cn(
            "rounded-2xl border p-4 flex items-start gap-3",
            currentStatus === ServiceStatus.ON_HOLD
              ? "bg-amber-500/15 border-amber-400/30 text-amber-100"
              : "bg-red-500/15 border-red-400/30 text-red-100"
          )}
        >
          {currentStatus === ServiceStatus.ON_HOLD ? (
            <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          ) : (
            <XCircle className="h-5 w-5 text-white shrink-0 mt-0.5" />
          )}
          <div className="space-y-1 text-sm">
            <p className="font-bold">Status: {currentStatus}</p>
            {specialLog?.remarks && (
              <p className="text-xs opacity-90">{specialLog.remarks}</p>
            )}
            {specialLog?.timestamp && (
              <p className="text-[11px] font-mono opacity-75">
                {formatDateTime(specialLog.timestamp)}
              </p>
            )}
          </div>
        </div>
      )}

      <ol className="relative space-y-0">
        {stages.map((stage, index) => {
          const log = logByStatus.get(stage);
          const isCompleted =
            !isSpecialStatus &&
            (index < currentStageIndex ||
              (index === currentStageIndex &&
                (currentStatus === ServiceStatus.COMPLETED ||
                  currentStatus === WashStatus.DELIVERED)));
          const isCurrent =
            !isSpecialStatus && index === currentStageIndex && !isCompleted;
          const isVisited = Boolean(log) || isCompleted || isCurrent;
          const isLast = index === stages.length - 1;

          return (
            <motion.li
              key={stage}
              initial={prefersReduced ? false : { opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                duration: 0.25,
                delay: prefersReduced ? 0 : index * 0.05,
                ease: AUTOMOTIVE_EASE,
              }}
              className="relative flex gap-4 pb-6 last:pb-0"
            >
              {/* Vertical connector */}
              {!isLast && (
                <div
                  aria-hidden="true"
                  className={cn(
                    "absolute left-[15px] top-8 bottom-0 w-[2px]",
                    isCompleted ? "bg-[#0E2E48]" : "bg-[#DCE3EA]"
                  )}
                />
              )}

              {/* Step Node */}
              <div
                className={cn(
                  "relative z-10 h-8 w-8 rounded-full flex items-center justify-center shrink-0 border-2 transition-colors",
                  isCompleted &&
                    "bg-[#0E2E48] border-[#0E2E48] text-white",
                  isCurrent &&
                    "bg-[#104E78] border-[#104E78] text-white ring-4 ring-[#104E78]/20",
                  !isCompleted &&
                    !isCurrent &&
                    (isVisited
                      ? "bg-[#14405F]/15 border-[#14405F] text-white"
                      : "bg-white/[0.06] border-white/12 text-white")
                )}
              >
                {isCompleted ? (
                  <Check className="h-4 w-4 stroke-[2.5]" />
                ) : isCurrent ? (
                  <span className="h-2.5 w-2.5 rounded-full bg-white/[0.06] animate-pulse" />
                ) : (
                  <Clock className="h-3.5 w-3.5" />
                )}
              </div>

              {/* Stage Details */}
              <div className="flex-1 min-w-0 pt-0.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p
                    className={cn(
                      "text-sm font-bold",
                      isVisited ? "text-white" : "text-white"
                    )}
                  >
                    {stage}
                  </p>
                  {log?.timestamp && (
                    <span className="font-mono text-[11px] text-white">
                      {formatDateTime(log.timestamp)}
                    </span>
                  )}
                </div>

                {log?.remarks ? (
                  <p className="text-xs text-white mt-1 leading-relaxed">
                    {log.remarks}
                  </p>
                ) : (
                  <p className="text-xs text-white mt-0.5">
                    {isCurrent
                      ? "Currently in this stage"
                      : isCompleted
                        ? "Stage completed"
                        : "Pending"}
                  </p>
                )}
              </div>
            </motion.li>
          );
        })}
      </ol>
    </div>
  );
}
