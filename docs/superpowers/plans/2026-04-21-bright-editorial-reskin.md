# House So Nice — Bright Editorial Reskin Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restyle the House So Nice frontend from a dark-dashboard feel into a bright editorial service brand while keeping all functional flows intact.

**Architecture:** Targeted surgical edits across existing components — no new files, no layout restructuring beyond removing the tracking page sidebar, no logic changes. The one critical root fix (removing `className="dark"` from the html element) unlocks the light system everywhere. All subsequent changes are cosmetic: border-radius upgrades, label copy corrections, and the tracking-page sidebar removal.

**Tech Stack:** Next.js 15 App Router, Tailwind CSS, TypeScript

---

## Audit findings

| Area | Issue | Fix |
|------|-------|-----|
| `app/layout.tsx` | `className="dark"` forces dark mode system-wide | Remove the class |
| Header | CTA reads "Book Now" instead of "Ready to Book" | Update copy |
| Tracking page | Fixed sidebar + Logout link = private member dashboard | Remove sidebar, go full-width |
| Dashboard content | Profile image on booking ref card feels like logged-in state | Replace with status badge |
| Dashboard content | Active/past delivery cards use `rounded-[8px]` | Upgrade to `rounded-[2rem]` |
| How-it-works | Step cards and detail cards use no border-radius | Add `rounded-[2rem]` |
| Portfolio | Image wrappers use `rounded-[8px]` | Upgrade to `rounded-[2rem]` |
| Booking form | Label exposed as "Uber-style booking clarity" | Change to "Guided shoot booking" |
| Booking sub-components | Flat sharp-cornered containers throughout | Add consistent rounding |
| Auth panel | Form panel uses `rounded-[8px]` | Upgrade to `rounded-[2rem]` |

---

## File map

| File | Action | What changes |
|------|--------|--------------|
| `app/layout.tsx` | Modify | Remove `className="dark"` from `<html>` |
| `components/site/header.tsx` | Modify | "Book Now" → "Ready to Book" |
| `components/site/mobile-menu.tsx` | Modify | "Book Now" → "Ready to Book" |
| `app/tracking/page.tsx` | Modify | Remove `<DashboardSidebar>`, remove `md:ml-64`, use `mode="inner"` |
| `components/dashboard/dashboard-content.tsx` | Modify | Remove profile image from ref card; round all cards to `rounded-[2rem]` |
| `app/how-it-works/page.tsx` | Modify | Add `rounded-[2rem]` to step cards, detail cards, tracking CTA section |
| `app/portfolio/page.tsx` | Modify | `rounded-[8px]` → `rounded-[2rem]` on image wrapper |
| `components/booking/booking-form.tsx` | Modify | Fix exposed label; add `rounded-[2rem]` to submitted-state card |
| `components/booking/booking-step.tsx` | Modify | Add `rounded-full` to step-number badge |
| `components/booking/booking-progress.tsx` | Modify | Add `rounded-[1rem]` to step navigator buttons |
| `components/booking/booking-status-tracker.tsx` | Modify | `rounded-[2rem]` outer; `rounded-[1.5rem]` inner status cards |
| `components/booking/booking-summary.tsx` | Modify | `rounded-[2rem]` outer; `rounded-[1.2rem]` inner summary items |
| `components/booking/package-recommendation-card.tsx` | Modify | `rounded-[2rem]` outer; `rounded-[1.5rem]` inner stat/note cards |
| `components/auth/auth-panel.tsx` | Modify | `rounded-[2rem]` form panel; `rounded-[1.5rem]` stat cards |

---

## Task 1: Remove dark mode class (critical root fix)

**Files:**
- Modify: `app/layout.tsx`

- [ ] **Step 1: Open and verify the problem**

Read `app/layout.tsx`. Confirm line 18 reads:
```tsx
<html lang="en" className="dark">
```

- [ ] **Step 2: Remove the dark class**

Change line 18 in `app/layout.tsx`:
```tsx
// before
<html lang="en" className="dark">

// after
<html lang="en">
```

- [ ] **Step 3: Verify**

Start dev server (`npm run dev`) and open `http://localhost:3000`. The homepage should now render on a white/off-white background with dark navy text. If the background is still dark, check that Tailwind isn't applying dark styles via media query — but `className="dark"` being removed is the fix.

