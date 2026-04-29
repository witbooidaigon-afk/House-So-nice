import Image from "next/image";
import Link from "next/link";

import {
  activeShoots as fallbackActiveShoots,
  pastDeliveries as fallbackPastDeliveries,
} from "@/data/site";

import { buttonStyles } from "@/components/ui/button";
import { LocationIcon, EditIcon, ShutterIcon, ZoomIcon } from "@/components/ui/icons";

type DashboardShoot = {
  id?: string;
  project: string;
  title: string;
  location: string;
  status: string;
  detail: string;
  image: string;
  tone: "primary" | "muted";
  locationState?: string;
  locationUpdatedLabel?: string;
  locationCoordinates?: string;
  locationHref?: string;
};

type DashboardDelivery = {
  id?: string;
  title: string;
  when: string;
  image: string;
};

type DashboardContentProps = {
  activeShoots?: readonly DashboardShoot[];
  pastDeliveries?: readonly DashboardDelivery[];
};

export function DashboardContent({
  activeShoots = fallbackActiveShoots,
  pastDeliveries = fallbackPastDeliveries,
}: DashboardContentProps) {
  return (
    <div className="max-w-6xl">
      <header className="mb-12 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-4xl font-black tracking-display text-on-surface md:text-6xl">
            Track our shoots.
          </h1>
          <p className="mt-3 text-lg font-light text-on-surface-variant">
            Follow shoot progress, check availability, and see what is in delivery.
          </p>
        </div>

        <div className="inline-flex items-center gap-3 rounded-[2rem] border border-outline-variant/70 bg-white/90 px-5 py-3 shadow-[0_4px_16px_rgba(8,32,51,0.06)]">
          <span className="camera-pulse inline-flex h-2 w-2 shrink-0 rounded-full bg-primary" />
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.1em] text-on-surface">
              Knysna · Garden Route
            </p>
            <p className="text-xs font-medium uppercase tracking-[0.12em] text-primary/80">
              1 Photographer Active
            </p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <section className="space-y-6 lg:col-span-2">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-2xl font-bold uppercase tracking-tight">Live Activity</h2>
            {activeShoots.length > 0 && (
              <span className="rounded-full bg-primary/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-primary">
                {activeShoots.length} In Progress
              </span>
            )}
          </div>
          <div className="grid gap-4">
            {activeShoots.length === 0 ? (
              <div className="ghost-border flex items-center gap-5 rounded-[2rem] bg-surface-container-low px-8 py-10">
                <span className="inline-flex h-2 w-2 shrink-0 rounded-full bg-on-surface/20" />
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.18em] text-on-surface/50">
                    Idle
                  </p>
                  <p className="mt-1 text-sm font-light text-on-surface-variant">
                    No shoot in progress. Status updates when the photographer goes live on the app.
                  </p>
                </div>
              </div>
            ) : (
              activeShoots.map((shoot) => (
                <article
                  key={shoot.id ?? shoot.title}
                  className="paper-panel flex flex-col gap-6 rounded-[2rem] p-6 md:flex-row md:items-center md:justify-between"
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
                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <span
                          className={
                            shoot.locationHref
                              ? "rounded-full bg-primary/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-primary"
                              : "rounded-full bg-on-surface/5 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-on-surface-variant"
                          }
                        >
                          {shoot.locationState ?? "Location sharing off"}
                        </span>
                        {shoot.locationUpdatedLabel ? (
                          <span className="text-xs font-medium uppercase tracking-[0.16em] text-on-surface-variant/70">
                            {shoot.locationUpdatedLabel}
                          </span>
                        ) : null}
                        {shoot.locationHref ? (
                          <Link
                            href={shoot.locationHref}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs font-bold uppercase tracking-[0.18em] text-primary hover:text-primary/80"
                          >
                            Open Map
                          </Link>
                        ) : null}
                      </div>
                      {shoot.locationCoordinates ? (
                        <p className="mt-2 text-xs font-medium uppercase tracking-[0.16em] text-on-surface-variant/60">
                          Pin {shoot.locationCoordinates}
                        </p>
                      ) : null}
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
              ))
            )}
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl font-bold uppercase tracking-tight">Field Status</h2>
          <div className="paper-panel rounded-[2rem] p-8">
            <div>
              <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">
                Active Photographer
              </p>
              <p className="text-4xl font-bold text-on-surface">1</p>
              <p className="mt-1 text-sm font-light text-on-surface-variant">Based in Knysna</p>
            </div>

            <div className="mt-8 rounded-[1.5rem] bg-surface-container-low p-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">
                Coverage Area
              </p>
              <p className="mt-2 text-sm font-medium leading-6 text-on-surface">
                Knysna and surrounding Garden Route areas
              </p>
            </div>

            <div className="mt-4 rounded-[8px] bg-surface-container-low p-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">
                Live Status
              </p>
              <p className="mt-2 text-sm font-medium leading-6 text-on-surface-variant">
                Status and location update here automatically once the photographer goes live in the app.
              </p>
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
                key={delivery.id ?? delivery.title}
                className="paper-panel flex flex-col overflow-hidden rounded-[2rem]"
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

        <section className="paper-panel mt-10 rounded-[2rem] p-8 lg:col-span-3">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">
            How the tracker works
          </p>
          <h2 className="mt-3 text-2xl font-bold text-on-surface">
            Live status connects through the photographer app.
          </h2>
          <p className="mt-3 max-w-3xl text-base font-light leading-7 text-on-surface-variant">
            This portal will pull real-time shoot data directly from a dedicated mobile app used
            by the photographer. Once a shoot is accepted and started on their end, status updates,
            stage changes, and availability will appear here automatically — no manual updates, no
            guesswork.
          </p>
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { step: "01", label: "Photographer accepts the shoot on the mobile app" },
              { step: "02", label: "The app sends live stage updates to this portal" },
              { step: "03", label: "Status, location, and availability appear here in real time" },
              { step: "04", label: "You receive delivery confirmation once the job is complete" },
            ].map((item) => (
              <div key={item.step} className="rounded-[1.2rem] bg-surface-container p-5">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">{item.step}</p>
                <p className="mt-3 text-sm font-medium leading-6 text-on-surface">{item.label}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-xs font-medium uppercase tracking-[0.16em] text-on-surface-variant/60">
            Tracking app in development · Live data will populate automatically once connected
          </p>
        </section>
      </div>
    </div>
  );
}
