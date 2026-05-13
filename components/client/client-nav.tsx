import Link from "next/link";

import { brandName } from "@/data/site";

type ClientNavProps = {
  backHref?: string;
  backLabel?: string;
};

export function ClientNav({ backHref, backLabel }: ClientNavProps) {
  return (
    <nav className="fixed inset-x-0 top-0 z-50 border-b border-outline-variant/60 bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link
          href="/"
          className="text-sm font-black uppercase tracking-tightest text-on-surface hover:text-primary transition-colors"
        >
          {brandName}
        </Link>
        {backHref && (
          <Link
            href={backHref}
            className="text-xs font-bold uppercase tracking-[0.15em] text-on-surface-variant hover:text-primary transition-colors"
          >
            ← {backLabel ?? "Back"}
          </Link>
        )}
      </div>
    </nav>
  );
}
