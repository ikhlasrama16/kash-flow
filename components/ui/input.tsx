import * as React from "react";
import { cn } from "@/lib/utils";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-10 w-full rounded-xl border border-[var(--app-line)] bg-[var(--app-icon)] px-3.5 py-2 text-sm text-[var(--foreground)] placeholder:text-[var(--app-muted)] transition-colors focus-visible:outline-none focus-visible:border-[var(--app-blue)] focus-visible:ring-2 focus-visible:ring-[var(--app-blue)]/20 disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";
