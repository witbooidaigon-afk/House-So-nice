import Link from "next/link";

import { workflowDetails, workflowItems } from "@/data/site";

import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { CalendarIcon, CameraIcon, DownloadIcon } from "@/components/ui/icons";

const icons = {
  calendar: CalendarIcon,
  camera: CameraIcon,
  download: DownloadIcon,
} as const;

export default function HowItWorksPage() {
  return (
    <>
      <Header mode="inner" />
      <main className="pb-24 pt-32">
        <Container>
          <header className="mb-16 max-w-4xl">
            <p className="mb-4 text-[10px] font-bold uppercase tracking-[0.3em] text-primary">
              How It Works
            </p>
            <h1 className="text-5xl font-black tracking-display text-on-surface md:text-7xl">
              How our service works.
            </h1>
            <p className="mt-5 max-w-2xl text-lg font-light text-on-surface-variant">
              House So Nice is built to feel fast, clear, and premium. The process is simple:
              book the job, let the team capture the property, and track the shoot while it moves
              toward final delivery.
            </p>
          </header>

          <section className="mb-20 grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-12">
            {workflowItems.map((item) => {
              const Icon = icons[item.icon];

              return (
                <article
                  key={item.step}
                  className="ghost-border flex aspect-square flex-col justify-between bg-surface-container-high p-8"
                >
                  <span className="text-5xl font-black text-primary">{item.step}</span>
                  <div>
                    <Icon className="mb-4 h-9 w-9 text-primary" />
                    <h2 className="mb-2 text-2xl font-bold uppercase tracking-[-0.02em]">
                      {item.title}
                    </h2>
                    <p className="text-sm font-light text-on-surface-variant sm:text-base">
                      {item.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </section>

          <section className="space-y-8">
            {workflowDetails.map((detail, index) => (
              <article
                key={detail.title}
                className="ghost-border grid grid-cols-1 gap-8 bg-surface-container p-8 md:grid-cols-[160px_1fr]"
              >
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-primary">
                    Step {index + 1}
                  </p>
                  <h2 className="mt-4 text-2xl font-bold text-on-surface">{detail.title}</h2>
                </div>
                <div>
                  <p className="text-base font-light leading-7 text-on-surface-variant">
                    {detail.description}
                  </p>
                  <ul className="mt-6 grid gap-4 sm:grid-cols-3">
                    {detail.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="rounded-[8px] bg-surface-container-low p-4 text-sm font-light text-on-surface"
                      >
                        {bullet}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </section>

          <section className="ghost-border mt-16 bg-surface-container-low p-8">
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-primary">
              Tracking
            </p>
            <h2 className="mt-4 text-3xl font-bold text-on-surface">Check progress without a heavy profile setup.</h2>
            <p className="mt-4 max-w-3xl text-base font-light leading-7 text-on-surface-variant">
              Instead of pushing clients into a full account ecosystem, the site supports a simpler
              tracking flow - enough to see where a job is, how the day is moving, and what stage
              delivery is in, similar to checking progress in a ride or delivery app.
            </p>
          </section>

          <div className="mt-16 flex flex-col gap-4 sm:flex-row">
            <Link href="/booking" className={buttonStyles("primary", "lg")}>
              Book A Shoot
            </Link>
            <Link href="/tracking" className={buttonStyles("ghost", "lg")}>
              Open Tracking
            </Link>
          </div>
        </Container>
      </main>
      <Footer />
    </>
  );
}

