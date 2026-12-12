# Effects catalog

Effects 1-10 are the "10 website effects that don't feel like AI slop" from the Charles Liu reel. 11-14 come from the other reference reels. Each recipe is a starting point. Tune the timings by eye in the browser.

General rules:
- Drive scroll effects with one GSAP ScrollTrigger timeline per section (`scrub: true` or `scrub: 0.6`). Do not use scattered `onScroll` handlers.
- Smooth cursor values with lerp in `useFrame` (`v += (target - v) * 0.1`). Raw pointer values look cheap.
- Every effect needs a reduced-motion fallback: the static end state.

## Contents
1 Liquid cursor reveal · 2 3D page fly-through · 3 Object click momentum · 4 Particle disintegration · 5 Genie scroll / card pinch · 6 3D product flip · 7 Hyperspace tunnel · 8 Clip-path reveal · 9 Cylinder carousel · 10 Agentic/terminal build portfolio · 11 Scroll-drawn ribbon · 12 Persistent travelling object · 13 Reactive particle field · 14 AI-video scroll scrub

---

## 1. Liquid cursor reveal (landonorris.com)
A second image (helmet on / alternate photo) shows through a gooey blob that trails the cursor and slowly heals.

Build:
- Use an R3F full-size plane with a ShaderMaterial and two textures: `uBase` and `uReveal`.
- Draw the cursor trail into a ping-pong FBO (`useFBO` ×2). Each frame: `trail = prev * 0.96 + splat(cursor, radius)`.
- In the fragment shader, add noise to the edge so the blob looks liquid:
```glsl
float m = texture2D(uTrail, vUv).r;
float n = snoise(vUv * 6.0 + uTime * 0.3) * 0.25;
float mask = smoothstep(0.35, 0.55, m + n);
gl_FragColor = mix(texture2D(uBase, vUv), texture2D(uReveal, vUv), mask);
```
- Cheaper fallback with no FBO: keep 20 trailing points in a uniform array and sum metaballs `r²/d²` in the shader.

## 2. 3D page fly-through (Shopify Editions)
The content lives on panels laid out in 3D depth, and scroll flies the camera through them like a corridor.

CSS-3D version (cheap, keeps real HTML):
```tsx
<div className="fixed inset-0 [perspective:1200px] overflow-hidden">
  <div ref={world} className="absolute inset-0 [transform-style:preserve-3d]">
    {panels.map((p,i)=>(
      <section key={i} style={{transform:`translate3d(${p.x}px,${p.y}px,${-i*1400}px) rotateY(${p.ry}deg)`}}
        className="absolute left-1/2 top-1/2 w-[60vw] -translate-x-1/2 -translate-y-1/2">{p.content}</section>
    ))}
  </div>
</div>
// tall spacer for scroll length; ScrollTrigger scrub sets world.style.transform = translateZ(progress*total)
```
- Tilt the side walls (`rotateY(±70deg)`) to make a tunnel-like hall. Fade panels by distance.
- R3F version: put the panels on planes with drei `<Html transform occlude>` or as textures, and move `camera.position.z` along a CatmullRomCurve3 with `getPointAt(progress)`.

## 3. Object click momentum (Lusion)
A cluster of chunky 3D objects floats around the center. The cursor pushes them and a click blasts them apart.

- Use `@react-three/rapier`: `<Physics gravity={[0,0,0]}>`, with each object as a `RigidBody` (`linearDamping={4} angularDamping={1}`).
- Every frame, pull each body toward the origin: `api.applyImpulse(pos.negate().multiplyScalar(0.2))`.
- The cursor is a kinematic `BallCollider` placed at the pointer, unprojected to z=0.
- On click, apply a radial impulse to bodies near the pointer.
- Use 2-3 materials (glossy red, matte white, black) for contrast. Light the scene with an `<Environment>` built from `<Lightformer>`s (no CDN, see stack.md) and add a soft `<ContactShadows>`.
- Use instancing (`InstancedRigidBodies`) when there are more than ~30 objects.

## 4. Particle disintegration (igloo.inc)
A model dissolves into particles on scroll or hover and reassembles.

