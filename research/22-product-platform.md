# 22 — Product platform: Arabic RTL + English terms, offline math, interactive diagrams, PWA + APK, code splitting

Research date: 2026-12-04. Scope: the technical platform that the ~10 interactive engineering labs (sliders driving
live phasor diagrams, waveforms, power triangle, log-log curves, one-line diagrams), formulas, quizzes and a shared
Arabic↔English glossary will sit on, inside Tayyar / تيّار (Preact + signals, Vite `base: './'` with hash routes, lazy
three.js chunk, Capacitor 7 Android APK built from the same `dist/`).

Labels: every claim carries a source ID (table at the end). **[measured]** means I ran it myself on 2026-12-04 in a
scratch folder (not committed) or on this repo's current `dist/`. **[recommendation]** is my judgement built on the
cited facts. **[inference]** is reasoning that no source states directly.

---

## 0. TL;DR

1. **Bidi:** Arabic is the base direction; every English term, unit-bearing quantity, symbol and formula is a tightly
   wrapped LTR island (`<bdi>` / `<span dir="ltr">`), with brackets kept outside the island so they mirror correctly
   (PRD-01, PRD-02). Term pattern: `التيار القصير (short-circuit current, I″k)` driven by one `<Term id>` component
   that reads the shared glossary. Formulas are always LTR (PRD-04, PRD-18, PRD-47).
2. **Digits:** keep the current default of Western digits with an opt-in for Arabic-Indic digits (already implemented
   in `src/i18n/i18n.ts`, PRD-45). Always pass an explicit numbering system: CLDR 48 makes `ar` default to Latin
   digits but `ar-SA` default to Arabic-Indic digits (PRD-10). Formulas, plot ticks and IDs stay Latin
   [recommendation].
3. **Mirroring:** mirror page chrome, navigation, lists and sliders. **Do not mirror** the plot area of phasor
   diagrams, waveforms, power triangles, log-log curves or one-line diagrams (PRD-05, PRD-06) [recommendation, §1.6].
4. **Math:** do not ship the KaTeX runtime (77 KB gzip, measured, PRD-19). Convert TeX to **MathML at build time**
   with Temml (MIT, PRD-17) or with KaTeX run under Node using `output: 'mathml'` (PRD-15). Render natively with
   MathML Core, which ships in Chrome 109+ (PRD-11, PRD-12). Bundle a **subset of Noto Sans Math** (OFL), about
   27 KB woff2 (measured, PRD-19), because Android ships no math font (PRD-14).
5. **Diagrams:** hand-rolled **SVG**, one `<path>` per trace, updated from a signal `effect` that is coalesced with
   `requestAnimationFrame`. With fewer than about 50 nodes per lab, SVG is well inside its comfortable range
   (PRD-20, PRD-21). Use native `<input type="range">` for sliders. Skip uPlot (23 KB gzip, canvas-based,
   PRD-19, PRD-22) unless a lab needs thousands of points with zoom.
6. **Offline:** `vite-plugin-pwa` 2.0.0 / Workbox 7.4.1 (MIT, PRD-28) with `generateSW` and `registerType:
   'prompt'`. The service worker sits at `/apps/grid-shift/app/sw.js`, so its scope is exactly the app (PRD-30).
   Do not register it in the Capacitor APK (PRD-31, PRD-32) [recommendation].
7. **Lighthouse:** the PWA category no longer exists (removed in Lighthouse 12.0.0, PRD-36, PRD-37). So the target
   is Performance ≥90 and Accessibility ≥90 under mobile throttling (4× CPU, ~1.6 Mbps, PRD-38). Total Blocking Time
   carries 30% of the score (PRD-39).
8. **Budgets:** the current entry chunk is **117.8 KB gzip JS + 25.3 KB gzip CSS** (measured, PRD-45). Proposed
   budgets: ≤130 KB gzip initial JS, ≤25 KB gzip shared lab engine, ≤35 KB gzip per lab chunk, 0 KB math JS at
   runtime. These budgets are enforced in CI (PRD-40, PRD-41, PRD-42) [recommendation].

---

## E1. Arabic RTL with English technical terms

### 1.1 Bidi mechanics (what the browser needs from us)

- **Wrap each opposite-direction phrase tightly** in markup that sets its base direction. Use `<bdi>` when the
  direction is not known in advance (for example, user or glossary data). Use `dir="auto"` on an existing element
  whose content is unknown. Use `dir="ltr"` when the content is known to be English or math (PRD-01).
- **Prefer markup over invisible control characters.** Use Unicode isolates (LRI U+2066, RLI U+2067, FSI U+2068,
  PDI U+2069) only where markup is impossible: `title`, `aria-label`, `<option>` text, `document.title`, canvas text
  and SVG `<title>` inside attributes. Never use the old embeddings (LRE/RLE/PDF). LRM/RLM fix one neutral character
  but cannot set a direction for a range (PRD-01, PRD-02).
- **The known failure modes** are a phrase that starts or ends with a neutral character, a phrase followed by a
  number, two adjacent opposite-direction phrases, and nested phrases. Tight wrapping fixes most of them (PRD-01).
  Engineering strings hit every one of them: `13.8 kV`, `I″k = 20 kA`, `cos φ = 0.9`, `(MVA)`.
- **Brackets mirror automatically** in RTL (PRD-01). Put the parentheses **outside** the LTR island so that they
  belong to the Arabic run: `القدرة الظاهرية (<bdi lang="en">apparent power</bdi>)`. Inside, they would take LTR
  shapes and can end up at the wrong ends [inference from PRD-01's rule that neutrals take the surrounding
  direction, and PRD-03 §3.2.1].
- **Digits are weak in the bidi algorithm.** Arabic-Indic digits are class AN, while European digits are class EN, so
  the two can reorder differently next to neutrals (PRD-03 §6.1.2, §6.1.4). This is a reason to wrap every
  *quantity + unit* as one LTR island rather than rely on the algorithm [recommendation].
- **Do not use CSS `unicode-bidi` for routine styling.** MDN notes it is meant for DTD designers. Use `dir`/`<bdi>`
  in markup (PRD-46). The one exception is `unicode-bidi: plaintext` for a block of pre-formatted, mixed user text
  (PRD-46).

Concrete markup [recommendation]:

```html
<p lang="ar" dir="rtl">
  ارتفع تيار القصر (<bdi lang="en">short-circuit current</bdi>) إلى
  <span class="q" dir="ltr">I″<sub>k</sub> = 20.4&#x202F;kA</span>
  على قضبان <span class="q" dir="ltr">13.8&#x202F;kV</span>، ومعامل القدرة
  <span class="q" dir="ltr">cos φ = 0.92</span>.
</p>
```

- Put a narrow no-break space (U+202F) between a number and its unit so that `kV` can never wrap away from `13.8`
  [recommendation].
