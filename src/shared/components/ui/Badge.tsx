import React from "react";
import { cn } from "@shared/utils/cn";

export type BadgeVariant =
  | "default"
  | "navy"
  | "silver"
  | "success"
  | "warning"
  | "danger"
  | "info";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  dot?: boolean;
  size?: "sm" | "md";
}

const variantClasses: Record<BadgeVariant, string> = {
  default: "bg-[#0E2E48]/85 backdrop-blur-md text-white border-white/25",
  navy: "bg-[#0E2E48]/95 backdrop-blur-md text-white border-[#879EAF]/45",
  silver: "bg-[#14405F]/90 backdrop-blur-md text-white border-[#879EAF]/45",
  success: "bg-emerald-900/85 backdrop-blur-md text-white border-emerald-400/45",
  warning: "bg-amber-900/85 backdrop-blur-md text-white border-amber-400/45",
  danger: "bg-red-900/85 backdrop-blur-md text-white border-red-400/45",
  info: "bg-[#104E78]/90 backdrop-blur-md text-white border-sky-400/45",
};

const dotClasses: Record<BadgeVariant, string> = {
  default: "bg-white",
  navy: "bg-[#879EAF]",
  silver: "bg-white",
  success: "bg-emerald-400",
  warning: "bg-amber-400",
  danger: "bg-red-400",
  info: "bg-sky-400",
};

export function Badge({
  variant = "default",
  dot = false,
  size = "md",
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-semibold whitespace-nowrap",
        size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs",
        variantClasses[variant],
        className
      )}
      {...props}
    >
      {dot && (
        <span
          className={cn("h-1.5 w-1.5 rounded-full shrink-0", dotClasses[variant])}
        />
      )}
      {children}
    </span>
  );
}
