# 24HR Shoots -- Codex Frontend Build Brief

## Purpose of this document

This brief is for **Codex** to continue the **frontend build only** of the 24HR Shoots website and dashboard experience.

This is **not** a rebrand, redesign, or reinterpretation task.
Codex must preserve the current visual direction, existing structure, and premium aesthetic unless an explicit future edit says otherwise.

The immediate priority is to:

1. keep the current site style intact,
2. keep the existing sections and feel intact,
3. replace the **old header/navigation behavior** with the newly requested header behavior and visual treatment,
4. prepare the frontend so future edits can be made cleanly without rebuilding from scratch.

---

# 1. Core instruction to Codex

## Read this first

You are working on an existing project direction that already has:

- a project PRD,
- existing HTML screens and section references,
- an established luxury-premium visual language,
- a specific requested edit direction for the header,
- and a strict instruction to **not change the general look unless explicitly requested**.

Your job is to build the **fully functional frontend** while preserving the current design language.

You are **not** being asked to invent a new UI system.
You are **not** being asked to improve the branding with your own taste.
You are **not** being asked to replace layouts just because you think something else looks cleaner.

You must treat the current design references as the source of truth.

---

# 2. Non-negotiable build rule

## Do not change the look unless requested

The current site already has a direction:

- dark luxury look,
- near-black surfaces,
- white typography,
- gold accent treatment,
- premium studio feel,
- high-contrast hero sections,
- clean card-based surfaces,
- minimal but polished motion,
- sharp modern real-estate positioning.

This look must remain intact.

### Codex must not:

- redesign sections because it thinks another layout is better,
- change spacing scales without reason,
- swap fonts,
- swap color palette,
- change card shapes,
- replace the visual hierarchy,
- change section ordering,
- simplify premium elements into a generic SaaS look,
- convert the current tone into a playful or startup-looking website,
- remove luxury styling details,
- add random gradients, glassmorphism, shadows, or animations beyond what fits the current style,
- introduce a completely different navigation/header concept.

### Codex must:

- preserve the current aesthetic,
- preserve the current premium positioning,
- preserve current sections unless specifically instructed to edit them,
- preserve current copy direction unless copy needs slight technical cleanup,
- only change the parts explicitly requested.

---

# 3. Immediate build priority

## Priority edit

**Replace the old header/navigation with the newly requested header direction from the edit notes.**

Everything else should stay as-is for now unless needed for technical integration.

That means:

- homepage body stays aligned with the current design,
- booking flow stays aligned with the current design,
- sign up / login styling direction stays aligned with the current design,
- dashboard styling direction stays aligned with the current design,
- service blocks, pricing, gallery, and workflow sections remain visually consistent with the existing direction.

Only the header/nav should be updated right now according to the latest request.

If there is any conflict between the older header code and the newer edit note, **the newer edit note wins**.

---

# 4. Project context Codex must understand

## Brand / product

**24HR Shoots** is a premium rapid-response real estate photography platform.

Core promise:

- Book today
- Shoot quickly
- Deliver within 24 hours

Target audience:

- real estate agents,
- Airbnb / short-term rental hosts,
- property developers,
- private sellers.

Brand feel:

- "Uber meets Premium Studio"
- urgent but polished
- premium but not flashy
- modern architectural
- mobile-first for busy agents
- high-end but conversion-focused

---

# 5. Existing explorer structure Codex will find

These folders already exist and should be used for reference before building:

- `booking_form` -- contains code and screen reference
- `client_dashboard` -- contains code and screen reference
- `homepage` -- contains code and screen reference
- `lux_studio` -- first version design markdown
- `sign_up_login` -- contains code and screen reference

## Instruction

Before changing anything, inspect these folders and infer:

- current design system,
- spacing rhythm,
- current typography usage,
- border radius usage,
- color treatment,
- card styling,
- button style,
- section ordering,
- layout behavior across pages.

Do not rebuild blindly.
Use these as visual and structural anchors.

---

# 6. Technical stack instruction

Codex must build this using:

- **React**
- **Next.js**
- **Tailwind CSS**

## Required technical direction

- Use **React components** for all reusable UI sections.
- Use **Next.js app structure** that is clean and scalable.
- Use **Tailwind CSS** for styling.
- Keep styling utility-based and consistent.
- Break repeated UI into reusable components.
- Keep frontend architecture clean enough for future backend wiring.

## Componentization guidance

Create reusable components where appropriate, for example:

- `Header`
- `MobileMenu`
- `HeroSection`
- `WorkflowSection`
- `PortfolioGrid`
- `PricingCards`
- `BookingForm`
- `FormStep`
- `DashboardSidebar`
- `DashboardCard`
- `Footer`
- shared `Button`, `Input`, `Chip`, `SectionHeading`, `Container`

Do not over-engineer.
Do not create abstraction for the sake of abstraction.
Only extract what is genuinely reusable.

---

