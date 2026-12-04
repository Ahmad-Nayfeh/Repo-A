# X2 — 3D graphics: audit of the current city view, techniques for 2026, and a reusable "3D kit"

Research date: 2026-12-04. Scope: research and a technical audit only. No changes were made to `src/` or `tests/`, and nothing was committed.
The build used for the measurements was written to a scratch directory, so the repository's `dist/` was not touched.

**Labels** (the same convention as research/17)
- **measured**: I ran it in this repository and report the number.
- **read**: I fetched the page or source and read it.
- **snippet-only**: I saw only a search summary. Treat it as a lead.
- **[assumption]**: my own engineering judgment.

---

## 0. Summary

1. **What exists.** The 3D city is about 1,540 lines: `src/three/{kit,textures,sky,world,equipment,city}.ts` and `src/ui/ThreeView.tsx`. It uses three.js **r180** (0.180.0). It is loaded lazily, and its chunk is 716.7 KB raw / **212.8 KB gzip** (measured). About 23 KB gzip of that is Tayyar's own code. The rest is three.js core plus the add-ons: EffectComposer, GTAO, bloom, SMAA, HDRLoader, MapControls and CSS2D.
2. **Budget pressure.** The entry chunk is **125.1 KB of its 130 KB gzip budget** (measured), so only 4.9 KB is left. `scripts/gates.mjs` has **no budget for 3D chunks**. Any 3D work must stay out of the entry chunk, and the gate should gain budgets for the shared three.js chunk and for each scene.
3. **Quality.** The visuals are already strong and well engineered: a CPU-drawn street-light map sampled by patched `MeshStandardMaterial`s, parallax windows, merged batches, instancing, cached shadows and an adaptive frame-time probe. The patched-material approach (`kit.ts`) and the procedural equipment (`equipment.ts`) are the parts to reuse.
4. **Weak points.**
   - The render loop never stops, which costs battery.
   - Reduced motion is not honoured inside WebGL.
   - The blackout flicker runs at 6.4 Hz.
   - `preserveDrawingBuffer: true` slows tiled mobile GPUs.
   - The quality tier is chosen from viewport width, not the GPU.
   - On a rebuild, render targets, textures and the HDR texture are never disposed (a GPU memory leak).
   - A 1.27 MB HDR file only feeds reflections at intensity 0.1.
   - Three deprecations will break the next three.js upgrade: `PCFSoftShadowMap` and `Clock`, plus changes to RoomEnvironment and PMREM.
5. **Recommended direction.** Stay on **WebGLRenderer** (WebGL 2) in 2026 and upgrade to **r187** behind screenshot tests. Do not move to WebGPU yet: about 72% of Android clients have it, and the WebGL 2 fallback of WebGPURenderer is less mature. Build a small **`src/three/kit/`** "3D kit" with these parts:
   - a scene shell and on-demand rendering
   - GPU-based quality tiers
   - camera-controls with keyboard and touch input
   - HTML-overlay Arabic labels and hotspots
   - a state adapter fed by the engine
   - a runtime RoomEnvironment instead of HDR files
   - procedural PBR (canvas or shader noise)
   - three-bvh-csg (MIT) only at build time or lazily, for complex parts
   - clipping-plane cutaways with stencil caps
   - Playwright screenshot tests on SwiftShader at fixed seeds and a fixed frame.
6. **Equipment explorer.** The first equipment explorer should be the **RMU** (it reuses `rmuKiosk` geometry and the 3-position-switch work already planned for the engine). The target is ≤ 40 KB gzip per scene on top of a shared three.js chunk of about 150 KB gzip, 60 fps at DPR ≤ 1.5 on a mid-range phone (≤ 16 ms per frame, with a "settle to idle" render policy), and zero downloaded models.

---

## 1. Audit of the current 3D code

### 1.1 Structure

| File | Lines | Role |
|---|---|---|
| `src/ui/ThreeView.tsx` | 69 | Preact wrapper. `webglOk()` and `gpuGlOk()` (D-046: rejects SwiftShader, llvmpipe and similar). It lazy-imports `../three/city`, picks the tier (`gs.q3d` override, else `max-width: 600px` → low), and syncs engine state → scene after each render (`v.update(sim, …)`). It exposes `window.__city` as a test seam. |
| `src/three/city.ts` | 471 | The `CityView` class: renderer, composer, controls, CSS2D labels, picking, traffic and trucks, the render loop, the frame-time probe, `dispose()`. |
| `src/three/kit.ts` | 197 | Shared shader patches (`lit()`: street-light map + height fog + facade windows; `glowing()`), the `Batch` merge-per-material helper, `boxUV` and `facadeBox`, `canvasTex`. **Reusable.** |
| `src/three/equipment.ts` | 198 | Procedural RMU kiosk + unit substation, grid station, vehicles, built to SEC dimensions and RAL colours (research/15–17). **Reusable** as the starting geometry for the RMU explorer. |
| `src/three/world.ts` | 374 | Streets, buildings, lamps (instanced), palms, AC units, and the `LightMap` CPU canvas. |
| `src/three/textures.ts` | 193 | Procedural canvas textures: window atlas, danger plates, RMU panel mimic, bollards, signs and others. **The pattern is reusable.** |
| `src/three/sky.ts` | 40 | Procedural night-sky dome. |

Separation from the engine is clean. The render layer reads `Simulation` and uses its own seeded `Rng.stream(seed,'city')`, so the engine stays deterministic. This is the right pattern for every future scene.

### 1.2 Size (measured, `npx vite build` into a scratch outDir)

| Chunk | Raw | Gzip |
|---|---|---|
| `index-*.js` (entry) | 350.5 KB | **125.1 KB** (budget 130) |
| `city-*.js` (lazy: three.js core + add-ons + city code) | 716.7 KB | **212.8 KB** (no budget) |
| Labs: ScLab / IdmtLab / ThreePhLab | 42 / 46 / 30 KB | 14.4 / 17.2 / 11.1 KB (budget 60 each) |

