import type { BookingFormData } from "@/components/booking/types";

type BookingSummaryProps = {
  form: BookingFormData;
  startingPrice: string;
  turnaroundLabel: string;
};

function SummaryItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-[8px] bg-surface-container-low p-4">
      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">
        {label}
      </p>
      <p className="mt-2 text-sm font-light text-on-surface">{value || "Not provided"}</p>
    </div>
  );
}

export function BookingSummary({
  form,
  startingPrice,
  turnaroundLabel,
}: BookingSummaryProps) {
  return (
    <section className="space-y-6">
      <div className="ghost-border bg-surface-container p-6 sm:p-8">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">
              Booking summary
            </p>
            <h3 className="mt-3 text-3xl font-bold tracking-display text-on-surface">
              Review everything before you confirm.
            </h3>
          </div>
          <div className="rounded-[8px] bg-primary px-5 py-4 text-on-primary">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em]">Starting price</p>
            <p className="mt-2 text-3xl font-bold">{startingPrice}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          <SummaryItem label="Selected package" value="Real Estate Photography" />
          <SummaryItem label="Property address" value={form.propertyAddress} />
          <SummaryItem label="Area" value={form.propertyArea} />
          <SummaryItem label="Property type" value={form.propertyType} />
          <SummaryItem label="Booking timing" value={form.bookingTiming} />
          <SummaryItem label="Urgency" value={form.urgency} />
          <SummaryItem label="Turnaround expectation" value={turnaroundLabel} />
          <SummaryItem
            label="Property details"
            value={`${form.bedrooms} bed / ${form.bathrooms} bath / ${form.squareFootage}`}
          />
          <SummaryItem label="Readiness" value={form.occupancy} />
          <SummaryItem label="Preferred date" value={form.preferredDate || "Flexible based on timing request"} />
          <SummaryItem label="Preferred window" value={form.preferredWindow} />
          <SummaryItem label="On-site contact" value={form.onsiteContact} />
          <SummaryItem label="Special instructions" value={form.requirements || "No special instructions added"} />
          <SummaryItem label="Preferred contact method" value={form.preferredContactMethod} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <SummaryItem
          label="Access and security"
          value={[form.accessNotes, form.securityInstructions].filter(Boolean).join(" / ") || "No access notes added"}
        />
        <SummaryItem
          label="Priority spaces"
          value={[form.priorityRooms, form.areasToAvoid].filter(Boolean).join(" / ") || "No room preferences added"}
        />
        <SummaryItem
          label="Add-ons"
          value={form.addOns.length ? form.addOns.join(", ") : "No add-ons selected"}
        />
        <SummaryItem
          label="Recipients"
          value={
            [form.clientName || form.onsiteContact, form.additionalRecipients]
              .filter(Boolean)
              .join(" / ") || "Primary contact only"
          }
        />
      </div>
    </section>
  );
}
