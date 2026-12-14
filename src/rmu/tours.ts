import type { Tour } from './tour';

/**
 * The guided tours of the four exhibits (D-096 B3): 5 to 6 stops each, a camera move and a one- or two-sentence
 * Arabic caption (English mirror). The wording repeats the part cards (src/rmu/*Strings.ts) and never adds a new claim;
 * safety sentences are those of the cards and the field procedures. Cameras are in each exhibit's world units (metres;
 * the cable scene draws 1 mm as 0.01). Checked by tests/unit/tour3d.test.ts (count, both languages, parts exist,
 * cameras inside each scene's orbit limits).
 */
const T = (ar: string, en: string) => ({ ar, en });

/**
 * The parts pinned on the model by default (D-096 B1, about five in view at a time); every part shows with «كل الأجزاء»,
 * and the selected part and a tour stop's part always show. Inside parts appear only once the cutaway or the doors open.
 */
export const RMU_MAIN = ['tank', 'switch', 'gauge', 'mimic', 'shafts', 'vpis', 'cable'];
export const TX_MAIN = ['tank', 'conservator', 'hv', 'tap', 'plate', 'core', 'hvWinding'];
export const CABLE_MAIN = ['sheath', 'fillers', 'screen', 'xlpe', 'conductor'];
export const SUB_MAIN = ['enclosure', 'ringIn', 'louvres', 'rmu', 'transformer', 'lvIncomer', 'earthing'];

export const RMU_TOUR: Tour = {
  stops: [
    { id: 'whole', part: 'tank', cam: { dir: [0.34, 0.24, 0.91], d: 3.2, at: [0, 0.7, 0] },
      caption: T('وحدة حلقة رئيسية عامة: ثلاث وحدات وظيفية (حلقتان ومخرج محوّل) في خزان واحد محكم مملوء بغاز SF6.', 'A generic ring main unit: three functional units (two rings and a transformer tee-off) in one sealed tank filled with SF6 gas.') },
    { id: 'panel', part: 'mimic', cam: { dir: [0.12, 0.08, 0.99], d: 1.45, at: [0, 0.95, 0.4] },
      caption: T('لوحة التشغيل: مخطّط يبيّن وضع كل مفتاح، وفتحتا الذراع (المفتاح والتأريض)، ومصابيح VPIS التي تدلّ على الجهد في الكابل.', 'The operating panel: a mimic showing each switch position, the two lever sockets (switch and earthing), and the VPIS lamps that indicate voltage on the cable.') },
    { id: 'switch', part: 'switch', cut: 0.75, cam: { dir: [0.5, 0.3, 0.81], d: 3.0, at: [0.02, 0.72, -0.05] },
      caption: T('داخل الخزان: المفتاح ثلاثي الأوضاع. يدور عموده من «مغلق» إلى «مفتوح» إلى «مؤرَّض»، ولا ينتقل بين الطرفين مباشرة.', 'Inside the tank: the 3-position switch. Its shaft turns from closed to open to earthed, and never goes straight between the two ends.') },
    { id: 'gauge', part: 'gauge', cut: 0, cam: { dir: [0.18, 0.12, 0.98], d: 1.3, at: [0, 1.2, 0.4] },
      caption: T('مقياس ضغط الغاز: إذا هبط الضغط تحت حدّ التشغيل لا تُشغَّل الوحدة، ويُبلَّغ عن الحالة.', 'The gas pressure gauge: if the pressure falls below the operating minimum, the unit is not operated and the condition is reported.') },
    { id: 'cables', part: 'cable', cut: 0, cam: { dir: [0.3, 0.12, 0.95], d: 1.55, at: [0, 0.38, 0.25] },
      caption: T('في الأسفل حجرات الكابلات خلف أغطيتها. الغطاء لا يُفتح إلا والوحدة مؤرَّضة؛ شاهد ذلك في «التشغيل خطوةً خطوة».', 'Below are the cable compartments behind their covers. A cover opens only when the unit is earthed; watch it in "Switching, step by step".') },
  ],
};

