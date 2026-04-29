"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

import { portfolioItems } from "@/data/site";

import { Container } from "@/components/ui/container";
import { ArrowLeftIcon, ArrowRightIcon, CameraIcon } from "@/components/ui/icons";

const previewCount = 4;
const rotations = ["-4deg", "2deg", "-1deg", "5deg"] as const;

export function PortfolioGrid() {
  const [offset, setOffset] = useState(0);

  const visibleItems = Array.from({ length: previewCount }, (_, index) => {
    return portfolioItems[(offset + index) % portfolioItems.length];
  });

  const goNext = () => setOffset((current) => (current + 1) % portfolioItems.length);
  const goPrev = () => setOffset((current) => (current - 1 + portfolioItems.length) % portfolioItems.length);

  return (
    <section id="portfolio" className="py-24 sm:py-32">
      <Container>
        <div className="mb-12 flex flex-col gap-6 sm:mb-16 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-primary">Selected work</p>
            <h2 className="mt-4 text-4xl font-black tracking-tightest text-on-surface sm:text-5xl">
              Camera-ready visuals for listings that need attention now.
            </h2>
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              aria-label="Previous portfolio image"
              className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-outline-variant bg-white text-on-surface transition-all duration-200 hover:scale-105 hover:border-primary hover:text-primary active:scale-95"
              onClick={goPrev}
            >
              <ArrowLeftIcon className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next portfolio image"
              className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-outline-variant bg-white text-on-surface transition-all duration-200 hover:scale-105 hover:border-primary hover:text-primary active:scale-95"
              onClick={goNext}
            >
              <ArrowRightIcon className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {visibleItems.map((item, index) => (
            <div
              key={`${offset}-${index}`}
              className="portfolio-item-enter"
              style={{ animationDelay: `${index * 65}ms`, transform: `rotate(${rotations[index]})` }}
            >
              <article className={index % 2 === 0 ? "float-card" : "float-card-delayed"}>
                <div className="paper-panel p-3 transition-transform duration-300 hover:-translate-y-2">
                  <div className="relative aspect-[3/4] overflow-hidden">
                    <Image
                      src={item.image}
                      alt={item.alt}
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    />
                    <div className="absolute inset-x-4 top-4 flex items-center justify-between">
                      <span className="rounded-full bg-white/90 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.18em] text-primary">
                        {index === 0 ? "Exterior" : index === 1 ? "Interior" : index === 2 ? "Lifestyle" : "Detail"}
                      </span>
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/88 text-primary">
                        <CameraIcon className="h-5 w-5" />
                      </span>
                    </div>
                  </div>
                  <div className="px-2 pb-2 pt-5">
                    <h3 className="text-xl font-bold text-on-surface">{item.title}</h3>
                    <p className="mt-1 text-sm font-light text-on-surface-variant">{item.location}</p>
                  </div>
                </div>
              </article>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link
            href="/portfolio"
            className="inline-flex rounded-full border border-outline-variant bg-white px-6 py-3 text-[11px] font-bold uppercase tracking-[0.24em] text-primary hover:border-primary"
          >
            View Full Portfolio
          </Link>
        </div>
      </Container>
    </section>
  );
}