Breakdown, measured with esbuild minify + gzip:

| Item | Gzip |
|---|---|
| Whole `three` namespace | 176 KB |
| A typical tree-shaken subset (renderer, scene, camera, standard material, lights) | about 120 KB |
| Post-processing + controls + loaders used by the city | +54 KB |
| Tayyar's own `src/three/*.ts` | about 23 KB |

Marginal cost of other add-ons:

| Add-on | Gzip | Extra files |
|---|---|---|
| RoomEnvironment | about 0.8 KB | none |
| OrbitControls | about 4 KB | none |
| GLTFLoader | about 12 KB | none |
| KTX2Loader | about 23 KB | 516 KB transcoder wasm |
| DRACOLoader | about 2 KB | 188 KB decoder wasm |

Static assets in `public/assets3d/` total 1.7 MB:

- **1.27 MB** for `sky_qwantani_moonrise_1k.hdr`, which is used only as `scene.environment` at `environmentIntensity = 0.1` (`city.ts:133-136`).
- About 460 KB of CC0 WebP PBR textures at 512 px.

The service worker does not precache these files; they are runtime-cached on first use (`scripts/vite/sw.mjs`). On the web, a first visit made offline therefore gets the 3D view without its textures.

### 1.3 Techniques in use

- **Renderer** (`city.ts:71-78`):
  - `WebGLRenderer({ antialias, powerPreference:'high-performance', preserveDrawingBuffer:true })`
  - DPR capped at 2 (high) or 1 (low)
  - ACES Filmic tone mapping, exposure 1.05
  - `PCFSoftShadowMap` with one 2048² moon shadow, `autoUpdate=false`, refreshed every 60 frames (`:424`).
- **Post-processing** (`:99-107`):
  - EffectComposer on a HalfFloat target with MSAA ×4 (high)
  - GTAOPass (high only)
  - UnrealBloomPass at half resolution
  - OutputPass
  - SMAA (low).
- **Lighting:**
  - hemisphere light + a directional "moon"
  - the HDR environment for reflections
  - the street-light map, drawn on the CPU into one canvas texture and sampled in patched materials (a cheap baked-style many-light solution: there are no real point lights)
  - per-feeder light levels in a uniform array (blackouts).
- **Materials:**
  - `MeshStandardMaterial` patched with `onBeforeCompile` (`kit.ts`)
  - a facade shader with recessed parallax windows
  - height fog.
- **Geometry:**
  - static parts merged per material (`Batch`), so the city is a few dozen draw calls
  - InstancedMesh for lamps, palms, cars, flags and status lamps.
- **Labels:** CSS2DRenderer HTML labels. Arabic shaping is free because the browser does it. They are focusable `role="button"`, `tabIndex=0` and react to Enter (`city.ts:236-238`). A distance-based "far" class gives label LOD.
- **Adaptivity:** a frame-time probe (`:432-445`). If the first 2.5 s average more than 45 ms per frame, it drops GTAO, shadows and haze and sets DPR to 1.

### 1.4 Weak points (with locations)

| # | Issue | Where | Impact | Fix |
|---|---|---|---|---|
| W1 | The rAF loop renders the full composer every frame forever, even when nothing moves | `city.ts:390-430` | Battery and heat on phones; the WebView keeps the GPU busy | "Render on demand + settle": render while controls are damping, during animations or when state changes, then stop. Keep ambient traffic animation as a tier option. |
| W2 | `prefers-reduced-motion` is ignored inside WebGL (the CSS rule in `styles.css:759` cannot reach the canvas) | `city.ts:396-408` | Motion-sensitive users | Read `matchMedia('(prefers-reduced-motion: reduce)')` plus an in-app toggle, and disable flicker, pulsing, traffic and camera tweens (jump-cut instead). |
| W3 | The blackout flicker is `sin(t*40)`, which is **6.4 Hz**, ±25% over the city lights for about 0.6 s | `city.ts:403` | Above the 3 flashes/s threshold of WCAG 2.3.1 (it may stay under the area threshold, but this is not verified) | Cap at ≤ 3 Hz, or use a single dip, and switch it off under reduced motion. The beacon (1.4 Hz) and fault pulse (about 1 Hz) are fine. |
| W4 | `preserveDrawingBuffer: true` | `city.ts:71` | Costs bandwidth on tiled mobile GPUs (no buffer discard). No test reads the canvas: the e2e test only counts `canvas`. | Remove it. For screenshot tests, use `page.screenshot()` (the compositor output) or read pixels inside the same frame. |
| W5 | The tier is chosen from viewport width (`max-width: 600px` → low) | `ThreeView.tsx:43` | Every phone, even a flagship, gets low; a small desktop window gets low; a weak tablet gets GTAO at DPR 2 | Choose the tier from the GPU (renderer string + a short benchmark + the frame probe). See §3.2. |
| W6 | `dispose()` misses GPU resources | `city.ts:465-470` | Leaks VRAM each time the district is rebuilt. Demo steps swap sessions (`ThreeView.tsx:48`). On Android WebView this can lead to context loss. | Call `composer.dispose()` (render targets, passes), dispose every texture in every material, dispose `scene.environment`, and add `renderer.forceContextLoss()` only on final teardown. Add a `webglcontextlost` handler. |
| W7 | The 1.27 MB HDR is used for faint reflections only | `city.ts:133-136` | 75% of the 3D asset payload for a barely visible effect; a network fetch at start | Generate the environment at runtime: `PMREMGenerator.fromScene(RoomEnvironment or a tiny procedural night scene)`. Cost: 0 bytes and about 1 KB of code. |
| W8 | GTAO at full resolution on top of MSAA ×4 and a HalfFloat target, at DPR 2 | `city.ts:99-104` | The most expensive pass; it shows little at night | In the city, replace it with baked contact AO (a vertex-colour darkening at wall–ground and plinth joints, done in `Batch`). In close-up equipment scenes, use N8AO with `halfRes`, or no SSAO on the medium tier. |
| W9 | Upgrade hazards from r180 to r187 | `PCFSoftShadowMap` (`:77`), `THREE.Clock` (`:45`) | The r182 migration note deprecates PCFSoftShadowMap for WebGLRenderer (PCFShadowMap is now soft). `Clock` is deprecated in r183 (use `Timer`). RoomEnvironment changed in r183 and PMREM in r187 (cube render targets), so looks shift slightly. `onBeforeCompile` patches depend on chunk names. | Upgrade in one PR, behind the screenshot tests in §3.7. Pin the exact `three` version (no caret). |
| W10 | No visual or performance regression tests for 3D | `tests/e2e/app.spec.ts:175-200` | A shader-chunk rename in a three.js upgrade can silently break the look | Screenshot tests plus a `renderer.info` draw-call and triangle budget test (§3.7). |
| W11 | A new `Raycaster` and `Vector2` are allocated per tap; picking covers all pickables | `city.ts:449-456` | Minor | Reuse them; fine as is. |
| W12 | Textures load through `TextureLoader` with no `LoadingManager` | `city.ts:121-127` | The first frames show untextured surfaces; tests cannot wait for "ready" | Use a kit-level `ready` promise and set `data-ready` on the host (also useful for screenshots). |

