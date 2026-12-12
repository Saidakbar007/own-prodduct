---
name: studio-front
description: Builds websites that look hand-made by a motion/WebGL design studio (Lusion, igloo.inc, Offbrand, Shopify Editions level) instead of generic AI-template output, using Next.js + React Three Fiber + GSAP. Two modes - Editorial Motion (huge type, one loud color, a signature scroll motif, one 3D object travelling through sections) and Immersive 3D (dark cinematic WebGL scenes, particles, product in 3D, scroll fly-through). Use this whenever the user wants a landing page, portfolio, product, agency or brand site that should feel premium, "не ИИ-шный", "как у студии", "как в рилсах", wow/award-level, interactive, 3D, three.js, scroll animations, or complains that a page looks generic, templated or AI-made - even if they don't say "skill" or name a mode.
---

# Studio Front

Goal: a page a viewer would believe a small studio spent weeks on. AI-made sites look the way they do because every decision is the safe average: centered hero, gradient blob, three feature cards, Inter, even spacing, generic copy. Studio sites make a few **specific, committed, slightly risky** decisions and execute them with care. This skill is a process for making those decisions and the recipes to execute them.

Stack: Next.js (App Router) + React Three Fiber + drei + GSAP (ScrollTrigger, SplitText) + Lenis. Details and setup in `references/stack.md`.

## Workflow

### 1. Brief (short)
If the user hasn't said, and you can ask, ask in one go (AskUserQuestion): what it is and who it's for, the brand name, the mood (2-3 words), and whether they have real assets (photos, 3D models, logo). If you can't ask (autonomous run) or the brief is enough, decide and move on. Make the rest of the decisions yourself and state them.

### 2. Pick a mode
- **Editorial Motion** - agencies, studios, consumer brands, portfolios, anything that should feel bold and playful. Light or loud-color backgrounds, typography is the hero.
- **Immersive 3D** - tech, AI, hardware, fashion/product drops, gaming, crypto. Dark, cinematic, a WebGL scene is the hero.
Both modes are in `references/modes.md` - read the one you pick.

### 3. Write the Art Direction Card before any code
Put it at the top of your reply (and in `ART_DIRECTION.md` in the project). This is the step that kills the "AI look", so make real choices:

```
Concept: one sentence metaphor the whole site hangs on ("a mouse that leaves a mark")
Palette: 2-3 colors with hex, one of them LOUD; plus paper/ink
Type: display + (optional) italic serif accent + text + mono for micro-labels. Named fonts, not Inter/Roboto.
      If the copy is Russian, every face must have Cyrillic (see modes.md)
Signature: ONE effect the site is remembered by (from references/effects.md)
Supporting: max 2 secondary effects
Hero object: the 3D object / image / video that recurs (or "type only")
Copy voice: one line of real headline in the brand's voice
Section rhythm: list of sections with background color per section
```

The signature effect matters most. One effect done perfectly beats six done halfway; stacking many effects is itself an AI tell.

### 4. Build
- Scaffold per `references/stack.md`. Put the WebGL canvas in one fixed full-screen layer when an object travels between sections; otherwise scope canvases per section.
- Implement the signature effect first and make it good before building the rest of the page around it.
- Write the copy yourself with a point of view (see Copy below). No lorem ipsum, no "Empower your workflow".

### 5. Verify in a real browser
Run the dev server. Then take screenshots at 1440x900 and 390x844 at about 10 scroll positions with the bundled scripts: `scripts/pw-gpu.json` (system Chrome, WebGL on the **GPU**), `scripts/check-gpu.js` and `scripts/shoot.js`. The exact commands and pitfalls are in `references/stack.md` under Verification. Key points:
- Use a named playwright session (`-s=<project>`).
- Confirm the renderer is the real GPU, not SwiftShader. SwiftShader pins the CPU at 100%.
- Close the browser and kill the dev server by port at the end.

Look at the screenshots honestly against the checklist below. Look especially for the travelling object or particles covering text, clipped type at the edges, and mobile overlaps. Fix, re-shoot, then report what you checked and what is still weak.

## What makes reference sites read as human-made

These were extracted from the reference reels/sites (see `references/sources.md`):

