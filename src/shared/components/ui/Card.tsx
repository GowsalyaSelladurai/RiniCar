import React from "react";
import { cn } from "@shared/utils/cn";

export type CardVariant = "default" | "elevated" | "navy" | "metallic";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  padding?: "none" | "sm" | "md" | "lg";
}

const variantClasses: Record<CardVariant, string> = {
  default:
    "bg-[#0B1118]/74 backdrop-blur-xl text-white border border-[#879EAF]/25 shadow-xl shadow-black/35",
  elevated:
    "bg-[#0B1118]/82 backdrop-blur-xl text-white border border-[#879EAF]/32 shadow-2xl shadow-black/45",
  navy: "bg-[#0E2E48]/78 backdrop-blur-xl text-white border border-[#879EAF]/38 shadow-2xl shadow-black/40",
  metallic:
    "bg-[#0B1118]/76 backdrop-blur-xl text-white border border-[#879EAF]/35 shadow-2xl shadow-black/40",
};

const paddingClasses: Record<NonNullable<CardProps["padding"]>, string> = {
  none: "",
  sm: "p-4",
  md: "p-6",
  lg: "p-7 sm:p-8",
};

export function Card({
  variant = "default",
  padding = "md",
  className,
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl transition-shadow duration-200",
        variantClasses[variant],
        paddingClasses[padding],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("space-y-1.5 mb-4", className)} {...props} />;
}

export function CardTitle({
  className,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn(
        "text-lg font-bold tracking-tight leading-snug text-white break-words",
        className
      )}
      {...props}
    />
  );
}

export function CardDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn("text-sm font-normal text-white leading-relaxed", className)}
      {...props}
    />
  );
}

export function CardContent({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("", className)} {...props} />;
}

export function CardFooter({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "mt-5 pt-4 border-t border-white/12 flex items-center justify-between gap-3",
        className
      )}
      {...props}
    />
  );
}
