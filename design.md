# Design Direction — CoFounder Agent

## Aesthetic
Dark, serious, premium tool. Not a startup toy — feels like software a real operator would trust.
Inspired by dark terminal UIs + Notion + Linear. Near-black backgrounds, sharp typography, subtle borders.

## Colors
- Background: `#0a0a0b` (near black)
- Surface: `#111113` (card / panel bg)
- Surface elevated: `#18181b`
- Border: `#27272a` (zinc-800)
- Border subtle: `#1c1c1f`
- Primary accent: `#e4ff4b` (electric lime — punchy, confident)
- Primary accent hover: `#d4f03a`
- Text primary: `#fafafa`
- Text secondary: `#a1a1aa` (zinc-400)
- Text muted: `#52525b` (zinc-600)
- Destructive: `#ef4444`
- Success: `#22c55e`
- Warning: `#f59e0b`

## Typography
- Display: `Syne` (Google Fonts) — geometric, confident
- Body / UI: `DM Sans` — clean, readable, modern
- Mono: `JetBrains Mono` — for code, metrics, IDs

## Layout
- Left sidebar: 240px fixed, dark, minimal icon+label nav
- Content area: full-height scroll
- Max content width: 960px centered in content area
- Grid-breaking headers, generous whitespace

## Components
- Cards: `background: #111113`, `border: 1px solid #27272a`, `border-radius: 8px`
- Inputs: dark fill, subtle border, white text, lime focus ring
- Buttons primary: lime bg + dark text, bold
- Buttons secondary: transparent + border + white text
- Chat bubbles: user = lime-tinted, agent = surface elevated

## Motion
- Page fade-in on load (staggered 60ms per element)
- Chat messages slide up
- Sidebar active indicator slides smoothly

## Anti-patterns to avoid
- No white backgrounds
- No purple gradients
- No rounded blobs
- No Inter font