- Write the "double prime" in I″k as U+2033 (″), not as an ASCII `"` quote. The ASCII quote is a bidi neutral and a
  typographic error [inference from PRD-01's warning about neutrals].
- `φ` is a Greek letter, so it is strongly LTR, and the island stays stable [inference].

### 1.2 One `<Term>` component + one glossary [recommendation]

- The repo already keeps all strings in `src/i18n/{ar,en}.ts` behind a signal-driven `t()` (PRD-45). Add a
  `glossary.ts` keyed by ID, with these fields:
  `{ id, ar, en, abbr?, symbol?, unit?, iec?: 'IEC 60050 ref', def_ar, def_en }`.
- `<Term id="isc" />` renders `ar` + `(<bdi lang="en">en</bdi>)` at its **first occurrence in a lab** and only `ar`
  afterwards. The first occurrence is tracked per lab and is cheap to compute. In the English UI it renders `en`
  only.
- A long-press or tap opens the glossary card. The card shows both languages, the symbol in an LTR island and the
  unit.
- The `lang="en"` attribute matters: it lets screen readers switch voice, and it lets the browser pick the Latin face
  of IBM Plex [inference].
- **Practice evidence:** "Arabic term followed by the source term in parentheses" is the common convention in Arabic
  technical writing (PRD-08). Studies also report that the same foreign term is often rendered inconsistently in
  Arabic. That is the argument for **one** shared glossary that every lab, quiz and the game read from (PRD-08).
  I did **not** verify how Arabic Khan Academy, Noon Academy, Abwaab or Edraak present terms. Their pages were not
  fetched in this round (see Open questions).

### 1.3 Formulas inside Arabic text

- Arabic math notation varies by region. The Moroccan style keeps the LTR layout with Latin symbols. The Maghreb and
  Machrek styles mirror the layout and use Arabic letters. The direction of math is set separately from the
  direction of the text (W3C Arabic math note, PRD-04).
- Engineering in the Gulf uses IEC/Latin symbols (`I″k`, `Z`, `cos φ`), so **all formulas are LTR** islands
  [recommendation; supported by PRD-04's model and by the RTL-wiki / RTL-app bug reports where formulas that
  inherit RTL come out reversed, PRD-18, PRD-47].
- **The display formula block** should stay at the **start (right) side** of an Arabic column, or be centred, and
  never left-aligned. Wikimedia had a long-standing bug because display math was hard-coded `left` on RTL wikis
  (PRD-47).
- **Digits next to math:** inside an LTR math zone a digit run sits to the right of a preceding Arabic letter
  (PRD-48). This is one more reason to keep the full expression inside one `<math dir="ltr">`.

### 1.4 Digits: Western vs Arabic-Indic

- ALReq lists Arabic-Indic digits as the norm in the Mashreq, including Saudi Arabia, and European digits in the
  Maghreb (PRD-03 §6.1.2). The W3C math note gives the same split for math (PRD-04).
- `Intl.NumberFormat` selects the digit system with `-u-nu-arab` / `-u-nu-latn` or with the `numberingSystem`
  option. The option wins over the locale tag (PRD-09).
- **[measured] PRD-10:** Node 22 with ICU 78.3 / CLDR 48 gives:
  - `ar` → `latn` (13.8)
  - `ar-SA` → `arab` (١٣٫٨, with the Arabic decimal separator U+066B)
  - `ar-AE` → `latn`
  - `ar-EG` → `arab`

  Defaults therefore differ by locale and by CLDR version. Never rely on the default. The existing `fmt()` already
  passes `ar-SA-u-nu-${digits}` (PRD-45), which is correct.
- **[recommendation]:**
  - Keep the Western default (SYNTHESIS §6).
  - Let the Arabic-Indic toggle affect prose and readouts only.
  - Formulas, plot axis ticks, equipment IDs, IEC curve names (`SI`, `VI`, `EI`), and anything copied from a
    datasheet stay Latin, so they read the same as the nameplate, the relay and the textbook.
  - In Arabic-Indic mode, use the Arabic decimal separator (٫) that Intl produces. Never mix `.` with Arabic-Indic
    digits.

### 1.5 Typography

- IBM Plex Sans Arabic is already bundled for the UI and Plex Mono for numbers (PRD-45). Keep `font-variant-numeric:
  tabular-nums` on live readouts so that slider-driven numbers do not jitter. The repo already does this on chips,
  so extend it to lab readouts [recommendation].
- **Font weight in the build [measured, PRD-45]:** `@fontsource` emits **both woff2 and woff** for every subset.
  That is 32 woff2 files (592 KB) plus woff fallbacks (656 KB), including Cyrillic and Vietnamese Plex Mono subsets
  that Arabic/English never uses, and Noto Sans Arabic **and** Plex Sans Arabic as two Arabic faces. `unicode-range`
  means a browser only downloads what it needs. A service-worker precache, however, downloads whatever its glob
  matches (§E4).

### 1.6 Mirroring rules for labs

| Element | Mirror in RTL? | Why |
|---|---|---|
| App chrome, nav, back arrows, cards, list order, quiz option layout | Yes | Standard RTL layout (PRD-05) |
| Sliders / toggles (control elements) | Yes, natively | Codex lists sliders and toggles as mirrored (PRD-06). A native `<input type=range>` in `dir=rtl` fills from the right |
| Slider bound to an *unmirrored* horizontal plot axis (e.g. a time cursor on a waveform, or a current cursor on a TCC) | **No**: put `dir="ltr"` on that input | The thumb must move in the same direction as the cursor on the plot [recommendation] |
| Phasor diagram | **No** | Re is to the right and positive angles turn counter-clockwise by mathematical convention. Mirroring flips the sign of every angle (lagging ↔ leading), which is a wrong answer, not a style. Material: "the circular direction of time is not [mirrored]" (PRD-05). Codex: do not mirror charts "if mirroring could impact data interpretation" (PRD-06) |
| Waveforms (time on x) | **No** (plot area); mirror only the legend and controls | Material says linear time is mirrored in RTL in general, but it lists "charts and graphs" as not mirrored (PRD-05). Codex: do not mirror where interpretation changes (PRD-06). Other systems (Flutter charts, PatternFly) do flip RTL axes, so practice is inconsistent (PRD-07). For engineering plots, consistency with the LTR formulas and the textbook figures wins [recommendation; open question] |
| Power triangle | **No** | Same geometry as the phasor (P on the real axis, Q on the imaginary axis) |
| Log-log curves (TCC, I-t, damage curves) | **No** | IEC/IEEE coordination curves are a geometric convention; the "right = higher current" mental model must match relay software [recommendation] |
| One-line / single-line diagrams | **No** | Spatial and topological drawing of real equipment, like an illustration: "original orientation of images and illustrations will not be mirrored" (PRD-06). The game's `NetworkView` already draws it this way [inference] |
| Clock / refresh / rotate icons | No | PRD-05, PRD-06 |
| Numbers, phone numbers, IDs | No (never reversed) | PRD-05, PRD-06 |
| Text *inside* an unmirrored plot (axis titles, annotations) | Arabic text with `dir="rtl"` and `text-anchor` set per language; axis titles stay at the LTR positions | [recommendation] |

Implementation [recommendation]: give each plot root `<svg dir="ltr">` and set `direction`/`text-anchor` on its text
nodes individually. Keep the legend, the readout panel and the slider panel *outside* the SVG, in normal flow, so they
mirror for free.

---

## E2. Math rendering offline

### 2.1 Options measured [measured, PRD-19]

esbuild 0.28.2 `--bundle --minify`, then gzip -9. Versions are those npm resolved on 2026-12-04.

| Option | Licence | Runtime JS (min / gzip) | CSS (gzip) | Fonts | Notes |
|---|---|---|---|---|---|
| KaTeX 0.19.1 runtime (`renderToString`) | MIT | 268 KB / **77.0 KB** | 3.5 KB | 20 woff2, 296 KB total; a typical formula needs Main-Regular 26 KB + Math-Italic 16 KB + Size1–4 ≈ 19 KB | HTML+MathML output; the HTML part needs its own fonts (PRD-15, PRD-16) |
| Temml 0.14.0 runtime | MIT | 213 KB / **59.3 KB** | ~9 KB raw | Needs a math font; its README says Chromium has bugs with system math fonts and works better with Latin Modern (380 KB) | MathML Core only (PRD-17) |
| **Build-time TeX → MathML (Temml or KaTeX `output:'mathml'` in Node)** | MIT | **0 KB** | ~1 KB of rules | Subset Noto Sans Math (OFL), with MATH table kept: **27.0 KB woff2** | One formula is 475 bytes of MathML vs 5,097 bytes of KaTeX HTML+MathML (measured) |
| Build-time KaTeX HTML (`htmlAndMathml`) | MIT | 0 KB | 3.5 KB | ~60–80 KB of KaTeX fonts | Pixel-identical everywhere; about 10× heavier markup per formula |

### 2.2 Native MathML Core

- MathML Core is "Baseline widely available" since January 2023 (PRD-11). It shipped in Chrome 109 stable, the
  Igalia "MathML in Chromium" project (PRD-12). Android System WebView follows Chrome stable, so the Capacitor APK
  gets it as well [inference; Capacitor 7's minimum WebView is far above 109].
- **Fonts are the catch:** MDN recommends Latin Modern Math / STIX Two Math, and notes Noto Sans Math has good
  coverage (PRD-13). A Chromium commit says no font with an OpenType MATH table is pre-installed on Android, so
  `font-family: math` does not find one there (PRD-14, snippet-only). Without a MATH table, stretchy radicals,
  fraction bars and large operators degrade (PRD-11, PRD-17).
- **[measured]:** the full `@fontsource/noto-sans-math` 5.3.0 is a 270 KB woff2, and `stix-two-math` is 403 KB.
  `pyftsubset` was run on ASCII, Greek, primes, ±×·°, √∑∫∞≤≥≈≠∠∂∆∇ and math-italic Latin/Greek with
  `--layout-features='*'`. It produced **27.0 KB woff2 with the MATH table retained** (PRD-19). Visual verification of
  the stretchy glyph variants after subsetting is still needed (Open questions).

### 2.3 RTL behaviour

- **[measured]:** `katex.min.css` 0.19.1 sets **no `direction`** on `.katex`. Inside an RTL paragraph the HTML output
  therefore inherits RTL and can come out reversed, which matches user reports (PRD-18).
- Temml's stylesheet sets `math { direction: ltr }` (PRD-17, read locally).
- For either engine, force LTR explicitly with `<math dir="ltr">` / `.katex { direction: ltr; unicode-bidi: isolate }`
  (PRD-04, PRD-18). Inline math in Arabic prose then behaves like any other LTR island (§1.1).

### 2.4 Accessibility

- KaTeX's default `htmlAndMathml` exists so that assistive technology gets MathML (PRD-15).
- With native MathML there is only **one** tree, and that tree is the accessible one [inference].
- Add an `aria-label`/`alttext` reading in Arabic for key formulas *only* where a spoken Arabic reading is needed.
  Otherwise leave the MathML to the screen reader [recommendation].

### 2.5 Recommendation [recommendation]

- Formulas are authored as TeX strings in lab data, e.g. `tex: 'I_k\'\' = \\frac{c\\,U_n}{\\sqrt3\\,Z_k}'`.
- `scripts/build_docs.mjs` (or a small Vite plugin) converts them **at build time** to MathML with **Temml 0.14.0
  (MIT)**. Temml is the more complete MathML Core generator: it forked KaTeX and kept the MathML path (PRD-17).
  KaTeX 0.19.1 with `output:'mathml'` is an acceptable alternative if the team prefers KaTeX syntax parity.
- Ship the 27 KB Noto Sans Math subset as `@font-face { font-family: 'TayyarMath'; font-display: swap }` and load it
  only from lab routes.
- Cost: runtime math JS = 0 KB, against the 77 KB gzip of a KaTeX runtime.
- **Fallback:** if visual QA on a real mid-range Android finds MathML artefacts in the formulas we actually use, switch
  the same build step to KaTeX `htmlAndMathml` pre-rendering. Runtime JS stays 0 KB, and about 60–80 KB of KaTeX fonts
  load on lab routes.
- Dynamic formulas (live numbers) are **not** re-typeset. Render the symbolic formula once, and show live values in a
  separate readout line made of plain spans (`I″k = 20.4 kA`) [recommendation].

---

## E3. Mobile-first interactive diagrams

### 3.1 SVG vs Canvas 2D

- **Cost model:** SVG cost grows with the number of DOM nodes, not with points. A line or area trace is *one*
  `<path>`, so a 500-point waveform is a single node (PRD-20).
- **Thresholds:**
  - The 2026 ApexCharts review treats SVG as fine below about 1,000 marks, with a ceiling of "a few thousand
    individual marks". Canvas only wins at tens of thousands (PRD-20).
  - Horak et al. measured SVG and Canvas as "almost equal", with losses starting above about 8,000 graphical
    elements, on desktop (PRD-21, snippet-only).
- **Our labs** have about 5–60 nodes each: ≤6 phasor arrows plus arcs and labels, ≤4 traces × 500 points, 3–8 TCC
  curves, and a one-line diagram with fewer than 40 symbols. That is two orders of magnitude below any threshold.
  The per-frame cost is building one `d` string of about 500 points, which is trivial next to a 16.7 ms frame
  [inference; verify on a 4×-throttled profile, PRD-38].
- **Accessibility:** SVG nodes can carry `role`, `<title>` and `<desc>`, while canvas is an opaque bitmap (PRD-20).
- **Verdict [recommendation]:** use hand-rolled SVG everywhere in the labs. Keep canvas/WebGL for the 3D city
  (already three.js).

### 3.2 uPlot vs hand-rolled

- uPlot 1.6.32 is MIT, log scales are supported, it is very fast, and it is canvas-based (PRD-22). It costs
  **23.0 KB gzip** [measured, PRD-19].
- Our needs are fixed axes, known ranges, log-log decades and no zoom/pan. A shared ~3–6 KB gzip "plot kit" covers
  them: linear/log scales, nice ticks, decade ticks for log, a path builder, an axis component and a cursor
  [estimate].
- uPlot would also bring canvas's accessibility gap (PRD-20).
- **[recommendation]** hand-roll the plot kit. Revisit uPlot only for a future "data explorer" with thousands of
  samples and zoom.

### 3.3 Preact signals without re-render storms

From PRD-23:

- Pass **signals themselves** into JSX text and DOM props, which updates in place without VDOM diffing.
- Reading `.value` in a component body subscribes that component to re-renders.
- `computed` is lazy, `batch` merges several writes into one, `untracked`/`.peek()` read without subscribing, and
  `useSignal`/`useComputed` keep stable instances.

Pattern [recommendation]:

```ts
// lab state: plain signals; derived physics: computed (pure functions from src/engine)
const V = useSignal(13.8), pf = useSignal(0.9);
const phasors = useComputed(() => solve(V.value, pf.value));   // lazy, memoized
// drawing: ONE effect per plot, coalesced to a frame, writing attributes directly (no component re-render)
useSignalEffect(() => {
  const p = phasors.value;                       // subscribe
  if (raf) return; raf = requestAnimationFrame(() => { raf = 0; pathRef.current!.setAttribute('d', toPath(p)); });
});
// readouts: <output>{readoutSignal}</output>  — signal in text position = in-place update
```

- Slider `onInput` only writes `V.value`. Nothing else re-renders.
- Keep physics in `src/engine` as pure functions, testable in vitest like the existing golden tests (PRD-45).

### 3.4 Sliders: input, touch, ARIA

- Use **native `<input type="range">`**. Keyboard support (arrows, Home/End, PageUp/Down) and the slider role come
  for free (PRD-24).
- APG warns that custom sliders are unreliable with touch assistive technologies (PRD-24). That is one more reason
  to stay native.
- Add `aria-valuetext` with the value **and unit** in the current language (e.g. "13.8 كيلو فولت"), because the bare
  number is not user-friendly (PRD-24).
- Label each slider with a visible `<label>`.
- **Target size:** the WCAG 2.2 AA minimum is 24×24 CSS px (2.5.8). Aim for 44×44 on primary controls (2.5.5
  enhanced) (PRD-25). Style the thumb at ≥44 px of touch height (CSS `::-webkit-slider-thumb` plus a transparent
  hit area).
- Add `touch-action: pan-y` on the slider row so vertical page scroll still works.
- Provide ± step buttons next to each slider for precise values; the step buttons count as the "equivalent" control
  for 2.5.8 (PRD-25) [recommendation].

### 3.5 Chart accessibility

From PRD-26:

- Give each plot a two-part text alternative:
  - a short name: `<svg role="img" aria-labelledby>` with `<title>`;
  - a long description in the page.
- Wrap the plot and its description in `<figure role="group">` + `<figcaption>`.
- `aria-describedby` is acceptable only for unstructured text (PRD-26).

[recommendation]:

- Each lab gets a live **"Values"** `<table>` (collapsed `<details>`) listing the current inputs and outputs:
  |V|, |I|, angle, P, Q, S, pf, trip time…
- Add a one-sentence `aria-live="polite"` summary that is throttled (e.g. 500 ms after the slider stops), such as
  "التيار متأخر عن الجهد بزاوية 26 درجة". A per-frame live region would flood screen readers.
- Phasor colours follow the repo's existing Okabe-Ito palette plus dash patterns (from 14-graphics.md).

---

## E4. Offline PWA + Android APK from one codebase

### 4.1 Lighthouse in 2025–2026

- **Verified:** Lighthouse 12.0.0 release notes say "Lighthouse has removed the PWA category" (PRD-36, released
  22 Apr 2024).
- Chrome's installability post explains why: those checks were tied to installability criteria that changed.
  - A `fetch` handler is no longer required for menu install: Chrome 108+ mobile, 112+ desktop.
  - The automatic install prompt still needs one.
  - Installability checks remain in DevTools.
  (PRD-37)
- The goal is therefore **Performance ≥90 + Accessibility ≥90 (+ Best Practices)**, and "PWA-ness" is checked in
  DevTools → Application.
- The mobile run simulates 150 ms RTT, ~1.6 Mbps down and **4× CPU slowdown** (PRD-38).
- Score weights are TBT 30%, LCP 25%, CLS 25%, FCP 10%, SI 10% (PRD-39). That makes main-thread JS (TBT) the main
  lever for us.

### 4.2 vite-plugin-pwa / Workbox

**Versions [measured, PRD-28]:**

- `vite-plugin-pwa` 2.0.0, published 2026-10-03, MIT. Peer `vite ^3 … ^8`, so it works with the repo's Vite 6.4.
- `workbox-build` / `workbox-window` 7.4.1, MIT.
- `workbox-window` costs **2.4 KB gzip** in the page [measured, PRD-19]. The SW itself is a separate file.

**Defaults read from the plugin source [PRD-28]:**

- `cleanupOutdatedCaches: true`. Do not disable it (PRD-27).
- `navigateFallback: 'index.html'`.
- `dontCacheBustURLsMatching: /^assets\//`, so Vite's content-hashed files are not re-revisioned. Hashed filenames
  *are* the cache-buster, and changed files get new URLs.
- `registerType: 'autoUpdate'` turns on `skipWaiting` + `clientsClaim`.
- Default `globPatterns` is `**/*.{js,css,html}`, so fonts must be added explicitly (PRD-27).
- `maximumFileSizeToCacheInBytes` defaults to **2 MiB** (2,097,152) (PRD-29).

**Update flow:**

- With `registerType: 'prompt'` (the default), `onNeedRefresh` shows a toast, and `updateServiceWorker(true)` reloads
  (PRD-27).
- Preact has `useRegisterSW` from `virtual:pwa-register/preact`. Add `workbox-window` as a dependency and
  `vite-plugin-pwa/preact` types (PRD-27).
- **[recommendation] use `prompt`, not `autoUpdate`**. An unprompted reload in the middle of a shift or quiz would
  lose state.
- Known quirk: a SW rebuilt and re-registered within about one minute can show "offline ready" instead of "new
  content" (PRD-27). That matters only in dev testing.

**Scope on GitHub Pages:**

- A SW's default scope is the directory of its script, and it cannot be wider without a `Service-Worker-Allowed`
  response header (PRD-30). GitHub Pages lets us set no custom headers [inference].
- Emitting `sw.js` next to `index.html` in `public/apps/grid-shift/app/` gives scope `/apps/grid-shift/app/` exactly.
  That is the desired result: the SW cannot intercept the information page `/apps/grid-shift/` or the rest of the site
  [inference from PRD-30].
- Manifest: `start_url: './'`, `scope: './'`, both relative, which matches `base: './'` (PRD-45).
- Hash routes (`#/lab/phasor`) never reach the SW as separate navigations, so one precached `index.html` serves every
  route [inference].

**Precache plan [recommendation, sizes measured on current `dist/`, PRD-45]:**

| Group | Strategy | Size |
|---|---|---|
| `index.html`, entry JS/CSS, lab chunks, plot kit, glossary, math font subset | precache | ~0.5 MB |
| Fonts: only `*-arabic-*` and `*-latin-*` **woff2** (globIgnores `**/*.woff`, `**/*cyrillic*`, `**/*vietnamese*`, `**/*greek*`) | precache | ~0.25 MB (est.) |
| `city-*.js` (211 KB gzip) + `assets3d/` (1.7 MB, incl. a 1.27 MB HDR) + `voice/` (472 KB) | `CacheFirst` runtime cache on first use, plus an opt-in "Download everything for offline" button that warms it | ~2.4 MB |
| `docs/` (328 KB) | `StaleWhileRevalidate` | — |

Config sketch:

```ts
VitePWA({ registerType: 'prompt', injectRegister: false, manifest: { /* name, icons, scope: './', start_url: './', dir: 'rtl', lang: 'ar' */ },
  workbox: { globPatterns: ['**/*.{js,css,html,woff2,svg,json}'], globIgnores: ['**/*cyrillic*','**/*vietnamese*','**/*greek*','assets3d/**','voice/**','**/city-*.js'],
    runtimeCaching: [{ urlPattern: ({url}) => /\/(assets3d|voice)\/|city-.*\.js$/.test(url.pathname), handler: 'CacheFirst', options: { cacheName: 'heavy', expiration: { maxEntries: 60 } } }] } })
```

### 4.3 Coexistence with Capacitor

- Capacitor supports PWA and native from the same `@capacitor/core` and recommends Workbox for the SW (PRD-31). It
  says nothing about the SW inside native builds (PRD-31).
- Community reports say an active SW can stop Capacitor's bridge/plugin code from being injected ("Plugin not
  implemented"). Workarounds involve forks or request interception (PRD-32, snippet-only).
- In the APK every asset is already on the device, so a SW adds nothing [inference].
- **[recommendation]:**

  ```ts
  if (!Capacitor.isNativePlatform() && 'serviceWorker' in navigator && location.protocol === 'https:') {
    const { registerSW } = await import('virtual:pwa-register');
    registerSW({ onNeedRefresh, onOfflineReady });
  }
  ```

  - Also set `injectRegister: false` so nothing auto-registers.
  - Keep the APK's own update path (`__APP_VERSION__` vs `../latest.json`, D-031, PRD-45).
  - Optionally strip `sw.js` from the APK copy step. It is harmless if left, because nothing registers it.

### 4.4 Storage persistence and progress data

- **Persistence:** in Chromium, `navigator.storage.persist()` never prompts. It is granted silently by heuristics
  (engagement, installed or bookmarked, notifications) or silently denied, and it can be retried (PRD-33). Once
  granted, the browser does not evict Cache API, IndexedDB or localStorage for that origin (PRD-33).
  - Without it, Chromium evicts least-recently-used origins under storage pressure (PRD-34).
  - Safari's 7-day cap on script-writable storage does not apply to installed PWAs (PRD-34).
  - **[recommendation]** call `persist()` after a meaningful user action (finishing the first lab or quiz), not on
    load (PRD-33).
- **localStorage vs IndexedDB:**

  | | localStorage | IndexedDB |
  |---|---|---|
  | Execution | synchronous | asynchronous |
  | Data | strings only | structured |
  | Size | ~5 MB | origin quota (Chrome up to 60% of disk) |
  | In workers | no | yes |

  web.dev advises avoiding localStorage because it is synchronous (PRD-34).
- **[recommendation]:**
  - Lab progress, quiz scores and settings stay small (a few KB), so **keep localStorage**. The repo's `gs.*` keys and
    the manual transfer-code feature already depend on it (PRD-45).
  - Wrap everything in one versioned envelope:
    `gs.progress = {"v":3,"labs":{...},"quiz":{...}}` with `migrate = [m1to2, m2to3]` applied in order on load.
    Write once per completed step, not per slider frame. Keep the existing try/catch store wrapper.
  - Move to IndexedDB only for growing data (saved replays, recorded sessions). Use `idb-keyval` 6.3.0 (Apache-2.0,
    **0.36 KB gzip** measured, PRD-19).
  - With IndexedDB, schema changes happen only in `onupgradeneeded`, which fires when the integer version goes up.
    Migrate with `if (oldVersion < n)` steps, handle `onblocked`/`versionchange` for other tabs, and handle
    `VersionError` when on-disk data is newer (PRD-35). Mirror the same `oldVersion < n` ladder for the localStorage
    envelope.
  - In the APK the WebView's storage is app-private and is cleared only on uninstall or "clear data". Keep the
    transfer code as the backup path [inference].

### 4.5 APK on GitHub Releases

- Upload endpoint: `POST https://uploads.github.com/repos/OWNER/REPO/releases/RELEASE_ID/assets?name=FILE`.
  - Send the raw binary body with a `Content-Type` header.
  - The response is 201 on success.
  - The same asset name returns **422**: delete the old asset first (PRD-44).
- In this environment GraphQL-backed `gh release` porcelain fails, so use REST via `gh api` [environment note]:

```bash
REL=$(gh api repos/OWNER/REPO/releases -f tag_name=v1.1.0 -f name="Tayyar 1.1.0" --jq .id)
gh api --method POST -H "Content-Type: application/vnd.android.package-archive" \
  "https://uploads.github.com/repos/OWNER/REPO/releases/$REL/assets?name=tayyar-1.1.0.apk" \
  --input android/app/build/outputs/apk/release/app-release.apk
```

---

## E5. Code-splitting strategy and budgets

### 5.1 Evidence for budgets

- **web.dev:** under 170 KB of critical-path resources (compressed) and TTI under 5 s on a baseline device on 3G.
  The example budget is "<170 KB JS on mobile" (PRD-40).
- **Russell 2024:** baseline Galaxy A51-class phone at P75 network (7.2 Mbps / 94 ms RTT) (PRD-41).
  - For a 3 s first load: **JS-heavy ≈ 365 KiB JS** or **markup-heavy ≈ 75 KiB JS**.
  - For a 5 s first load: 650 / 100 KiB.
- **web.dev:** "only send the code needed for the initial route", with dynamic `import()` per route/component and
  preload of the critical chunks (PRD-42).
- `preact-iso`'s `lazy()` + `preload()` is the idiomatic Preact wrapper (PRD-43). The repo already has its own hash
  router and a lazy `import('../three/city')` (PRD-45), so plain `import()` + a tiny `lazyRoute()` helper is enough,
  and `preact-iso` is not needed.

### 5.2 Current state [measured, PRD-45]

| Chunk | min | gzip |
|---|---|---|
| `index-*.js` (entry) | 334 KB | **117.8 KB** |
| `city-*.js` (lazy three.js) | 717 KB | 211.1 KB |
| `index-*.css` | 96 KB | 25.3 KB |

The entry chunk is already at about 70% of the 170 KB web.dev figure, so labs **must not** land in it.

### 5.3 Proposed structure [recommendation]

```
entry (shell, router, i18n, settings, home)            ≤130 KB gz  (today 117.8)
├─ lab-kit  (plot kit, slider row, readout, Term, quiz engine, complex math)   ≤25 KB gz, shared, lazy
│   ├─ lab-phasor    ≤35 KB gz each, import() on route #/lab/<id>
│   ├─ lab-tcc       (log-log)
│   └─ … ×10
├─ glossary.json  (lazy, shared; precached)            ≤15 KB gz
├─ math: MathML pre-rendered into lab chunks (0 KB runtime) + TayyarMath.woff2 27 KB
└─ city (three.js)                                     unchanged, lazy
```

- Rollup puts modules shared by ≥2 dynamic imports into a common chunk automatically. Add
  `build.rollupOptions.output.manualChunks` only to *pin* `lab-kit` to a stable name [inference].
- Vite injects `modulepreload` for a dynamic chunk's dependencies when the import fires [inference].
- Also call `import()` for the next lab on `pointerenter`/`focus` of its card (PRD-42, PRD-43 `preload()` pattern).
- Move per-lab strings into the lab chunk (`ar`/`en` objects per lab) rather than growing `src/i18n/ar.ts`, which is
  in the entry chunk.
- CI gate: a 20-line `scripts/check-budgets.mjs` gzips `dist/assets/*.js` and fails if any limit above is exceeded.
  Run it in `npm run build` after `vite build` (budgets as quantity-based metrics, PRD-40).
- Lighthouse CI (`@lhci/cli`, Apache-2.0) on `#/` and one `#/lab/...` route with mobile preset, asserting
  performance ≥0.9 and accessibility ≥0.9 [recommendation; licence not re-verified this round].

---

## E6. Recommendations list

| # | What | Version / licence | Why (IDs) |
|---|---|---|---|
| R1 | `<Term>` + `glossary.ts` (one source for game, labs, quizzes); `ar (<bdi lang=en>en</bdi>)` on first use | in-house | PRD-01, PRD-08 |
| R2 | Quantity islands `<span dir=ltr>13.8&#x202F;kV</span>`; U+2033 for I″k; isolates (LRI/PDI) only in attributes and canvas text | in-house | PRD-01, PRD-02, PRD-03 |
| R3 | Western digits default; Arabic-Indic toggle for prose only; always an explicit `-u-nu-` | existing `fmt()` | PRD-03, PRD-09, PRD-10 |
| R4 | Don't mirror plot areas (phasor, waveform, triangle, log-log, one-line); mirror chrome; `dir=ltr` on sliders tied to plot axes | in-house | PRD-05, PRD-06, PRD-07 |
| R5 | Build-time TeX → MathML with **Temml 0.14.0** (or KaTeX 0.19.1 `output:'mathml'`), `<math dir=ltr>` | MIT | PRD-11, PRD-12, PRD-15, PRD-17, PRD-19 |
| R6 | Subset **Noto Sans Math** (from `@fontsource/noto-sans-math` 5.3.0) → ~27 KB woff2 with MATH table, lab routes only | OFL-1.1 | PRD-13, PRD-14, PRD-19 |
| R7 | Hand-rolled SVG plot kit; one `<path>` per trace; signals + one rAF-coalesced effect per plot | in-house | PRD-20, PRD-21, PRD-23 |
| R8 | Native range inputs, `aria-valuetext` with unit, ≥44 px touch height, ± step buttons | — | PRD-24, PRD-25 |
| R9 | `<figure role=group>` + caption + live "Values" table + throttled `aria-live` sentence | — | PRD-26, PRD-20 |
| R10 | **vite-plugin-pwa 2.0.0** + Workbox 7.4.1, `generateSW`, `registerType:'prompt'`, `injectRegister:false`, woff2-only precache, heavy 3D/voice via CacheFirst | MIT | PRD-27, PRD-28, PRD-29, PRD-30 |
| R11 | Register SW only when `!Capacitor.isNativePlatform()`; keep the APK `latest.json` update path | — | PRD-31, PRD-32 |
| R12 | Versioned localStorage envelope with ordered migrations; `navigator.storage.persist()` after first completion; `idb-keyval` 6.3.0 only if data grows | Apache-2.0 | PRD-33, PRD-34, PRD-35 |
| R13 | Budgets: entry ≤130 KB gz, lab-kit ≤25, each lab ≤35, math runtime 0; CI gate script + Lighthouse mobile ≥90/≥90 | — | PRD-38, PRD-39, PRD-40, PRD-41, PRD-42 |
| R14 | Font diet (separate decision): drop the woff fallbacks from precache, consider dropping Noto Sans Arabic (duplicate Arabic face) | OFL | PRD-45 |
| R15 | APK to GitHub Releases via `gh api` REST upload to `uploads.github.com` | — | PRD-44 |

**Avoid:** a KaTeX or MathJax runtime in the page (77 KB+ gzip, PRD-19); a canvas chart library for small fixed
plots (PRD-20, PRD-22); `registerType:'autoUpdate'` mid-game (PRD-27); a SW in the APK (PRD-32); relying on the
locale's default digit system (PRD-10).

---

## Sources

| ID | Title | Author / year | URL | Status | Supports |
|---|---|---|---|---|---|
| PRD-01 | Inline markup and bidirectional text in HTML | W3C i18n (R. Ishida), n.d. | https://www.w3.org/International/articles/inline-bidi-markup/ | verified (read) | bdi, dir=auto, tight wrapping, numbers/neutrals, mirrored brackets |
| PRD-02 | How to use Unicode controls for bidi text | W3C i18n, n.d. | https://www.w3.org/International/questions/qa-bidi-unicode-controls | verified (read) | isolates vs embeddings; LRM/RLM limits |
| PRD-03 | Arabic & Persian Layout Requirements (ALReq) | W3C Group Draft Note, ed. R. Ishida, 2025-10-02 | https://www.w3.org/TR/alreq/ | verified (read, first 100k chars) | numeral families by region; AN vs EN bidi classes; numbers LTR |
| PRD-04 | Arabic mathematical notation | W3C Interest Group Note, 2006-01-31 | https://www.w3.org/TR/arabic-math/ | verified (read) | regional math styles; math direction separate from text; digits |
| PRD-05 | Bidirectionality (Material Design 1) | Google, n.d. | https://m1.material.io/usability/bidirectionality.html | verified (read) | do not mirror charts/graphs, clocks, numbers, media; time is mirrored linearly but not circularly |
| PRD-06 | Codex style guide: Bidirectionality | Wikimedia Foundation, current | https://doc.wikimedia.org/codex/main/style-guide/bidirectionality.html | verified (read) | do not mirror charts if interpretation changes; sliders mirrored; illustrations not mirrored |
| PRD-07 | Flutter charts RTL line/bar examples; PatternFly RTL handbook (via search) | Google; Red Hat | https://google.github.io/charts/flutter/example/i18ns/rtl_line_chart ; https://www.patternfly.org/developer-guides/right-to-left-handbook | snippet-only | some systems flip chart x-axes in RTL (inconsistent practice) |
| PRD-08 | Terminology studies: Arabic technical writing (JoSTrans); "Towards Terminology Management Automation for Arabic" | JoSTrans 2017; arXiv 2503.19211, 2025 | https://www.jostrans.org/article/download/7374/6764 ; https://arxiv.org/abs/2503.19211 | snippet-only | "Arabic term (English term)" convention; inconsistent renderings |
| PRD-09 | Intl.NumberFormat() constructor | MDN, current | https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat/NumberFormat | verified (read) | `nu` extension and `numberingSystem` option precedence |
| PRD-10 | Default numbering systems, Node 22 / ICU 78.3 / CLDR 48 | measured by me, 2026-12-04 | (local `node -e` run) | measured | ar→latn, ar-SA→arab, ar-AE→latn, ar-EG→arab |
| PRD-11 | MathML | MDN, current | https://developer.mozilla.org/en-US/docs/Web/MathML | verified (read) | MathML Core baseline since Jan 2023; needs math fonts |
| PRD-12 | Igalia Brings MathML Back to Chromium | Igalia, 2023-01-10 | https://igalia.com/2023/01/10/Igalia-Brings-MathML-Back-to-Chromium.html | snippet-only | MathML Core in Chrome 109 stable |
| PRD-13 | Fonts for MathML | MDN, current | https://developer.mozilla.org/en-US/docs/Web/MathML/Guides/Fonts | verified (read) | Latin Modern Math / STIX Two Math; Noto Sans Math coverage |
| PRD-14 | Chromium commit on `font-family: math` on Android (via search) | Chromium, n.d. | https://chromium.googlesource.com/chromium/src/+/2103612ede9903a5eb28af9d4d8c273d2f640e7d | snippet-only | no MATH-table font pre-installed on Android |
| PRD-15 | KaTeX options | KaTeX, current | https://katex.org/docs/options | verified (read) | `output` html / mathml / htmlAndMathml; MathML for assistive tech |
| PRD-16 | KaTeX browser usage | KaTeX, current | https://katex.org/docs/browser | verified (read) | offline bundling; fonts next to CSS; font-display |
| PRD-17 | Temml site + README (npm 0.14.0) | R. Kok, 2021–2025 | https://temml.org/ ; node_modules/temml/README.md | verified (read) | MathML Core output; MIT; forked from KaTeX; Chromium system-font bugs; `math{direction:ltr}` |
| PRD-18 | KaTeX RTL reports: OpenAI community request; WebKit bug 124121 | 2025; 2013 | https://community.openai.com/t/request-to-fix-katex-rendering-issues-for-rtl-languages/1117054 ; https://bugs.webkit.org/show_bug.cgi?id=124121 | snippet-only (+ my CSS check) | formulas inherit RTL and reverse; fix with direction:ltr |
| PRD-19 | Bundle and font size measurements (KaTeX 0.19.1, Temml 0.14.0, uPlot 1.6.32, workbox-window 7.4.1, idb-keyval 6.3.0, Noto Sans Math subset) | measured by me, 2026-12-04 | scratch project, esbuild 0.28.2 + gzip -9; fontTools pyftsubset | measured | all KB figures in E2, E3, E4 |
| PRD-20 | SVG vs Canvas for Charts: What Actually Matters in 2026 | ApexCharts, 2026-03-18 | https://apexcharts.com/blog/svg-vs-canvas-charts | verified (read) | SVG fine <1k marks; a line trace = 1 path; SVG accessibility |
| PRD-21 | Graph performance poster | Horak et al., TU Dresden, 2018 | https://mt.inf.tu-dresden.de/cnt/uploads/Horak-2018-Graph-Performance-Poster.pdf | snippet-only | SVG ≈ Canvas; losses beyond ~8,000 elements (desktop) |
| PRD-22 | uPlot README | L. Leeoniya, current | https://github.com/leeoniya/uPlot | verified (read) | ~50 KB min, MIT, log scales, canvas, perf claims |
| PRD-23 | Signals guide | Preact team, current | https://preactjs.com/guide/v10/signals/ | verified (read) | signal-in-JSX bypasses VDOM; computed/batch/peek |
| PRD-24 | Slider pattern (APG) | W3C WAI, current | https://www.w3.org/WAI/ARIA/apg/patterns/slider/ | verified (read) | keyboard model, aria-valuetext, touch-AT caution |
| PRD-25 | Understanding SC 2.5.8 Target Size (Minimum) | W3C WAI, WCAG 2.2 | https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html | verified (read) | 24×24 AA; 44×44 enhanced; exceptions |
| PRD-26 | Complex images tutorial | W3C WAI, current | https://www.w3.org/WAI/tutorials/images/complex/ | verified (read) | two-part text alternative, figure/figcaption, data table |
| PRD-27 | vite-plugin-pwa guide: Getting started, Prompt for update, Preact, Static assets | vite-pwa org, current | https://vite-pwa-org.netlify.app/guide/ ; …/guide/prompt-for-update ; …/frameworks/preact ; …/guide/static-assets | verified (read) | prompt flow, useRegisterSW, cleanupOutdatedCaches, default globPatterns, includeAssets |
| PRD-28 | vite-plugin-pwa 2.0.0 package.json + dist source | vite-pwa, 2026-10-03 | https://www.npmjs.com/package/vite-plugin-pwa (read locally) | verified (read source) | peer vite ^3–^8; defaults dontCacheBustURLsMatching, navigateFallback, skipWaiting with autoUpdate |
| PRD-29 | workbox-build 7.4.1 GenerateSWOptions schema | Google Workbox | node_modules/workbox-build/build/schema/GenerateSWOptions.json | verified (read source) | maximumFileSizeToCacheInBytes default 2 MiB |
| PRD-30 | ServiceWorkerContainer.register() | MDN, current | https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerContainer/register | verified (read) | default scope = script directory; Service-Worker-Allowed |
| PRD-31 | Progressive Web Apps (Capacitor docs) | Ionic, current | https://capacitorjs.com/docs/web/progressive-web-apps | verified (read) | same core for PWA + native; Workbox recommended; silent on SW-in-native |
| PRD-32 | Capacitor + service worker threads (Ionic forum, Lightrun) | community, 2021–2023 | https://forum.ionicframework.com/t/capacitor-service-worker/216339 | snippet-only | SW can break plugin injection in native |
| PRD-33 | Persistent storage | P. LePage, web.dev | https://web.dev/articles/persistent-storage | verified (read) | silent Chromium heuristics; what persistence protects |
| PRD-34 | Storage for the web | P. LePage (upd. T. Steiner 2024), web.dev | https://web.dev/articles/storage-for-the-web | verified (read) | localStorage vs IndexedDB; quotas; eviction; Safari 7-day rule |
| PRD-35 | Using IndexedDB | MDN, current | https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB | verified (read) | onupgradeneeded versioning; VersionError; onblocked |
| PRD-36 | Lighthouse v12.0.0 release notes | GoogleChrome/lighthouse, 2024-04-22 | https://github.com/GoogleChrome/lighthouse/releases/tag/v12.0.0 | verified (read) | "Lighthouse has removed the PWA category" |
| PRD-37 | Revisiting Chrome's installability criteria | Chrome for Developers, n.d. | https://developer.chrome.com/blog/update-install-criteria | verified (read) | fetch handler not required for menu install (108 mobile / 112 desktop); PWA category removal reason |
| PRD-38 | Lighthouse throttling docs | GoogleChrome/lighthouse, current | https://github.com/GoogleChrome/lighthouse/blob/main/docs/throttling.md | verified (read) | 150 ms RTT, 1.6 Mbps, 4× CPU |
| PRD-39 | Lighthouse performance scoring | Chrome for Developers, current | https://developer.chrome.com/docs/lighthouse/performance/performance-scoring | verified (read) | metric weights (TBT 30%) |
| PRD-40 | Performance budgets 101 | M. Mihajlija, web.dev | https://web.dev/articles/performance-budgets-101 | verified (read) | <170 KB critical path, TTI <5 s; budget types |
| PRD-41 | The Performance Inequality Gap, 2024 | A. Russell, 2024 | https://infrequently.org/2024/01/performance-inequality-gap-2024/ | verified (read) | 365/75 KiB JS (3 s), 650/100 KiB (5 s); A51 baseline |
| PRD-42 | Reduce JavaScript payloads with code splitting | web.dev | https://web.dev/articles/reduce-javascript-payloads-with-code-splitting | verified (read) | initial-route-only code; dynamic import; preload |
| PRD-43 | preact-iso README | Preact team, current | https://github.com/preactjs/preact-iso | verified (read) | lazy() + preload() for route chunks |
| PRD-44 | REST API: Release assets | GitHub Docs, current | https://docs.github.com/en/rest/releases/assets | verified (read) | upload endpoint, raw body, 422 on duplicate name |
| PRD-45 | This repository (package.json, vite.config.ts, index.html, src/main.tsx, src/i18n/i18n.ts, src/app.tsx, capacitor.config.json, dist/) | inspected by me, 2026-12-04 | /home/user/Repo-A | measured | versions, digit handling, hash router, lazy city chunk, chunk and font sizes |
| PRD-46 | unicode-bidi | MDN, current | https://developer.mozilla.org/en-US/docs/Web/CSS/unicode-bidi | verified (read, first 100k chars) | isolate/plaintext; authors should not override routinely |
| PRD-47 | Wikimedia Phabricator T32630 / T54619 (math alignment and direction on RTL wikis) | Wikimedia, 2011–2013 | https://phabricator.wikimedia.org/T32630 ; https://phabricator.wikimedia.org/T54619 | snippet-only | display math wrongly left-aligned on RTL wikis; formulas need dir=ltr |
| PRD-48 | Directionality in math zones | M. Sargent, Microsoft blog | https://learn.microsoft.com/en-us/archive/blogs/murrays/directionality-in-math-zones | snippet-only | digit placement next to Arabic in LTR math zones |

---

## Open questions for round 2

1. **Peer apps:** how do Arabic Khan Academy, Noon Academy, Abwaab, Edraak and Arabic Wikipedia's electrical articles
   present terms (`عربي (English)` vs a glossary popover), digits and formula direction? This round did not fetch
   them. Screenshots plus a short comparison table are needed.
2. **Saudi engineering conventions:** do Saudi university EE textbooks and SEC documents (Arabic versions) use
   Western or Arabic-Indic digits, and do they draw waveforms and TCC plots LTR? This would confirm or overturn R3
   and R4. No source was found this round.
3. **User test of plot direction:** an A/B test with 5–8 Arabic-speaking engineering students. Waveform time axis LTR
   vs RTL: which reads faster and with fewer errors?
4. **MathML visual QA:** render the actual lab formula set (I″k, Zth, the IEC 60909 c-factor, the IEC 60255 inverse
   curve equation, complex power S = V·I*) with Temml MathML + the 27 KB Noto Sans Math subset. Test on a real
   mid-range Android in Chrome and in the Capacitor WebView, and check that stretchy radicals, fraction bars and
   primes survive subsetting. Compare against KaTeX pre-rendered HTML.
5. **Font diet:**
   - Measure Lighthouse with and without Noto Sans Arabic (duplicate face) and without the woff fallbacks.
   - Decide whether Plex Mono can be dropped in favour of `tabular-nums` in Plex Sans Arabic's Latin.
6. **Capacitor + SW:** confirm on a real build that an SW registered from `https://localhost` in Capacitor 7 breaks
   (or doesn't break) plugins. This only matters if we ever want one there. The recommendation stands either way.
7. **SVG frame budget:** measure INP/frame time for the phasor and the 4×500-point waveform labs under Chrome DevTools
   4× CPU throttling and on a Galaxy A-series device, and confirm the rAF-coalesced effect pattern holds 60 fps.
8. **Arabic screen-reader reading of MathML:** what do TalkBack (Android) and NVDA say for a MathML formula inside
   Arabic text? Is an Arabic `aria-label` needed for key formulas?
9. **Lighthouse CI licence/version:** verify the `@lhci/cli` current version and licence before adding it, and check
   whether it runs headless in this environment.
10. **Glossary source of truth:** align the glossary IDs with IEC 60050 (Electropedia) entries, which have Arabic
    equivalents for some terms. Check the licence and terms of use for quoting definitions.
