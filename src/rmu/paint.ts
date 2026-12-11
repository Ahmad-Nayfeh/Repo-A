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
