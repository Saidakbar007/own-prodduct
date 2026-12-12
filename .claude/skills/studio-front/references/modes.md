# Modes

## Mode A - Editorial Motion

Reference: the "SLICK" studio site (reel by @uijonah), Offbrand, Metalab, Joel Califa, Josh Puckett.

### Feel
Loud, confident, playful. Typography and one bold color do the heavy lifting; a single 3D object and a single motif add play.

### Tokens (starting point - change per brand)
```css
--loud:  #FF2A1F;   /* one saturated brand color, used in big fields */
--paper: #F2EDE4;   /* warm off-white, never pure #fff */
--ink:   #0B0F1E;   /* near-black navy, never pure #000 */
--muted: color-mix(in oklab, var(--ink) 55%, var(--paper));
```
Type pairing ideas (pick one, load via `next/font`). The **[Cyr]** tag marks faces with Cyrillic. Use only those for Russian copy, and double-check on Google Fonts:
- Display heavy grotesk: "Unbounded" 800/900 [Cyr] (proven in a test build), "Russo One" [Cyr], "Onest" 800 [Cyr], "Archivo Black", "Anton", "Bricolage Grotesque" 800, "Familjen Grotesk" 700
- Italic serif accent: "Playfair Display" italic [Cyr], "Cormorant Garamond" italic [Cyr], "Lora" italic [Cyr], "Instrument Serif" italic, "Fraunces" italic
- Text: "Golos Text" [Cyr], "Onest" [Cyr], "Manrope" [Cyr], "Geologica" [Cyr]
- Mono labels: "JetBrains Mono" [Cyr], "IBM Plex Mono" [Cyr], "Space Mono", "Geist Mono"

Scale: display `clamp(64px, 14vw, 260px)`, line-height .86, letter-spacing -0.04em. Section titles `clamp(48px, 7vw, 120px)`. Body 15-17px. Labels 10-11px mono uppercase, tracking .08em.

### Section rhythm (example)
1. **Hero (loud bg)** - giant wordmark across the full width, 3D object overlapping the letters, a 2-line headline bottom-left (sans + italic serif line), small paragraph + pill CTA bottom-right, mono labels in the corners, "Scroll to discover ↓".
2. **Statement (paper bg)** - one huge sentence with a twist, the object drifts in; optionally a fake "design tool" UI (selection box, handles, property panel) around the headline as a wink.
3. **Services (ink bg, then alternating)** - "What we do" then each service as a full-screen panel: huge word + huge numeral 01..04, the object docks into the numeral; background flips per panel.
4. **Work** - "Selected work" list: big rows, hover reveals an image that follows the cursor (clip-path or liquid reveal).
5. **CTA/footer (loud bg)** - giant closing line, email in display size, mono meta row.

### Signature options for this mode
- Scroll-drawn ribbon weaving behind/in front of type (effects.md #11)
- Persistent 3D object travelling and docking per section (effects.md #12)
- Clip-path reveals between sections (#8)
- Liquid cursor reveal on hero image (#1)

## Mode B - Immersive 3D

Reference: Getlayers/Textura reel sites (techwear jacket, "Reads presence, in motion", "Relay"), igloo.inc, Lusion, Shopify Editions, Exponential.

### Feel
Dark, cinematic, quiet UI around a living scene. The scene reacts to cursor and scroll. UI is thin, mono, technical.

### Tokens
```css
--bg:    #07080B;   /* near-black, slightly cool or warm, never #000 */
--fg:    #E8E6E1;
--dim:   #8A8F98;
--line:  rgba(232,230,225,.12);
--glow:  #7CF7C8;   /* ONE accent, used as light, not as fills: acid lime, cyan, or ember */
```
Type options:
- A refined light grotesk for headlines at weights 200-300 with tight tracking: "Geologica" [Cyr] (proven in a test build), "Onest" [Cyr], "Space Grotesk", "Geist".
- Or a pixel/techno face in uppercase for the techwear look: "VT323", "Silkscreen", "Doto". Check Cyrillic first.
- An italic serif for one emotional line: "Cormorant Garamond" [Cyr].
- Mono for everything small: "JetBrains Mono" [Cyr].
No Inter.

Headline style: light weight, large, mixed-opacity words ("Reads **presence**, in motion"), or uppercase mono blocks ("TECHNOLOGY / ENGINEERED / TO ENDURE").

### Layout grammar
- Full-bleed canvas behind everything; HTML UI floats on top with `pointer-events` only on controls.
- Subtle grid/dot background or scanlines, corner brackets around captions, thin 1px rules, small "spec" callouts with a leader line pointing to parts of the 3D object (exploded-view layers for product tech).
- A stats row with real-looking numbers at the bottom (`91k live particles · 8.3 ms frame budget · 60 fps`).
- Nav: small, spread, uppercase mono; a status chip ("● all systems normal").

### Section rhythm (example)
1. Hero: product/scene centered, camera slowly orbits, cursor parallax; tiny caption blocks in corners.
2. Exploded view: scroll separates the product into layers with callouts.
3. Collection/grid: 4 variants as 3D thumbnails or renders on a dark grid with mono specs.
4. Scene transition: particle disintegration or hyperspace tunnel into the next chapter.
5. CTA: quiet, one line, accent glow.

### Signature options for this mode
- Particle disintegration / reformation (#4)
- 3D page fly-through (#2) or hyperspace tunnel (#7)
- Object click momentum physics field (#3)
- Exploded product view on scroll (#6 variant)
- Particle field reacting to cursor (#13)
- AI-video scroll scrub when real 3D is out of reach (#14)
