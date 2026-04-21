import type { ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "ghost" | "quiet";
type ButtonSize = "sm" | "md" | "lg";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  block?: boolean;
};

export function buttonStyles(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  block = false
) {
  return cn(
    "inline-flex items-center justify-center gap-2 font-bold uppercase tracking-[0.18em]",
    "focus-visible:outline-none",
    variant === "primary" &&
      "gold-gradient text-on-primary shadow-ambient hover:scale-[0.98] active:scale-[0.97]",
    variant === "ghost" &&
      "ghost-border bg-white/80 text-primary hover:bg-primary/10",
    variant === "quiet" &&
      "bg-transparent text-on-surface-variant hover:text-primary",
    size === "sm" && "rounded-[8px] px-4 py-2 text-[11px]",
    size === "md" && "rounded-[8px] px-6 py-3 text-[11px]",
    size === "lg" && "rounded-[8px] px-8 py-4 text-xs",
    block && "w-full"
  );
}

export function Button({
  className,
  variant = "primary",
  size = "md",
  block = false,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(buttonStyles(variant, size, block), className)}
      {...props}
    />
  );
}
