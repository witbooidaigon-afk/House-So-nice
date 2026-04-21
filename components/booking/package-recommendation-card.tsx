import { bookingAddOns } from "@/data/site";

import { cn } from "@/lib/utils";

type PackageRecommendationCardProps = {
  propertyType: string;
  bookingTiming: string;
  urgency: string;
  area: string;
  startingPrice: string;
  turnaroundLabel: string;
  selectedAddOns: string[];
  className?: string;
};

export function PackageRecommendationCard({
  propertyType,
  bookingTiming,
  urgency,
  area,
  startingPrice,
  turnaroundLabel,
  selectedAddOns,
  className,
}: PackageRecommendationCardProps) {
  const timingNote =
    bookingTiming === "ASAP"
      ? "Fastest available review and dispatch priority."
      : bookingTiming === "Choose Date"
        ? "Final scheduling is confirmed once your preferred date is reviewed."
        : "Timing stays flexible while we match capacity against your request.";

  const urgencyNote =
    urgency === "Rush 24h"
      ? "Urgent handling flagged for the team."
      : urgency === "Priority"
        ? "Priority queue review applied."
        : "Standard dispatch review applied.";

  return (
    <aside className={cn("ghost-border bg-surface-container p-6 shadow-ambient", className)}>
      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">
        Recommended service
      </p>
      <h3 className="mt-4 text-3xl font-bold tracking-display text-on-surface">
        Real Estate Photography
      </h3>
      <p className="mt-3 text-sm font-light leading-6 text-on-surface-variant">
        Based on your current booking intent, this is the best fit for the property and turnaround
        you are asking for.
      </p>

      <div className="mt-6 grid grid-cols-2 gap-4">
        <div className="rounded-[8px] bg-surface-container-low p-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">
            Starting price
          </p>
          <p className="mt-2 text-3xl font-bold text-on-surface">{startingPrice}</p>
        </div>
        <div className="rounded-[8px] bg-surface-container-low p-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">
            Turnaround
          </p>
          <p className="mt-2 text-sm font-bold uppercase tracking-[0.14em] text-primary">
            {turnaroundLabel}
          </p>
        </div>
      </div>

      <div className="mt-6 space-y-3 text-sm font-light text-on-surface-variant">
        <p>
          <span className="font-bold uppercase tracking-[0.14em] text-on-surface">Property type:</span>{" "}
          {propertyType}
        </p>
        <p>
          <span className="font-bold uppercase tracking-[0.14em] text-on-surface">Area:</span>{" "}
          {area || "To be confirmed"}
        </p>
        <p>
          <span className="font-bold uppercase tracking-[0.14em] text-on-surface">Timing:</span>{" "}
          {bookingTiming}
        </p>
      </div>

      <div className="mt-6 space-y-2 rounded-[8px] bg-surface-container-low p-4">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">Service fit notes</p>
        <p className="text-sm font-light text-on-surface-variant">{timingNote}</p>
        <p className="text-sm font-light text-on-surface-variant">{urgencyNote}</p>
      </div>

      <div className="mt-6">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">
          Available add-ons
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {bookingAddOns.map((addOn) => (
            <span
              key={addOn}
              className={
                selectedAddOns.includes(addOn)
                  ? "rounded-full bg-primary px-4 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-on-primary"
                  : "rounded-full bg-surface-container-highest px-4 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-on-surface-variant"
              }
            >
              {addOn}
            </span>
          ))}
        </div>
      </div>
    </aside>
  );
}

