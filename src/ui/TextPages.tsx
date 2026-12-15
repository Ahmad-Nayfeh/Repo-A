import { t, lang } from '../i18n/i18n';
import { SIMPLIFICATIONS } from './notes';
import * as P from '../data/params';
import { ENGINE_VERSION } from '../engine/version';
import { PageHead } from './PageHead';
import { bidi } from '../lab/kit/bidi';
import { Note } from '../lab/kit/template';

// HEAD = the repository's default branch (today claude/new-session-k41b2n; `main` once it exists). See docs/site-move.md.
/** Project documents are published with the game (scripts/build_docs.mjs, D-022); the source repository is private. */
const DOCS = './docs';

/* Model notes, glossary and about (settings → pages). Their own lazy chunk since review design-r1 (entry budget). */
const LABEL: Record<string, string> = { V: 'verified', Vsec: 'secondary', D: 'derived', A: 'assumption', S: 'secondary' };

export function ModelNotes(_p: { go: (h: string) => void }) {
  const rows: { name: string; value: string; label: string; src: string }[] = [];
  const add = (group: string, obj: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(obj)) {
      if (v && typeof v === 'object' && 'label' in (v as object) && 'value' in (v as object)) {
        const p = v as { value: unknown; label: string; src: string };
        const val = p.value;
        const pretty = typeof val === 'object' && val !== null && !Array.isArray(val)
          ? Object.entries(val as Record<string, unknown>).map(([a, b]) => `${a}: ${typeof b === 'object' ? JSON.stringify(b).replace(/[{}"]/g, '').replace(/,/g, ', ') : String(b)}`).join(' · ')
          : Array.isArray(val) ? (val as unknown[]).join(' - ') : String(val);
        rows.push({ name: `${group}.${k}`, value: pretty, label: p.label, src: p.src });
      }
    }
  };
  add('SYSTEM', P.SYSTEM); add('SOURCE', P.SOURCE); add('SUBSTATION_LOAD', P.SUBSTATION_LOAD); add('COLD_LOAD', P.COLD_LOAD);
  add('PROTECTION', P.PROTECTION); add('FPI', P.FPI); add('OPERATIONS', P.OPERATIONS); add('FAULT_WEIGHTS', P.FAULT_WEIGHTS);
  return (
    <div class="page ds-page ds-narrow screen">
      <PageHead crumbs={[{ href: '#/settings', label: t('settings') }]} title={t('modelNotes')} sub={t('rulesetNote')} />
      <ul class="notes">
        {/* teaching rule 11 (D-101): each note carries the kit's label, «افتراض» or «ملاحظة», distinct by border and word */}
        {SIMPLIFICATIONS.map((s) => <li key={s.id}><Note kind={s.kind} test={`mn-${s.kind}`}><p><code dir="ltr">{s.id}</code> <span>{bidi(lang.value === 'ar' ? s.ar : s.en)}</span></p></Note></li>)}
      </ul>
      <h2>Parameters</h2>
      <p class="muted">verified = read in the primary source · secondary = faithful reproduction · derived = our calculation · assumption = no public source (labelled). IDs refer to research/SOURCES.md.</p>
      <div class="table-wrap" dir="ltr" tabIndex={0} role="region" aria-label="Parameters">
        <table class="params">
          <thead><tr><th>parameter</th><th>value</th><th>status</th><th>sources</th></tr></thead>
          <tbody>{rows.map((r) => <tr key={r.name} class={r.label === 'A' ? 'assume' : ''}><td><code>{r.name}</code></td><td>{r.value}</td><td>{LABEL[r.label] ?? r.label}</td><td>{r.src}</td></tr>)}
            <tr><td><code>CABLE 3×300 Al</code></td><td>R20 0.100, R 0.130, X 0.108, R0 1.9, X0 0.08 Ω/km; C0 273 nF/km; 300 A (35 °C) / 278 A (40 °C); screen 7.0 kA 1 s</td><td>verified / derived / assumption (see FIDELITY F8)</td><td>{P.CABLE_3x300AL.src}</td></tr>
            {P.TRAFOS.map((x) => <tr key={x.id}><td><code>{x.id}</code></td><td>{x.sMVA * 1000} kVA, Z {x.zPct} %, P0 {x.p0kW} kW, Pk {x.pkkW} kW, X/R {x.xr.toFixed(1)}</td><td>verified (SEC 51-SDMS-04) / derived X/R</td><td>{x.src}</td></tr>)}
          </tbody>
        </table>
      </div>
      <p><a href={`${DOCS}/FIDELITY.html`} target="_blank" rel="noopener">FIDELITY.md</a> · <a href={`${DOCS}/VALIDATION.html`} target="_blank" rel="noopener">VALIDATION.md</a> · <a href={`${DOCS}/SOURCES.html`} target="_blank" rel="noopener">SOURCES.md</a></p>
    </div>
  );
}

