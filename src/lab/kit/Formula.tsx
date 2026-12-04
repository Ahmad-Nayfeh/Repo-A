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
  return <span ref={ref} class="formula" dir="ltr" role={label ? 'math' : undefined} aria-label={label} dangerouslySetInnerHTML={{ __html: mathml }} />;
}
