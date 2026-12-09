# MegaPrompt — Design Guide

## Aesthetic
Dark, premium AI-tool vibe. Inspired by the Dropalette reference: near-black base with vivid rainbow/gradient spectrum accents. Feels powerful, creative, slightly futuristic.

## Colors
- Background: `#1c1612` (warm charcoal)
- Surface cards: `#261e18`
- Primary accent: `#c17a5c` (terracotta)
- Secondary accent: `#8a9a6b` (muted olive)
- Primary CTA: gradient from `#c17a5c` to `#a86b4f`
- Text primary: `#f5efe6` (warm cream)
- Text muted: `#a89888`
- Star rating: `#d4a373`

## Typography
- Display/Hero: `Syne` (Google Fonts) — bold, geometric, impactful
- Body/UI: `DM Sans` — clean, readable, modern
- Code blocks: `JetBrains Mono`
- Hero heading: 56–72px, weight 800
- Section headings: 28–36px, weight 700
- Body: 15–16px, weight 400–500

## Layout
- Single-page app with top nav + tabbed sections
- Max width: 1200px centered
- Generous vertical spacing (80–120px sections)
- Floating glass cards with subtle border glow

## Backgrounds
- Hero: radial gradient mesh with soft colorful glows
- Grid dot pattern overlay (very subtle, low opacity)
- Section dividers: thin gradient lines

## Motion
- Page load: stagger reveal on main elements
- Buttons: scale + glow on hover
- Generated prompt: typewriter-style reveal or smooth fade-in
- Tab switches: smooth crossfade

## Component Style
- Buttons: gradient bg, no border radius beyond 12px, uppercase tracking
- Input fields: dark glass bg, glowing border on focus (terracotta)
- Cards: `backdrop-blur`, subtle border, slight inner shadow
- Prompt type pills: colored per type (terracotta=chat, olive=image, green=code)
- Template cards: colorful left border accent
