# Design System Strategy: The Golden Lens

## 1. Overview & Creative North Star
The Creative North Star for this design system is **"The Golden Lens."** 

We are not building a standard booking utility; we are crafting a digital gallery that mirrors the precision and prestige of high-end architectural photography. The aesthetic moves away from the "flat web" by embracing **Editorial Tension**—the juxtaposition of vast, dark negative space with razor-sharp typography and luminous gold accents. 

To break the "template" look, this system utilizes intentional asymmetry. Content shouldn't always sit centered; it should feel like it was placed by a curator. We use "The Golden Lens" to focus the user’s eye using light (gradients), depth (layering), and focus (glassmorphism).

---

## 2. Colors & Surface Logic
The palette is rooted in a "Noir" foundation, using depth and luminosity rather than color to define hierarchy.

### The "No-Line" Rule
Standard UI relies on lines to separate ideas. In this design system, **1px solid borders for sectioning are strictly prohibited.** Boundaries must be defined through:
- **Background Tonal Shifts:** A section using `surface-container-low` (#1C1B1B) sitting against the primary `background` (#131313).
- **Negative Space:** Using the spacing scale to create "islands" of content.

### Surface Hierarchy & Nesting
Treat the UI as a physical stack of high-end materials.
- **Base Layer:** `surface` (#131313) or `surface-container-lowest` (#0E0E0E) for the deepest immersion.
- **Secondary Layer:** `surface-container` (#201F1F) for content blocks.
- **Top Layer:** `surface-container-highest` (#353534) for floating elements or active states.

### The "Glass & Gradient" Rule
To achieve a "premium studio" vibe, use **Glassmorphism** for navigation bars and floating overlays. 
- **Recipe:** `surface-container` at 70% opacity + `backdrop-blur: 20px`.
- **Signature Texture:** For primary CTAs, do not use flat gold. Use a subtle linear gradient from `primary` (#E6C364) to `primary-container` (#C9A84C) at a 135-degree angle to mimic the reflection of light on metallic hardware.

---

## 3. Typography
We use **Inter** as a high-performance, modern sans-serif. The hierarchy is designed to feel like a premium architecture magazine.

- **Display & Headlines:** Use `display-lg` and `headline-lg` with `font-weight: 700` and `letter-spacing: -0.02em`. These are your "shout" moments—bold, confident, and authoritative.
- **Body Copy:** Use `body-lg` or `body-md` with `font-weight: 300` or `400`. The lighter weight creates a sophisticated, airy feel that prevents the dark interface from feeling "heavy."
- **Labels:** Use `label-md` in `all-caps` with `letter-spacing: 0.1em` for small utility text (e.g., "SQUARE FOOTAGE" or "TIMESTAMP"). This adds a technical, blueprint-like precision.

---

## 4. Elevation & Depth
We define hierarchy through **Tonal Layering** and light physics.

### The Layering Principle
Avoid traditional box-shadows. Instead, achieve lift by "stacking" surface tokens. Place a `surface-container-high` card on a `surface-container-low` background. This creates a natural, soft transition that feels expensive.

### Ambient Shadows
If a floating effect is required (e.g., a booking modal), shadows must be:
- **Color:** A tinted version of the background (e.g., `#000000`).
- **Style:** Extra-diffused (Blur: 40px+, Spread: -5px) at 15% opacity. It should look like an ambient occlusion shadow, not a drop shadow.

### The "Ghost Border" Fallback
While we avoid structural lines, the user request for "gold borders" is interpreted as **Ghost Borders**. These are `1px` strokes using the `primary` (#E6C364) token at **20% opacity**. This creates a "glint" of light on the edge of a card rather than a heavy frame.

---

## 5. Components

### Buttons
- **Primary:** Gold gradient (`primary` to `primary-container`), black text (`on-primary`), `0.25rem` (default) corner radius. Use high horizontal padding (e.g., 2rem) to feel more "boutique."
- **Secondary (The Ghost):** No fill. A `1px` border using `outline-variant` at 40% opacity. Gold text on hover.
- **Tertiary:** Text-only, `all-caps`, with a gold underline that grows from 0% to 100% width on hover.

### Refined Form Inputs
- **Style:** Underline-only or `surface-container-lowest` filled boxes. 
- **Focus State:** The bottom border transforms into a `primary` gold line. 
- **Placeholder Text:** Use `on-surface-variant` at 50% opacity to maintain the minimalist aesthetic.

### Architectural Cards
- **Structure:** No dividers. Use `surface-container-high` as the card background.
- **Photography:** Images should occupy 60-100% of the card area. 
- **The Frame:** Use the Ghost Border (20% gold) to give the image a "framed gallery" feel.

### Selection Chips
- Use `surface-container-highest` for unselected and `primary` with `on-primary` text for selected. Roundedness should be `full` (9999px) to contrast with the sharp architectural lines of the rest of the UI.

---

## 6. Do's and Don'ts

### Do:
- **Embrace White Space:** Use the distance between elements as a way to convey "luxury." Crowded layouts feel cheap.
- **Use High-Contrast Images:** Ensure architectural photography has deep blacks to blend into the `background` (#131313).
- **Scale Typography:** Use a massive difference between your `display-lg` and `body-sm` to create a dynamic visual rhythm.

### Don't:
- **Don't use 100% White:** For body text, use `on-surface` (#E5E2E1). Pure white (#FFFFFF) is too harsh on a near-black background and causes eye strain.
- **Don't use standard Shadows:** If it looks like a default CSS box-shadow, it's wrong. Think "ambient light," not "drop shadow."
- **Don't use Grid Borders:** Never use lines to separate list items. Use a `4px` gap or a subtle background shift on hover.
- **Don't use Rounded Corners > 8px:** Keep the `DEFAULT` (4px) or `lg` (8px) for cards and inputs to maintain a professional, "sharply tailored" look. Reserve `full` rounding only for small UI tags or chips.