- Sample N points (20k-80k) from the mesh with `MeshSurfaceSampler`. Store `aStart` (the surface point), `aRandom`, and `aDir` (normal + noise).
- Render with `<points>` and a ShaderMaterial driven by uniform `uProgress` (0-1) from ScrollTrigger:
```glsl
float t = smoothstep(aRandom*0.6, aRandom*0.6+0.4, uProgress);
vec3 p = aStart + aDir * t * 2.5 + curl(aStart*1.5 + uTime*0.1) * t;
gl_PointSize = mix(2.0, 1.0, t) * uPixelRatio * (1.0 / -mvPosition.z);
```
- Show the real mesh while `uProgress < 0.02` and crossfade to the points as it rises.
- Blending: on dark backgrounds, use the additive look, but **not** plain `THREE.AdditiveBlending` when the canvas is transparent over HTML. That writes alpha and stamps dark squares and rings over the text and light sections underneath. Add color while preserving the destination alpha:
```ts
blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,            // rgb: add
blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, // alpha: keep what's there
depthWrite: false, transparent: true,
```
  For the igloo look (icy gray scene, fog), use normal blending with dark points on a light background.
- Build the particle buffers in a module-level function with a seeded PRNG, not `Math.random()` inside `useMemo` (React 19 lint, see stack.md).
- Dense uniform noise looks like TV static. Make it sparse, with a few bright sparks and brightness that falls off with distance.

## 5. Genie scroll / card pinch (Offbrand-style case list)
Tall project cards squash and pinch toward the edges of the viewport as they leave, like the macOS genie effect.

- For each card, compute `d = (cardCenterY - viewportCenterY) / (viewportH/2)` with a value in -1..1.
- Apply `scaleX = 1 - 0.35*d*d` and `scaleY = 1 - 0.15*abs(d)`, with `transform-origin` toward the edge it leaves through.
- For a true curved pinch, render each card as a subdivided plane in R3F and bend the vertices: `pos.x *= 1.0 - uBend * pow(abs(pos.y - edge), 2.0)`.
- When scrolling stops, the cards ease back to flat (lerp the deformation toward 0 with velocity).

## 6. 3D product flip (Mana Yerba Mate)
A product in the center flips 180° on scroll or click. The flavor changes on the back, and the illustrated props around it swap with a stagger.

- Load the GLB with `useGLTF`. On each "next", tween `rotation.y += Math.PI`, using `back.out(1.4)`, 0.9s.
- At 90°, which is edge-on, swap the label texture (`material.map = tex[i]`) so the change hides behind the flip.
- Background color tweens to the flavor color. Props (flat SVG illustrations) scale out and in with a 0.04s stagger.
- Exploded-view variant for tech products: separate the layers along Y on scroll and attach callout lines (drei `<Html>` labels).

## 7. Hyperspace tunnel
The viewer is pulled down a tunnel of images or cards arranged around a ring.

- Use an InstancedMesh of planes with each card on a ring at angle θ and depth z: `position = (R cosθ, R sinθ, -z)`, rotated to face the center.
- Move the camera along -z with scroll velocity, and wrap cards that pass the camera back to the far end.
- Stretch cards along z and add motion blur/chromatic aberration proportional to scroll velocity (`@react-three/postprocessing`).
- Add fog so the far end dissolves into the background color.

## 8. Clip-path reveal
An image or video grows from a small window into full-bleed while text splits away to the sides ("We make / interfaces").
```ts
gsap.timeline({scrollTrigger:{trigger:sec, start:"top top", end:"+=150%", scrub:true, pin:true}})
  .fromTo(media, {clipPath:"inset(38% 34% 38% 34% round 16px)"}, {clipPath:"inset(0% 0% 0% 0% round 0px)", ease:"none"})
  .to(leftWord,  {xPercent:-120}, 0)
  .to(rightWord, {xPercent: 120}, 0);
```
Also use it for section transitions: the next section's bg wipes in with `clip-path: circle()` from the cursor position.

## 9. Cylinder carousel
Cards sit on a cylinder that rotates with drag or scroll.
```tsx
<div style={{perspective:"1600px"}}><div ref={ring} style={{transformStyle:"preserve-3d"}}>
  {cards.map((c,i)=><figure key={i} style={{position:"absolute",
     transform:`rotateY(${i*360/cards.length}deg) translateZ(${R}px)`, backfaceVisibility:"hidden"}}/>)}
</div></div>
// ring.style.transform = `rotateY(${angle}deg)`; angle from ScrollTrigger progress or inertial drag
```
`R = (cardW/2) / tan(π/n)` plus a gap. Dim and blur the cards facing away.

## 10. Agentic build portfolio (sahirveerancheri)
A portfolio styled as a live system: a terminal or agent log types out, panels boot up, there's a status bar and huge glitchy display type ("PORTFOLIO").
- Type out with a per-character interval and a random jitter of 10-40ms, with occasional "thinking" pauses.
- Boot order: grid lines draw in, then labels, then content. Each piece uses a short `steps()` easing for a digital feel.
- Keep the text real and readable. The gimmick is the reveal, not unreadable effects.