const GLOSSARY: { en: string; ar: string; def_en: string; def_ar: string }[] = [
  { en: 'Grid station (132/13.8 kV)', ar: 'محطة تحويل (132/13.8 kV)', def_en: 'Substation that transforms transmission voltage to the 13.8 kV distribution voltage and feeds the MV feeders through circuit breakers.', def_ar: 'محطة تخفض جهد النقل إلى جهد التوزيع 13.8 kV وتغذي مغذّيات الجهد المتوسط عبر قواطع.' },
  { en: 'Open ring (open loop)', ar: 'حلقة مفتوحة', def_en: 'Two feeders from two grid stations joined through a normally open point, operated radially. SEC\'s preferred configuration.', def_ar: 'مغذّيان من محطتَي تحويل يلتقيان عند نقطة فتح طبيعية ويُشغَّلان شعاعيًا. الترتيب المفضل لدى الشركة السعودية للكهرباء.' },
  { en: 'Ring main unit (RMU)', ar: 'وحدة الحلقة الرئيسية', def_en: 'Compact MV switchgear with two ring load-break switches and a tee-off (fuse-switch or breaker) feeding a transformer.', def_ar: 'لوحة جهد متوسط مدمجة فيها مفتاحا حلقة لفصل الحمل وتفرع (مفتاح بمصهر أو قاطع) يغذي محولًا.' },
  { en: 'Normally open point (NOP)', ar: 'نقطة الفتح الطبيعية', def_en: 'The ring switch left open in normal operation; closing it backfeeds part of the ring from the other grid station.', def_ar: 'مفتاح الحلقة المتروك مفتوحًا في التشغيل العادي؛ غلقه يغذي جزءًا من الحلقة عكسيًا من محطة التحويل الأخرى.' },
  { en: 'Fault passage indicator (FPI)', ar: 'مؤشر مرور العطل', def_en: 'Device that flags when fault current passed its sensor. All indicators between the source and the fault flag.', def_ar: 'جهاز يُؤشِّر عند مرور تيار عطل عبر حساسه. تُؤشِّر كل المؤشرات بين المصدر والعطل.' },
  { en: 'Earth-only FPI', ar: 'مؤشر أرضي فقط', def_en: 'An FPI that only detects residual (earth) current. It cannot see a fault with no earth current, so "not flagged" proves nothing.', def_ar: 'مؤشر يكشف التيار المتبقي (الأرضي) فقط، فلا يرى عطلًا بلا تيار أرضي؛ لذا عدم تأشيره لا يثبت شيئًا.' },
  { en: 'Residual current (3I₀)', ar: 'التيار المتبقي (3I₀)', def_en: 'Sum of the three phase currents; non-zero when current returns through earth.', def_ar: 'مجموع تيارات الأطوار الثلاثة؛ لا يساوي صفرًا عندما يعود التيار عبر الأرض.' },
  { en: 'Neutral earthing resistor (NER)', ar: 'مقاومة تأريض التعادل (NER)', def_en: 'Resistor between the transformer star point and earth that limits earth-fault current.', def_ar: 'مقاومة بين نقطة نجمة المحول والأرض تحد من تيار العطل الأرضي.' },
  { en: 'Backfeed', ar: 'التغذية العكسية', def_en: 'Supplying a section from the other end of the ring by closing the NOP. Check capacity and voltage first.', def_ar: 'تغذية جزء من الطرف الآخر للحلقة بغلق نقطة الفتح الطبيعية. تحقَّق من السعة والجهد أولًا.' },
  { en: 'Trial close', ar: 'الإغلاق التجريبي', def_en: 'Re-energising a possibly faulted section to see whether the fault is there - a control-room decision with delays and safety checks.', def_ar: 'إعادة تغذية جزء قد يكون معطوبًا لمعرفة إن كان العطل فيه - قرار من غرفة التحكم مع مهلة وفحوص سلامة.' },
  { en: 'Isolate, secure, prove dead, earth', ar: 'اعزل، أمِّن، تحقَّق من انعدام الجهد، أرِّض', def_en: 'The safe sequence before work: open all sources, lock & tag, verify absence of voltage with an approved device, then earth.', def_ar: 'التسلسل الآمن قبل العمل: افتح كل مصادر التغذية، اقفل وعلِّق بطاقة، تحقَّق من انعدام الجهد بجهاز معتمد، ثم أرِّض.' },
  { en: 'Interlock', ar: 'التعشيق', def_en: 'A means that makes a wrong operation impossible, or refuses it: mechanical inside a panel, trapped keys between equipment, electrical through auxiliary contacts and logic, and protection logic between relays (Interlocking lab).', def_ar: 'وسيلة تجعل التشغيل الخطأ مستحيلًا أو ترفضه: ميكانيكية داخل اللوحة، ومفاتيح محتجزة بين المعدّات، وكهربائية بملامسات مساعدة ومنطق، ومنطق حماية بين المرحّلات (مختبر التعشيق).' },
  { en: 'Reverse blocking', ar: 'الحجب العكسي', def_en: 'Busbar protection in which a feeder relay that sees a fault sends a blocking signal to the incomer relay; with no signal, the incomer trips after a short delay.', def_ar: 'حماية للقضبان يرسل فيها مرحّل المغذّي الذي يرى العطل إشارة حجب إلى المرحّل الوارد؛ إن لم تصله إشارة فصل بعد تأخير قصير.' },
  { en: 'Permit to work', ar: 'تصريح عمل', def_en: 'Safety document issued only when a section is isolated, secured and earthed; nothing may energise it while the permit is open.', def_ar: 'وثيقة سلامة لا تصدر إلا بعد عزل الجزء وتأمينه وتأريضه؛ ولا يجوز تكهربه ما دام التصريح قائمًا.' },
  { en: 'Customer minutes lost (CML)', ar: 'دقائق انقطاع المشتركين', def_en: 'Sum over customers of interruption minutes. UK Ofgem counts interruptions of 3 minutes or more; IEEE 1366 counts more than 5 minutes.', def_ar: 'مجموع دقائق الانقطاع لكل المشتركين. تحتسب Ofgem الانقطاعات من 3 دقائق فأكثر، ويحتسب IEEE 1366 ما زاد على 5 دقائق.' },
  { en: 'Cold-load pickup', ar: 'التقاط الحمل البارد', def_en: 'Higher-than-normal demand when supply returns after an outage (e.g., air-conditioners restarting together).', def_ar: 'طلب أعلى من المعتاد عند عودة التغذية بعد انقطاع (مثل إعادة تشغيل المكيفات معًا).' },
  { en: 'IDMT relay', ar: 'مرحّل IDMT', def_en: 'Overcurrent relay whose operating time falls as current rises (IEC 60255-151 curves).', def_ar: 'مرحّل زيادة تيار يقل زمن تشغيله كلما زاد التيار (منحنيات IEC 60255-151).' },
];

