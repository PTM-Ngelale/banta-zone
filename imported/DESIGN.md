---
name: BantaZone High-Octane
colors:
  surface: '#111125'
  surface-dim: '#111125'
  surface-bright: '#37374d'
  surface-container-lowest: '#0c0c1f'
  surface-container-low: '#1a1a2e'
  surface-container: '#1e1e32'
  surface-container-high: '#28283d'
  surface-container-highest: '#333348'
  on-surface: '#e2e0fc'
  on-surface-variant: '#e2bebf'
  inverse-surface: '#e2e0fc'
  inverse-on-surface: '#2f2e43'
  outline: '#a9898a'
  outline-variant: '#5a4042'
  surface-tint: '#ffb2b7'
  primary: '#ffb2b7'
  on-primary: '#67001c'
  primary-container: '#fc536d'
  on-primary-container: '#5b0017'
  inverse-primary: '#b71d3f'
  secondary: '#a9c8fc'
  on-secondary: '#09305c'
  secondary-container: '#294a77'
  on-secondary-container: '#9bbaee'
  tertiary: '#bbc5eb'
  on-tertiary: '#252f4d'
  tertiary-container: '#8590b3'
  on-tertiary-container: '#1e2946'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#ffdadb'
  primary-fixed-dim: '#ffb2b7'
  on-primary-fixed: '#40000e'
  on-primary-fixed-variant: '#91002b'
  secondary-fixed: '#d5e3ff'
  secondary-fixed-dim: '#a9c8fc'
  on-secondary-fixed: '#001b3c'
  on-secondary-fixed-variant: '#274774'
  tertiary-fixed: '#dae1ff'
  tertiary-fixed-dim: '#bbc5eb'
  on-tertiary-fixed: '#0f1a37'
  on-tertiary-fixed-variant: '#3b4665'
  background: '#111125'
  on-background: '#e2e0fc'
  surface-variant: '#333348'
typography:
  display:
    fontFamily: Anton
    fontSize: 48px
    fontWeight: '400'
    lineHeight: 48px
    letterSpacing: 0.02em
  headline-lg:
    fontFamily: Anton
    fontSize: 32px
    fontWeight: '400'
    lineHeight: 36px
    letterSpacing: 0.03em
  headline-lg-mobile:
    fontFamily: Anton
    fontSize: 28px
    fontWeight: '400'
    lineHeight: 32px
  headline-md:
    fontFamily: Anton
    fontSize: 24px
    fontWeight: '400'
    lineHeight: 28px
  title-lg:
    fontFamily: Archivo Narrow
    fontSize: 20px
    fontWeight: '700'
    lineHeight: 24px
  body-lg:
    fontFamily: Archivo Narrow
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 26px
  body-md:
    fontFamily: Archivo Narrow
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 22px
  label-lg:
    fontFamily: Archivo Narrow
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 18px
    letterSpacing: 0.05em
  label-sm:
    fontFamily: Archivo Narrow
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  unit: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  container-margin: 16px
  gutter: 12px
---

## Brand & Style

The design system is engineered to capture the electric atmosphere of African football stadiums—loud, unapologetic, and fiercely competitive. The target audience consists of young, tech-savvy football fanatics who thrive on real-time engagement and high-stakes banter.

The visual style is **High-Contrast / Bold**. It leverages deep, nocturnal backgrounds to make vibrant accent colors "pop" with neon-like intensity. The aesthetic prioritizes speed and impact, using aggressive typography and sharp visual hierarchies to mimic the adrenaline of a last-minute goal. The UI should feel immersive, like a broadcast sports ticker, but with the tactile responsiveness of a modern social platform.

## Colors

The palette is built on a foundation of "Stadium Shadows"—a series of deep navies that provide more depth than pure black. 

