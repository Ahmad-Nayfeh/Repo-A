import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';
import { readFileSync } from 'node:fs';

const version = (JSON.parse(readFileSync('./package.json', 'utf8')) as { version: string }).version;

// __APP_VERSION__: the Android app compares it with the site's ../latest.json to offer an update (D-031).
// Base path: relative ('./') so the same build runs on the site (one level below the info page) and inside the Android app.
export default defineConfig({
  base: process.env.BASE ?? './',
  define: { __APP_VERSION__: JSON.stringify(version) },
  plugins: [
    preact(),
  ],
  build: { target: 'es2022', sourcemap: false },
  test: { include: ['tests/**/*.test.ts'], environment: 'node' },
} as never);
