import { HTMLAttributes } from "react";

type Variant = "default" | "critical" | "high" | "medium" | "low";

const variantClass: Record<Variant, string> = {
  default: "border-slate-600 text-slate-300",
  critical: "border-red-400/50 text-red-300 bg-red-500/10",
  high: "border-orange-400/50 text-orange-300 bg-orange-500/10",
  medium: "border-yellow-400/50 text-yellow-300 bg-yellow-500/10",
  low: "border-emerald-400/50 text-emerald-300 bg-emerald-500/10",
};

export function Badge({
  className = "",
  children,
  variant = "default",
  ...props
}: HTMLAttributes<HTMLSpanElement> & { variant?: Variant }) {
  return (
    <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs ${variantClass[variant]} ${className}`} {...props}>
      {children}
    </span>
  );
}
