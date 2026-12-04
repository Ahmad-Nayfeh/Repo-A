// Build-time TeX → MathML (PLAN §5, D-034): files named *.texmap map a key to TeX (or {tex, display}). Importing
// one yields { key: '<math>…</math>' } computed by Temml in Node, so the browser ships no math runtime (0 KB).
// Live numbers: write \class{slot-name}{0} in the TeX; the Formula component fills elements with that class.
import { readFileSync } from 'node:fs';
import temml from 'temml';

export function mathml() {
  return {
    name: 'tayyar-mathml',
    enforce: 'pre',
    load(id) {
      const file = id.split('?')[0];
      if (!file.endsWith('.texmap')) return null;
      const src = JSON.parse(readFileSync(file, 'utf8'));
      const out = {};
      for (const [k, v] of Object.entries(src)) {
        const tex = typeof v === 'string' ? v : v.tex;
        const display = typeof v === 'string' ? true : v.display !== false;
        out[k] = temml.renderToString(tex, { displayMode: display, trust: true, throwOnError: true, annotate: false });
      }
      this.addWatchFile?.(file);
      return `export default ${JSON.stringify(out)};`;
    },
  };
}
