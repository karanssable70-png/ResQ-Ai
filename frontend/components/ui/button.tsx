"use client";

import { ButtonHTMLAttributes } from "react";

type Variant = "default" | "outline" | "ghost" | "danger";

const variants: Record<Variant, string> = {
  default: "bg-accent text-slate-900 hover:brightness-110 border border-accent/80",
  outline: "border border-slate-600 bg-slate-900/60 hover:border-accent hover:text-accent",
  ghost: "border border-transparent bg-transparent hover:bg-slate-800/70",
  danger: "border border-red-400/40 bg-red-500/10 text-red-300 hover:bg-red-500/20",
};

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
};

export function Button({ variant = "default", className = "", ...props }: Props) {
  return (
    <button
      className={`rounded-xl px-4 py-2 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-accent/80 disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
