import { useLayoutEffect, useRef } from 'preact/hooks';

/**
 * A formula rendered at build time (MathML from *.texmap.json). Always an LTR island, never mirrored (research/23 §4.2).
 * `slots` fills `\class{name}{…}` placeholders with live values (Western digits, formatted by the caller).
 */
export function Formula({ mathml, slots, label }: { mathml: string; slots?: Record<string, string>; label?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    if (!ref.current || !slots) return;
    for (const [k, v] of Object.entries(slots)) ref.current.querySelectorAll(`.${CSS.escape(k)}`).forEach((el) => { el.textContent = v; });
  });
  // A formula wider than its box scrolls; a scrolling box must take keyboard focus (WCAG 2.1.1, axe
  // scrollable-region-focusable; review LOAD-I1). Only overflowing formulas become tab stops.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      const over = el.scrollWidth > el.clientWidth + 1;
      if (over) { el.tabIndex = 0; el.setAttribute('role', 'region'); if (label) el.setAttribute('aria-label', label); }
      else { el.removeAttribute('tabindex'); el.removeAttribute('role'); el.removeAttribute('aria-label'); }
    };
    fit();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(fit); ro.observe(el);
    return () => ro.disconnect();
  }, [mathml, label]);
  return <span ref={ref} class="formula" dir="ltr" title={label} dangerouslySetInnerHTML={{ __html: mathml }} />;
}
