# Sources and what each teaches

Study the live site when it's relevant to the brief (open it with a browser tool and scroll through). Don't copy layouts, copy, or branding one-to-one. Take the *principle*.

## Reels this skill was built from (2026-11)
- **@textura.eu / Getlayers**: dark cinematic sites built with Claude. A techwear jacket in 3D with pixel/mono UI and an exploded "outer shell" layer view; "Reads presence, in motion" with a particle band and a stats row; a "Motion instead of chrome" brain made of particles; "Relay" with acid-lime light rays. Lesson: 3D needs cues for scale and weight (camera, lens, DOF, speed, fog, reference details).
- **@uijonah, "SLICK"**: an editorial studio site. Red, cream and navy; giant heavy wordmark; italic serif accent line; transparent 3D mouse overlapping the type and travelling between sections; red ribbon drawn by scroll that weaves through the headlines; huge numerals 01-04 per service; mono micro-labels ("01 / STUDIO"); a fake design-tool selection UI around a headline. The user associates this one with the **scroll-world** skill.
- **@charles.unemployed**: "10 website effects that don't feel like AI slop". These are effects 1-10 in effects.md, with reference sites.

## Reference sites
| Site | Teaches |
|---|---|
| landonorris.com | liquid cursor reveal, personality in micro-interactions |
| shopify.com/editions | 3D page fly-through with real content panels |
| lusion.co | object momentum physics, playful 3D, studio polish |
| igloo.inc | particle disintegration, cold atmospheric 3D, restraint |
| offbrand.studio | editorial case-study list, card pinch/genie scroll |
| manayerbamate.com | 3D product flip, bold flat illustration + 3D mix |
| synchronized.studio | cinematic dark interface, clip-path text reveals |
| metalab.com | confident editorial type, clean big-company polish |
| outpacestudios.com | design & technology studio, card carousels |
| jhey.dev | creative CSS/JS micro-effects, playful details |
| joshpuckett.me / joelcalifa.com | personal sites with craft in small interactions |
| sahirveerancheri (portfolio) | "agentic build" terminal/system aesthetic |

## scroll-world (oso95/scroll-world)
This open skill builds "fly through the world" landing pages. It generates scene stills (gpt_image_2) and image-to-video clips (Seedance/Kling) through the paid **Higgsfield CLI**, chains the clips with frame-locked seams, and scrubs them with scroll using a vanilla-JS engine (blob URLs, rAF smoothing, a crossfade at each seam). The art direction defaults to an isometric clay diorama.
Install: `/plugin marketplace add oso95/scroll-world` then `/plugin install scroll-world@scroll-world`. Costs real credits (about N stills + 2N−1 videos per site).
Within studio-front, the free part of the technique is effect #14. Use the user's own video or footage when no generation budget exists.