What works well and should be kept:

- the merge-per-material batching
- the CPU light map (a very cheap "many lights" solution)
- engine/render separation with seeded scenery
- HTML labels (correct Arabic)
- the frame probe
- `gpuGlOk()` (D-046)
- the CC0 provenance file.

---

## 2. Research findings

### 2.1 Renderer choice in 2026: WebGL 2 vs WebGPU

- **three.js.** The latest release is **r187 (0.187.0, 30 Oct 2026)** (read: GitHub releases; npm). WebGPURenderer (`three/webgpu`) uses WebGPU and falls back to a WebGL 2 backend. It uses node materials (TSL), so `onBeforeCompile` patches such as `kit.ts` **do not port**. Forum posts note that compute and some features must be avoided when the WebGL 2 fallback is needed (snippet-only).
- **Chrome and WebView.** WebGPU has shipped on Android since Chrome 121. A "compatibility mode" for OpenGL ES 3.1 devices shipped in **Chrome 146, including Android WebView** (read: Chrome blog and blink-dev intent).
- **Reach** (web3dsurvey, read):

  | Platform | WebGL 2 | WebGPU |
  |---|---|---|
  | Android | 99% | **72%** |
  | Overall | 97.8% | 83% |

- **Decision [assumption].** Keep **WebGLRenderer** for every Tayyar scene through 2026–27. Reasons: the existing shader patches, a 99% reach, the EffectComposer passes, and the D-046 software-GL path. Revisit when Android WebGPU reaches more than 90% and the TSL post-processing on the WebGL 2 fallback has stabilised. To keep that path open, write new materials with as little GLSL as possible. Keep the patches in one module, `kit/materials.ts`, so a later TSL port touches one file.

### 2.2 Materials: PBR with procedural textures (no downloaded models)

- Keep `MeshStandardMaterial` everywhere. Use `MeshPhysicalMaterial` only for a hero piece: clearcoat on RAL 7035 powder coat, or transmission for an inspection window (transmission costs an extra scene render, so high tier only).
- **Procedural textures** (two options; both are free and offline):
  1. **Canvas textures at start-up**, which is what `textures.ts` already does. Good for decals: danger plates, mimic diagrams, nameplates (Arabic text is drawn by the browser, so it is correctly shaped), position flags, and cable sheath print ("13.8 kV XLPE 3×240 mm² Cu").
  2. **Shader noise in `onBeforeCompile`** (value or simplex noise, a few lines of GLSL) for micro-variation in roughness. Powder coat "orange peel", galvanised spangle on the transformer tank and porcelain glaze all come from roughness and normal variation, and need no texture memory.
- Generate a small set of **normal maps at runtime**, for example orange-peel bumps, louvre slots and the corrugated tank fins. Draw a height field in a canvas, then convert it to a normal map once (CPU Sobel, 256²) and cache it.
- **Colour fidelity:** use **`NeutralToneMapping`** (Khronos PBR Neutral, in three since r162) for the equipment explorer. It keeps RAL 7035 grey and the SEC flag colours (red, green, yellow) true; ACES shifts hues. Keep ACES or AgX for the night city mood.
- The existing CC0 ambientCG and Poly Haven textures are licence-clean (CC0). New scenes should prefer procedural textures to stay small. If more textures are needed, keep the rule: CC0 only, resized, and recorded in `LICENSES.md`.

### 2.3 Lighting: environment, baked and fake light, AO

- **Image-based lighting without files:** use `new PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04)` → `scene.environment` (read: three docs). It is a one-time cost of a few ms. Dispose the generator afterwards and do not animate it (forum, snippet-only).
  - For the equipment studio this is the main light source. Add one directional "key" light (with a shadow on medium and high tiers) and a rim light.
  - For the night city, a **custom tiny environment scene** (dark sky dome, an orange sodium glow band and a moon disc) run through `fromScene` replaces the 1.27 MB HDR.
- **Shadows:** use one directional light with `PCFShadowMap` (the soft-shadow default from r182), a 1024² map on medium and 2048² on high. Render the shadow map **on change only** (`shadowMap.autoUpdate=false`, already done in the city). For a turntable explorer, a **baked contact shadow** works well: a ground plane with a blurred dark blob rendered once from above, as in the three.js contact-shadow example. It costs almost nothing and looks premium.
- **Ambient occlusion:**
  - **Baked per-vertex AO** for procedural parts. Darken vertex colours at known joints (plinth/cabinet, inside compartments), or compute AO once per mesh at build time with a few hemisphere rays using **three-mesh-bvh** (MIT). This is free at runtime and is the best mobile option.
  - **N8AO** (ISC, v2.1.0) in `halfRes` with the "Performance" preset is for the high tier only. Its README cites about 1 ms of extra cost for depth-aware upscaling (read: README summary). The fastest variant needs `postprocessing` (Zlib), which adds about 30 KB gzip, so it is only worth it if that library becomes the post stack.
  - Avoid GTAOPass and SSAOPass on mobile.
