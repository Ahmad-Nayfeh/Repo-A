import { registerSW } from './sw-register';
import { render } from 'preact';
// fonts are bundled (OFL), no third-party requests: IBM Plex Sans Arabic for text, Plex Mono for numbers; Noto as fallback
import '@fontsource/ibm-plex-sans-arabic/400.css';
import '@fontsource/ibm-plex-sans-arabic/500.css';
import '@fontsource/ibm-plex-sans-arabic/600.css';
import '@fontsource/ibm-plex-sans-arabic/700.css';
import '@fontsource/ibm-plex-mono/500.css';
import '@fontsource/ibm-plex-mono/600.css';
import '@fontsource/noto-sans-arabic/400.css';
import '@fontsource/noto-sans-arabic/700.css';
import './styles.css';
import './sections.css';
import './mobile.css';
import './phone.css';
import { App } from './app';
import { applyDocLang, lang, loadLang } from './i18n/i18n';
import { initNative } from './native';
import { initMotion } from './ui/motion';
import { initHistoryDepth } from './ui/history';

applyDocLang();
initMotion();
initHistoryDepth();
// the page language's strings first (their own chunk, preloaded by index.html; D-084), then the first render
void loadLang(lang.value).catch(() => undefined).then(() => render(<App />, document.getElementById('app')!));
registerSW();
initNative();
