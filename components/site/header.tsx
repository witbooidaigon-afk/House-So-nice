"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { AuthChangeEvent, Session } from "@supabase/supabase-js";

import { brandName, siteNav } from "@/data/site";
import { cn } from "@/lib/utils";
import { createSupabaseBrowserClient } from "@/lib/supabase-browser";

import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { CloseIcon, MenuIcon } from "@/components/ui/icons";
import { MobileMenu } from "@/components/site/mobile-menu";

type HeaderProps = {
  mode?: "home" | "inner" | "dashboard";
};

function initials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function Header({ mode = "inner" }: HeaderProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);
  const [scrolled, setScrolled] = useState(mode !== "home");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState<string | null>(null);

  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setMenuOpen(false);
  }

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();

    void (async () => {
      const sessionResult = await supabase.auth.getSession();
      setIsLoggedIn(!!sessionResult.data.session);
      setUserName(sessionResult.data.session?.user?.user_metadata?.full_name ?? null);
    })();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (_event: AuthChangeEvent, session: Session | null) => {
      setIsLoggedIn(!!session);
      setUserName(session?.user?.user_metadata?.full_name ?? null);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (mode !== "home") return;
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, [mode]);

  const glass = mode !== "home" || scrolled || menuOpen;
  const trackingActive = pathname.startsWith("/tracking") || pathname.startsWith("/dashboard");
  const firstName = userName?.split(" ")[0] ?? null;

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-300",
          glass
            ? "border-b border-outline-variant/70 bg-white/88 shadow-[0_10px_30px_rgba(8,32,51,0.08)] backdrop-blur-xl"
            : "bg-transparent"
        )}
      >
        <Container className="flex items-center justify-between py-4">
          <Link
            href="/"
            className="text-lg font-black uppercase tracking-tightest text-on-surface sm:text-xl"
          >
            {brandName}
          </Link>

          <nav className="hidden items-center gap-8 md:flex">
            {siteNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm font-bold uppercase tracking-[0.15em] text-on-surface/70 hover:text-primary"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            {isLoggedIn ? (
              <Link
                href="/client/dashboard"
                className="inline-flex items-center gap-2 rounded-full border border-outline-variant/70 bg-white/80 px-3 py-2 text-sm font-bold text-on-surface transition-colors hover:border-primary hover:text-primary"
              >
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-primary text-[10px] font-black text-on-primary">
                  {userName ? initials(userName) : "?"}
                </span>
                {firstName ?? "My Account"}
              </Link>
            ) : (
              <Link href="/client/auth" className={buttonStyles("ghost", "sm")}>
                Log in
              </Link>
            )}
            <Link
              href="/tracking"
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] transition-colors",
                trackingActive
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-outline-variant/70 bg-white/80 text-on-surface/70 hover:border-primary hover:text-primary"
              )}
            >
              <span
                className={cn(
                  "inline-flex h-2 w-2 rounded-full bg-primary",
                  !trackingActive && "camera-pulse"
                )}
              />
              Track Our Shoots
            </Link>
            <Link href="/booking" className={buttonStyles("primary", "sm")}>
              Ready to Book
            </Link>
          </div>

          <div className="flex items-center gap-2 md:hidden">
            {isLoggedIn && (
              <Link
                href="/client/dashboard"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary text-[11px] font-black text-on-primary"
              >
                {userName ? initials(userName) : "?"}
              </Link>
            )}
            <Link
              href="/tracking"
              className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant/70 bg-white/80 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.15em] text-on-surface/70 hover:border-primary hover:text-primary"
            >
              <span className="camera-pulse inline-flex h-2 w-2 rounded-full bg-primary" />
              Track
            </Link>
            <Link href="/booking" className={buttonStyles("primary", "sm")}>
              Book Now
            </Link>
            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center rounded-[8px] border border-outline-variant/70 bg-white/85 text-on-surface"
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
            </button>
          </div>
        </Container>
      </header>
      <MobileMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        pathname={pathname}
        isLoggedIn={isLoggedIn}
        userName={userName}
      />
    </>
  );
}
