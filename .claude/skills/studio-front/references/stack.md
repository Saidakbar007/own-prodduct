# Stack and setup

Tested 2026-11 with Next 16.4, React 19.3, R3F 9, drei 10, three r187, GSAP 3.15, Lenis 1.3.

## Scaffold (non-interactive)
```bash
npx create-next-app@latest site --ts --tailwind --app --eslint --src-dir --use-npm --import-alias "@/*" --yes
cd site
npm i three @react-three/fiber @react-three/drei gsap @gsap/react lenis
npm i -D @types/three
# as needed:
npm i @react-three/postprocessing postprocessing    # bloom, DOF, chromatic aberration
npm i @react-three/rapier                           # physics (effect #3)
```
- Without `--yes`, create-next-app waits on prompts and hangs.
- Current Next writes an `AGENTS.md` telling agents to read `node_modules/next/dist/docs`. Skim it when a Next API behaves unexpectedly. Nothing used in this skill broke.
- All GSAP plugins (SplitText, ScrollTrigger, ...) are free and ship in the `gsap` package.
- In `next.config.ts`, set `devIndicators: false` so the dev badge doesn't cover labels in screenshots.

## Smooth scroll + ScrollTrigger (once, in the layout)
```tsx
// src/components/SmoothScroll.tsx
'use client'
import 'lenis/dist/lenis.css'
import { ReactLenis, useLenis, type LenisRef } from 'lenis/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect, useRef, useSyncExternalStore } from 'react'
gsap.registerPlugin(ScrollTrigger)

const mq = '(prefers-reduced-motion: reduce)'
function useReducedMotion() {
  return useSyncExternalStore(
    cb => { const m = matchMedia(mq); m.addEventListener('change', cb); return () => m.removeEventListener('change', cb) },
    () => matchMedia(mq).matches,
    () => false, // server snapshot -> no hydration mismatch
  )
}

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  const ref = useRef<LenisRef>(null)
  const reduce = useReducedMotion()
  // Works outside <ReactLenis> because `root` registers a global instance.
  useLenis(ScrollTrigger.update)
  useEffect(() => {
    const tick = (t: number) => ref.current?.lenis?.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => gsap.ticker.remove(tick)
  }, [])
  if (reduce) return <>{children}</>
  return <ReactLenis root ref={ref} options={{ autoRaf: false, lerp: 0.1 }}>{children}</ReactLenis>
}
```
In components, use `useGSAP(() => { ... }, { scope: ref })` from `@gsap/react` so triggers clean up on unmount. Call `ScrollTrigger.refresh()` after fonts and models load.

## Driving a fixed canvas from scroll
For scenes that react to scroll, a **`position: sticky` section plus reading section rects** is simpler and sturdier than ScrollTrigger `pin`:
```ts
// src/lib/store.ts - a plain mutable object, never React state
export const store = { progress: {} as Record<string, number>, pointer: { x: 0, y: 0 }, mobile: false }
// one gsap ticker callback computes per-section progress
gsap.ticker.add(() => {
  document.querySelectorAll<HTMLElement>('[data-scene]').forEach(el => {
    const r = el.getBoundingClientRect()
    store.progress[el.dataset.scene!] = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)))
  })
})
```
```tsx
<section data-scene="noise" className="relative h-[300vh]">
  <div className="sticky top-0 h-screen">...copy...</div>
</section>
```
Then, in `useFrame`, read `store.progress.noise` and interpolate scene keyframes. **Keep separate keyframes for mobile** (`store.mobile = matchMedia('(pointer: coarse), (max-width: 768px)').matches`), because positions that work at 16:9 put the object on top of the text in portrait.

