/**
 * Preload the display face for the page language only (review design-r1 P4): a tiny inline script in index.html adds
 * one <link rel=preload> for the Arabic or the Latin subset of Readex Pro 600, by the stored language (gs.lang) or the
 * browser's. The files are hashed bundle assets, so the service worker precaches both for offline use.
 */
export function fontPreload() {
  return {
    name: 'tayyar-font-preload',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const files = Object.keys(ctx.bundle ?? {});
        const ar = files.find((f) => /readex-pro-arabic-600-normal-[\w-]+\.woff2$/.test(f));
        const la = files.find((f) => /readex-pro-latin-600-normal-[\w-]+\.woff2$/.test(f));
        if (!ar || !la) return html;
        const js = `(function(){var l;try{l=localStorage.getItem('gs.lang')}catch(e){}if(l!=='ar'&&l!=='en')l=(navigator.language||'').indexOf('ar')===0?'ar':'en';var k=document.createElement('link');k.rel='preload';k.as='font';k.type='font/woff2';k.crossOrigin='anonymous';k.href=l==='ar'?'./${ar}':'./${la}';document.head.appendChild(k)})()`;
        return html.replace('</head>', `    <script>${js}</script>\n  </head>`);
      },
    },
  };
}
