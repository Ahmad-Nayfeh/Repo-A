import { store } from '../i18n/i18n';
import { glRenderer } from '../three/gpu';
import { isMobile, parseTier, tierFromGpu } from '../three/tiers';

/**
 * Start a 3D scene only once the page around it is on screen (Lighthouse pass, D-084). The first WebGL frame compiles
 * every shader; on a slow or software GPU that holds the browser's next presented frame for a second or more, so the
 * page's own text would wait behind it. Its entry fade (`.screen`, opacity from 0) runs on the compositor, and the
 * browser counts the text as shown at the first paint after the fade; so this resolves after the fade has finished
 * (at once under reduced motion, where there is none) and one more frame has been painted.
 */
const painted = () => new Promise<void>((r) => requestAnimationFrame(() => setTimeout(r, 0)));

export function afterPageShown(): Promise<void> {
  return painted().then(() => {
    const anims = typeof document.getAnimations === 'function'
      ? document.getAnimations().filter((a) => (a as CSSAnimation).animationName === 'screenin') : [];
    if (!anims.length) return undefined;
    return Promise.all(anims.map((a) => a.finished.catch(() => undefined))).then(painted);
  });
}

/**
 * How a 3D exhibit starts (D-084, the city's rule from D-046 applied to the gallery): `auto` on a GPU the 3D tiers
 * do not put on `low`, or when the player chose a 3D quality in Settings (`gs.q3d`); `tap` on a software renderer
 * (SwiftShader, llvmpipe…) or a weak GPU, where the first frame costs seconds of main-thread time: the page and its
 * parts list show at once and the model starts from a button; `nogl` without WebGL 2. No three.js is loaded for this.
 */
export type Start3D = 'auto' | 'tap' | 'nogl';
export function start3d(): Start3D {
  let gl: WebGL2RenderingContext | null = null;
  try { gl = document.createElement('canvas').getContext('webgl2'); } catch { /* no WebGL */ }
  if (!gl) return 'nogl';
  if (parseTier(store.get('gs.q3d'))) return 'auto';
  let maxTexture = 4096;
  try { maxTexture = Number(gl.getParameter(gl.MAX_TEXTURE_SIZE)) || 4096; } catch { /* defaults */ }
  const tier = tierFromGpu({ renderer: glRenderer(gl), maxTexture, mobile: isMobile() });
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return tier === 'low' ? 'tap' : 'auto';
}
