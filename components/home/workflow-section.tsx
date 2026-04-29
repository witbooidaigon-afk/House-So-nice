"use client";

import Link from "next/link";

import { workflowItems } from "@/data/site";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";

import { ArrowDoodle, BurstDoodle } from "@/components/home/doodles";
import { Container } from "@/components/ui/container";
import { CalendarIcon, CameraIcon, DownloadIcon } from "@/components/ui/icons";

const icons = {
  calendar: CalendarIcon,
  camera: CameraIcon,
  download: DownloadIcon,
} as const;

const supportPoints = [
  "Live tracking after booking",
  "24-hour turnaround promise",
  "Premium listing-ready edits",
  "Built for busy agents",
  "Mobile-friendly request flow",
  "Clear next steps every time",
] as const;

export function WorkflowSection() {
  const sectionRef = useScrollReveal<HTMLElement>();

  return (
    <section ref={sectionRef} id="workflow" className="relative overflow-hidden py-24 sm:py-32">
      <BurstDoodle className="doodle-drift absolute right-[12%] top-20 hidden h-16 w-16 text-primary/70 lg:block" />
      <ArrowDoodle className="doodle-drift absolute left-12 top-32 hidden h-14 w-20 text-on-surface lg:block" />

      <Container className="relative z-10">
        <div
          className="reveal mx-auto max-w-3xl text-center"
          style={{ "--reveal-delay": "0ms" }}
        >
          <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-primary">How it works</p>
          <h2 className="mt-4 text-4xl font-black tracking-tightest text-on-surface sm:text-5xl md:text-6xl">
            Fast to book.
            <br />
            Easy to follow.
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-base font-light leading-8 text-on-surface-variant sm:text-lg">
            The flow is built like a service app, not a clunky admin form. You make the request,
            we move the cameras, and the tracker keeps the whole shoot visible.
          </p>
        </div>

        <div
          className="reveal relative mt-10 hidden md:block"
          style={{ "--reveal-delay": "40ms" }}
        >
          <div className="workflow-connector-line h-px bg-primary/25" />
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 md:mt-4 md:grid-cols-3">
          {workflowItems.map((item, index) => {
            const Icon = icons[item.icon];

            return (
              <article
                key={item.step}
                className="reveal paper-panel group p-8 transition-transform duration-300 hover:-translate-y-2"
                style={{ "--reveal-delay": `${80 + index * 120}ms` }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold uppercase tracking-[0.24em] text-primary">
                    {item.step}
                  </span>
                  <span
                    className={
                      item.icon === "camera"
                        ? "camera-pulse inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary text-on-primary"
                        : "inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary-container text-primary"
                    }
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                </div>
                <h3 className="mt-8 text-3xl font-bold tracking-tight text-on-surface">{item.title}</h3>
                <p className="mt-4 text-base font-light leading-7 text-on-surface-variant">
                  {item.description}
                </p>
                <div className="mt-8 inline-flex rounded-full bg-surface-container px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">
                  {index === 0 ? "Start in under 2 minutes" : index === 1 ? "Camera team updates live" : "Receive polished delivery fast"}
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {supportPoints.map((point, index) => (
            <div
              key={point}
              className="reveal border border-outline-variant/80 bg-white/70 px-4 py-5 text-center text-sm font-medium leading-6 text-on-surface"
              style={{ "--reveal-delay": `${index * 55}ms` }}
            >
              {point}
            </div>
          ))}
        </div>

        <div
          className="reveal mt-12 text-center"
          style={{ "--reveal-delay": "320ms" }}
        >
          <Link
            href="/how-it-works"
            className="inline-flex rounded-full border border-outline-variant bg-white px-6 py-3 text-[11px] font-bold uppercase tracking-[0.24em] text-primary hover:border-primary"
          >
            Read The Full Process
          </Link>
        </div>
      </Container>
    </section>
  );
}
