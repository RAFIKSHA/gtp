import React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?:
    | "default"
    | "blue"
    | "purple"
    | "magenta"
    | "orange"
    | "success"
    | "warning"
    | "destructive"
    | "outline";
  size?: "sm" | "md";
}

export function Badge({
  className,
  variant = "default",
  size = "md",
  ...props
}: BadgeProps) {
  const baseStyles =
    "inline-flex items-center font-medium rounded-full transition-colors select-none";

  const sizeStyles = {
    sm: "text-[10px] px-2 py-0.5 gap-1",
    md: "text-xs px-2.5 py-1 gap-1.5",
  };

  const variantStyles = {
    default:
      "bg-slate-100 text-slate-700 border border-slate-200",
    blue:
      "bg-blue-50 text-blue-700 border border-blue-200",
    purple:
      "bg-purple-50 text-[#7C3AED] border border-purple-200",
    magenta:
      "bg-fuchsia-50 text-fuchsia-700 border border-fuchsia-200",
    orange:
      "bg-orange-50 text-orange-700 border border-orange-200",
    success:
      "bg-emerald-50 text-emerald-700 border border-emerald-200",
    warning:
      "bg-amber-50 text-amber-700 border border-amber-200",
    destructive:
      "bg-rose-50 text-rose-700 border border-rose-200",
    outline:
      "bg-transparent text-[var(--text-secondary)] border border-[var(--border-strong)]",
  };

  return (
    <span
      className={cn(baseStyles, sizeStyles[size], variantStyles[variant], className)}
      {...props}
    />
  );
}