export const TX_TOUR: Tour = {
  stops: [
    { id: 'whole', part: 'tank', cut: 0, cam: { dir: [0.42, 0.3, 0.86], d: 4.3, at: [0, 0.8, 0] },
      caption: T('محوّل توزيع عام مغمور بالزيت، 500 kVA، من 13.8 kV إلى 400 V. الزعانف المموّجة حول الخزان تبرّد الزيت.', 'A generic oil-immersed distribution transformer, 500 kVA, 13.8 kV to 400 V. The corrugated fins around the tank cool the oil.') },
    { id: 'bushings', part: 'hv', cut: 0, cam: { dir: [0.25, 0.85, 0.47], d: 3.0, at: [0, 1.2, 0] },
      caption: T('على الغطاء: ثلاثة عوازل للجهد المتوسط في الأمام، وأربعة للجهد المنخفض خلفها (a وb وc والتعادل n).', 'On the cover: three medium-voltage bushings at the front, and four low-voltage ones behind them (a, b, c and the neutral n).') },
    { id: 'tap', part: 'tap', cut: 0, cam: { dir: [0.45, 0.6, 0.66], d: 1.5, at: [0.38, 1.2, 0.15] },
      caption: T('مبدّل الجهد بلا حمل: لا يُدار إلا والمحوّل مفصول من الجهتين، ومعزول، ومُتحقَّق من غياب الجهد فيه، ومؤرَّض، من شخص مخوَّل.', 'The off-load tap changer: it is turned only with the transformer de-energised on both sides, isolated, proved dead and earthed, by an authorised person.') },
    { id: 'inside', part: 'core', cut: 0.75, cam: { dir: [0.3, 0.16, 0.94], d: 3.6, at: [0, 0.72, 0] },
      caption: T('في الداخل: قلب من ثلاثة أعمدة، وعلى كل عمود ملفّ الجهد المنخفض قرب القلب وملفّ الجهد المتوسط حوله.', 'Inside: a three-limb core; on each limb the low-voltage winding sits next to the core and the medium-voltage winding around it.') },
    { id: 'conservator', part: 'conservator', cut: 0, cam: { dir: [0.93, 0.36, 0.08], d: 2.8, at: [0, 1.3, -0.2] },
      caption: T('خزان التمدّد فوق الغطاء: يأخذ تمدّد الزيت حين يسخن، فيبقى الخزان الرئيسي ممتلئًا؛ والهواء الداخل إليه يمرّ عبر مجفّف.', 'The conservator above the cover takes the oil\'s expansion as it warms, so the main tank stays full; the air it breathes passes through a breather.') },
    { id: 'plate', part: 'plate', cut: 0, cam: { dir: [0.93, 0.2, 0.3], d: 3.2, at: [0.3, 0.72, -0.05] },
      caption: T('على الجدار الجانبي: لوحة البيانات (نموذج عام) وطرف تأريض الخزان.', 'On the side wall: the rating plate (a generic one) and the tank earthing terminal.') },
  ],
};

