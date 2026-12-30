import React, { useId } from "react";
import { Check } from "lucide-react";
import { cn } from "@shared/utils/cn";

export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: React.ReactNode;
  description?: string;
  error?: string;
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, description, error, className, id, checked, ...props }, ref) => {
    const generatedId = useId();
    const checkboxId = id ?? generatedId;

    return (
      <div className="space-y-1">
        <label
          htmlFor={checkboxId}
          className={cn(
            "inline-flex items-start gap-3 cursor-pointer select-none group",
            props.disabled && "opacity-60 cursor-not-allowed",
            className
          )}
        >
          <div className="relative flex items-center justify-center mt-0.5">
            <input
              ref={ref}
              id={checkboxId}
              type="checkbox"
              checked={checked}
              className="peer sr-only"
              {...props}
            />
            <div
              className={cn(
                "h-5 w-5 rounded-md border flex items-center justify-center transition-all duration-150",
                "peer-focus-visible:ring-2 peer-focus-visible:ring-[#104E78] peer-focus-visible:ring-offset-2",
                "peer-checked:bg-[#104E78] peer-checked:border-[#104E78] peer-checked:[&>svg]:opacity-100",
                error
                  ? "border-red-400 bg-red-500/10"
                  : "border-[#879EAF]/60 bg-[#090E14]/75 group-hover:border-white/70"
              )}
            >
              <Check className="h-3.5 w-3.5 text-white opacity-0 transition-opacity stroke-[2.5]" />
            </div>
          </div>
          <div className="text-sm leading-snug">
            <span className="font-medium text-white">{label}</span>
            {description && (
              <p className="text-xs text-white mt-0.5">{description}</p>
            )}
          </div>
        </label>
        {error && <p className="text-xs font-medium text-white">{error}</p>}
      </div>
    );
  }
);

Checkbox.displayName = "Checkbox";