export function Glossary(_p: { go: (h: string) => void }) {
  return (
    <div class="page ds-page ds-narrow screen">
      <PageHead crumbs={[{ href: '#/settings', label: t('settings') }]} title={t('glossary')} />
      <p class="muted">{lang.value === 'ar'
        ? 'المصطلحات العربية مختارة وفق الاستخدام الشائع في قطاع الكهرباء السعودي، ولم تُراجَع بندًا بندًا مقابل معجم مصطلحات الطاقة (مجمع الملك سلمان العالمي للغة العربية ووزارة الطاقة). نرحب بالتصويب.'
        : 'Arabic terms follow common usage in the Saudi power sector; they have not yet been checked term-by-term against the KSGAAL / Ministry of Energy terminology dictionary. Corrections welcome.'}</p>
      <dl class="glossary">
        {GLOSSARY.map((g) => [
          <dt key={`t${g.en}`}>{lang.value === 'ar' ? <><span>{bidi(g.ar)}</span> <span class="gl-en" dir="ltr" lang="en">{g.en}</span></> : <><span>{g.en}</span> <span class="gl-en" lang="ar" dir="rtl">{g.ar}</span></>}</dt>,
          <dd key={`d${g.en}`}>{bidi(lang.value === 'ar' ? g.def_ar : g.def_en)}</dd>,
        ])}
      </dl>
    </div>
  );
}

export function About(_p: { go: (h: string) => void }) {
  return (
    <div class="page ds-page ds-narrow screen">
      <PageHead crumbs={[{ href: '#/settings', label: t('settings') }]} title={t('about')} />
      <p>{lang.value === 'ar'
        ? 'لعبة مجانية ومفتوحة المصدر عن تشغيل شبكات التوزيع. سريان القدرة وتيارات القصر ومنحنيات الحماية ومؤشرات الموثوقية في محركها مُتحقَّق منها مقابل أمثلة منشورة، ومنطق مؤشرات مرور العطل مُختبَر مقابل قاعدة التأشير الموثقة. لا تستخدم أي بيانات خاصة؛ كل قيمة لها مصدر عام أو موسومة كافتراض.'
        : 'A free, open-source game about running distribution networks. Its power flow, short-circuit, relay-curve and reliability-index models are validated against published examples; the fault-indicator logic is tested against the documented indication rule. No proprietary data is used; every value has a public source or is labelled as an assumption.'}</p>
      <ul class="doc-links">
        <li><a href={`${DOCS}/SYNTHESIS.html`} target="_blank" rel="noopener">Research synthesis</a></li>
        <li><a href={`${DOCS}/SOURCES.html`} target="_blank" rel="noopener">Sources (bibliography)</a></li>
        <li><a href={`${DOCS}/VALIDATION.html`} target="_blank" rel="noopener">Validation results</a></li>
        <li><a href={`${DOCS}/DECISIONS.html`} target="_blank" rel="noopener">Decision log</a></li>
      </ul>
      <p class="muted" dir="ltr">Engine version {ENGINE_VERSION} · Fonts: IBM Plex Sans Arabic, IBM Plex Mono, Readex Pro, Noto Sans Arabic (SIL OFL 1.1) · Preact (MIT)</p>
    </div>
  );
}


export default { ModelNotes, Glossary, About };
