type BookingStepProps = {
  stepNumber: string;
  title: string;
  description: string;
  children: React.ReactNode;
};

export function BookingStep({
  stepNumber,
  title,
  description,
  children,
}: BookingStepProps) {
  return (
    <section className="space-y-8">
      <div>
        <div className="mb-4 flex items-center gap-4">
          <span className="rounded-full bg-primary px-3 py-1 text-xs font-bold text-on-primary">
            {stepNumber}
          </span>
          <h2 className="text-xl font-bold uppercase tracking-[0.18em] text-on-surface">
            {title}
          </h2>
        </div>
        <p className="max-w-2xl text-base font-light text-on-surface-variant">{description}</p>
      </div>
      {children}
    </section>
  );
}