- **Bloom:** keep UnrealBloomPass at half resolution on medium and high, for emissive indicators (the voltage-presence lamps of the VPIS and an arc-flash moment). On the low tier, use no post at all: emissive plus tone mapping is enough.
- **Anti-aliasing:** on the low tier, render straight to the canvas with `antialias:true` (MSAA) and no composer. On medium and high, use the composer with `samples: 4` (WebGL 2). Skip SMAA (about 9 KB, and a pass).

### 2.4 Geometry and performance budgets

- Draw calls: aim for **≤ 100–150 per frame on mobile** (snippet-only guidance from community sources: 100–200 for low-end phones). Triangles: ≤ 300k for an equipment close-up, ≤ 500k for the city. Merge static parts per material, use InstancedMesh for repeats (bolts, louvre slats, fins, bollards, cable cores), and **BatchedMesh** for many distinct static parts that need per-part visibility or colour, for example highlighting a component in the explorer without splitting the merge.
- **LOD:** `THREE.LOD` for bolts and fins (drop them below N px). Use label LOD as in the city. For the explorer, the camera is constrained, so LOD matters less than DPR.
- **DPR:** the single biggest factor. Low: 1.0. Medium: min(DPR, 1.5). High: min(DPR, 2). Do **not** oscillate DPR from fps, which forum threads report as a flip-flop loop. Use one-way degradation, as the probe already does.
- **Frame-time budget:** 60 fps means 16.7 ms. In a WebView, keep about 10 ms for GPU work and ≤ 4 ms JS per frame. When idle, render 0 fps; when animating, run at 60.
- **Battery:**
  - render on demand
  - stop on `visibilitychange` and on the Capacitor `App` `pause` event
  - pause when the canvas is off-screen (`IntersectionObserver`), which matters for a home-screen hero
  - use `powerPreference:'default'` for small scenes; keep `'high-performance'` only for the city.
