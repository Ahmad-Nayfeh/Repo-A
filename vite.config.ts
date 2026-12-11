import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';
// @ts-expect-error plain ESM build helper without types
import { mathml } from './scripts/vite/mathml.mjs';
// @ts-expect-error plain ESM build helper without types
import { serviceWorker } from './scripts/vite/sw.mjs';
// @ts-expect-error plain ESM build helper without types
import { fontPreload } from './scripts/vite/fontPreload.mjs';
// @ts-expect-error plain ESM build helper without types
import { langPreload } from './scripts/vite/langPreload.mjs';
import { readFileSync } from 'node:fs';

/** three.js module → its shared chunk name (vite.config `manualChunks`). */
function threeChunks(id: string): string | undefined {
  if (!id.includes('/node_modules/three/')) return undefined;
  if (/\/examples\/jsm\/(postprocessing|shaders)\/|\/examples\/jsm\/math\/SimplexNoise/.test(id)) return 'three-post';
  return 'three';
}

const version = (JSON.parse(readFileSync('./package.json', 'utf8')) as { version: string }).version;

// __APP_VERSION__: the Android app compares it with the site's ../latest.json to offer an update (D-031).
// Base path: relative ('./') so the same build runs on the site (one level below the info page) and inside the Android app.
export default defineConfig({
  base: process.env.BASE ?? './',
  define: { __APP_VERSION__: JSON.stringify(version) },
  plugins: [
    mathml(),
    preact(),
    serviceWorker(),
    fontPreload(),
    langPreload(),
  ],
  build: {
    target: 'es2022', sourcemap: false,
    // 3D chunks (D-052): three.js core plus the add-ons every scene shares go into one cached `three` chunk; the
    // post-processing passes into `three-post`; each scene's own code stays in its own chunk. Only lazy imports reach
    // them: scripts/gates.mjs fails if the entry chunk imports three, and holds each 3D chunk to a budget.
    rollupOptions: { output: { manualChunks: threeChunks } },
  },
  test: { include: ['tests/**/*.test.ts'], environment: 'node', setupFiles: ['tests/setup-i18n.ts'] },
} as never);
