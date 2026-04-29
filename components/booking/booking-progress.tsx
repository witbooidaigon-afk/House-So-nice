import { bookingSteps } from "@/components/booking/types";

type BookingProgressProps = {
  currentStep: number;
  onJump: (step: number) => void;
};

export function BookingProgress({ currentStep, onJump }: BookingProgressProps) {
  const progress = ((currentStep + 1) / bookingSteps.length) * 100;

  return (
    <div className="mb-12">
      <div className="mb-4 flex justify-between gap-4">
        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">
          Step {String(currentStep + 1).padStart(2, "0")} of {String(bookingSteps.length).padStart(2, "0")}
        </span>
        <span className="text-[10px] font-light uppercase tracking-[0.2em] text-on-surface-variant">
          {bookingSteps[currentStep].title}
        </span>
      </div>
      <div className="h-[2px] overflow-hidden bg-surface-container-highest">
        <div className="h-full bg-primary transition-all duration-500" style={{ width: `${progress}%` }} />
      </div>
      <div className="mt-5 hidden grid-cols-6 gap-3 lg:grid">
        {bookingSteps.map((step, index) => (
          <button
            key={step.short}
            type="button"
            onClick={() => index <= currentStep && onJump(index)}
            className={
              index === currentStep
                ? "rounded-[1rem] bg-primary px-3 py-3 text-left text-xs font-bold uppercase tracking-[0.18em] text-on-primary"
                : index < currentStep
                  ? "rounded-[1rem] bg-surface-container-highest px-3 py-3 text-left text-xs font-bold uppercase tracking-[0.18em] text-on-surface"
                  : "rounded-[1rem] bg-surface-container-low px-3 py-3 text-left text-xs font-bold uppercase tracking-[0.18em] text-on-surface-variant/60"
            }
          >
            <span className="block">{step.short}</span>
            <span className="mt-2 block text-[10px]">{step.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