- **KTX2 / Draco:** **not recommended** for Tayyar. All geometry is procedural, so Draco has nothing to decode. KTX2 needs a 516 KB wasm transcoder plus a 23 KB loader, which is larger than the textures it would compress, since procedural canvas textures cannot be pre-compressed anyway. Reconsider KTX2 (UASTC + Zstd, offline via the glTF-Transform CLI, MIT) only if photo-real CC0 texture sets above about 2 MB are adopted. Note that ASTC/ETC2 save GPU memory, not download size (read: Don McCurdy's texture-format guide).

### 2.5 Building mechanical equipment procedurally

| Need | Technique | Notes |
|---|---|---|
| Cabinets, doors, rounded panels | `RoundedBoxGeometry` (already used), `ExtrudeGeometry` from a `Shape` with `bevelEnabled` | Door profiles, gasket lips, the tank cover and LV bushing plates are 2D shapes extruded. Holes go in `Shape.holes` (cable gland plates, inspection windows): **no CSG needed** for planar cut-outs. |
| Rotational parts | `LatheGeometry` | Bushings with sheds (porcelain or silicone), cable terminations (elbow and T-plug body), the VPIS lamp, the operating-shaft collar, the cable cross-section layers |
| Pipes and cables | `TubeGeometry` along a `CatmullRomCurve3`, with an instanced cross-section for each layer | MV cable bends in the cable compartment, the earth bar, LV tails |
| Fins and ribs | InstancedMesh of a thin box or extruded profile | Transformer radiator fins, louvres |
| Complex booleans | **three-bvh-csg 0.0.19 (MIT)**, peer `three >= 0.179` and **three-mesh-bvh >= 0.9.11** (0.10.0, MIT) | Run it **once at build time** (a Node script that exports compact `.bin` or JSON geometry into `src/three/scenes/*/geo/`) or **lazily at scene start**, then cache. Use it for the tap-changer housing cut into the tank, the cutaway of the SF6 tank shell, and the earthing-switch blade slot. The library is still 0.0.x (an API change between minors is possible), so pin it exactly. **manifold-3d** (Apache-2.0) is more robust but about 400 KB of wasm, so it is build-time only. |
| Cutaways (animated) | `material.clippingPlanes` + `renderer.localClippingEnabled = true`; animate `plane.constant` | Stencil **caps** follow `webgl_clipping_stencil`. Back faces write stencil and a cap plane draws where stencil ≠ 0, which needs **watertight** meshes (forum: caps fail on open "face collections"). One plane per scene, about 2 extra draw calls per capped object. A cheaper alternative is to show back faces in a flat "section colour" (`side: DoubleSide` + a `gl_FrontFacing` check in a patched material): no stencil, and good enough on the low tier. |
| Exploded views | Animate per-part offsets along authored axes (stored with the part metadata) | Deterministic, and reduced motion jump-cuts to the end state |

Exact geometry should follow the SEC dimensions already researched (research/15–17 and 27, canonical values). No manufacturer CAD and no copyrighted models. The rule is the same as now: "every model is built in code".

### 2.6 Text and labels in Arabic (RTL)

- **HTML overlays (recommended).** This is the current approach. The browser does full Arabic shaping, bidi, IBM Plex Sans Arabic, `dir`, screen readers, focus and font scaling. Its cost is DOM layout per frame, so keep it to ≤ 30 visible labels and position them with `transform: translate3d` (CSS2DRenderer already does this). Projection gives the depth order. Hide labels occluded by the model with a cheap raycast every few frames or with depth-texture sampling.
- **SDF text in 3D (troika-three-text 0.54.0, MIT).** It supports RTL, bidi and Arabic joining (read: README), but its shaping is described as partly experimental, without HarfBuzz. Use it only for text *painted on* equipment that must be occluded and lit correctly (nameplates, phase labels L1/L2/L3) and only if canvas decals are not enough. In most cases a **canvas-texture decal** (browser-shaped Arabic drawn into a canvas, then a `map`) gives the same result with zero dependencies. That is the recommendation.
- Keep the `dir="ltr"` trick on the label layer container (`city.ts:83`) and put `dir="rtl"` on each label's content.

### 2.7 Accessibility of 3D

(read: pmndrs a11y docs, Figma's canvas accessibility write-up, and forum and ADR summaries)

- Every interactive 3D thing gets a **DOM proxy**: a real `<button>` in the overlay layer (as the city labels already are) or in a parallel list. Tab order follows a logical order (e.g. RMU: Cable 1 → Cable 2 → Transformer feeder → Earthing switch → Interlocks). Focus on a proxy makes the camera frame that part and highlights it.
- **Keyboard camera:**
  - arrows orbit, +/− zoom, Home = frame all
  - Enter/Space activate the focused hotspot
  - number keys pick a preset view
  - Esc leaves an exploded or cutaway state.
- **Text alternative:** each scene has a visually hidden (or toggleable) description and a **state table** (e.g. "Switch L1: closed; Earthing switch: open; Interlock: earthing blocked while the switch is closed"). Announce state changes in an `aria-live="polite"` region. The canvas itself gets `role="img"` and an `aria-label`, or `aria-hidden` if the proxy list carries everything.
- **Reduced motion:** honour `prefers-reduced-motion` plus an in-app toggle. Effects: no auto-rotate, no camera tweens (cut), no flicker or pulse (a static highlight colour), no traffic, and exploded and cutaway animations jump to the end state.
- **No colour-only meaning:** position flags use the SEC colours *and* Arabic and English text and shapes (the ON/OFF/EARTH labels are already on the 2D mimic).
- **Contrast:** labels get a solid background (≥ 4.5:1). Hit targets are ≥ 44×44 CSS px (hotspot buttons, not tiny 3D meshes).
- A **"2D view"** fallback is always one tap away (D-046 precedent). For the explorer, the fallback is annotated SVG cross-sections. The SVG work in the labs (`LinPlot`, mimics) can be reused.

### 2.8 Testing 3D

- Headless Chromium has WebGL only through SwiftShader. Current Chromium needs `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader` (snippet-only, two sources: Chromium docs and the microlink blog). This is safe for a local trusted page. Pin the OS and Chromium version for baselines, because Playwright issues show diffs across OS and between headless and headed runs.
- **Deterministic frame:** the kit exposes `scene.renderOnce({ t: fixedTime })` and sets `data-ready="1"` on the host when textures and environment are done. The tests:
  1. set `gs.q3d=low|high`
  2. load a fixed seed or state
  3. wait for `data-ready`
  4. call `__three.renderOnce()`
  5. `toHaveScreenshot({ maxDiffPixelRatio: 0.01 })`.
- Also assert numbers, which are robust across GPUs: `renderer.info.render.calls ≤ budget`, `triangles ≤ budget`, and `renderer.info.memory.textures/geometries` return to their baseline after `dispose()` (this catches W6).
- **Unit tests (Node, vitest):** geometry builders are pure functions. Assert vertex counts, bounding boxes (dimensions in metres vs the canonical values) and watertightness for capped meshes, and that the state adapter maps engine state to a part pose deterministically.
- Real-device checks stay manual (RELEASE-CHECKLIST): a mid-range Android (an Adreno 6xx or Mali-G5x class device) through `chrome://inspect`. Record fps over a 30 s scripted orbit.

---

## 3. Recommended architecture: the Tayyar "3D kit"

### 3.1 Layout

```
src/three/kit/            (shared, lazily imported; never imported by the entry chunk)
  shell.ts        Stage: renderer, canvas, resize, on-demand loop, visibility/pause, context-loss, dispose-all, ready promise
  tiers.ts        detectTier(): 'off' | 'low' | 'medium' | 'high' (GPU string + micro-benchmark + probe; store override gs.q3d)
  env.ts          studioEnv() (RoomEnvironment → PMREM), nightEnv() (procedural), contactShadow()
  materials.ts    lit()/glowing() (moved from kit.ts), powderCoat(), galvanised(), porcelain(), copper(), xlpe(); noise chunk; section-colour backfaces
  procedural.ts   canvasTex, normalFromHeight, decal(textAr, textEn), boxUV, facadeBox, Batch, M4
  geom.ts         extrudeProfile, latheProfile, tube, instanced(), csg() (dynamic import of three-bvh-csg)
  controls.ts     camera-controls wrapper: touch/mouse + keyboard map + presets + reduced-motion transitions
  overlay.ts      HTML label/hotspot layer (CSS2D-like, RTL-aware), occlusion test, focus ↔ highlight sync, aria-live
  cutaway.ts      clipping plane + stencil caps (high/medium) / section-colour (low)
  post.ts         tiered composer: none (low) | bloom (medium) | bloom+N8AO-halfRes (high)
  testing.ts      renderOnce, info snapshot, window.__three seam (dev/test builds)
src/three/scenes/
  city/           current CityView, moved onto the shell
  rmu/            RMU explorer (scene.ts, parts.ts, state.ts, strings.ts)
  transformer/    distribution transformer explorer
  padmount/       package unit substation
  cable/          cable cross-section
  hero/           home-screen hero (optional, tiny)
src/ui/Scene3D.tsx        generic Preact host: lazy import(scene), tier gate, 2D fallback slot, a11y list, settings
```

### 3.2 Quality tiers (automatic by GPU)

| Tier | When | DPR | AA | Shadows | Post | Other |
|---|---|---|---|---|---|---|
| off | no WebGL, or `gpuGlOk()` false (software GL, D-046) | n/a | n/a | n/a | n/a | 2D/SVG fallback |
| low | GPU present, but a weak renderer string (e.g. Adreno < 600, Mali-4xx/T7xx, PowerVR GE8xxx) or the probe fails | 1.0 | canvas MSAA | baked contact shadow only | none | no traffic; section-colour cutaways |
| medium | default for phones | ≤ 1.5 | MSAA 4 on target | 1 directional, 1024², on change | half-res bloom | stencil caps |
| high | desktop or strong phone (e.g. Adreno 7xx, Mali-G7xx/G9xx, Apple, desktop GPUs), and the probe passes | ≤ 2 | MSAA 4 | 2048² | bloom + N8AO half-res (optional) | physical clearcoat |

- The detection order is:
  1. a user override in Settings ("Graphics: automatic / battery saver / high"), stored as `gs.q3d`
  2. the GPU string regexes (reusing the `gpuGlOk` probe)
  3. a 300 ms micro-benchmark on first run, cached per app version
  4. the existing runtime probe as a one-way downgrade.
- Do **not** rely on width.
- **detect-gpu** (MIT, 5.0.70) fetches benchmark JSON from a CDN by default. Self-hosting is possible, but it adds data files, so a small hand-made regex table is preferred (and offline).

### 3.3 Scene shell contract (sketch)

```ts
interface SceneModule<S> {              // each scenes/* exports this
  build(stage: Stage, opts: { tier: Tier; lang: 'ar' | 'en'; reduced: boolean }): Promise<SceneHandle<S>>;
}
interface SceneHandle<S> {
  apply(state: S): void;                  // deterministic: same state → same pose/colours (no time, no Math.random)
  hotspots(): Hotspot[];                  // id, anchor (Vector3 or part id), label {ar,en}, action ('focus'|'toggle'|'lab:#/lab/sc?...')
  views(): { id: string; label: {ar:string;en:string}; camera: Pose }[];
  describe(state: S, lang): string;       // text alternative / state table rows
  dispose(): void;
}
```

The `Stage` owns the loop. It calls `invalidate()` on controls change, state change, label focus or an active tween. It renders only while dirty (plus about 300 ms of damping tail), then idles.

### 3.4 Camera controls

- **camera-controls 3.1.2 (MIT)**, preferred over OrbitControls/MapControls for the explorers, because it gives:
  - smooth `setLookAt(…, true)` and `fitToBox` with promises, for "go to part" tweens (made instant under reduced motion)
  - configurable 1/2/3-finger touch
  - boundaries and polar limits
  - a built-in rest detection that drives on-demand rendering.
- Its cost is about 12–15 KB gzip [assumption]. If the budget is tight, keep OrbitControls (about 4 KB, already part of three) and add a hand-written tween.
- The keyboard is handled by `controls.ts` (the library leaves bindings to the app): arrows/WASD rotate and truck, +/− dolly, Home frames all, 1–9 select preset views. Labels mirror in RTL: left and right orbit stay physical, not mirrored [assumption; confirm with the owner].

### 3.5 Labels and hotspots

- HTML overlay with Arabic first, using the app's fonts, as `button` elements with `aria-describedby` → part description.
- Hotspot types:
  - **Focus:** frame the part and show its card.
  - **Operate:** a switch position or earthing switch, which **goes through the engine**, never the scene directly.
  - **Lab link:** e.g. the "Cable compartment" hotspot links to the short-circuit lab with that cable preset; the transformer "Tap changer" links to a voltage lab. Links use the existing hash routes (`#/lab/...`), so the build's relative-path rules (CLAUDE.md) stay intact.
- **Interlocks are shown, not just stated.** An attempted illegal operation (earthing a live cable) animates the blocked lever and announces the interlock rule from the engine (aria-live). This teaches the mechanical interlock logic.

### 3.6 Deterministic state from the engine

- The RMU explorer state comes from the engine (3-position switch: closed/open/earthed; earthing switch; fuse blown; VPIS lamps per phase; door interlock; SF6 pressure-gauge zone). STATUS.md lists "3-position switches, SF6 states" as not yet in the engine, so **add these to the engine first** (pure, tested), then render them. The scene's `apply(state)` is a pure mapping to part transforms and materials. Unit-test the mapping in Node by asserting part poses, without WebGL.
- Scenery randomness uses `Rng.stream(seed, 'scene-name')`, as in the city now. Animation time is never used for logic.

### 3.7 Tests and gates

- **Vitest:**
  - geometry builders: dimensions vs canonical values, triangle counts, watertight caps
  - the state → pose mapping
  - tier detection on a table of renderer strings.
- **Playwright** (SwiftShader, Chromium only, one pinned OS):
  - per scene, 2–3 fixed screenshots (default view, cutaway at 50%, one operated state) on `low` and `high`
  - an axe scan of the overlay
  - keyboard walk-through (Tab through hotspots, Enter operates, live region announces)
  - a `renderer.info` budget assertion
  - a dispose leak check (`info.memory` back to baseline after unmount).
  - Mark the screenshot tests to skip without WebGL, as `app.spec.ts` already does.
- **`scripts/gates.mjs` additions:**
  - `three-core` shared chunk ≤ 160 KB gzip. Use `build.rollupOptions.output.manualChunks: { three: ['three'] }` so every scene shares one cached chunk.
  - each `scene-*` chunk ≤ 40 KB gzip.
  - the city chunk (its own code) ≤ 60 KB gzip.
  - `public/assets3d` ≤ 2 MB total.
  - the entry chunk must not import `three` (a static check in `check-imports.mjs`).

### 3.8 Bundle budget per scene (target)

| Piece | Gzip target |
|---|---|
| three core (shared, cached once) | ≤ 160 KB |
| kit (shell, tiers, env, materials, overlay, controls) | ≤ 25 KB (+ about 13 if camera-controls) |
| post (bloom only) | ≤ 12 KB (lazy; medium and high only) |
| each equipment scene | ≤ 40 KB |
| three-bvh-csg + three-mesh-bvh (if used at runtime) | about 60–80 KB [assumption]. Prefer build-time CSG, so it costs 0 at runtime. |
| Home hero | ≤ 15 KB + kit; loaded after first paint and only when idle (`requestIdleCallback`), never on the low tier or with reduced motion; a static poster image otherwise |

---

## 4. Equipment explorers: what to build and how

1. **RMU (first).**
   - **What it shows:** SF6 tank with 2 cable switches + 1 transformer feeder (fuse or CB). Each switch is 3-position (closed/open/earthed) with a mimic and the shaft socket. Also: padlocks, VPIS lamps, the cable compartment behind interlocked doors, T-plug terminations, the SF6 pressure gauge, and the earth bar.
   - **Interactions:** operate the switch (state goes through the engine), with the interlock "door cannot open unless earthed". A cutaway through the tank shows the moving contacts (clipping + caps). An exploded view shows the compartments.
   - **Starting point:** `rmuKiosk` and `rmuPanelTex`.
2. **Distribution transformer** (13.8/0.4 kV, Dyn11).
   - **What it shows:** corrugated tank or radiator fins (instanced), the conservator (or a hermetic tank), HV bushings (lathe), LV bushings, the off-circuit tap changer (5 positions ±2×2.5%, tied to a voltage lab), and the nameplate decal in Arabic and English.
   - **Cutaway:** core limbs (stacked extrusions with step-lap edges), concentric LV/HV windings (lathe and tube), and oil (semi-transparent tinted volume, high tier only).
   - **Link:** the Dyn11 phasor display in the three-phase lab.
3. **Package unit substation (pad-mounted).** RMU + transformer + LV board in a GRP or steel enclosure. Doors open; it shows segregation and the cable trench. It reuses parts 1 and 2 at lower detail (LOD).
4. **Cable cross-section.**
   - **What it shows:** XLPE 3-core or single-core layers: conductor strands (instanced circles in a hex pattern), conductor screen, XLPE, insulation screen, copper tape or wire screen, bedding, armour (instanced wires), and the PE/PVC sheath.
   - **Construction:** a lathe or extrude per layer, with an animated "peel" (clipping per layer).
   - **Links:** thermal and ampacity content, and the short-circuit lab (screen fault current).
   - This scene is very light and a good second deliverable.
5. **Home hero (optional).** A slowly rotating RMU or a tiny night street block, rendered on demand at low DPR, paused off-screen. Keep a static WebP poster as the LCP element. Only the high and medium tiers get a live hero.

---

## 5. Libraries

| Library | Version (npm, 2026-12-04) | Licence | Use | Verdict |
|---|---|---|---|---|
| three | 0.187.0 (repo: 0.180.0) | MIT | renderer, add-ons (RoomEnvironment, PMREM, clipping, OrbitControls, CSS2D) | **Upgrade, pinned exact**, behind screenshot tests |
| camera-controls | 3.1.2 | MIT | explorer camera | **Recommended** |
| three-bvh-csg | 0.0.19 | MIT | booleans | **Build-time preferred**; pin exact (0.0.x) |
| three-mesh-bvh | 0.10.0 | MIT | csg peer; fast raycast; baked AO rays | With csg; also speeds up picking |
| n8ao | 2.1.0 | ISC | SSAO, high tier | Optional, later |
| postprocessing (pmndrs) | 6.39.6 | Zlib | faster effect merging | Only if the post stack grows; its peer range `three < 0.188` constrains upgrades |
| troika-three-text | 0.54.0 | MIT | SDF text in 3D | **Not needed**; canvas decals + HTML overlay |
| bidi-js | 1.1.0 | MIT | (troika dep) | n/a |
| detect-gpu | 5.0.70 | MIT | GPU tiering | Not recommended (CDN data); use our own table |
| manifold-3d | 3.5.5 | Apache-2.0 | robust CSG (wasm) | Build-time only, if three-bvh-csg fails |
| @gltf-transform/core + CLI | 4.5.1 | MIT | KTX2/meshopt pipelines | Not needed now |
| stats-gl | 4.2.3 | MIT | dev GPU timing | Dev only |

All are compatible with MIT/CC0 distribution. Zlib, ISC and Apache-2.0 need their notices kept in third-party licences: add them to the app's licences page if they are shipped.

---

## 6. Risks

1. **Entry budget (4.9 KB left).** Any accidental static import of `three` or of the kit into `Game.tsx` or `Pages.tsx` breaks the gate. Mitigation: an import-boundary check, and keep `webglOk` and `gpuGlOk` dependency-free.
2. **Mid-range Android thermals.** Sustained 60 fps rendering throttles within minutes. Mitigation: on-demand rendering, a medium tier by default, DPR ≤ 1.5, and no SSAO.
3. **The three.js upgrade changes the look.** `onBeforeCompile` chunk names, PMREM and RoomEnvironment changes, and the PCF shadow change. Mitigation: one upgrade PR with screenshot baselines regenerated and reviewed by eye.
4. **WebGL context loss** in WebView (backgrounding, memory pressure). Mitigation: handle `webglcontextlost`/`restored` (rebuild from the state, which is deterministic) and fix the disposal leaks (W6).
5. **CSG robustness** (0.0.x library, non-manifold inputs). Mitigation: build-time CSG with unit-tested outputs; use `Shape.holes` and extrusions where possible.
6. **Stencil caps need watertight meshes.** Merged "face collections" fail. Mitigation: build capped parts as closed solids; use the section-colour fallback on the low tier.
7. **Accessibility regressions** (canvas-only interactions). Mitigation: every action has a DOM proxy, axe plus keyboard tests per scene, and the 2D/SVG fallback.
8. **Photosensitivity.** The existing 6.4 Hz flicker (W3). Fix it before adding more effects.
9. **Screenshot-test flakiness** across Chromium and SwiftShader versions. Mitigation: pin the Playwright Chromium version, a single OS, tolerance thresholds, and numeric `renderer.info` asserts as the primary gate.
10. **Scope creep in graphics vs pedagogy.** Each scene must link to a lab or lesson outcome, and the RMU explorer depends on the engine gaining 3-position switch and interlock states first.
11. **WebGPU temptation.** Porting to TSL now would rewrite `kit.ts`, drop 28% of Android devices to the fallback, and gain little for these scene sizes.

---

## 7. Suggested order of work

1. Hygiene on the current city:
   - dispose fixes (W6)
   - reduced motion and flicker (W2, W3)
   - remove `preserveDrawingBuffer` (W4)
   - on-demand loop (W1)
   - RoomEnvironment instead of the HDR (W7; -1.27 MB)
   - GPU-based tiers (W5)
   - add 3D chunk budgets to `gates.mjs` and a `manualChunks` split for `three`.
2. Add 3D screenshot and `renderer.info` tests (SwiftShader) on the current city. Then upgrade three.js r180 → r187 (W9).
3. Extract `src/three/kit/` from `kit.ts` and `city.ts` (shell, tiers, env, overlay, materials). Move the city onto it.
4. Engine: 3-position switch, earthing switch and interlock states (pure, golden-tested).
5. RMU explorer (first scene), then the cable cross-section, the transformer and the pad-mount. A home hero last and optional.

---

## 8. URLs used

three.js and rendering
- https://github.com/mrdoob/three.js/releases (read: r184–r187 notes, dates)
- https://github.com/mrdoob/three.js/wiki/Migration-Guide (read: r180→r187)
- https://threejs.org/manual/en/webgpurenderer (snippet-only)
- https://discourse.threejs.org/t/webgpurenderer-forcewebgl-true-vs-webglrenderer/87805/2 (snippet-only)
- https://discourse.threejs.org/t/r3f-webgpu-webgl2-fallback-tree-shaking/87188 (snippet-only)
- https://discourse.threejs.org/t/upgrading-from-r181-to-r182-meshstandardmaterial-transparent/91286 (snippet-only: PCFSoftShadowMap deprecation)
- https://discourse.threejs.org/t/shadow-pixelation-issue-in-three-js-0-182-0/88746 (snippet-only)
- https://threejs.org/docs/pages/RoomEnvironment.html and https://threejs.org/docs/pages/PMREMGenerator.html (snippet-only)
- https://discourse.threejs.org/t/generating-an-environment-map-from-scratch/37857 (snippet-only)
- https://discourse.threejs.org/t/how-to-render-caps-like-webgl-clipping-stencil/36727 , https://discourse.threejs.org/t/capping-clipped-planes-using-stencil-on-a-buffergeometry/18407 , https://github.com/daign/clipping-with-caps (snippet-only)

WebGPU and device support
- https://developer.chrome.com/blog/new-in-webgpu-146 (snippet-only: compatibility mode in Chrome 146)
- https://groups.google.com/a/chromium.org/g/blink-dev/c/N3RlLGCOTJ4 (snippet-only: Intent to Ship, Android + WebView in 146)
- https://web3dsurvey.com/ (read: WebGL 2 99% / WebGPU 72% on Android)
- https://web3dsurvey.com/webgl2/vendors/Qualcomm (snippet-only)

Performance, AO and textures
- https://tympanus.net/codrops/2025/02/11/building-efficient-three-js-scenes-optimize-performance-while-maintaining-quality/ (snippet-only)
- https://developer.playcanvas.com/user-manual/optimization/guidelines/ (snippet-only: draw-call guidance)
- https://discourse.threejs.org/t/changing-pixelratio-based-on-fps-good-or-bad-idea/34563 (snippet-only)
- https://discourse.threejs.org/t/cutting-webgl-draw-calls-with-instancedmesh-and-explicit-geometry-disposal/97954 (snippet-only)
- https://github.com/N8python/n8ao (snippet-only: halfRes, presets)
- https://discourse.threejs.org/t/best-ssao-that-is-on-par-with-sketchfab-quality-performance/54284 (snippet-only)
- https://www.donmccurdy.com/2024/02/11/web-texture-formats/ (snippet-only)
- https://discourse.threejs.org/t/compressed-textures-using-more-memory-than-uncompressed-textures/30077 (snippet-only)

Libraries
- https://www.npmjs.com/package/three-bvh-csg , https://cdn.jsdelivr.net/npm/three-bvh-csg@0.0.19/README.md (snippet-only; version, licence and peers confirmed with `npm view`)
- https://github.com/yomotsu/camera-controls (read)
- https://cdn.jsdelivr.net/npm/troika-three-text@0.52.4/README.md , https://www.github.com/protectwise/troika/issues/113 (snippet-only: Arabic/bidi)
- `npm view` (measured, 2026-12-04): three, three-bvh-csg, three-mesh-bvh, troika-three-text, postprocessing, n8ao, camera-controls, meshoptimizer, @gltf-transform/core, manifold-3d, detect-gpu, bidi-js, stats-gl

Accessibility
- https://a11y.docs.pmnd.rs/introduction (snippet-only)
- https://www.figma.com/blog/building-accessibility-into-a-canvas-based-product/ (snippet-only)
- https://discourse.threejs.org/t/accessibility-for-3d-websites/87092 (snippet-only)
- https://chipi.github.io/orrery/docs/adr/ADR-025 (snippet-only: reduced-motion handling)

Testing
- https://chromium.googlesource.com/chromium/src/+/da170c2267b2201954efe1c8fa5d2d89ab09f7bf/docs/gpu/swiftshader.md (snippet-only)
- https://microlink.io/blog/webgl-without-a-gpu (snippet-only: `--enable-unsafe-swiftshader`)
- https://github.com/microsoft/playwright/issues/23559 (snippet-only: cross-OS screenshot diffs)

Repository files audited: `src/ui/ThreeView.tsx`, `src/three/{city,kit,equipment,world,textures,sky}.ts`, `scripts/gates.mjs`, `scripts/vite/sw.mjs`, `vite.config.ts`, `playwright.config.ts`, `tests/e2e/app.spec.ts`, `public/assets3d/LICENSES.md`, `docs/DECISIONS.md` (D-046), `docs/STATUS.md`, `research/17-round3.md`.
