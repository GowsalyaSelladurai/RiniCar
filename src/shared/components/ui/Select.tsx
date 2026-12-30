import React, { useId } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@shared/utils/cn";

export interface SelectOption {
  label: string;
  value: string;
  disabled?: boolean;
}

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  helperText?: string;
  error?: string;
  options: SelectOption[];
  placeholder?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      label,
      helperText,
      error,
      options,
      placeholder,
      className,
      id,
      required,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const selectId = id ?? generatedId;

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={selectId}
            className="block text-sm font-normal text-white"
          >
            {label}
            {required && <span className="text-white ml-1">*</span>}
          </label>
        )}

        <div className="relative">
          <select
            ref={ref}
            id={selectId}
            required={required}
            aria-invalid={Boolean(error)}
            className={cn(
              "w-full h-11 appearance-none rounded-xl bg-[#090E14]/84 backdrop-blur-md pl-3.5 pr-10 text-sm font-normal text-white border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#104E78]/45 cursor-pointer",
              error
                ? "border-red-400/80 focus:border-red-400 focus:ring-red-400/25"
                : "border-white/25 hover:border-[#879EAF]/60 focus:border-[#104E78]",
              "disabled:bg-white/10 disabled:text-white disabled:cursor-not-allowed",
              className
            )}
            {...props}
          >
            {placeholder && (
              <option value="" disabled className="bg-[#0E2E48] text-white">
                {placeholder}
              </option>
            )}
            {options.map((opt) => (
              <option
                key={opt.value}
                value={opt.value}
                disabled={opt.disabled}
                className="bg-[#0E2E48] text-white"
              >
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white" />
        </div>

        {error ? (
          <p className="text-xs font-medium text-white bg-red-900/60 border border-red-400/50 rounded-md px-2 py-0.5 inline-block">{error}</p>
        ) : (
          helperText && <p className="text-xs font-normal text-white">{helperText}</p>
        )}
      </div>
    );
  }
);

Select.displayName = "Select";