# 7. What Codex should use for styling

## Use Tailwind for:

- layout,
- spacing,
- typography,
- borders,
- sizing,
- state styles,
- responsiveness,
- hover/focus states,
- dark theme consistency.

## Keep consistent with current style:

- near-black backgrounds,
- white/off-white typography,
- gold accent color,
- subtle premium borders,
- restrained hover states,
- crisp rounded cards,
- strong uppercase micro-labels where already used,
- bold hero typography.

## Avoid:

- random Tailwind classes that shift the style away from current references,
- inconsistent radius values,
- inconsistent horizontal padding,
- generic blue defaults,
- default browser focus styles,
- clashing animation utilities.

---

# 8. Motion and interaction guidance

Motion should be minimal and premium.
The site must feel fast, sharp, and intentional.

## Allowed motion

- subtle hover scale on primary CTAs,
- smooth opacity transitions,
- restrained card hover changes,
- tasteful section interactions,
- refined navigation interactions,
- polished mobile menu transitions.

## Do not use

- excessive parallax,
- bouncy gimmicky motion,
- long reveal animations,
- dramatic scroll hijacking,
- flashy loaders,
- animations that hurt performance.

If a motion effect is not necessary, leave it out.

---

# 9. Image policy

## Very important

Do **not** use AI-generated images.
Do **not** use image generation tools.
Do **not** use placeholder visuals that damage brand quality.

If images are needed:

- use **real stock images**, preferably from **Pexels**,
- choose images that match the premium architectural / real-estate photography direction,
- verify image quality before inserting,
- verify that the image matches the section context,
- verify composition quality,
- verify that it does not look cheap, overly staged, or low-resolution,
- prefer luxury interiors, high-end exteriors, clean architectural lines, twilight shots, premium kitchen/living spaces, and polished property visuals.

## Image selection rules

Only use images that feel:

- premium,
- editorial,
- architectural,
- crisp,
- clean,
- commercially credible.

Avoid images that look:

- too generic,
- low resolution,
- amateur,
- cluttered,
- overly warm in a cheap way,
- oversaturated,
- obviously fake or overprocessed.

## Before inserting any image

Confirm:

1. the image is high quality,
2. the framing matches the section,
3. the image supports the brand,
4. the image does not weaken the luxury feel.

---

# 10. Header / navigation implementation instruction

## Current task

Replace the old header with the newly requested header behavior and design direction from the edit notes.

## Important constraint

Do not let this header replacement accidentally redesign the full homepage.

The new header should feel native to the existing site, not imported from a different product.

## Header requirements

The header should:

- match the current premium dark aesthetic,
- feel clean and modern,
- be responsive,
- work on mobile and desktop,
- integrate properly with the existing homepage sections,
- preserve existing brand hierarchy,
- keep CTA behavior clear,
- support scroll behavior cleanly if required by the latest edit note,
- not visually overpower the hero.

## Codex should ensure

- logo / wordmark treatment is consistent,
- nav links are aligned with current sections,
- CTA styling matches the current premium button language,
- spacing is balanced,
- sticky/fixed behavior is intentional,
- mobile menu is clean and not generic,
- accessibility is respected,
- the header does not break the hero spacing.

## Codex must not

- invent new brand styling for the header,
- use a default template navbar,
- use oversized rounded pills unless already aligned to the current design,
- add unnecessary badges or utility items,
- change the website tone through the header redesign.

---

# 11. Homepage implementation rules

The homepage must remain aligned with current references.

## Preserve these core sections

- Hero section
- 3-step workflow / how it works
- Portfolio / selected work / image showcase
- Service capability section
- Pricing section
- Footer

## Homepage behavior

- smooth section flow,
- mobile-first responsiveness,
- strong CTA visibility,
- high readability,
- premium imagery treatment,
- no jarring layout jumps.

## Do not

- reorder sections without instruction,
- introduce brand-new sections,
- add unnecessary testimonials, FAQs, or blog sections unless later requested,
- replace current page structure with a SaaS landing template.

---

# 12. Booking form implementation rules

The booking form is a core conversion asset.
It must feel premium but also practical.

## Must support the 5 logical sections from the PRD

1. Client Info
2. Property Details
3. Shoot Readiness
4. Scheduling
5. Specific Requirements

## Frontend requirements

- multi-step flow or clearly progressive structure,
- visible progress state,
- clear labels,
- mobile usability,
- validation-ready component structure,
- easy future integration with submission logic,
- smooth next/back behavior,
- no clutter.

## Preserve tone

The booking form should still feel like part of the same premium brand system.
It must not feel like a generic Typeform clone.

## Do not

- overcomplicate the form visuals,
- add too many decorative distractions,
- sacrifice clarity for style,
- replace the current styling direction with a plain admin look.

---

# 13. Sign up / login implementation rules

The sign up / login screen should keep its luxury dark aesthetic.
It should remain visually aligned with the current platform and not become a generic authentication template.

