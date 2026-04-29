"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";

import { serviceCards } from "@/data/site";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";
import { cn } from "@/lib/utils";

import { LoopDoodle, SparkDoodle } from "@/components/home/doodles";
import { Container } from "@/components/ui/container";
import { CameraIcon, CloseIcon } from "@/components/ui/icons";

type ServiceCard = (typeof serviceCards)[number];

const CLOSE_DURATION = 220;

export function CapabilitySection() {
  const sectionRef = useScrollReveal<HTMLElement>();
  const [activeService, setActiveService] = useState<ServiceCard | null>(null);
  const [isClosing, setIsClosing] = useState(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const closeModal = useCallback(() => {
    setIsClosing(true);
  }, []);

  useEffect(() => {
    if (!isClosing) return;
    closeTimerRef.current = setTimeout(() => {
      setActiveService(null);
      setIsClosing(false);
    }, CLOSE_DURATION);
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, [isClosing]);

  useEffect(() => {
    if (!activeService) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeModal();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeService, closeModal]);

  const isOpen = Boolean(activeService);

  return (
    <>
      <section ref={sectionRef} className="relative overflow-hidden py-24 sm:py-32">
        <LoopDoodle className="doodle-drift absolute -left-8 bottom-10 hidden h-44 w-44 text-on-surface lg:block" />
        <SparkDoodle className="doodle-drift absolute right-[10%] top-24 hidden h-14 w-14 text-primary/70 lg:block" />

        <Container className="relative z-10">
          <div
            className="reveal mx-auto max-w-3xl text-center"
            style={{ "--reveal-delay": "0ms" }}
          >
            <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-primary">Our capabilities</p>
            <h2 className="mt-4 text-4xl font-black tracking-tightest text-on-surface sm:text-5xl">
              What we can shoot now, and what is landing next.
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-base font-light leading-8 text-on-surface-variant sm:text-lg">
              The live service is real estate photography. Drone media and cinematic tours are
              already in the roadmap, so the site stays ready for those expansions.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {serviceCards.map((card, index) => {
              const isLive = card.label === "Live";
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => setActiveService(card)}
                  className={cn(
                    "reveal paper-panel overflow-hidden text-left",
                    isLive
                      ? "group transition-transform duration-300 hover:-translate-y-2"
                      : "opacity-75 saturate-50"
                  )}
                  style={{ "--reveal-delay": `${80 + index * 120}ms` }}
                >
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <Image
                      src={card.image}
                      alt={card.title}
                      fill
                      className={cn(
                        "object-cover",
                        isLive
                          ? "transition-transform duration-700 group-hover:scale-105"
                          : "grayscale opacity-70"
                      )}
                      sizes="(max-width: 1024px) 100vw, 33vw"
                    />
                    <div className={cn(
                      "absolute inset-0 bg-gradient-to-t from-[#04111c]/50 via-transparent to-transparent",
                      !isLive && "from-[#1a1a1a]/60"
                    )} />
                    <div className="absolute left-5 right-5 top-5 flex items-start justify-between">
                      <span
                        className={
                          isLive
                            ? "rounded-full bg-primary px-3 py-2 text-[10px] font-bold uppercase tracking-[0.18em] text-on-primary"
                            : "rounded-full border border-white/40 bg-white/60 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.18em] text-on-surface/60"
                        }
                      >
                        {card.label}
                      </span>
                      <span className={cn(
                        "inline-flex h-11 w-11 items-center justify-center rounded-full",
                        isLive
                          ? "camera-pulse bg-white text-primary"
                          : "bg-white/50 text-on-surface/40"
                      )}>
                        <CameraIcon className="h-5 w-5" />
                      </span>
                    </div>
                  </div>
                  <div className="p-6 sm:p-7">
                    <h3 className={cn(
                      "text-2xl font-bold tracking-tight",
                      isLive ? "text-on-surface" : "text-on-surface/60"
                    )}>
                      {card.title}
                    </h3>
                    <p className="mt-3 text-base font-light leading-7 text-on-surface-variant/70">
                      {card.description}
                    </p>
                    <div className={cn(
                      "mt-6 inline-flex rounded-full px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em]",
                      isLive
                        ? "hint-pulse bg-surface-container text-on-surface-variant"
                        : "bg-surface-container-low text-on-surface-variant/50"
                    )}>
                      {isLive ? "Tap to preview service details" : "In development"}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </Container>
      </section>

      {(isOpen || isClosing) ? (
        <div
          className={`fixed inset-0 z-[70] flex items-center justify-center px-4 py-8 backdrop-blur-md ${isClosing ? "backdrop-close" : "backdrop-open"} bg-[#04111c]/35`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="service-dialog-title"
          onClick={closeModal}
        >
          <div
            className={`paper-panel relative w-full max-w-4xl overflow-hidden rounded-[2rem] ${isClosing ? "modal-close" : "modal-open"}`}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="absolute right-5 top-5 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full border border-outline-variant bg-white text-on-surface hover:text-primary"
              aria-label="Close service details"
              onClick={closeModal}
            >
              <CloseIcon className="h-4 w-4" />
            </button>

            {activeService && (
              <div className="grid grid-cols-1 md:grid-cols-[1.1fr_0.9fr]">
                <div className="relative min-h-[280px]">
                  <Image
                    src={activeService.image}
                    alt={activeService.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 60vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#04111c]/55 via-transparent to-transparent" />
                  <div className="absolute bottom-0 left-0 p-8">
                    <span
                      className={
                        activeService.label === "Live"
                          ? "rounded-full bg-primary px-3 py-2 text-[10px] font-bold uppercase tracking-[0.18em] text-on-primary"
                          : "rounded-full bg-white/88 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.18em] text-primary"
                      }
                    >
                      {activeService.availability}
                    </span>
                    <h3 id="service-dialog-title" className="mt-4 text-4xl font-black tracking-tightest text-white">
                      {activeService.title}
                    </h3>
                  </div>
                </div>

                <div className="p-8 sm:p-10">
                  <p className="text-base font-light leading-8 text-on-surface-variant">
                    {activeService.detail}
                  </p>
                  <ul className="mt-8 space-y-4">
                    {activeService.bullets.map((bullet, bulletIndex) => (
                      <li
                        key={bullet}
                        className="modal-item-enter border border-outline-variant/80 bg-white/75 px-5 py-4 text-sm font-medium leading-7 text-on-surface"
                        style={{ "--modal-item-delay": `${bulletIndex * 60 + 120}ms` }}
                      >
                        {bullet}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}
