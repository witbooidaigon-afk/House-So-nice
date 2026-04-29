import Image from "next/image";
import Link from "next/link";

import { portfolioItems } from "@/data/site";

import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export default function PortfolioPage() {
  return (
    <>
      <Header mode="inner" />
      <main className="pb-24 pt-32">
        <Container>
          <header className="mb-16 max-w-4xl">
            <p className="mb-4 text-[10px] font-bold uppercase tracking-[0.3em] text-primary">
              Portfolio
            </p>
            <h1 className="text-5xl font-black tracking-display text-on-surface md:text-7xl">
              Selected property work.
            </h1>
            <p className="mt-5 max-w-2xl text-lg font-light text-on-surface-variant">
              A focused look at the premium property imagery direction House So Nice is built
              around - clean framing, polished interiors, strong exterior hero moments, and
              editorial-grade listing presentation.
            </p>
          </header>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-3">
            {portfolioItems.map((item) => (
              <article key={item.title} className="space-y-4">
                <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-outline-variant/50">
                  <Image
                    src={item.image}
                    alt={item.alt}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                  />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-on-surface">{item.title}</h2>
                  <p className="mt-2 text-sm font-light text-on-surface-variant">{item.location}</p>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-16 flex flex-col gap-4 sm:flex-row">
            <Link href="/booking" className={buttonStyles("primary", "lg")}>
              Book A Shoot
            </Link>
            <Link href="/how-it-works" className={buttonStyles("ghost", "lg")}>
              How It Works
            </Link>
          </div>
        </Container>
      </main>
      <Footer />
    </>
  );
}

