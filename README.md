# AUREX ONE - Beyond Sound

A responsive headphone concept showroom. Scroll from the assembled product to its internal components, explore the spatial audio demo, and choose a finish for a demo order.

## Tech stack

| Area | Tools and responsibilities |
| --- | --- |
| Application | React and TypeScript build the storefront. Vite serves the local preview and bundles the static release. |
| Styling | Tailwind CSS, PostCSS and custom CSS handle typography, chapter layouts and the sticky product stage. Fontsource provides local Inter and Space Grotesk fonts. |
| 3D rendering | Three.js constructs the headphones. React Three Fiber renders the scene and runs its frame loop. Drei supplies studio lighting and performance monitoring. |
| Motion | Lenis smooths scrolling. GSAP and ScrollTrigger coordinate editorial reveals, the lifestyle image reveal. Framer Motion animates the hero typography. |
| Audio and storage | The Web Audio API synthesizes the listening demo. Canvas 2D draws the waveform, and localStorage retains the demo bag. |
| Quality checks | TypeScript and ESLint check the source. Playwright drives browser and touch tests. axe-core checks accessibility. |

## How scrolling animates the headphones

1. **Measure the chapters.** [useStoryTime.ts](src/useStoryTime.ts) measures the section positions and sets eight stops for the hero, silhouette, exploded assembly, materials, spatial audio, battery, lifestyle and shop. A resize listener and `ResizeObserver` recalculate them when the viewport or content changes.
2. **Convert scroll distance into a pose.** A passive scroll listener finds the two stops around the current scroll position. It writes the stop index plus the fraction traveled into a React ref. For example, `2.5` places the model halfway between the exploded assembly and the materials close-up. Scrolling upward runs the same sequence in reverse.
3. **Render each frame.** [Scene.tsx](src/Scene.tsx) reads the ref inside React Three Fiber’s `useFrame`. It eases between neighboring entries in the `shots` array using `f²(3 − 2f)`. Those values drive rotation, scale, position, camera framing, component separation and the sound rings. [model.ts](src/model.ts) gives the crown, cushions, drivers and enclosures separate transforms so they can move apart and reassemble.
4. **Keep the model with the copy.** [story.css](src/story.css) keeps one canvas sticky within the main content, ending at the footer. As a chapter crosses the viewport, the scroll listener updates `--stage-offset` to exchange desktop columns. On phones, each chapter contains an in-flow shot. Nearby shots render on demand and turn as their position changes in the viewport. A horizontal touch drag adds a temporary rotation that eases back on release. Vertical swipes continue scrolling.

To change **how a shot looks**, edit `shots` in [Scene.tsx](src/Scene.tsx). To change **where a shot occurs**, edit the measured stops in [useStoryTime.ts](src/useStoryTime.ts). The engineering heading follows the nearest pose and the battery counter follows progress into the battery shot. Both consume the same timeline. Editorial ScrollTrigger effects are in [main.tsx](src/main.tsx).

## Run locally

Use Node.js 22.14 or later and npm.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. To check a release, run:

```sh
npm run lint
npm run typecheck
npm run build
npm test
```

The Playwright suite starts a preview server against the built site. Google Chrome stable must be installed. To use Playwright Chromium, run `npx playwright install chromium` and set `BROWSER_CHANNEL=chromium` in your shell. The suite covers desktop, tablet, phone, WebGL, reduced motion, audio controls, finishes and demo checkout.

## Deployment

Run `npm ci` and `npm run build`. Publish the contents of `dist/` at the root of any HTTPS static host. No server, API keys or environment variables are required. Section navigation uses URL fragments.

## Assets and interactions

- `src/model.ts` constructs the named crown, yokes, enclosures, voice coils, baffles and pads. `src/Scene.tsx` lights and animates that assembly.
- Import `public/models/aurex-one.glb` into Blender with File → Import → glTF 2.0. Regenerate it with `node --experimental-strip-types scripts/export-model.mjs`.
- Higgsfield?s media sandbox produced the local brushed-titanium texture in `public/images/titanium-grain.png`. The renderer uses it for roughness and subtle surface relief under a moving rim light.
- The browser builds the live model procedurally. The GLB is a separate Blender-compatible deliverable. Reduced-motion preferences and unavailable WebGL select the local product photograph.
- The optional listening demo synthesizes sound in the browser. Noise cancellation lowers the ambient noise layer. The spatial width slider controls stereo movement.
- The bag persists finish quantities locally. All pricing, performance figures and orders are fictional. Checkout never requests credentials or payment details.
