"use client";

import Link from "next/link";

import { pricingTiers } from "@/data/site";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";

import { ArrowDoodle } from "@/components/home/doodles";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { CameraIcon, CheckIcon } from "@/components/ui/icons";

export function PricingCards() {
  const sectionRef = useScrollReveal<HTMLElement>();
  const tier = pricingTiers[0];

  return (
    <section ref={sectionRef} id="pricing" className="relative overflow-hidden py-24 sm:py-32">
      <ArrowDoodle className="doodle-drift absolute left-1/2 top-16 hidden h-16 w-24 -translate-x-1/2 text-on-surface lg:block" />

      <Container className="relative z-10">
        <div
          className="reveal mx-auto max-w-3xl text-center"
          style={{ "--reveal-delay": "0ms" }}
        >
          <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-primary">Pricing</p>
          <h2 className="mt-4 text-4xl font-black tracking-tightest text-on-surface sm:text-5xl">
            One live tier.
            <br />
            Clear from the start.
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-base font-light leading-8 text-on-surface-variant sm:text-lg">
            We are keeping pricing simple while the rest of the service stack rolls out. No guesswork,
            no messy package maze, just one clean place to start.
          </p>
        </div>

        <div
          className="reveal mx-auto mt-14 max-w-3xl"
          style={{ "--reveal-delay": "80ms" }}
        >
          <article className="paper-panel relative overflow-hidden p-8 sm:p-12">
            <div className="absolute right-6 top-6 hidden sm:block">
              <span className="camera-pulse inline-flex h-14 w-14 items-center justify-center rounded-full bg-primary text-on-primary">
                <CameraIcon className="h-6 w-6" />
              </span>
            </div>

            <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
              <div>
                <span className="inline-flex rounded-full bg-primary-container px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-primary">
                  Live tier
                </span>
                <h3 className="mt-5 text-3xl font-black tracking-tightest text-on-surface sm:text-4xl">
                  {tier.name}
                </h3>
                <div className="price-reveal mt-4 flex items-end gap-2">
                  <span className="text-6xl font-black tracking-tightest text-on-surface">{tier.price}</span>
                  <span className="pb-2 text-sm font-medium uppercase tracking-[0.18em] text-on-surface-variant">
                    {tier.cadence}
                  </span>
                </div>
              </div>

              <div className="rounded-[1.6rem] bg-surface-container px-5 py-4 text-sm font-medium leading-7 text-on-surface">
                Best for agents, hosts, and property teams who need a polished listing shoot without waiting around.
              </div>
            </div>

            <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {tier.features.map((feature, index) => (
                <li
                  key={feature}
                  className="reveal rounded-[1.4rem] border border-outline-variant/80 bg-white/75 px-5 py-4 text-sm font-medium text-on-surface"
                  style={{ "--reveal-delay": `${140 + index * 45}ms`, "--check-delay": `${140 + index * 45 + 80}ms` }}
                >
                  <span className="flex items-center gap-3">
                    <CheckIcon className="check-icon h-4 w-4 shrink-0 text-primary" />
                    <span>{feature}</span>
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm font-light text-on-surface-variant">
                More media add-ons are coming soon, but the core booking flow is live right now.
              </p>
              <Link href="/booking" className={buttonStyles("primary", "lg")}>
                {tier.cta}
              </Link>
            </div>
          </article>
        </div>
      </Container>
    </section>
  );
}