## Canvas patterns
- **Fixed global canvas.** Use one when an object travels between sections (effect #12). `ssr:false` dynamic import must live inside a `'use client'` file:
```tsx
// src/components/SceneLoader.tsx
'use client'
import dynamic from 'next/dynamic'
export default dynamic(() => import('./Scene'), { ssr: false })
```
```tsx
// src/components/Scene.tsx
<Canvas className="!fixed inset-0 !pointer-events-none" dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        camera={{ fov: 30, position: [0, 0, 8] }}>
  <Suspense fallback={null}> ... </Suspense>
</Canvas>
```
- Pointer for a pointer-events-none canvas: listen to `window` `pointermove` yourself and write normalized coordinates into `store.pointer`.
- **Per-section canvas**: use `frameloop="demand"` while the section is off-screen (toggle it with an IntersectionObserver).

## Lighting without network
`<Environment preset="...">` downloads HDRIs from a CDN. That breaks offline and in headless checks. Build the environment from light shapes instead:
```tsx
<Environment resolution={256}>
  <Lightformer form="rect" intensity={3} position={[0, 3, 2]} scale={[6, 1, 1]} />
  <Lightformer form="rect" intensity={1.5} position={[-4, 0, 1]} rotation-y={Math.PI/2} scale={[4, 2, 1]} />
  <Lightformer form="ring" intensity={2} color="#FF5A1F" position={[3, 1, -2]} scale={2} />
</Environment>
```
Colored fills tint saturated materials. A blue fill turns an orange object magenta. Keep fills neutral and use color only for rim or accent lights.

## React 19 / Next 16 lint rules that bite 3D code
- Don't call `Math.random()` in render or `useMemo` (rule `react-hooks/purity`). Build particle buffers in a module-level function with a seeded PRNG (mulberry32) and call it once.
- Don't write to a module store inside `useMemo`. Write in effects or `useFrame`.
- Avoid `setState` inside `useEffect` for derived values. Compute them, or use `useSyncExternalStore`.
- three r187: a subclass of `THREE.Curve` needs an explicit `constructor(){ super() }`. Otherwise you get TS2674.
- `THREE.Clock deprecated` warnings come from R3F internals. They are harmless and need no fix.

## Fonts
Use `next/font/google` (or `next/font/local`). If any copy is Russian or another Cyrillic language, **every family must have a `cyrillic` subset**: pass `subsets: ['latin', 'cyrillic']`, and check the font page first. Typical set: display + italic serif accent + text + mono = 4 families. Fewer is fine, more is not.

## Assets
- **3D models.** Prefer the user's GLB. Otherwise use CC0 sources: Poly Haven (models, HDRIs), Kenney, Quaternius, or Sketchfab with a CC license (credit the author). Compress with `npx gltfjsx model.glb --transform`.
- **No model.** Build the object procedurally (lathe, tube, rounded box, `ExtrudeGeometry` from SVG/text, `MeshPhysicalMaterial`/`MeshTransmissionMaterial`). A well-lit simple primitive beats a bad free model. Both test builds (an extruded 3D letter, lathe-built headphones) looked good this way.
- **Photos.** Use the user's own, or Unsplash/Pexels with credit.

## Performance budget
- Target 60fps desktop on an integrated GPU and 30fps or more on mobile.
- Clamp `dpr` to [1, 1.5]. Use about 4x fewer particles on `(pointer: coarse)`.
- Pause rendering when the tab is hidden. Use at most one `EffectComposer`.

## Verification (browser, on the GPU)
Use the `playwright-cli` skill with **system Chrome** and GPU flags. Playwright's bundled Chromium is often not installed, and installing it is global. Copy `scripts/pw-gpu.json` from this skill into the project, then:
```bash
playwright-cli -s=<project> open --config=pw-gpu.json http://localhost:3000
playwright-cli -s=<project> run-code --filename=<skill>/scripts/check-gpu.js     # must print NVIDIA/AMD/Intel, not SwiftShader
playwright-cli -s=<project> run-code --filename=shoot.js                         # copy scripts/shoot.js, edit URL/OUT at top
playwright-cli -s=<project> close
```
- **Always use a named session (`-s=<project>`).** The default session is shared, so a parallel agent can hijack your browser.
- Headless Chromium otherwise falls back to SwiftShader (software WebGL). That loads the CPU to 100% and runs at 15-25fps. If the GPU won't engage, try `"headless": false`. As a last resort, use SwiftShader with DPR 1 and reduced particles, and say so.
- `shoot.js` goes to `about:blank` between widths. Otherwise the browser restores the old scroll position and Lenis keeps easing toward it, so you screenshot the wrong section. Plain `window.scrollTo` works with Lenis and sticky/pinned sections. Wait 1.5-2s after each scroll for smoothing to settle.
- **Stale styles.** On Windows, Turbopack dev sometimes keeps serving old CSS after edits even though it logs "Compiled". If a fix doesn't show up, restart the dev server, or check with `npm run build && npm start`.
- **Stopping the server.** Stopping a background `npm run dev` task can leave the node server orphaned on its port. Kill it by port: in PowerShell, `Get-NetTCPConnection -LocalPort <port> | % { Stop-Process -Id $_.OwningProcess -Force }`. Close the browser too, so nothing keeps burning CPU/GPU.
- Check the console for errors. Run `npm run build` at the end. `window is not defined` means a 3D component was imported without `ssr:false`.
