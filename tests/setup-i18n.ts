import { loadLang } from '../src/i18n/i18n';

// the strings load per language in the app (D-084); unit tests switch `lang.value` freely, so both are loaded first
await loadLang('en');
await loadLang('ar');
