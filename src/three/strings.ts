import { lang } from '../i18n/i18n';

/**
 * Strings of the 3D views that only the lazy 3D chunk needs (kept out of the entry dictionaries, whose chunk has a
 * tight budget). Arabic first; English mirrors it.
 */
const CITY = {
  ar: {
    caption: 'حالة الحيّ في العرض ثلاثي الأبعاد',
    head: ['الموقع', 'التغذية', 'المفاتيح', 'المشتركون', 'الفرق'],
    on: 'موصول', off: 'مفصول', lost: 'انقطعت التغذية', restored: 'عادت التغذية', cb: 'القاطع',
    keys: 'الحيّ ثلاثي الأبعاد. الأسهم تدوّر المنظر، وShift مع الأسهم تحرّكه، و+ و− للتقريب والتبعيد، وHome لعرض الحيّ كاملًا.',
  },
  en: {
    caption: 'District state in the 3D view',
    head: ['Site', 'Supply', 'Switches', 'Customers', 'Crews'],
    on: 'supplied', off: 'off supply', lost: 'supply lost', restored: 'supply restored', cb: 'CB',
    keys: '3D district. Arrow keys rotate the view, Shift+arrows move it, + and − zoom, Home shows the whole district.',
  },
};
export function cityStr() { return CITY[lang.value === 'ar' ? 'ar' : 'en']; }