- **Type at extreme scale.** Headlines at 10-18vw, tight leading (0.85-0.95), tight tracking. A heavy grotesk paired with an *italic serif* for one emotional word or line ("Made to look good. *Built to feel different.*").
- **Depth through overlap.** The 3D object sits *in front of* the giant letters, partly covering them; a ribbon passes behind one word and in front of the next. Flat layouts with nothing overlapping read as templates.
- **Micro-labels everywhere.** Small mono/uppercase labels with numbering and slashes: `01 / STUDIO`, `WEB DESIGN & DEVELOPMENT`, `EST.2022`, corner brackets `⌐ ¬` around captions, coordinates, live counters (`91k live particles`, `60 fps`). They signal craft and give the eye a second reading level.
- **One recurring element.** The same object (a mouse, a jacket, a can) or motif (a red ribbon) persists and transforms across sections. It turns a stack of sections into one story.
- **Section color flips.** Background changes hard between sections (red -> cream -> navy -> red), not a subtle gray alternation. In Immersive mode, keep it to one or two hard flips (for example a single paper-colored "numbers" section). The dark scene is the point there.
- **The travelling object never hides text.** It docks *next to* or *into* type (a counter, a gap). It passes over copy only while moving, never at rest. Check this on mobile especially.
- **Huge numerals** for lists/services (01 02 03 04 at display size, sometimes with the 3D object sitting in the counter).
- **Asymmetric grids.** Text pinned left, small paragraph bottom-right, nav items spread; generous but *uneven* whitespace.
- **Motion with weight.** Big things move slowly and are smoothed (lerp ~0.08-0.12); small things snap. Everything eases; nothing is linear except scroll scrubs.
- **Real numbers and specifics** in the copy and UI instead of vague claims.

## Scale and weight in 3D (from the Textura reel)
3D feels like a toy when nothing tells the eye how big it is. Communicate scale deliberately:
- **Large subjects**: camera low and close, wide-ish FOV (35-50), subject fills the frame and extends beyond it, slow movement, atmospheric fog/haze, particles drifting past for parallax, small reference details (lights, windows, people-scale props).
- **Small subjects/products**: longer lens (FOV 15-25), shallow depth of field (drei/postprocessing `DepthOfField`), crisp surface detail, faster nimbler motion, soft contact shadow.
- Speed reads as size: halve the speed and the thing looks twice as big.

## Anti-slop checklist (check every screenshot against it)
Reject and redo if you see:
- Centered hero with headline + subline + two buttons + floating mockup, and nothing else.
- Purple/blue/pink gradient blobs, aurora backgrounds, glassmorphism cards as the main idea.
- Three or four equal cards with an icon, a bold title and two lines of text.
- Inter/Roboto/system font everywhere; all text sizes within a narrow 14-48px band.
- Emoji or generic line icons used as decoration.
- Every section the same height, same padding, same white background.
- Copy like "Unlock", "Empower", "Seamless", "Revolutionize", "Next-generation", "Your all-in-one".
- Fade-up-on-scroll applied to every element as the only motion.
- Particles/3D that ignore the cursor and scroll (decoration with no interaction).
- Sloppy details: misaligned baselines, text overlapping text by accident, horizontal scroll on mobile, layout shift when fonts load.

## Copy
Write like the brand has an opinion. Short declaratives, contrast pairs, a little wit:
"Most sites get looked at. *Ours get played with.*" / "Engineered for motion. Built to endure." / "The handoffs run *themselves*."
Use concrete numbers and nouns. Keep body copy to 1-2 lines per block.

## Accessibility and performance (non-negotiable but invisible)
- `prefers-reduced-motion`: disable scrubbed motion and smooth scroll, show static end states.
- Mobile: clamp DPR to 1.5, lower particle counts ~4x, replace heavy scenes with a poster image or video if FPS drops; no hover-only meaning.
- Text stays real HTML (selectable, indexable) even when it looks like part of the scene.
- Lazy-load 3D (`next/dynamic` with `ssr: false`), Draco/meshopt-compress GLBs, preload fonts.

## Reference files
- `references/modes.md` - the two modes in detail: tokens, layouts, sections. Read after picking a mode.
- `references/effects.md` - catalog of studio effects with implementation recipes (R3F/GSAP/CSS). Read when choosing and building the signature effect.
- `references/stack.md` - project setup, package versions, Lenis+ScrollTrigger wiring, fixed canvas and scroll-to-scene pattern, lint pitfalls, fonts, browser verification on the GPU.
- `scripts/` - `pw-gpu.json` (playwright-cli config: system Chrome + GPU), `check-gpu.js`, `shoot.js` (multi-position screenshots).
- `references/sources.md` - reference sites/reels and what each one teaches; the AI-video scroll-world approach.