---

## Task 2: Header — CTA copy and mobile button

**Files:**
- Modify: `components/site/header.tsx`
- Modify: `components/site/mobile-menu.tsx`

- [ ] **Step 1: Update desktop header CTA**

In `components/site/header.tsx`, find the Link at approximately line 84:
```tsx
<Link href="/booking" className={buttonStyles("primary", "sm")}>
  Book Now
</Link>
```
Change to:
```tsx
<Link href="/booking" className={buttonStyles("primary", "sm")}>
  Ready to Book
</Link>
```

- [ ] **Step 2: Update mobile header CTA**

In `components/site/header.tsx`, find the mobile Link at approximately line 90:
```tsx
<Link href="/booking" className={buttonStyles("primary", "sm")}>
  Book
</Link>
```
Change to:
```tsx
<Link href="/booking" className={buttonStyles("primary", "sm")}>
  Book Now
</Link>
```

- [ ] **Step 3: Update mobile menu CTA**

In `components/site/mobile-menu.tsx`, find the booking Link at approximately line 54:
```tsx
<Link href="/booking" className={buttonStyles("primary", "md", true)} onClick={onClose}>
  Book Now
</Link>
```
Change to:
```tsx
<Link href="/booking" className={buttonStyles("primary", "md", true)} onClick={onClose}>
  Ready to Book
</Link>
```

- [ ] **Step 4: Verify**

Open `http://localhost:3000`. Desktop header should show "Ready to Book" as the primary CTA. On mobile, the header button should say "Book Now" and the mobile menu should say "Ready to Book".

---

## Task 3: Tracking page — remove private dashboard feel

**Files:**
- Modify: `app/tracking/page.tsx`
- Modify: `components/dashboard/dashboard-content.tsx`

- [ ] **Step 1: Remove sidebar from tracking page**

Replace the entire content of `app/tracking/page.tsx`:
```tsx
import { DashboardContent } from "@/components/dashboard/dashboard-content";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { Container } from "@/components/ui/container";

export default function TrackingPage() {
  return (
    <>
      <Header mode="inner" />
      <main className="min-h-screen pb-24 pt-32">
        <Container>
          <DashboardContent />
        </Container>
      </main>
      <Footer />
    </>
  );
}
```

- [ ] **Step 2: Strip profile image from booking ref card in DashboardContent**

In `components/dashboard/dashboard-content.tsx`, find the booking ref header card (around lines 22–40):
```tsx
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
```

Replace with a clean public-facing status badge (no profile image):
```tsx
<div className="inline-flex items-center gap-3 rounded-[2rem] border border-outline-variant/70 bg-white/90 px-5 py-3 shadow-[0_4px_16px_rgba(8,32,51,0.06)]">
  <span className="camera-pulse inline-flex h-3 w-3 rounded-full bg-primary" />
  <div>
    <p className="text-sm font-bold uppercase tracking-[0.1em] text-on-surface">
      Live Tracking Active
    </p>
    <p className="text-xs font-light uppercase tracking-[0.12em] text-on-surface-variant">
      Ref HSN-2048 · Field updated
    </p>
  </div>
</div>
```

Also remove the `imageLibrary.profile` import from the import line if it becomes unused after this change. Check whether `imageLibrary` is still used by `activeShoots` — it is (for `shoot.image`), so keep the `imageLibrary` import but remove only the `.profile` usage.

- [ ] **Step 3: Clean up the imageLibrary import**

In `components/dashboard/dashboard-content.tsx`, the import line reads:
```tsx
import { activeShoots, brandName, imageLibrary, pastDeliveries } from "@/data/site";
```
After removing the profile Image, `imageLibrary` is no longer directly used in this file (the image URLs are already embedded in `activeShoots` and `pastDeliveries` from `data/site.ts`). Remove `imageLibrary` from the import:
```tsx
import { activeShoots, brandName, pastDeliveries } from "@/data/site";
```
`Image` from `next/image` is still used for `shoot.image` and `delivery.image`, so keep that import.

- [ ] **Step 4: Round active shoot cards**

