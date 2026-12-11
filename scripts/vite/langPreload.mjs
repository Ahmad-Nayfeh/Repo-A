/**
 * Preload the strings of the page language (D-084): the Arabic and English strings are separate chunks, loaded before
 * the first render (src/main.tsx). A tiny inline script in index.html adds <link rel=modulepreload> for the one the
 * page will use (stored gs.lang or the browser's language, as src/i18n/i18n.ts decides), so it loads beside the entry.
 */
export function langPreload() {
  return {
    name: 'tayyar-lang-preload',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const chunks = Object.values(ctx.bundle ?? {}).filter((c) => c.type === 'chunk' && c.facadeModuleId);
        const of = (f) => chunks.find((c) => c.facadeModuleId.replace(/\\/g, '/').endsWith(`/src/i18n/${f}.ts`))?.fileName;
        const ar = of('ar'), en = of('en');
        if (!ar || !en) return html;
        const js = `(function(){var l;try{l=localStorage.getItem('gs.lang')}catch(e){}if(l!=='ar'&&l!=='en')l=(navigator.language||'').indexOf('ar')===0?'ar':'en';var k=document.createElement('link');k.rel='modulepreload';k.href=l==='ar'?'./${ar}':'./${en}';document.head.appendChild(k)})()`;
        return html.replace('</head>', `    <script>${js}</script>\n  </head>`);
      },
    },
  };
}
