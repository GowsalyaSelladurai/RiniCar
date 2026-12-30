import React, { useId } from "react";
import { cn } from "@shared/utils/cn";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightElement?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      helperText,
      error,
      leftIcon,
      rightElement,
      className,
      id,
      required,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const errorId = `${inputId}-error`;
    const helperId = `${inputId}-helper`;

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-normal text-white"
          >
            {label}
            {required && <span className="text-white ml-1">*</span>}
          </label>
        )}

        <div className="relative flex items-center">
          {leftIcon && (
            <span className="pointer-events-none absolute left-3.5 text-white">
              {leftIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            required={required}
            aria-invalid={Boolean(error)}
            aria-describedby={
              error ? errorId : helperText ? helperId : undefined
            }
            className={cn(
              "w-full min-w-0 h-11 rounded-xl bg-[#090E14]/84 backdrop-blur-md px-3.5 text-sm font-normal text-white placeholder:text-white/45 border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#104E78]/45",
              error
                ? "border-red-400/80 focus:border-red-400 focus:ring-red-400/25"
                : "border-white/25 hover:border-[#879EAF]/60 focus:border-[#104E78]",
              Boolean(leftIcon) && "pl-10",
              Boolean(rightElement) && "pr-11",
              "disabled:bg-white/10 disabled:text-white disabled:cursor-not-allowed",
              className
            )}
            {...props}
          />
          {rightElement && (
            <div className="absolute right-3 flex items-center">
              {rightElement}
            </div>
          )}
        </div>

        {error ? (
          <p id={errorId} className="text-xs font-medium text-white bg-red-900/60 border border-red-400/50 rounded-md px-2 py-0.5 inline-block">
            {error}
          </p>
        ) : (
          helperText && (
            <p id={helperId} className="text-xs font-normal text-white">
              {helperText}
            </p>
          )
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
