import React, { useId } from "react";
import { cn } from "@shared/utils/cn";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  helperText?: string;
  error?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, helperText, error, className, id, required, rows = 3, ...props }, ref) => {
    const generatedId = useId();
    const textareaId = id ?? generatedId;

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={textareaId}
            className="block text-sm font-normal text-white"
          >
            {label}
            {required && <span className="text-white ml-1">*</span>}
          </label>
        )}

        <textarea
          ref={ref}
          id={textareaId}
          rows={rows}
          required={required}
          aria-invalid={Boolean(error)}
          className={cn(
            "w-full rounded-xl bg-[#090E14]/84 backdrop-blur-md px-3.5 py-2.5 text-sm font-normal text-white placeholder:text-white/45 border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#104E78]/45 resize-y",
            error
              ? "border-red-400/80 focus:border-red-400 focus:ring-red-400/25"
              : "border-white/25 hover:border-[#879EAF]/60 focus:border-[#104E78]",
            "disabled:bg-white/10 disabled:text-white disabled:cursor-not-allowed",
            className
          )}
          {...props}
        />

        {error ? (
          <p className="text-xs font-medium text-white bg-red-900/60 border border-red-400/50 rounded-md px-2 py-0.5 inline-block">{error}</p>
        ) : (
          helperText && <p className="text-xs font-normal text-white">{helperText}</p>
        )}
      </div>
    );
  }
);

Textarea.displayName = "Textarea";
