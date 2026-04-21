import Link from "next/link";

import { brandName, brandTagline, footerLinks } from "@/data/site";

import { Container } from "@/components/ui/container";

type FooterProps = {
  minimal?: boolean;
};

export function Footer({ minimal = false }: FooterProps) {
  return (
    <footer className="border-t border-outline-variant/70 bg-white/75 py-14 backdrop-blur-md sm:py-16">
      <Container
        className={
          minimal
            ? "flex flex-col items-center justify-between gap-6 md:flex-row"
            : "flex flex-col gap-10 md:flex-row md:items-end md:justify-between"
        }
      >
        <div className={minimal ? "" : "max-w-sm"}>
          <span className="text-lg font-bold uppercase tracking-[0.12em] text-on-surface">
            {brandName}
          </span>
          {!minimal ? (
            <>
              <p className="mt-3 text-sm font-light leading-7 text-on-surface-variant">
                {brandTagline} Booking, live tracking, and delivery built for properties that need
                to look great fast.
              </p>
              <span className="mt-5 block text-[11px] font-medium uppercase tracking-[0.16em] text-on-surface/50">
                (c) 2024 {brandName.toUpperCase()}
              </span>
            </>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-8">
          {footerLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-[11px] font-medium uppercase tracking-[0.16em] text-on-surface/60 hover:text-primary"
            >
              {link.label}
            </Link>
          ))}
        </div>
        {minimal ? (
          <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-on-surface/60">
            (c) 2024 {brandName.toUpperCase()}.
          </span>
        ) : null}
      </Container>
    </footer>
  );
}
