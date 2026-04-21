import type { ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

type ChipProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  active?: boolean;
};

export function Chip({ active = false, className, ...props }: ChipProps) {
  return (
    <button
      type="button"
      className={cn(
        "rounded-full px-5 py-2 text-[11px] font-bold uppercase tracking-[0.18em]",
        active
          ? "bg-primary text-on-primary"
          : "bg-surface-container-highest text-on-surface-variant hover:bg-surface-container-high",
        className
      )}
      {...props}
    />
  );
}