In `components/dashboard/dashboard-content.tsx`, find the active shoot article element (around line 55):
```tsx
className="ghost-border flex flex-col gap-6 rounded-[8px] bg-surface-container-high p-6 md:flex-row md:items-center md:justify-between"
```
Change to:
```tsx
className="paper-panel flex flex-col gap-6 rounded-[2rem] p-6 md:flex-row md:items-center md:justify-between"
```

- [ ] **Step 5: Round the today's queue section**

In `components/dashboard/dashboard-content.tsx`, find the queue div (around line 108):
```tsx
<div className="rounded-[8px] bg-surface-container p-8">
```
Change to:
```tsx
<div className="paper-panel rounded-[2rem] p-8">
```

Also update the two stat mini-cards inside it (around lines 123–131):
```tsx
// before
<div className="rounded-[8px] bg-surface-container-low p-4">
  ...
</div>
<div className="rounded-[8px] bg-surface-container-low p-4">
  ...
</div>

// after
<div className="rounded-[1.5rem] bg-surface-container-low p-4">
  ...
</div>
<div className="rounded-[1.5rem] bg-surface-container-low p-4">
  ...
</div>
```

- [ ] **Step 6: Round past delivery cards**

In `components/dashboard/dashboard-content.tsx`, find the past delivery article (around line 156):
```tsx
className="flex flex-col overflow-hidden rounded-[8px] bg-surface-container-high"
```
Change to:
```tsx
className="paper-panel flex flex-col overflow-hidden rounded-[2rem]"
```

- [ ] **Step 7: Round the tracking note section at bottom**

In `components/dashboard/dashboard-content.tsx`, find the bottom tracking note section (around line 189):
```tsx
<section className="ghost-border mt-10 rounded-[8px] bg-surface-container-low p-6 lg:col-span-3">
```
Change to:
```tsx
<section className="paper-panel mt-10 rounded-[2rem] p-6 lg:col-span-3">
```

- [ ] **Step 8: Verify tracking page**

Open `http://localhost:3000/tracking`. Should show:
- No fixed sidebar on left
- No "Logout" link anywhere
- Full-width content
- Live status badge at top instead of profile image card
- Rounded cards throughout
- Feels like a public service console, not a member dashboard

---

## Task 4: How-it-works page — add editorial rounding

**Files:**
- Modify: `app/how-it-works/page.tsx`

- [ ] **Step 1: Round the three workflow step cards**

In `app/how-it-works/page.tsx`, find the step article element (around line 46):
```tsx
className="ghost-border flex aspect-square flex-col justify-between bg-surface-container-high p-8"
```
Change to:
```tsx
className="paper-panel flex aspect-square flex-col justify-between rounded-[2rem] p-8"
```

- [ ] **Step 2: Round the workflow detail cards**

In `app/how-it-works/page.tsx`, find the workflowDetails article element (around line 65):
```tsx
className="ghost-border grid grid-cols-1 gap-8 bg-surface-container p-8 md:grid-cols-[160px_1fr]"
```
Change to:
```tsx
className="paper-panel grid grid-cols-1 gap-8 rounded-[2rem] p-8 md:grid-cols-[160px_1fr]"
```

Also update the bullet list items inside (around line 82):
```tsx
className="rounded-[8px] bg-surface-container-low p-4 text-sm font-light text-on-surface"
```
Change to:
```tsx
className="rounded-[1.2rem] bg-surface-container-low p-4 text-sm font-light text-on-surface"
```

- [ ] **Step 3: Round the tracking CTA section**

In `app/how-it-works/page.tsx`, find the tracking section (around line 92):
```tsx
<section className="ghost-border mt-16 bg-surface-container-low p-8">
```
Change to:
```tsx
<section className="paper-panel mt-16 rounded-[2rem] p-8">
```

- [ ] **Step 4: Verify**

Open `http://localhost:3000/how-it-works`. Step cards should have large rounded corners. Detail cards should look like paper cards. The page should match the editorial system.

---

## Task 5: Portfolio page — round image cards

**Files:**
- Modify: `app/portfolio/page.tsx`

- [ ] **Step 1: Round portfolio image wrappers**

In `app/portfolio/page.tsx`, find the image wrapper div (around line 34):
```tsx
className="ghost-border relative aspect-[4/5] overflow-hidden rounded-[8px]"
```
Change to:
```tsx
className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-outline-variant/50"
```

- [ ] **Step 2: Verify**

