"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { brandName, imageLibrary } from "@/data/site";

import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export function AuthPanel({ activeShootsCount = 0 }: { activeShootsCount?: number }) {
  const [tab, setTab] = useState<"track" | "access">("track");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const searchParams = useSearchParams();

  async function handleAdminLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setIsLoading(true);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        const body = await res.json() as { error?: string };
        setAuthError(body.error ?? "Sign in failed.");
        return;
      }
      const next = searchParams.get("next") ?? "/admin/bookings";
      window.location.href = next;
    } catch {
      setAuthError("Network error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <main className="relative min-h-screen overflow-hidden py-20">
        <div className="absolute inset-0">
          <Image
            src={imageLibrary.hero}
            alt=""
            fill
            priority
            className="object-cover opacity-30 grayscale"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/55 to-background/80" />
        </div>
        <Container className="relative z-10 flex min-h-[calc(100vh-10rem)] items-center justify-center">
          <div className="w-full max-w-lg">
            <div className="mb-12 text-center">
              <h1 className="text-3xl font-black uppercase tracking-tightest text-on-surface md:text-4xl">
                {brandName}
              </h1>
              <p className="mt-2 text-sm font-light uppercase tracking-[0.15em] text-on-surface-variant/70">
                LIVE SHOOT TRACKING ACCESS
              </p>
            </div>

            <div className="paper-panel rounded-[2rem] p-8 md:p-12">
              <div className="mb-10 flex gap-8 border-b border-outline-variant/30">
                <button
                  type="button"
                  className={
                    tab === "track"
                      ? "border-b-2 border-primary pb-4 text-sm font-bold uppercase tracking-[0.1em] text-primary"
                      : "pb-4 text-sm font-bold uppercase tracking-[0.1em] text-on-surface-variant/50 hover:text-on-surface"
                  }
                  onClick={() => setTab("track")}
                >
                  Track Our Shoots
                </button>
                <button
                  type="button"
                  className={
                    tab === "access"
                      ? "border-b-2 border-primary pb-4 text-sm font-bold uppercase tracking-[0.1em] text-primary"
                      : "pb-4 text-sm font-bold uppercase tracking-[0.1em] text-on-surface-variant/50 hover:text-on-surface"
                  }
                  onClick={() => setTab("access")}
                >
                  Get Access
                </button>
              </div>

              <form className="space-y-8" onSubmit={tab === "access" ? handleAdminLogin : undefined}>
                <div className="space-y-6">
                  {tab === "track" ? (
                    <>
                      <label className="block">
                        <span className="mb-2 block text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant/70">
                          Booking Reference
                        </span>
                        <input
                          className="w-full border-0 border-b border-outline-variant/50 bg-surface-container-lowest/50 px-0 py-3 text-on-surface placeholder:text-on-surface-variant/30 focus:border-primary focus:outline-none"
                          placeholder="HSN-2048"
                          type="text"
                        />
                      </label>

                      <label className="block">
                        <span className="mb-2 block text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant/70">
                          Email Address
                        </span>
                        <input
                          className="w-full border-0 border-b border-outline-variant/50 bg-surface-container-lowest/50 px-0 py-3 text-on-surface placeholder:text-on-surface-variant/30 focus:border-primary focus:outline-none"
                          placeholder="client@housesonice.com"
                          type="email"
                        />
                      </label>

                      <label className="block">
                        <span className="mb-2 block text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant/70">
                          Mobile Number
                        </span>
                        <input
                          className="w-full border-0 border-b border-outline-variant/50 bg-surface-container-lowest/50 px-0 py-3 text-on-surface placeholder:text-on-surface-variant/30 focus:border-primary focus:outline-none"
                          placeholder="+27 82 000 0000"
                          type="tel"
                        />
                      </label>
                    </>
                  ) : (
                    <>
                      <label className="block">
                        <span className="mb-2 block text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant/70">
                          Email Address
                        </span>
                        <input
                          className="w-full border-0 border-b border-outline-variant/50 bg-surface-container-lowest/50 px-0 py-3 text-on-surface placeholder:text-on-surface-variant/30 focus:border-primary focus:outline-none"
                          placeholder="admin@housesonice.com"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                          autoComplete="email"
                        />
                      </label>

                      <label className="block">
                        <span className="mb-2 block text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant/70">
                          Password
                        </span>
                        <input
                          className="w-full border-0 border-b border-outline-variant/50 bg-surface-container-lowest/50 px-0 py-3 text-on-surface placeholder:text-on-surface-variant/30 focus:border-primary focus:outline-none"
                          placeholder="••••••••"
                          type="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                          autoComplete="current-password"
                        />
                      </label>

                      {authError && (
                        <p className="text-xs font-medium text-red-400">{authError}</p>
                      )}
                    </>
                  )}
                </div>

                {tab === "track" ? (
                  <Link href="/tracking" className={buttonStyles("primary", "lg", true)}>
                    Open Live Tracking
                  </Link>
                ) : (
                  <button
                    type="submit"
                    disabled={isLoading}
                    className={buttonStyles("primary", "lg", true)}
                  >
                    {isLoading ? "Signing in…" : "Sign In"}
                  </button>
                )}

                <div className="text-center">
                  {tab === "track" ? (
                    <div className="space-y-3">
                      <p className="text-xs tracking-wide text-on-surface-variant/60">
                        Booking online for the first time?
                      </p>
                      <Link
                        href="/client/auth?tab=signup&next=/booking"
                        className="text-xs font-bold uppercase tracking-[0.16em] text-primary hover:text-primary/80"
                      >
                        Create Client Account
                      </Link>
                    </div>
                  ) : (
                    <a
                      className="text-xs tracking-wide text-on-surface-variant/60 hover:text-primary"
                      href="#"
                    >
                      Need help finding the booking reference?
                    </a>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-[1.5rem] border border-outline-variant/50 bg-white/80 px-4 py-4">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">
                      Active Shoots
                    </p>
                    <p className="mt-3 text-3xl font-bold text-on-surface">
                      {String(activeShootsCount).padStart(2, "0")}
                    </p>
                  </div>
                  <div className="rounded-[1.5rem] border border-outline-variant/50 bg-white/80 px-4 py-4">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">
                      Coverage
                    </p>
                    <p className="mt-3 text-sm font-bold text-primary leading-snug">Garden Route</p>
                  </div>
                </div>
              </form>
            </div>

            <div className="mt-8 text-center">
              <p className="text-[10px] tracking-[0.12em] text-on-surface-variant/40">
                LIVE STATUS ACCESS PROVIDED BY {brandName.toUpperCase()}.
                <br />
                CHECK SHOOT PROGRESS, FIELD LOAD, AND DELIVERY STAGE.
              </p>
            </div>
          </div>
        </Container>
      </main>
    </>
  );
}
