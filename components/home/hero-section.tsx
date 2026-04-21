"use client";

import { useState } from "react";
import Link from "next/link";

import { cn } from "@/lib/utils";

import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { ArrowRightIcon } from "@/components/ui/icons";

const VIDEO_SRC = "https://videos.pexels.com/video-files/17224631/17224631-uhd_2560_1440_30fps.mp4";

const propertyTypes = ["Residential", "Commercial", "Industrial"] as const;
const timingOptions = ["Today", "This Week", "Choose Date"] as const;

type PropertyType = (typeof propertyTypes)[number] | "";
type TimingOption = (typeof timingOptions)[number] | "";

export function HeroSection() {
  const [propertyType, setPropertyType] = useState<PropertyType>("");
  const [timing, setTiming] = useState<TimingOption>("");

  return (
    <section className="relative flex min-h-screen items-center overflow-hidden">

      {/* ── Video background ── */}
      <video
        autoPlay
        muted
        loop
        playsInline
        className="absolute inset-0 h-full w-full object-cover"
        src={VIDEO_SRC}
      />

      {/* ── Gradient overlay ── */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#020d14]/85 via-[#020d14]/55 to-[#020d14]/20" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#020d14]/60 via-transparent to-transparent" />

      {/* ── Content ── */}
      <Container className="relative z-10 py-32 lg:py-40">

        {/* Live ticker */}
        <div className="mb-10 flex items-center gap-5 border-b border-white/15 pb-5">
          <div className="flex shrink-0 items-center gap-2">
            <span className="camera-pulse inline-flex h-2 w-2 rounded-full bg-primary" />
            <span className="text-[10px] font-bold uppercase tracking-[0.32em] text-primary">
              Live
            </span>
          </div>
          <div className="flex items-center gap-4 overflow-hidden text-[10px] font-semibold uppercase tracking-[0.22em] text-white/55">
            <span>Cape Town</span>
            <span className="text-white/25">·</span>
            <span>3 Shooters Active</span>
            <span className="text-white/25">·</span>
            <span className="text-primary">Queue 65%</span>
            <span className="text-white/25">·</span>
            <span>Available Now</span>
          </div>
        </div>

        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[1fr_420px] lg:gap-20">

          {/* LEFT: headline + copy */}
          <div>
            <h1 className="mb-6 font-headline text-[3.5rem] font-bold leading-[0.9] tracking-[-0.03em] text-white sm:text-[5rem] md:text-[6rem] lg:text-[7.5rem]">
              shoot homes
              <br />
              so nice
              <br />
              they stop
              <br />
              the scroll
            </h1>

            <p className="max-w-md text-base font-light leading-8 text-white/65 sm:text-lg">
              Book fast, get cameras moving, and follow the job live
              from request to delivery.
            </p>
          </div>

          {/* RIGHT: entry card */}
          <div className="paper-panel p-7 sm:p-8">

            {/* Live status row */}
            <div className="mb-6 flex items-center gap-3 bg-surface-container-low px-4 py-3">
              <span className="camera-pulse inline-flex h-2 w-2 rounded-full bg-primary" />
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.25em] text-primary">Live Service · Cape Town</p>
                <p className="mt-0.5 text-[10px] font-semibold text-on-surface-variant">3 Shooters Out · Queue 65% · Available Now</p>
              </div>
            </div>

            <label className="block">
              <span className="mb-2 block text-[10px] font-bold uppercase tracking-[0.22em] text-on-surface-variant">
                Property Address
              </span>
              <input
                type="text"
                placeholder="123 Signature Ave, Cape Town"
                className="w-full border-0 border-b border-outline-variant bg-transparent py-3 text-base text-on-surface placeholder:text-on-surface-variant/30 focus:border-primary focus:outline-none"
              />
            </label>

            <div className="mt-6 grid grid-cols-2 gap-5">
              <div>
                <span className="mb-3 block text-[10px] font-bold uppercase tracking-[0.22em] text-on-surface-variant">
                  Type
                </span>
                <div className="flex flex-wrap gap-2">
                  {propertyTypes.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setPropertyType(propertyType === type ? "" : type)}
                      className={cn(
                        "rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] transition-colors",
                        propertyType === type
                          ? "bg-primary text-on-primary"
                          : "bg-surface-container-highest text-on-surface-variant hover:bg-surface-container-high"
                      )}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="mb-3 block text-[10px] font-bold uppercase tracking-[0.22em] text-on-surface-variant">
                  When?
                </span>
                <div className="flex flex-wrap gap-2">
                  {timingOptions.map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setTiming(timing === option ? "" : option)}
                      className={cn(
                        "rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] transition-colors",
                        timing === option
                          ? "bg-primary text-on-primary"
                          : "bg-surface-container-highest text-on-surface-variant hover:bg-surface-container-high"
                      )}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-7 flex flex-col gap-3">
              <Link href="/booking" className={buttonStyles("primary", "lg", true)}>
                Ready to Book
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <Link href="/tracking" className={buttonStyles("ghost", "lg", true)}>
                Track Our Shoots
              </Link>
            </div>

          </div>
        </div>
      </Container>
    </section>
  );
}