Open `http://localhost:3000/portfolio`. Images should have large rounded corners matching the home portfolio section.

---

## Task 6: Booking form — label fix and corner rounding

**Files:**
- Modify: `components/booking/booking-form.tsx`

- [ ] **Step 1: Fix the exposed "Uber-style booking clarity" label**

In `components/booking/booking-form.tsx`, find the header label (around line 103):
```tsx
<p className="mb-4 text-[10px] font-bold uppercase tracking-[0.3em] text-primary">
  Uber-style booking clarity
</p>
```
Change to:
```tsx
<p className="mb-4 text-[10px] font-bold uppercase tracking-[0.3em] text-primary">
  Guided shoot booking
</p>
```

- [ ] **Step 2: Round the submitted-state confirmation card**

In `components/booking/booking-form.tsx`, find the submitted state section card (around line 119):
```tsx
<section className="ghost-border bg-surface-container p-8 shadow-ambient sm:p-10">
```
Change to:
```tsx
<section className="paper-panel rounded-[2rem] p-8 sm:p-10">
```

- [ ] **Step 3: Verify**

Open `http://localhost:3000/booking`. Confirm the header micro-label reads "Guided shoot booking". Fill out step 1 and submit to see the confirmation card is rounded.

---

## Task 7: Booking sub-components — consistent rounding

**Files:**
- Modify: `components/booking/booking-step.tsx`
- Modify: `components/booking/booking-progress.tsx`
- Modify: `components/booking/booking-status-tracker.tsx`
- Modify: `components/booking/booking-summary.tsx`
- Modify: `components/booking/package-recommendation-card.tsx`

- [ ] **Step 1: Round BookingStep badge**

In `components/booking/booking-step.tsx`, find the step number span (line 18):
```tsx
<span className="bg-primary px-3 py-1 text-xs font-bold text-on-primary">
  {stepNumber}
</span>
```
Change to:
```tsx
<span className="rounded-full bg-primary px-3 py-1 text-xs font-bold text-on-primary">
  {stepNumber}
</span>
```

- [ ] **Step 2: Round BookingProgress step buttons**

In `components/booking/booking-progress.tsx`, find the step button className block (lines 32–36):
```tsx
index === currentStep
  ? "bg-primary px-3 py-3 text-left text-xs font-bold uppercase tracking-[0.18em] text-on-primary"
  : index < currentStep
    ? "bg-surface-container-highest px-3 py-3 text-left text-xs font-bold uppercase tracking-[0.18em] text-on-surface"
    : "bg-surface-container-low px-3 py-3 text-left text-xs font-bold uppercase tracking-[0.18em] text-on-surface-variant/60"
```
Change to:
```tsx
index === currentStep
  ? "rounded-[1rem] bg-primary px-3 py-3 text-left text-xs font-bold uppercase tracking-[0.18em] text-on-primary"
  : index < currentStep
    ? "rounded-[1rem] bg-surface-container-highest px-3 py-3 text-left text-xs font-bold uppercase tracking-[0.18em] text-on-surface"
    : "rounded-[1rem] bg-surface-container-low px-3 py-3 text-left text-xs font-bold uppercase tracking-[0.18em] text-on-surface-variant/60"
```

- [ ] **Step 3: Round BookingStatusTracker outer and inner cards**

In `components/booking/booking-status-tracker.tsx`, find the outer section className (line 19):
```tsx
className={cn("ghost-border bg-surface-container p-6 sm:p-8", className)}
```
Change to:
```tsx
className={cn("paper-panel rounded-[2rem] p-6 sm:p-8", className)}
```

Find the inner status card div className (line 35 area):
```tsx
className={cn(
  "rounded-[8px] p-4",
  isCurrent && "border border-primary bg-primary/10",
  isComplete && "bg-surface-container-high",
  !isComplete && !isCurrent && "bg-surface-container-low"
)}
```
Change to:
```tsx
className={cn(
  "rounded-[1.5rem] p-4",
  isCurrent && "border border-primary bg-primary/10",
  isComplete && "bg-surface-container-high",
  !isComplete && !isCurrent && "bg-surface-container-low"
)}
```

- [ ] **Step 4: Round BookingSummary outer container and inner items**

