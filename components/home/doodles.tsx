import { cn } from "@/lib/utils";

type DoodleProps = {
  className?: string;
};

export function LoopDoodle({ className }: DoodleProps) {
  return (
    <svg
      viewBox="0 0 210 220"
      className={cn("fill-none stroke-current stroke-[2.4]", className)}
      aria-hidden="true"
    >
      <path
        d="M188 14c-28 8-55 28-65 53-16 39 30 69 55 42 24-26-10-67-46-53-36 13-57 67-58 100-1 34 28 59 58 36 33-26 20-79-24-61-28 12-50 44-54 79"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SparkDoodle({ className }: DoodleProps) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={cn("fill-none stroke-current stroke-[2.6]", className)}
      aria-hidden="true"
    >
      <path d="M60 8l11 30 30 11-30 11-11 30-11-30-30-11 30-11z" strokeLinejoin="round" />
    </svg>
  );
}

export function ArrowDoodle({ className }: DoodleProps) {
  return (
    <svg
      viewBox="0 0 120 80"
      className={cn("fill-none stroke-current stroke-[2.5]", className)}
      aria-hidden="true"
    >
      <path d="M13 59c15-2 31-9 42-23 8-10 11-23 12-36" strokeLinecap="round" />
      <path d="M50 13l17-13 13 17" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function BurstDoodle({ className }: DoodleProps) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={cn("fill-none stroke-current stroke-[2.4]", className)}
      aria-hidden="true"
    >
      <path d="M60 16v20M60 84v20M18 60h20M82 60h20M31 31l14 14M75 75l14 14M31 89l14-14M75 45l14-14" strokeLinecap="round" />
      <circle cx="60" cy="60" r="18" />
    </svg>
  );
}
