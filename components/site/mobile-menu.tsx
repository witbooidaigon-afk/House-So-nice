"use client";

import Link from "next/link";

import { siteNav } from "@/data/site";
import { cn } from "@/lib/utils";

import { buttonStyles } from "@/components/ui/button";

type MobileMenuProps = {
  open: boolean;
  onClose: () => void;
  pathname: string;
  isLoggedIn: boolean;
  userName: string | null;
};

export function MobileMenu({ open, onClose, pathname, isLoggedIn, userName }: MobileMenuProps) {
  const firstName = userName?.split(" ")[0] ?? null;

  return (
    <div
      className={cn(
        "fixed inset-x-4 top-[78px] z-40 origin-top rounded-[10px] border border-outline-variant/80 bg-white/92 p-5 shadow-[0_16px_40px_rgba(8,32,51,0.1)] backdrop-blur-xl transition-all duration-200 md:hidden",
        open
          ? "pointer-events-auto scale-100 opacity-100"
          : "pointer-events-none scale-95 opacity-0"
      )}
      aria-hidden={!open}
    >
      <div className="space-y-1">
        {siteNav.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="block rounded-[8px] px-3 py-3 text-sm font-bold uppercase tracking-[0.18em] text-on-surface hover:bg-primary/8 hover:text-primary"
            onClick={onClose}
          >
            {item.label}
          </Link>
        ))}
      </div>
      <div className="mt-5 grid gap-3">
        <Link
          href={isLoggedIn ? "/client/dashboard" : "/client/auth"}
          className={buttonStyles("ghost", "md", true)}
          onClick={onClose}
        >
          {isLoggedIn ? (firstName ? `Hi, ${firstName}` : "My Account") : "Log in / Sign up"}
        </Link>
        <Link
          href="/tracking"
          className={cn(
            buttonStyles(
              pathname.startsWith("/tracking") || pathname.startsWith("/dashboard")
                ? "ghost"
                : "quiet",
              "md",
              true
            ),
            "justify-center"
          )}
          onClick={onClose}
        >
          Track Our Shoots
        </Link>
        <Link href="/booking" className={buttonStyles("primary", "md", true)} onClick={onClose}>
          Ready to Book
        </Link>
      </div>
    </div>
  );
}