- **Primary (#E94560):** "Pitch Red." Used for high-action triggers, live indicators, and critical branding moments. It represents the passion and heat of the banter.
- **Secondary (#0F3460):** "Electric Blue." Used for interactive elements that are secondary to the main action, such as active tab states or secondary buttons.
- **Tertiary (#16213E):** "Locker Room." Used for card backgrounds and elevated surface areas to create subtle separation from the base.
- **Neutral (#1A1A2E):** "Midnight Pitch." The primary background color for the entire application.

**Functional Colors:**
- **Success:** #00D1FF (Electric Cyan) - reflects the energy of a win.
- **Surface:** #252545 - for input fields and subtle borders.

## Typography

The typography system uses a "Power-Forward" approach. **Anton** is the voice of the app—condensed, heavy, and impactful. It is used exclusively for headlines and scorelines to command attention. 

**Archivo Narrow** handles the heavy lifting for banter threads, news feeds, and data. Its condensed nature allows for high information density, essential for fast-moving chat environments and league tables.

- **Headlines:** Always uppercase or tight-tracked to maintain a "breaking news" urgency.
- **Body:** High legibility against dark backgrounds; use medium weights (500-600) for usernames to ensure they stand out in threads.

## Layout & Spacing

This design system utilizes a **Fluid Grid** optimized for mobile-first consumption (390px base). The rhythm is based on a **4px baseline shift** to maintain tight, energetic proportions.

- **Margins:** A standard 16px lateral margin ensures content doesn't bleed into the edges of modern bezel-less displays.
- **Stacking:** Use tight vertical spacing (8px) between related chat bubbles, but larger gaps (24px) between distinct sections like "Live Matches" and "Trending Banter."
- **Safe Areas:** Adhere strictly to the iOS/Android home indicator and notch safe zones, utilizing the primary background color to bleed into these areas for an immersive feel.

## Elevation & Depth

In this dark-mode-first system, depth is achieved through **Tonal Layering** and **High-Contrast Outlines** rather than traditional shadows.

1.  **Base:** The Neutral color (#1A1A2E).
2.  **Surface:** Cards and containers use Tertiary (#16213E) with a 1px solid stroke of #252545 to define edges without adding "mushy" shadows.
3.  **Active:** Interactive elements use the Primary (#E94560) or Secondary (#0F3460) colors.
4.  **Floating Elements:** For FABs or modal overlays, use a subtle "Outer Glow" in the Primary color (low opacity) instead of a black shadow to simulate a neon stadium light effect.

## Shapes

The shape language is **Soft (0.25rem)**. While the brand is aggressive, slightly rounded corners ensure the UI feels like a modern digital product and not a legacy terminal.

- **Buttons & Inputs:** Use the base 4px (0.25rem) radius for a "chiselled" look.
- **Chat Bubbles:** Use 12px (0.75rem) on three corners, with the corner pointing to the user remaining sharp (0px) to indicate directionality.
- **Match Cards:** Use 8px (0.5rem) to differentiate structural containers from interactive components.

## Components

**Buttons:**
- **Primary:** High-impact Pitch Red (#E94560) with white text. Use uppercase Anton for the label. High-energy state: add a subtle horizontal gradient to a slightly darker red.
- **Secondary:** Transparent background with an Electric Blue (#0F3460) 2px border.

**Cards:**
- Match cards should have a "Glass-Dark" feel: Tertiary background, 1px Surface stroke, and high-contrast typography for scores. Use the Success color (#00D1FF) for "Live" indicators.

**Chat Bubbles:**
- **User:** Secondary Color (#0F3460) with white text, aligned right.
- **Others:** Tertiary Color (#16213E) with a Surface stroke, aligned left.
- **Banter "Fire" Level:** Small badges on bubbles indicating how many "laughs" or "roasts" a message has received, using the Primary color.

**Input Fields:**
- Full-width, #252545 background, minimal 4px rounding. The "Send" button should be a square icon button using the Primary color for maximum visibility.

**Score Ticker:**
- A fixed-position element at the top or bottom using a high-density version of the display typography. Background should be slightly translucent with a backdrop-blur of 10px.