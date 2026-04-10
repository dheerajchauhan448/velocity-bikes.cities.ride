# Design Brief — Velocity Bikes: Smart Bike-Sharing Platform

## Tone & Differentiation
Premium modern mobility platform. Bold, confident, sustainable-forward. Eco-conscious without sacrifice of visual richness. Animated, interactive, real-time-feeling. No generic SaaS defaults.

## Palette (OKLCH — Light Mode)
| Token | OKLCH | Usage |
|-------|-------|-------|
| Primary | 0.54 0.15 142 | Emerald green — CTAs, station pins (8+ bikes), primary UI |
| Secondary | 0.84 0.15 142 | Soft sage — inactive elements, secondary actions |
| Accent | 0.65 0.17 142 | Bright lime — highlights, active states, micro-interactions |
| Muted | 0.92 0.01 142 | Light gray — backgrounds, borders, disabled states |
| Foreground | 0.18 0.02 142 | Dark gray-green — body text, primary content |
| Background | 0.98 0.01 142 | Off-white — page background |
| Error | 0.55 0.22 25 | Red — cancellations, alerts |
| Success | 0.65 0.17 142 | Green — payment confirmed, ride ended |

## Typography
| Role | Font | Weight | Size | Usage |
|------|------|--------|------|-------|
| Display | Fraunces | 800 | clamp(2rem, 6vw, 3.5rem) | Headlines, hero text, CTA labels |
| Body | General Sans | 400–600 | clamp(0.875rem, 1.2vw, 1.125rem) | Content, descriptions, UI labels |
| Mono | JetBrains Mono | 400 | clamp(0.75rem, 1vw, 0.875rem) | Transaction IDs, timestamps, code |

Display: tight letter-spacing -2px–-4px. Body: +0.5px tracking for breathing room.

## Shape Language
Border-radius: `0.625rem` (8px) standard. 0 for minimal elevation, `1.5rem` for fully rounded accents. Mild, refined, not overly rounded.

## Structural Zones
| Zone | Background | Depth | Borders |
|------|------------|-------|---------|
| Header/Nav | Primary 0.54 0.15 142 | shadow-subtle | Thin bottom border, primary foreground |
| Hero Section | Gradient (primary→accent) | shadow-elevated | None, full-viewport |
| Content Sections | Alternating: background + muted/40 | None | Thin top/bottom dividers |
| Cards | Card 1.0 0 0 | shadow-subtle | Thin border, primary 0.54 0.15 142 top accent |
| Footer | Muted 0.92 0.01 142 | None | Thin top border, muted-foreground |
| Station Map | Background with overlay | None | Subtle container border |

## Motion & Micro-Interactions
- **Entrance**: fadeUp (0.5s ease-out) on scroll reveal. Staggered delay +100ms per element.
- **CTAs**: scaleIn (0.3s spring) on modal open. rippleEffect on button press.
- **Hero Bike**: float (3s ease-in-out infinite) — constant subtle up/down motion.
- **Station Pins**: pulseRing (2s infinite) — expanding circle pulse on active stations.
- **Loader**: shimmer (2s infinite) — gradient sweep for skeleton states.
- **Slide Transitions**: slideUp (0.4s ease-out) for bottom sheets, ride tracker entry.
- **Transitions**: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) globally.

## Component Patterns
- **Buttons**: Primary (green bg, white text, no border). Secondary (transparent, green border, hover bg-muted). Destructive (red bg, white text). All with hover brightness +5%, active shadow-elevated.
- **Cards**: Minimal elevation (shadow-subtle), top border accent (2px primary). Hover: shadow-elevated + scale(1.02) on interactive cards.
- **Inputs**: Muted border, focus ring (primary, 2px). Placeholder: muted-foreground.
- **Tabs**: Underline style (green underline on active, thin muted divider between). Text: body weight 600 when active, 400 when inactive.
- **Modals**: Gradient-overlay (0 0 0 / 60%), scaleIn entrance, dismiss on outside click.

## Constraints
- Fully responsive: clamp() for all font sizes, CSS Grid auto-fit for card layouts.
- No dark mode initially (light only).
- No generic Tailwind defaults (all tokens derived from palette).
- Max 3 accent colors in use at once; rest semantic + neutral.
- Shadows only on elevation changes (card hover, tooltip, modal). No glow effects.

## Signature Detail
Animated gradient bike icon in hero that floats on entry, then rotates subtly. Color transitions from primary→accent as user hovers. Reflects commitment to eco-mobility and real-time energy.

