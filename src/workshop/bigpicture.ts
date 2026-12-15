/**
 * RMU Workshop · Chapter 1 — the big picture (D-025). Every statement cites a source ID from research/SOURCES.md
 * (research/01-ksa-grid-context.md). Labels: V verified, S snippet-only, A assumption / general engineering.
 */
export interface Stage {
  id: string;
  icon: 'gen' | 'tower' | 'bulk' | 'gs' | 'feeder' | 'rmu' | 'tx' | 'lv' | 'home';
  voltage: { ar: string; en: string };
  title: { ar: string; en: string };
  what: { ar: string; en: string };
  why: { ar: string; en: string };
  game: { ar: string; en: string } | null;
  src: string;
  label: 'V' | 'S' | 'A';
}

export const STAGES: Stage[] = [
  {
    id: 'gen', icon: 'gen', label: 'A', src: 'general',
    voltage: { ar: 'جهد المولّد', en: 'generator voltage' },
    title: { ar: 'محطة التوليد', en: 'Power station' },
    what: { ar: 'المولّدات تنتج الكهرباء، ثم يرفع محوّلٌ الجهدَ مباشرة إلى جهد النقل.', en: 'Generators produce the power; a step-up transformer raises it to transmission voltage.' },
    why: { ar: 'الجهد العالي يعني تيارًا أقل للقدرة نفسها، فتقل خسائر الخطوط عبر مئات الكيلومترات.', en: 'Higher voltage means less current for the same power, so line losses over hundreds of kilometres are lower.' },
    game: null,
  },
  {
    id: 'tx380', icon: 'tower', label: 'V', src: 'KSA-03',
    voltage: { ar: '380 · 230 · 132 · 115 · 110 kV', en: '380 · 230 · 132 · 115 · 110 kV' },
    title: { ar: 'شبكة النقل', en: 'Transmission grid' },
    what: { ar: 'خطوط وكابلات الجهد العالي التي تربط محطات التوليد بالمدن. كود الشبكة السعودي يسرد هذه الجهود القياسية.', en: 'High-voltage lines and cables linking power stations to cities. The Saudi Grid Code lists these standard voltages.' },
    why: { ar: 'تحمل كميات ضخمة من الطاقة لمسافات طويلة، وتُحمى بقواطع ومرحّلات سريعة جدًا (80-120 ms).', en: 'It carries bulk power over long distances and is protected by very fast relays and breakers (80-120 ms).' },
    game: null,
  },
  {
    id: 'bulk', icon: 'bulk', label: 'S', src: 'KSA-32',
    voltage: { ar: 'مثال الرياض: 380/132 kV', en: 'Riyadh example: 380/132 kV' },
    title: { ar: 'محطة إمداد رئيسية', en: 'Bulk supply substation' },
    what: { ar: 'تخفّض جهد النقل الأعلى إلى جهد النقل الفرعي الذي يدخل المدينة.', en: 'Steps the highest transmission voltage down to the sub-transmission voltage that enters the city.' },
    why: { ar: 'نقطة توزيع كبيرة: منها تتفرع خطوط 132 kV إلى محطات التحويل داخل الأحياء.', en: 'A large hub: 132 kV circuits fan out from it to the grid stations inside the districts.' },
    game: null,
  },
  {
    id: 'gs', icon: 'gs', label: 'S', src: 'KSA-31',
    voltage: { ar: 'مثال الرياض: 132/13.8 kV', en: 'Riyadh example: 132/13.8 kV' },
    title: { ar: 'محطة التحويل (Grid Station)', en: 'Grid station' },
    what: { ar: 'محوّلات قدرة كبيرة تخفض الجهد إلى 13.8 kV، وقضبان توزيع (بسبار) تخرج منها المغذيات، ولكل مغذٍّ قاطع ومرحّل حماية.', en: 'Large power transformers step down to 13.8 kV; feeders leave its busbar, each through its own circuit breaker and protection relay.' },
    why: { ar: 'هنا أول قاطع يرى أعطال شبكة التوزيع: عند عطل في كابل 13.8 kV، هذا القاطع هو الذي يفصل.', en: 'This is the first breaker that sees distribution faults: when a 13.8 kV cable fails, this breaker trips.' },
    game: { ar: 'في اللعبة: المحطتان A وB، والقاطع الذي يفصل في بداية كل درس.', en: 'In the game: stations A and B, and the breaker that trips at the start of every lesson.' },
  },
  {
    id: 'feeder', icon: 'feeder', label: 'V', src: 'KSA-02',
    voltage: { ar: '13.8 kV (وتستعمل شبكات توزيع SEC أيضًا 33 kV)', en: '13.8 kV (SEC\'s distribution networks also use 33 kV)' },
    title: { ar: 'مغذيات الجهد المتوسط في حلقة مفتوحة', en: 'MV feeders in an open loop' },
    what: { ar: 'كابلات أرضية تمر من وحدة RMU إلى أخرى، وتربط محطتين (أو قضيبين في المحطة نفسها) على شكل حلقة، لكنها تُشغَّل مفتوحة عند «نقطة الفتح الطبيعية».', en: 'Underground cables run from RMU to RMU between two grid stations (or two buses of one station) as a loop, but the loop is operated open at the normally open point.' },
    why: { ar: 'الحلقة تسمح بتغذية أي جزء من الجهتين: عند عطل يُعزل الجزء المعطوب ويُغذّى الباقي من الجهة الأخرى. تخطيط SEC يحدد طول المغذي حتى نقطة الفتح بـ7.5 km على 13.8 kV.', en: 'The loop lets every section be fed from either side: after a fault the bad section is isolated and the rest is fed from the other end. SEC planning limits a 13.8 kV feeder to 7.5 km up to the open point.' },
    game: { ar: 'في اللعبة: الحلقة كلها، ونقطة الفتح NOP.', en: 'In the game: the whole ring, and the NOP.' },
  },
  {
    id: 'rmu', icon: 'rmu', label: 'V', src: 'KSA-02',
    voltage: { ar: '13.8 kV (فئة 17.5 kV)', en: '13.8 kV (17.5 kV class)' },
    title: { ar: 'وحدة الحلقة الرئيسية (RMU)', en: 'Ring main unit (RMU)' },
    what: { ar: 'مجموعة مفاتيح مدمجة في خزان محكم الإغلاق: مفتاحان للحلقة (داخل وخارج) ومخرج إلى المحوّل. هي التي تسمح بفتح وإغلاق الحلقة في أي نقطة، وتحمي المحوّل.', en: 'Compact switchgear in a sealed tank: two ring switches (in and out) and one tee-off to the transformer. It lets the ring be opened and closed at any point, and protects the transformer.' },
    why: { ar: 'بدونها يكون العطل في أي مكان انقطاعًا طويلًا للجميع. بها يُعزل الكابل المعطوب بين وحدتين فقط، وتعود الكهرباء للباقي خلال دقائق.', en: 'Without it, a fault anywhere is a long outage for everyone. With it, only the cable between two RMUs is isolated and the rest is back within minutes.' },
    game: { ar: 'في اللعبة: كل وحدة R1-1، R1-2… والمفتاحان L وR عليها.', en: 'In the game: every unit R1-1, R1-2… and its L and R switches.' },
  },
  {
    id: 'tx', icon: 'tx', label: 'V', src: 'KSA-02',
    voltage: { ar: '13.8/0.4 kV · 500 أو 1000 أو 1500 kVA', en: '13.8/0.4 kV · 500, 1000 or 1500 kVA' },
    title: { ar: 'محوّل التوزيع (محطة التوزيع المدمجة)', en: 'Distribution transformer (package unit substation)' },
    what: { ar: 'في SEC الشكل المفضّل هو «محطة التوزيع المدمجة»: RMU + محوّل + لوحة جهد منخفض في وحدة واحدة على الرصيف.', en: 'SEC\'s preferred substation is the package unit: RMU + transformer + LV board in one unit on the pavement.' },
    why: { ar: 'المحوّل يخفض 13.8 kV إلى 400 V. ومخرج المحوّل في الـRMU هو الذي يغذيه ويحميه.', en: 'The transformer steps 13.8 kV down to 400 V; the RMU\'s transformer tee-off feeds and protects it.' },
    game: { ar: 'في اللعبة: الكشك بجانب كل RMU في المدينة ثلاثية الأبعاد.', en: 'In the game: the kiosk beside every RMU in the 3D city.' },
  },
  {
    id: 'lv', icon: 'lv', label: 'V', src: 'KSA-01',
    voltage: { ar: '400/230 V', en: '400/230 V' },
    title: { ar: 'شبكة الجهد المنخفض', en: 'Low-voltage network' },
    what: { ar: 'كابلات من لوحة الجهد المنخفض إلى خزائن التوزيع ثم إلى عدادات المنازل والمحلات.', en: 'Cables from the LV board to distribution pillars and then to the meters of homes and shops.' },
    why: { ar: 'هذا ما يصل فعلًا إلى المشترك. انقطاع الجهد المتوسط يطفئ كل المنازل خلف المحوّل.', en: 'This is what actually reaches the customer. An MV outage darkens every home behind the transformer.' },
    game: { ar: 'في اللعبة: المنازل التي تضيء وتنطفئ.', en: 'In the game: the homes that light up and go dark.' },
  },
];
