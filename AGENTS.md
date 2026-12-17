---
description: Anti-AI-Slop UI/UX, copywriting, and engineering guardrails for Raihan's portfolio. Always follow on every design, content, or code change.
---

# Portfolio Design & Engineering Rules (Anti-AI-Slop)

Every UI, UX, copywriting, and data change in this repository MUST uphold **human-crafted editorial precision** and actively reject generic AI-generated template patterns ("AI slop").

## 1. Visual & Color Guardrails
- **Matte Paper & Ink Palette**: Keep surfaces grounded in warm off-white (`#fafaf9` / `#ffffff`) for light mode and matte charcoal (`#0b0b0c` / `#121214`) for dark mode.
- **Banned Lighting & Gradients**: NEVER introduce purple/indigo/blue/cyan hero gradients, blurred glowing background orbs, neon laser lines, heavy drop-shadow glows, or frosted-glass SaaS cards.
- **Signal-Only Color**: Use color strictly as a functional signal (e.g., a single availability indicator or destructive action in `/admin`), never as decoration.

## 2. Layout, Geometry & Component Guardrails
- **Unbox the UI (No Cardification)**: Do NOT wrap every section, paragraph, or list item inside rounded bordered cards ("boxes inside boxes"). Default to **negative space (whitespace)**, typographic alignment, and crisp `1px` hairline rules (`border-b` / `divide-y`). Ask *"Does this actually need a box?"* before adding a card.
- **Banned SaaS & Template Clichés**:
  - No vanity stat/counter Bento boxes (`10+ Projects`, `100%`, `#2` giant metric tiles).
  - No decorative eyebrow pills with symbols or emojis (`✨`, `★`, `🚀`) above headings.
  - No fake macOS browser window dots (`• • •`) on thumbnails.
  - No pseudo-editorial section numbering (`01`, `02`... `08`) unless part of a genuine index table.
  - No 3D perspective tilt or bouncy hover animations on text containers.
- **Intentional Media Framing**: Never let mixed-aspect screenshots (landscape web vs. portrait mobile) crop awkwardly at status bars or float tiny inside empty boxes. Frame media purposefully with consistent visual weight across light and dark modes.
- **Remove Gimmicks Over Substance**: Do not showcase visual widgets that hurt credibility (e.g., sparse contribution graphs, decorative elements without clear context, or intrusive cursor overrides that hinder reading and clicking).

## 3. Typography & Motion
- **Typographic Tension & Hierarchy**: Avoid flat single-font monotony where headings, labels, and prose all share the same visual voice. Reserve `JetBrains Mono` strictly for technical metadata (dates, coordinates, tags, code, shortcuts) — never for body paragraphs.
- **Restrained Motion**: Keep transitions fast and physical (`150ms–250ms`), apply motion only where it aids spatial understanding, and always respect `prefers-reduced-motion: reduce`. Avoid uniform scroll-reveal fade-ups on every block.

## 4. Copywriting & Content Curation
- **The Name-Swap Test**: Before writing or editing any bio, project description, or experience entry, cover the author's name. If the text could describe any random CS student or SaaS template, rewrite it with **concrete facts**: what system was built, for what real-world user/problem, key architecture decisions, and actual outcomes.
- **Ban LLM Writing Tells**:
  - Do NOT overuse em-dashes (`—`) to stitch clauses together in prose, headlines, or labels. Use clean periods, commas, or colons.
  - Ban hollow self-praise adjectives: *"modern"*, *"beautiful"*, *"aesthetic"*, *"memanjakan mata"*, *"estetis"*, *"seamless"*, *"cutting-edge"*, *"elevate"*, *"unlock"*, *"formal CV boilerplate ('Saya merupakan...')"*. Let technical specifics prove quality.
- **Curate Skills Strictly**: Favor a focused, defensible set of core production technologies over bloated lists of commodity/beginner tools.
- **Strict Multilingual Parity (`en`, `id`, `zh`, `ja`, `ko`)**: Keep institution names, role titles, and terminology consistent within each active language (never mix `"Universitas AMIKOM Yogyakarta"` and `"AMIKOM University Yogyakarta"` on the same localized view).

## 5. Systemic Completeness (Avoid the "80% Happy-Path Trap")
- **No Fake or Dead Interactions**: Never render an expand/collapse control on items that have no additional hidden content, and ensure CSS utilities do not conflict (e.g., never combine `block` with `line-clamp-*`).
- **Cross-Page Cohesion**: Treat `/`, `/projects`, `/projects/:slug`, `/gallery`, `/blog`, `/blog/:slug`, and `/cv` as one unified product — navigation, theme/language controls, typography, and spacing must feel seamless across routes.
- **Codebase Hygiene**:
  - Remember `src/store.js` reads `localStorage['portfolio_data_v16']` before falling back to `src/data.js`.
  - Preserve clean line endings when editing `src/data.js` (no mixed CRLF/LF).
  - Verify changes with `vite build` before finishing.
  - **Images**: after adding or replacing any raster image in `public/`, run `npm run thumbs`. It regenerates `public/thumbs/*.webp` and `src/gallery-meta.json` (dimensions). Grids and cards must render thumbnails via `src/imageMeta.js` (`thumbOf`, `thumbSize`) and only open the original in the lightbox. Never use full-size originals as card or grid thumbnails.
  - **Page width**: every route inside `SiteLayout` shares the same container width (`max-w-[1120px]`, header included). Only `/cv` (A4 paper) and narrow reading measures inside a page (e.g. `BlogDetail`) may differ. Do not pass a wider `maxWidthClass` for a single page.