## Keep

- centered premium panel feel,
- strong branding,
- restrained glass / overlay treatment only if already aligned with current style,
- polished but minimal inputs,
- premium button treatment.

## Do not

- make auth screens look like a generic SaaS dashboard,
- use bright default provider button styling without harmonizing it,
- introduce unnecessary copy blocks.

---

# 14. Client dashboard implementation rules

The dashboard should feel like the same brand ecosystem as the public site.

## Keep

- dark premium shell,
- clean sidebar/nav behavior,
- cards with refined borders,
- project / shoot status visibility,
- elegant hierarchy,
- clear use of accent color for status and emphasis.

## Do not

- make the dashboard too enterprise-heavy,
- switch into a generic admin panel look,
- overpack data density,
- redesign dashboard cards unless requested.

---

# 15. Responsive behavior rules

The site must be mobile-first.
Real estate agents will often use it on the move.

## Codex must ensure

- header works cleanly on mobile,
- hero scales elegantly,
- form fields are usable on small screens,
- cards stack logically,
- dashboard adapts without breaking,
- text remains readable,
- buttons remain tappable,
- spacing remains premium even on small devices.

## Do not

- let desktop spacing collapse poorly on mobile,
- shrink text too aggressively,
- create horizontal overflow,
- hide critical CTAs on mobile.

---

# 16. Accessibility and frontend quality rules

Codex should implement good frontend hygiene.

## Must include

- semantic HTML structure,
- accessible buttons and links,
- proper labels for inputs,
- keyboard-friendly navigation,
- visible focus states styled to match brand,
- sensible alt text handling,
- responsive image handling,
- clean component props.

## Should avoid

- div soup,
- inaccessible mobile nav,
- clickable elements without proper semantics,
- missing labels in forms,
- broken tab order.

---

# 17. Code quality rules

## Codex should produce code that is

- readable,
- modular,
- maintainable,
- easy to extend,
- consistent,
- not overcomplicated.

## Use

- clear file naming,
- clear folder structure,
- reusable components where sensible,
- constants for repeated nav items / pricing data / workflow data where helpful,
- typed props if TypeScript is being used in the existing stack,
- clean state management for UI interactions.

## Do not

- dump everything into one massive page file,
- hardcode repeated structures unnecessarily,
- create brittle layout hacks,
- leave dead code,
- mix unrelated concerns into one component.

---

# 18. Suggested implementation approach for Codex

## Step 1 - inspect and map the current project

- Review `homepage`, `booking_form`, `client_dashboard`, `sign_up_login`, and `lux_studio`
- Identify reusable patterns
- Identify the current header implementation and all places it appears
- Map the differences between old header and requested new header

## Step 2 - establish reusable frontend structure

- Create or refine shared layout primitives
- Create shared UI components for buttons, inputs, section containers, labels, and cards
- Preserve current styling language exactly

## Step 3 - replace header only

- Implement the requested new header
- Wire it across relevant screens
- Confirm desktop and mobile behavior
- Confirm hero spacing still works
- Confirm no layout regressions

## Step 4 - stabilize remaining existing pages

- Keep existing homepage sections visually intact
- Keep booking form direction intact
- Keep sign up / login intact
- Keep dashboard direction intact
- Only make technical adjustments needed for consistency

## Step 5 - verify frontend quality

- Test responsiveness
- Test navigation states
- Test hover/focus states
- Test no overflow
- Test visual consistency across pages

---

# 19. Do's and don'ts summary

## Do

- preserve the exact visual direction as much as possible,
- use React + Next.js + Tailwind,
- inspect existing folders before editing,
- replace the header based on the newest edit direction,
- keep other sections visually unchanged for now,
- use high-quality real stock imagery from Pexels if needed,
- verify image quality before insertion,
- keep the site premium, fast, and mobile-first,
- write modular maintainable code,
- prepare the frontend for later backend integration.

## Don't

- redesign the website,
- improvise a new brand look,
- replace layouts without instruction,
- use AI-generated images,
- use poor-quality placeholders,
- add unnecessary sections,
- overanimate the experience,
- turn the interface into a generic SaaS template,
- let the new header force a different visual language,
- make unrelated edits "while you're there."

---

# 20. Definition of success for this Codex task

This task is successful only if:

- the project still looks like the same 24HR Shoots product,
- the premium dark luxury feel is preserved,
- the old header is replaced with the newly requested one,
- the rest of the site remains visually coherent,
- the frontend is cleanly componentized,
- the project is ready for future step-by-step edits.

If Codex is uncertain between "improving" something and "preserving" something, it must choose **preserving**.

---

# 21. Final instruction to Codex

Treat the current build as an evolving premium product, not a blank canvas.
Respect the existing design references.
Respect the current visual system.
Respect the instruction to only change what is asked.

Build with discipline.
Preserve first.
Edit second.
Do not freestyle.
