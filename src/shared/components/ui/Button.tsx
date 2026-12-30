"use client";

import React from "react";
import { motion, useReducedMotion, type HTMLMotionProps } from "framer-motion";
import { Loader2 } from "lucide-react";
import { cn } from "@shared/utils/cn";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "accent"
  | "outline"
  | "ghost"
  | "danger";

export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps
  extends Omit<HTMLMotionProps<"button">, "children"> {
  children: React.ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-[#104E78]/95 backdrop-blur-md text-white hover:bg-[#14405F] shadow-md shadow-black/25 border border-[#879EAF]/40",
  secondary:
    "bg-[#14405F]/95 backdrop-blur-md text-white hover:bg-[#104E78] shadow-md shadow-black/25 border border-white/20",
  accent:
    "bg-[#0E2E48]/95 backdrop-blur-md text-white hover:bg-[#104E78] shadow-md shadow-black/30 border border-[#879EAF]/40",
  outline:
    "bg-[#0B1118]/70 backdrop-blur-md text-white border border-white/30 hover:border-[#879EAF]/70 hover:bg-[#14405F]/80",
  ghost:
    "bg-transparent text-white hover:bg-white/12 border border-transparent",
  danger:
    "bg-red-700/90 backdrop-blur-md text-white hover:bg-red-700 shadow-md shadow-red-950/40 border border-red-400/40",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-xs gap-1.5 rounded-lg",
  md: "h-11 px-5 text-sm gap-2 rounded-xl",
  lg: "h-12 px-6 text-base gap-2.5 rounded-xl",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = "primary",
      size = "md",
      isLoading = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      disabled,
      className,
      type = "button",
      ...props
    },
    ref
  ) => {
    const prefersReduced = useReducedMotion();
    const isDisabled = disabled || isLoading;

    return (
      <motion.button
        ref={ref}
        type={type}
        disabled={isDisabled}
        whileTap={
          prefersReduced || isDisabled ? undefined : { scale: 0.98 }
        }
        className={cn(
          "inline-flex items-center justify-center font-semibold tracking-tight transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#104E78] focus-visible:ring-offset-2 disabled:opacity-55 disabled:pointer-events-none cursor-pointer select-none",
          variantStyles[variant],
          sizeStyles[size],
          fullWidth && "w-full",
          className
        )}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin shrink-0" />
        ) : (
          leftIcon && <span className="shrink-0">{leftIcon}</span>
        )}
        <span>{children}</span>
        {!isLoading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
      </motion.button>
    );
  }
);

Button.displayName = "Button";
