/**
 * WebGL renderer facts without three.js (safe to import from the entry chunk: a few lines, no dependencies).
 * Shared by `gpuGlOk()` (ThreeView, D-046: first-run 2D/3D choice) and the 3D quality tiers (src/three/tiers.ts).
 */
export const SOFTWARE_GL = /swiftshader|llvmpipe|softpipe|software|basic render/;

/** Lower-case renderer string (unmasked when the browser allows it). */
export function glRenderer(gl: WebGLRenderingContext | WebGL2RenderingContext): string {
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  return String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)).toLowerCase();
}

/** WebGL available? (checked once; the 2D mimic is the fallback). Here, not in ThreeView, so Settings needs no game code (D-084). */
export function webglOk(): boolean {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}