## 11. Scroll-drawn ribbon (SLICK reel)
A thick colored ribbon draws itself down the whole page as you scroll, weaving behind and in front of headlines.

- Put one absolutely positioned SVG over the full page height and give it a hand-drawn cubic path that loops around the headlines.
- Use `stroke-width` 60-120px (scaled with vw), `stroke-linecap="round"`, and a fill of none.
- Measure `len = path.getTotalLength()`, then set `strokeDasharray = len` and `strokeDashoffset = len`. ScrollTrigger scrubs the offset to 0 across the page.
- Weave: render the ribbon twice. The copy behind the text gets `z-index: 0`. The copy in front gets `z-index: 2` and a `mask` that only shows it in chosen regions (for example over the word "we"). The text is at `z-index: 1`.
- The ribbon color is the loud color. On loud-color sections, switch it to ink. Use a CSS variable that changes per section, or two paths clipped per section.
- On resize, redraw the path in a `viewBox` sized to document height, or build it from the section rects.

## 12. Persistent travelling object (SLICK mouse, jacket, can)
One 3D object lives in a fixed full-screen canvas and moves, rotates and scales to a new "dock" in every section.

- Use `<Canvas className="!fixed inset-0 pointer-events-none" />` in the layout, behind the DOM or with the DOM at a higher z.
- Each section exposes a dock element: `<div data-dock="services" />`.
- Each frame (gsap ticker or `useFrame`), read every dock with `getBoundingClientRect()`. This is simpler than a GSAP timeline and survives pinning, sticky sections and resizes.
- Pick the two docks around the viewport center, the current one A and the next one B. Compute the local progress `p` between them.
- **Clamp each dock's y into ~18-82% of the viewport** before interpolating. Otherwise, when both docks are off-screen, the interpolated point is off-screen too and the object vanishes mid-travel.
- **Hold, then travel.** Use `t = smoothstep(0.3, 0.8, p)`. The object rests at a dock while its section is read and travels only in the gap between sections.
- Map screen to world: `ndc = (cx/innerWidth*2-1, -(cy/innerHeight*2-1))`, then `vec.set(ndc.x, ndc.y, 0.5).unproject(camera)` and intersect with the z=0 plane.
- Lerp the mesh toward the target (0.08-0.12), add idle float (`sin(t)*0.05`), add spin proportional to scroll velocity, and tilt with the cursor.
- Give each dock its own scale/rotation, and give mobile its own docks or offsets. In portrait, the object must not rest on top of copy.
- Let the object dock *into* things, for example sitting in the counter of a huge "02", to create depth through overlap.

## 13. Reactive particle field ("Reads presence, in motion")
A galaxy or band of particles that leans toward the cursor and breathes.

- Use 50k-150k points on desktop (`BufferGeometry`) placed along a band or galaxy distribution, with curl-noise drift in the vertex shader.
- Uniform `uMouse` (lerped). Points within radius r get pushed along `normalize(p - mouse)`, with a smooth falloff.
- Use 2-3 color stops along the band (deep blue to teal to white core) and additive-style blending. Use the CustomBlending recipe from #4 when the canvas sits over HTML.
- Proven variant ("noise collapse", NOVA test build): scroll folds chaotic ember sparks into calm concentric rings while a dB counter falls. The cursor tears the rings and brings back the noise. Tie the effect's physics to the product's story.
- Show live stats in the UI (particle count, frame time) to sell the technical feel.

## 14. AI-video scroll scrub (scroll-world technique)
Instead of real-time 3D, the camera fly-through is a generated video and scroll drives `video.currentTime`. This gives photoreal or diorama worlds that WebGL can't reach cheaply.

- Encode with frequent keyframes so seeking is smooth: `ffmpeg -i in.mp4 -an -c:v libx264 -crf 20 -g 8 -keyint_min 8 -sc_threshold 0 -pix_fmt yuv420p -movflags +faststart out.mp4`
- Fetch the clip as a Blob and use `URL.createObjectURL`. This lets you seek on hosts without byte-range support.
- `video.muted = true; video.playsInline = true`. In rAF, lerp `currentTime` toward `progress * duration`.
- Use a poster still as the fallback for reduced-motion and slow connections.
- Chain several clips. Each clip must start on the previous clip's real last frame (extract it with `ffmpeg -sseof -0.15 -i a.mp4 -frames:v 1 last.png`). Crossfade at the seams.
- A ready-made skill exists: **scroll-world** (`/plugin marketplace add oso95/scroll-world`). It needs the paid Higgsfield CLI to generate the video. Suggest it only when the user wants this exact look and accepts paying for generation.
