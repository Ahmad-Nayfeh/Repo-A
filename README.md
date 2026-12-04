<div align="center">

# ⚡ تيّار · Tayyar

### منصة عربية مجانية لفهم شبكات التوزيع 13.8 kV وتشغيلها: مختبرات تفاعلية + لعبة مناوبة + محرّك فيزيائي واحد.
### A free, Arabic-first platform for understanding and operating 13.8 kV distribution networks: interactive labs + a shift game + one shared physics engine.

![Languages](https://img.shields.io/badge/languages-العربية%20%7C%20English-orange)
![Cost](https://img.shields.io/badge/cost-free%2C%20offline%2C%20no%20accounts-success)
![Physics](https://img.shields.io/badge/physics-cross--checked%20in%20Python-blue)
![License](https://img.shields.io/badge/license-MIT-lightgrey)

<h3>▶️ <a href="https://ahmadnayfeh.com/apps/grid-shift/app/">العب وتعلّم الآن · Open the app</a></h3>

<sub>🇸🇦 <a href="#-بالعربية">العربية</a> · 🇬🇧 <a href="#-in-english">English</a> · 📄 <a href="docs/LIMITS.md">Limits</a> · ✅ <a href="docs/VALIDATION.md">Validation</a></sub>

</div>

---

## 🇸🇦 بالعربية

### ما هو «تيّار»؟
تطبيق ويب وأندرويد يعمل دون إنترنت، يجمع شيئين حول محرّك فيزيائي واحد:

- **المختبرات (افهم):** كل مختبر يمرّ بثلاث خطوات — **جرّب** ثم **افهم** ثم **تحقّق** — مع أمثلة محلولة تتلاشى خطواتها تدريجيًا، وأسئلة «توقّع أولًا»، وتغذية راجعة تسمّي الخطأ الشائع بالضبط.
  - **الحماية الزمنية العكسية والتنسيق (IDMT):** زمن المرحّل، سقف 20·Is، هامش التنسيق 0.3 s، اختلاف أشكال المنحنيات.
  - **القصر الكهربائي:** تيار القصر مع المسافة، عطل طور–أرض مع مقاومة تأريض التعادل، ونقل العطل عبر محوّل Dyn11 بنظام الوحدة النسبية.
  - **الأنظمة ثلاثية الأطوار:** النجمة والمثلث و√3، وتيار التعادل كمضلّع متّجهات، ولماذا القدرة الكلية ثابتة.
- **اللعبة (شغّل):** مناوبة ليلية على شبكة 13.8 kV: حدّد العطل من مؤشرات مرور العطل، اعزله بأمان، وأعد التغذية لكل مشترك. ووضع التنسيق لضبط المرحّلات.
- **الربط بينهما:** زر «لماذا؟» في نتائج اللعبة يفتح مختبر IDMT على حالتك أنت: التيار الذي قاسه المرحّل، والزمن المحسوب مقابل ما حدث في اللعبة. وكل مختبر فيه «في الشبكة» يفتح اللعبة على موقف يطبّق ما تعلّمته.

### لماذا يُوثق به؟
- كل رقم في المختبرات يحسبه المحرّك نفسه، ثم يُتحقّق منه **باستقلال في بايثون** (pandapower و numpy): 831 مقارنة على 91 حالة، دون أي فشل ([التحقق](docs/VALIDATION.md)).
- مراجعات مستقلة متكررة لكل مختبر، تُصلَح ملاحظاتها الحرجة والمهمة قبل النشر ([research/](research/)).
- كل قيمة مفترضة أو غير مؤكدة معلّمة في التطبيق، وكل تبسيط مكتوب في [ملف الحدود](docs/LIMITS.md).

### ما لا يدّعيه
ليس إعدادًا رسميًا لأي اختبار، ولا صلة له بأي جهة رسمية، ولا يحلّ محل تدريب السلامة أو تعليمات جهة العمل. القواعد التشغيلية في اللعبة مأخوذة من ممارسة موثّقة علنًا، لا من أدلة SEC الداخلية.

### الخصوصية
مجاني بالكامل: لا حسابات، ولا خادم، ولا إعلانات، ولا ذكاء اصطناعي، ولا تتبّع. التقدم محفوظ في جهازك، ويمكن نقله يدويًا برمز نصّي.

---

## 🇬🇧 In English

### What is Tayyar?
A web and Android app that works offline and combines two things around one physics engine:

- **Labs (understand).** Each lab has three steps — **Try → Understand → Check** — with worked examples that fade step by step, predict-first questions and feedback that names the specific misconception.
  - **Inverse-time protection and grading (IDMT):** relay time, the 20·Is cap, the 0.3 s grading margin, mixed curve shapes.
  - **Short circuit:** fault current against distance, phase-to-earth faults with a neutral earthing resistor, and carrying a fault through a Dyn11 transformer with per-unit.
  - **Three-phase systems:** star and delta and √3, the neutral current as a phasor polygon, why total power is constant.
- **The game (operate).** A night shift on a 13.8 kV network: locate the fault from fault passage indicators, isolate it safely, restore every customer. Plus a grading mode for relay settings.
- **Two-way links.** «لماذا؟ / Why?» in the game results opens the IDMT lab on the player's own trip (measured current, computed vs observed time). Each lab's «In the grid» sheet opens the game on a matching situation.

### Why trust it?
- Every lab number is computed by the shared engine and **cross-checked independently in Python** (pandapower and numpy): 831 comparisons over 91 named cases, 0 failures ([VALIDATION](docs/VALIDATION.md)).
- Repeated independent reviews per lab; Critical and Important findings are fixed before release ([research/](research/)).
- Assumed or unconfirmed values carry a source chip in the app; every simplification is listed in [LIMITS](docs/LIMITS.md).

### Run it locally (Node 22)
```bash
npm ci
```
```bash
npx vite build && npx vite preview
```
Checks:
```bash
node scripts/gates.mjs
```
```bash
npx playwright test --trace off
```
```bash
bash validation/run_all.sh
```

`scripts/gates.mjs` runs eight gates (types, lint with the engine determinism rules, import boundaries, canonical sources, unit/golden/baseline tests, the Python cross-check, build, bundle budgets). Publishing uses `scripts/deploy-site.sh <site checkout>`, which refuses to publish if a gate fails ([docs/site-move.md](docs/site-move.md), [docs/RELEASE-CHECKLIST.md](docs/RELEASE-CHECKLIST.md)).

### Architecture
```
src/engine   deterministic engine: power flow · short circuit (IEC 60909 path) · per-unit · three-phase · protection · simulation
src/data     parameters with source ids and status (verified / derived / assumed)
src/lab      lab kit (frame, plots, phasors, challenges, faded examples, evidence) and the labs
src/ui       game screens; src/why: the game → lab link (replay of the player's case)
validation/  Python cross-checks (pandapower, numpy)
docs/        plan, decisions, validation, limits, lab specs, terms
research/    research rounds, sources, independent reviews
```
- **TypeScript + Vite + Preact**, static build, offline service worker, Capacitor for Android.
- **Determinism:** engine code may not use `Math.exp/log/pow/sin/cos…` (lint rule); `dmath` gives the same bits on every browser, so a seed and an action list always replay identically.
- **The game is frozen:** a pinned baseline of 120 seeded runs proves the platform work did not change game physics; new behaviour is opt-in.

### Sources
Content is built from public sources only ([research/SOURCES.md](research/SOURCES.md)); no employer data or documents are used.

License: MIT.
