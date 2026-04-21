import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  title: string;
  description?: string;
  eyebrow?: string;
  align?: "left" | "center";
  watermark?: string;
  className?: string;
};

export function SectionHeading({
  title,
  description,
  eyebrow,
  align = "left",
  watermark,
  className,
}: SectionHeadingProps) {
  const centered = align === "center";

  return (
    <div
      className={cn(
        "flex flex-col gap-4 md:flex-row md:items-end md:justify-between",
        centered && "items-center text-center md:flex-col md:items-center",
        className
      )}
    >
      <div>
        {eyebrow ? (
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.3em] text-primary">
            {eyebrow}
          </p>
        ) : null}
        <h2 className="text-4xl font-black tracking-display text-on-surface md:text-6xl">
          {title}
        </h2>
        {description ? (
          <p
            className={cn(
              "mt-3 max-w-xl text-base font-light text-on-surface-variant md:text-lg",
              centered && "mx-auto"
            )}
          >
            {description}
          </p>
        ) : null}
      </div>
      {watermark ? (
        <span className="hidden text-7xl font-black tracking-display text-primary/10 md:block">
          {watermark}
        </span>
      ) : null}
    </div>
  );
}