export const CABLE_TOUR: Tour = {
  stops: [
    { id: 'whole', part: 'sheath', explode: 0, cam: { dir: [0.5, 0.45, 0.74], d: 6.2, at: [0.1, 0.36, 0] },
      caption: T('كابل 13.8 kV ثلاثي القلوب، ألمنيوم 300 mm²، مقشور على درجات حتى ترى طبقاته من الخارج إلى الداخل.', 'A three-core 13.8 kV cable, 300 mm² aluminium, stripped in steps so you can see its layers from the outside in.') },
    { id: 'end', part: 'conductor', explode: 0, cam: { dir: [-0.85, 0.3, 0.45], d: 1.9, at: [-2.3, 0.41, 0] },
      caption: T('الطرف المقطوع: ثلاثة قلوب، في كلٍّ منها موصل ألمنيوم مضغوط داخل عازل XLPE، وبينها الحشو.', 'The cut end: three cores, each an aluminium conductor compacted inside XLPE insulation, with fillers between them.') },
    { id: 'screen', part: 'screen', explode: 0.6, cam: { dir: [0.3, 0.48, 0.83], d: 2.7, at: [0.6, 0.41, 0] },
      caption: T('حول كل قلب شاشة معدنية من أسلاك النحاس؛ تُؤرَّض عند طرفي الكابل، فتحمل تيار العطل الأرضي عائدًا.', 'Around each core is a metallic screen of copper wires; it is earthed at both ends of the cable and carries the earth-fault current back.') },
    { id: 'xlpe', part: 'xlpe', explode: 1, cam: { dir: [0.3, 0.48, 0.83], d: 2.4, at: [1.5, 0.41, 0] },
      caption: T('العازل XLPE بين شاشتين شبه موصلتين، واحدة فوق الموصل وأخرى فوق العازل، فيتوزّع المجال الكهربائي بانتظام.', 'The XLPE insulation lies between two semiconductive screens, one over the conductor and one over the insulation, so the electric field is even.') },
    { id: 'top', part: 'conductor', explode: 0, cam: { dir: [0.02, 0.96, 0.28], d: 6.4, at: [0, 0.41, 0] },
      caption: T('من أعلى: الدرجات بأطوالها. الكابل ميت فقط بعد عزله من كل طرف، والتحقّق من غياب الجهد، وتأريضه عند كل طرف.', 'From above: the steps and their lengths. A cable is dead only once it is isolated at every end, proved dead and earthed at every end.') },
  ],
};

export const SUB_TOUR: Tour = {
  stops: [
    { id: 'whole', part: 'enclosure', doors: false, cam: { dir: [0.3, 0.3, 0.9], d: 7.6, at: [0.12, 1.0, 0.1] },
      caption: T('محطة توزيع مدمجة على قاعدة خرسانية: ثلاث حجرات، لكلٍّ منها أبوابها المقفلة.', 'A package substation on a concrete plinth: three compartments, each behind its own locked doors.') },
    { id: 'mv', part: 'rmu', doors: true, cam: { dir: [0.1, 0.22, 0.97], d: 3.3, at: [-1.02, 0.95, 0.15] },
      caption: T('حجرة الجهد المتوسط: وحدة الحلقة الرئيسية تصل كابلي الحلقة، وقاطعها يغذّي المحوّل. الأبواب المفتوحة هنا منظر تعليمي.', 'The MV compartment: the ring main unit joins the two ring cables, and its breaker feeds the transformer. The open doors are a teaching view.') },
    { id: 'tx', part: 'transformer', doors: true, cam: { dir: [0.04, 0.3, 0.95], d: 4.0, at: [0.15, 1.05, 0] },
      caption: T('حجرة المحوّل: يخفض الجهد من 13.8 kV إلى 400 V، وفتحات التهوية في الأبواب تُخرج حرارته.', 'The transformer compartment: it steps 13.8 kV down to 400 V, and the louvres in the doors let its heat out.') },
    { id: 'lv', part: 'lvIncomer', doors: true, cam: { dir: [-0.12, 0.2, 0.97], d: 3.4, at: [1.17, 1.25, -0.3] },
      caption: T('حجرة الجهد المنخفض: القاطع الرئيسي، ثم قواطع المغذّيات التي تخرج كابلاتها تحت الشوارع. هذه اللوحة قد تُغذّى من مصدر آخر.', 'The LV compartment: the main breaker, then the feeder breakers whose cables run under the streets. This board can be fed from another source.') },
    { id: 'earth', part: 'earthing', doors: false, cam: { dir: [0.45, 0.4, 0.8], d: 3.6, at: [1.5, 0.4, 0.5] },
      caption: T('كل جزء معدني موصول بمجمّع التأريض الرئيسي، والمجمّع موصول بقضبان تأريض في الأرض.', 'Every metal part is bonded to the main earth bar, and the bar is connected to earth rods in the ground.') },
  ],
};