In `components/booking/booking-summary.tsx`, find the outer section div (line 33):
```tsx
<div className="ghost-border bg-surface-container p-6 sm:p-8">
```
Change to:
```tsx
<div className="paper-panel rounded-[2rem] p-6 sm:p-8">
```

Also update the price badge inside it (line 43):
```tsx
<div className="rounded-[8px] bg-primary px-5 py-4 text-on-primary">
```
Change to:
```tsx
<div className="rounded-[1.5rem] bg-primary px-5 py-4 text-on-primary">
```

In the `SummaryItem` component (line 17), find:
```tsx
<div className="rounded-[8px] bg-surface-container-low p-4">
```
Change to:
```tsx
<div className="rounded-[1.2rem] bg-surface-container-low p-4">
```

- [ ] **Step 5: Round PackageRecommendationCard outer and inner cards**

In `components/booking/package-recommendation-card.tsx`, find the outer aside element (line 41):
```tsx
<aside className={cn("ghost-border bg-surface-container p-6 shadow-ambient", className)}>
```
Change to:
```tsx
<aside className={cn("paper-panel rounded-[2rem] p-6", className)}>
```

Find the two stat mini-cards (lines 54, 61):
```tsx
<div className="rounded-[8px] bg-surface-container-low p-4">
  ...
</div>
<div className="rounded-[8px] bg-surface-container-low p-4">
  ...
</div>
```
Change both to:
```tsx
<div className="rounded-[1.5rem] bg-surface-container-low p-4">
  ...
</div>
<div className="rounded-[1.5rem] bg-surface-container-low p-4">
  ...
</div>
```

Find the service fit notes div (line 85):
```tsx
<div className="mt-6 space-y-2 rounded-[8px] bg-surface-container-low p-4">
```
Change to:
```tsx
<div className="mt-6 space-y-2 rounded-[1.5rem] bg-surface-container-low p-4">
```

- [ ] **Step 6: Verify booking flow**

Open `http://localhost:3000/booking`. Walk through all 6 steps:
- Step badges should be rounded-full pills
- Step navigator buttons should have `rounded-[1rem]`
- The recommendation card sidebar should have large rounded corners
- Review step should show rounded summary cards
- Status tracker should show rounded outer panel with rounded inner status items

---

## Task 8: Auth panel — round form panel

**Files:**
- Modify: `components/auth/auth-panel.tsx`

- [ ] **Step 1: Round the main form panel**

In `components/auth/auth-panel.tsx`, find the form container div (around line 40):
```tsx
<div className="ghost-border rounded-[8px] bg-surface-container/70 p-8 backdrop-blur-xl md:p-12">
```
Change to:
```tsx
<div className="paper-panel rounded-[2rem] p-8 md:p-12">
```

- [ ] **Step 2: Round the stat cards at the bottom of the form**

In `components/auth/auth-panel.tsx`, find the two stat cards (around lines 169–181):
```tsx
<div className="rounded-[8px] border border-outline-variant/10 bg-surface-container-high px-4 py-4">
  ...
</div>
<div className="rounded-[8px] border border-outline-variant/10 bg-surface-container-high px-4 py-4">
  ...
</div>
```
Change both to:
```tsx
<div className="rounded-[1.5rem] border border-outline-variant/50 bg-white/80 px-4 py-4">
  ...
</div>
<div className="rounded-[1.5rem] border border-outline-variant/50 bg-white/80 px-4 py-4">
  ...
</div>
```

- [ ] **Step 3: Verify**

Open `http://localhost:3000/auth`. The form panel should have large rounded corners. Stat cards at bottom should have soft rounded corners. Page should feel like a simple public service access portal.

---

## Final verification checklist

- [ ] Homepage: white/off-white background, dark navy text, blue accents
- [ ] Header: "Track Our Shoots" link + "Ready to Book" primary CTA visible on desktop
- [ ] Tracking: no sidebar, no Logout link, public console feel, rounded cards
- [ ] How-it-works: all cards rounded with `paper-panel` treatment
- [ ] Portfolio: images have `rounded-[2rem]` corners
- [ ] Booking: "Guided shoot booking" label, all sub-components rounded
- [ ] Auth: form panel rounded, stat cards rounded
- [ ] All pages share same bright editorial look — white surfaces, blue accents, dark ink text
