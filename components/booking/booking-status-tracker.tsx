import { cn } from "@/lib/utils";

type BookingStatusTrackerProps = {
  statuses: readonly string[];
  currentIndex: number;
  title?: string;
  description?: string;
  className?: string;
};

export function BookingStatusTracker({
  statuses,
  currentIndex,
  title,
  description,
  className,
}: BookingStatusTrackerProps) {
  return (
    <section className={cn("ghost-border bg-surface-container p-6 sm:p-8", className)}>
      {title ? (
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">{title}</p>
      ) : null}
      {description ? (
        <p className="mt-3 max-w-3xl text-base font-light text-on-surface-variant">{description}</p>
      ) : null}
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {statuses.map((status, index) => {
          const isComplete = index < currentIndex;
          const isCurrent = index === currentIndex;

          return (
            <div
              key={status}
              className={cn(
                "rounded-[8px] p-4",
                isCurrent && "border border-primary bg-primary/10",
                isComplete && "bg-surface-container-high",
                !isComplete && !isCurrent && "bg-surface-container-low"
              )}
            >
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    "inline-flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-bold uppercase",
                    isCurrent && "bg-primary text-on-primary",
                    isComplete && !isCurrent && "bg-surface-container-highest text-primary",
                    !isComplete && !isCurrent && "bg-surface-container-highest text-on-surface-variant"
                  )}
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <p
                    className={cn(
                      "text-[10px] font-bold uppercase tracking-[0.2em]",
                      isCurrent ? "text-primary" : isComplete ? "text-on-surface" : "text-on-surface-variant"
                    )}
                  >
                    {isCurrent ? "Current" : isComplete ? "Completed" : "Upcoming"}
                  </p>
                  <p className="mt-1 text-sm font-light text-on-surface">{status}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
