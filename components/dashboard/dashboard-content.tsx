import Image from "next/image";
import Link from "next/link";

import { activeShoots, brandName, imageLibrary, pastDeliveries } from "@/data/site";

import { buttonStyles } from "@/components/ui/button";
import { LocationIcon, EditIcon, ShutterIcon, ZoomIcon } from "@/components/ui/icons";

export function DashboardContent() {
  return (
    <div className="max-w-6xl">
      <header className="mb-12 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-4xl font-black tracking-display text-on-surface md:text-6xl">
            Track our shoots.
          </h1>
          <p className="mt-3 text-lg font-light text-on-surface-variant">
            See where the team is, how busy the day is, and what stage each booking is in.
          </p>
        </div>

        <div className="ghost-border flex items-center gap-4 bg-surface-container-low p-4">
          <div className="relative h-12 w-12 overflow-hidden rounded-full">
            <Image
              src={imageLibrary.profile}
              alt="Tracking access card portrait."
              fill
              className="object-cover"
              sizes="48px"
            />
          </div>
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.1em] text-on-surface">
              Booking Ref HSN-2048
            </p>
            <p className="text-xs font-medium uppercase tracking-[0.12em] text-primary/80">
              Live Tracking Active
            </p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <section className="space-y-6 lg:col-span-2">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-2xl font-bold uppercase tracking-tight">Live Activity</h2>
            <span className="rounded-full bg-primary/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-primary">
              2 In Progress
            </span>
          </div>
          <div className="grid gap-4">
            {activeShoots.map((shoot) => (
              <article
                key={shoot.title}
                className="ghost-border flex flex-col gap-6 rounded-[8px] bg-surface-container-high p-6 md:flex-row md:items-center md:justify-between"
              >
                <div className="flex w-full items-center gap-5">
                  <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-[4px]">
                    <Image
                      src={shoot.image}
                      alt={shoot.title}
                      fill
                      className={shoot.tone === "muted" ? "object-cover grayscale opacity-55" : "object-cover"}
                      sizes="96px"
                    />
                  </div>
                  <div className="flex-1">
                    <p
                      className={
                        shoot.tone === "primary"
                          ? "text-[10px] font-bold uppercase tracking-[0.2em] text-primary"
                          : "text-[10px] font-bold uppercase tracking-[0.2em] text-secondary"
                      }
                    >
                      {shoot.project}
                    </p>
                    <h3 className="mt-2 text-2xl font-bold text-on-surface">{shoot.title}</h3>
                    <div className="mt-3 flex items-center gap-2 text-on-surface-variant">
                      <LocationIcon className="h-4 w-4" />
                      <span className="text-sm">{shoot.location}</span>
                    </div>
                  </div>
                </div>
                <div className="flex w-full flex-col items-start gap-1 md:w-auto md:items-end">
                  <div
                    className={
                      shoot.tone === "primary"
                        ? "flex items-center gap-2 text-primary"
                        : "flex items-center gap-2 text-on-surface"
                    }
                  >
                    {shoot.tone === "primary" ? (
                      <ShutterIcon className="h-5 w-5" />
                    ) : (
                      <EditIcon className="h-5 w-5" />
                    )}
                    <span className="text-sm font-bold">{shoot.status}</span>
                  </div>
                  <p className="text-sm text-on-surface-variant">{shoot.detail}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl font-bold uppercase tracking-tight">Today's Queue</h2>
          <div className="rounded-[8px] bg-surface-container p-8">
            <div>
              <p className="mb-4 text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">
                Field Load
              </p>
              <div className="h-1 overflow-hidden rounded-full bg-surface-container-highest">
                <div className="h-full w-[65%] bg-primary" />
              </div>
              <div className="mt-2 flex justify-between text-xs">
                <span className="text-on-surface-variant">Current team capacity</span>
                <span className="font-bold text-primary">65%</span>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-4">
              <div className="rounded-[8px] bg-surface-container-low p-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">
                  Shooters Out
                </p>
                <p className="mt-2 text-4xl font-bold">3</p>
              </div>
              <div className="rounded-[8px] bg-surface-container-low p-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">
                  Deliveries Today
                </p>
                <p className="mt-2 text-4xl font-bold">8</p>
              </div>
            </div>

            <Link href="/booking" className={`mt-8 ${buttonStyles("primary", "lg", true)}`}>
              Book A Shoot
            </Link>
          </div>
        </section>

        <section className="mt-6 space-y-6 lg:col-span-3 lg:mt-8">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-2xl font-bold uppercase tracking-tight">Recent Completions</h2>
            <button
              type="button"
              className="text-xs font-bold uppercase tracking-[0.18em] text-on-surface-variant hover:text-primary"
            >
              View All
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
            {pastDeliveries.map((delivery) => (
              <article
                key={delivery.title}
                className="flex flex-col overflow-hidden rounded-[8px] bg-surface-container-high"
              >
                <div className="group relative aspect-[4/3] overflow-hidden">
                  <Image
                    src={delivery.image}
                    alt={delivery.title}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                    sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 25vw"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
                    <ZoomIcon className="h-8 w-8 text-white" />
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant/70">
                    {delivery.when}
                  </p>
                  <h3 className="text-2xl font-bold text-on-surface">{delivery.title}</h3>
                  <button
                    type="button"
                    className="ghost-border mt-auto inline-flex rounded-[4px] px-4 py-3 text-[11px] font-bold uppercase tracking-[0.2em] text-primary hover:bg-primary hover:text-on-primary"
                  >
                    View Delivery
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="ghost-border mt-10 rounded-[8px] bg-surface-container-low p-6 lg:col-span-3">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">
            {brandName.toUpperCase()} Tracking
          </p>
          <p className="mt-3 max-w-3xl text-base font-light text-on-surface-variant">
            This portal is for live job visibility, not for managing full user profiles. It is
            built to let clients quickly check where a shoot is, how busy the day is, and what
            happens next in the delivery queue.
          </p>
        </section>
      </div>
    </div>
  );
}
