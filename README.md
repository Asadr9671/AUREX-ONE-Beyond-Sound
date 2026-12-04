# AUREX ONE

A cinematic, responsive headphone concept showroom built with React, TypeScript, Tailwind, Three.js, React Three Fiber, Drei, GSAP ScrollTrigger, Lenis and Framer Motion.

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
- Original locally stored WebP concept imagery supplies the opening studio photograph, lifestyle portrait and lightweight fallback. The studio photographs are artistic interpretations of the procedural model.
- The engineering stage stays pinned as its assembly opens and closes. Material selection updates the live shader. The site loads 3D on demand and uses the product portrait when reduced motion is enabled or WebGL is unavailable.
- The optional listening demo synthesizes sound in the browser. Noise cancellation lowers the ambient noise layer. The spatial width slider controls stereo movement.
- The bag persists finish quantities locally. All pricing, performance figures and orders are fictional. Checkout never requests credentials or payment details.
