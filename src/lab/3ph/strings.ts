import type { Text, QuizItem } from '../kit/teach';

/** Three-phase lab text (docs/labs/3ph.md; terms docs/terms.md). Western digits, Latin units. */
const T = (ar: string, en: string): Text => ({ ar, en });

export const S = {
  title: T('الأنظمة ثلاثية الأطوار', 'Three-phase systems'),
  scrL: T('الشاشة', 'Screen'),
  scr: [T('النجمة والمثلث', 'Star and delta'), T('تيار التعادل', 'Neutral current'), T('القدرة', 'Power')],
  intro1: T('«شبكتك»: جهة الجهد المنخفض لمحوّل 1000 kVA، 400/230 V، بالتسلسل ABC. لكل طور حمل 16 + j12 Ω. بدّل بين النجمة (Y) والمثلث (Δ) وراقب الجهود والتيارات.', '«Your grid»: the LV side of a 1000 kVA transformer, 400/230 V, sequence ABC. Each phase carries 16 + j12 Ω. Switch between star (Y) and delta (Δ) and watch the voltages and currents.'),
  conn: { Y: T('نجمة Y', 'Star Y'), D: T('مثلث Δ', 'Delta Δ') }, connL: T('التوصيل', 'Connection'),
  seqL: T('تسلسل الأطوار', 'Phase sequence'),
  vPh: T('جهد الطور', 'Phase voltage'), vLL: T('جهد الخط', 'Line voltage'), iPh: T('تيار الطور (الفرع)', 'Phase (branch) current'), iL: T('تيار الخط', 'Line current'),
  shift: T('زاوية Vab بالنسبة إلى Va', 'Angle of Vab from Va'),
  pTot: T('القدرة الفعّالة الكلية', 'Total active power'),
  diag: T('مخطط المتّجهات', 'Phasor diagram'),
  c1: T('في النجمة جهد الطور 230 V. كم جهد الخط؟', 'In star the phase voltage is 230 V. What is the line voltage?'),
  c1o: [T('230 V، مثل جهد الطور', '230 V, same as phase'), T('400 V', '400 V'), T('690 V (3 مرات)', '690 V (3 times)')],
  c1w: { a: T('جهد الخط بين خطّين، وهو الفرق الطوري بين جهدي طورين، فليس مساويًا لجهد الطور.', 'The line voltage is between two lines, the phasor difference of two phase voltages, so it is not equal to the phase voltage.'), c: T('العامل √3 لا 3: الفرق بين متّجهين بينهما 120°.', 'The factor is √3, not 3: the difference of two phasors 120° apart.') },
  c1s: T('Vab = Va − Vb = √3 · 230.9 V ∠+30° = 400 V.', 'Vab = Va − Vb = √3 · 230.9 V ∠+30° = 400 V.'),
  c2: T('في المثلث تيار كل فرع 20 A. احسب تيار الخط بالـ A.', 'In delta each branch carries 20 A. Compute the line current in A.'),
  w04: T('في المثلث تيار الخط فرق تيارَي فرعين، لا تيار فرع واحد.', 'In delta the line current is the difference of two branch currents, not one branch current.'),
  w05: T('قسمت على √3؛ في المثلث تيار الخط أكبر من تيار الفرع.', 'You divided by √3; in delta the line current is larger than the branch current.'),
  w3x: T('العامل √3 لا 3.', 'The factor is √3, not 3.'),
  c3: T('في النجمة على 400 V، حمل كل طور 16 + j12 Ω (|Z| = 20 Ω). احسب تيار الخط بالـ A.', 'In star on 400 V, each phase load is 16 + j12 Ω (|Z| = 20 Ω). Compute the line current in A.'),
  c3w: T('طبّقت جهد الخط على ممانعة الطور؛ في النجمة يقع على كل ممانعة جهد الطور 230.9 V.', 'You applied the line voltage to the phase impedance; in star each impedance sees the phase voltage, 230.9 V.'),
  c3d: T('هذا تيار خط المثلث، لا النجمة.', 'That is the delta line current, not star.'),
  intro2: T('حمل نجمي بأربعة أسلاك على 230 V، وكل طور يحمل حملًا مقاوميًا مختلفًا. حرّك التيارات. تيار التعادل هو الضلع الذي يُغلق مضلّع المتّجهات.', 'A four-wire star load on 230 V, each phase with a different resistive load. Move the currents. The neutral current is the side that closes the phasor polygon.'),
  iN: T('تيار التعادل', 'Neutral current'), arith: T('المجموع الحسابي (خطأ)', 'Arithmetic sum (wrong)'),
  c4: T('الأطوار الثلاثة متوازنة، 100 A لكل طور. كم تيار التعادل؟', 'All three phases are balanced, 100 A each. What is the neutral current?'),
  c4o: [T('0 A', '0 A'), T('100 A', '100 A'), T('300 A', '300 A')],
  c4w: { b: T('ثلاثة متّجهات متساوية بينها 120° مجموعها صفر.', 'Three equal phasors 120° apart sum to zero.'), c: T('هذا المجموع الحسابي؛ التيارات تُجمع كمتّجهات.', 'That is the arithmetic sum; currents add as phasors.') },
  c4s: T('Ia + Ib + Ic = 100∠0° + 100∠−120° + 100∠+120° = 0.', 'Ia + Ib + Ic = 100∠0° + 100∠−120° + 100∠+120° = 0.'),
  c5: T('Ia = 100 A و Ib = 80 A و Ic = 60 A، كلها مقاومية. احسب |In| بالـ A.', 'Ia = 100 A, Ib = 80 A, Ic = 60 A, all resistive. Compute |In| in A.'),
  w01: T('جمعت المقادير حسابيًا؛ اجمع المتّجهات.', 'You added magnitudes; add the phasors.'),
  w02: T('الفرق بين الأكبر والأصغر ليس تيار التعادل؛ الطور الثالث يغيّر الاتجاه.', 'Largest minus smallest is not the neutral current; the third phase changes the direction.'),
  w03: T('التعادل لا يكون صفرًا إلا إذا توازنت الأطوار.', 'The neutral is zero only when the phases are balanced.'),
  c5s: T('حقيقي: 100 − 0.5·80 − 0.5·60 = 30؛ تخيّلي: −0.866·80 + 0.866·60 = −17.32؛ |In| = √(30² + 17.32²) = 34.64 A.', 'Real: 100 − 0.5·80 − 0.5·60 = 30; imaginary: −0.866·80 + 0.866·60 = −17.32; |In| = √(30² + 17.32²) = 34.64 A.'),
  intro3: T('القدرة في كل طور تنبض بضعف التردد. اختر حملًا متوازنًا أو غير متوازن وراقب مجموع القدرات اللحظية.', 'Power in each phase pulses at twice the frequency. Choose a balanced or an unbalanced load and watch the sum of the instantaneous powers.'),
  bal: { b: T('متوازن 100/100/100 A', 'Balanced 100/100/100 A'), u: T('غير متوازن 100/80/60 A', 'Unbalanced 100/80/60 A') }, loadL: T('الحمل', 'Load'),
  pf: T('معامل القدرة (متأخر)', 'Power factor (lagging)'),
  xDeg: T('الزاوية خلال الدورة (°)', 'Angle in the cycle (°)'), yKW: T('القدرة اللحظية (kW)', 'Instantaneous power (kW)'),
  plotP: T('القدرة اللحظية لكل طور ومجموعها', 'Instantaneous power per phase and total'),
  sum: T('المجموع', 'Total'), pa: T('الطور A', 'Phase A'), pb: T('الطور B', 'Phase B'), pc: T('الطور C', 'Phase C'),
  sumP: T('مجموع الأطوار Σ U·I·cosφ', 'Sum of phases Σ U·I·cosφ'), short: T('الاختصار √3·U·I·cosφ (للمتوازن فقط)', 'Shortcut √3·U·I·cosφ (balanced only)'),
  c6: T('حمل متوازن. كيف تتغيّر القدرة اللحظية الكلية خلال الدورة؟', 'A balanced load. How does the total instantaneous power vary over a cycle?'),
  c6o: [T('ثابتة', 'Constant'), T('تنبض بضعف التردد مثل الطور الواحد', 'Pulses at twice the frequency, like one phase'), T('متوسطها صفر', 'Averages to zero')],
  c6w: { b: T('نبضات الأطوار الثلاثة مزاحة 120° فيُلغي بعضها بعضًا.', 'The three phase pulsations are shifted by 120° and cancel.'), c: T('متوسط القدرة الفعّالة P، لا صفر.', 'The average is the active power P, not zero.') },
  c6s: T('p(t) = 3·U·I·cosφ = P في كل لحظة؛ لذلك يكون عزم المحرّك ثلاثي الأطوار منتظمًا.', 'p(t) = 3·U·I·cosφ = P at every instant; that is why a three-phase motor has a steady torque.'),
  c7: T('الحمل النجمي في الشاشة 1 (400 V، 16 + j12 Ω). احسب القدرة الفعّالة الكلية بالـ W.', 'The star load of screen 1 (400 V, 16 + j12 Ω). Compute the total active power in W.'),
  w06: T('هذه القدرة الظاهرية S؛ اضرب في معامل القدرة 0.8.', 'That is the apparent power S; multiply by the power factor 0.8.'),
  w07: T('هذه قدرة طور واحد؛ اضرب في 3.', 'That is one phase; multiply by 3.'),
  w19: T('هذه قدرة المثلث بالممانعة نفسها.', 'That is the delta power with the same impedance.'),
  c7s: T('P = 3 · 11.547² · 16 = 6400 W (= √3 · 400 · 11.547 · 0.8).', 'P = 3 · 11.547² · 16 = 6400 W (= √3 · 400 · 11.547 · 0.8).'),
  idea: T('الفكرة', 'The idea'),
  u: [
    T('ثلاثة جهود متساوية، بين كل واحد والذي يليه 120°. في التسلسل ABC يتأخر B عن A، ويتأخر C عن B.', 'Three equal voltages, each 120° from the next. In sequence ABC, B lags A and C lags B.'),
    T('الجهد بين خطّين هو الفرق الطوري بين جهدي طورين، فطوله √3 مرة جهد الطور ويسبق جهد الطور الأول بـ 30°. في النجمة تيار الخط هو تيار الطور، وفي المثلث جهد الطور هو جهد الخط وتيار الخط √3 مرة تيار الفرع.', 'The voltage between two lines is the phasor difference of two phase voltages, so it is √3 times the phase voltage and leads the first phase voltage by 30°. In star the line current is the phase current; in delta the phase voltage is the line voltage and the line current is √3 times the branch current.'),
    T('تيار التعادل هو مجموع تيارات الأطوار الثلاثة كمتّجهات. في الحمل المتوازن يُلغي بعضها بعضًا فيكون صفرًا؛ وفي الحمل غير المتوازن يبقى فرق، وهو أصغر بكثير من المجموع الحسابي.', 'The neutral current is the phasor sum of the three phase currents. In a balanced load they cancel to zero; in an unbalanced load a difference remains, much smaller than the arithmetic sum.'),
    T('القدرة الكلية مجموع قدرات الأطوار. في الحمل المتوازن تساوي √3·U·I·cosφ، والقدرة اللحظية الكلية ثابتة لا تنبض (لذلك تدور المحرّكات ثلاثية الأطوار بعزم منتظم). في الحمل غير المتوازن نجمع الأطوار واحدًا واحدًا.', 'Total power is the sum of the phase powers. For a balanced load it equals √3·U·I·cosφ, and the total instantaneous power is constant (which is why three-phase motors run with a steady torque). For an unbalanced load, add the phases one by one.'),
  ],
  fL: [T('جهد الخط في النجمة', 'Line voltage in star'), T('تيار التعادل', 'Neutral current'), T('القدرة الكلية لحمل متوازن', 'Total power of a balanced load')],
  c8: T('حمل مثلثي متوازن، 30 Ω لكل فرع. ما ممانعة النجمة المكافئة لكل طور بالـ Ω؟', 'A balanced delta load, 30 Ω per branch. What is the equivalent star impedance per phase in Ω?'),
  w08: T('القسمة على √3 للجهد لا للممانعة؛ Z_Y = Z_Δ/3.', 'Dividing by √3 applies to voltage, not impedance; Z_Y = Z_Δ/3.'),
  w90: T('العكس: النجمة المكافئة أصغر.', 'The other way round: the equivalent star is smaller.'),
  c8s: T('Za = Zab·Zca/(Zab + Zbc + Zca) = 30·30/90 = 10 Ω.', 'Za = Zab·Zca/(Zab + Zbc + Zca) = 30·30/90 = 10 Ω.'),
  q1: (a: number, b: number, c: number) => T(`حمل نجمي مقاومي على 400/230 V بالتسلسل ABC: Ia = ${a} A و Ib = ${b} A و Ic = ${c} A. احسب |In| بالـ A.`, `Resistive star load on 400/230 V, ABC: Ia = ${a} A, Ib = ${b} A, Ic = ${c} A. Compute |In| in A.`),
  q3: (u: number, z: number) => T(`حمل مثلثي متوازن على جهد خط ${u} V، و|Z| لكل فرع ${z} Ω. احسب تيار الخط بالـ A.`, `Balanced delta load on ${u} V line voltage, |Z| = ${z} Ω per branch. Compute the line current in A.`),
  newQ: T('سؤال جديد', 'New question'),
  adv: {
    seq: T('المركّبات المتماثلة: أي ثلاثة متّجهات = مجموعة صفرية (I0) + موجبة (I1) + سالبة (I2). In = 3·I0. للحالة 100/80/60 A: I1 = 80 A و I2 = 11.55 A، وعدم التوازن |I2|/|I1| = 14.43 %.', 'Symmetrical components: any three phasors = zero (I0) + positive (I1) + negative (I2) sequence sets. In = 3·I0. For 100/80/60 A: I1 = 80 A, I2 = 11.55 A, unbalance |I2|/|I1| = 14.43 %.'),
    limit: T('حدود عدم التوازن في كود الشبكة هي لجهد التتابع السالب: 1 % على الجهد المتوسط و 2 % على المنخفض. الرقم أعلاه لتيار، فلا يُقارن بها مباشرة.', 'The Grid Code unbalance limits are for negative-sequence voltage: 1 % at MV and 2 % at LV. The figure above is for current, so it is not compared with them directly.'),
    acb: T('التسلسل ACB: |In| نفسه للأحمال المقاومية، والزوايا معكوسة؛ والمحرّك يدور في الاتجاه المعاكس، وإزاحة Dyn11 تصبح −30°.', 'Sequence ACB: the same |In| for resistive loads, mirrored angles; a motor turns the other way, and the Dyn11 shift becomes −30°.'),
    harm: T('التوافقيات الثلاثية (الثالثة والتاسعة …) متطابقة الطور في الأطوار الثلاثة، فتُجمع في التعادل بدل أن تُلغى.', 'Triplen harmonics (3rd, 9th …) are in phase in all three phases, so they add in the neutral instead of cancelling.'),
    volt: T('13.8 kV من السلسلة II في IEC 60038؛ والجهد المنخفض 230/400 V في المناطق الجديدة، و 220/380 V في القديمة.', '13.8 kV is IEC 60038 Series II; LV is 230/400 V in new areas and 220/380 V in older ones.'),
  },
  grid: {
    g1: T('اللعبة تحلّ شبكة 13.8 kV متوازنة لكل طور إلا عند الأعطال الأرضية. عطل طور–أرض أشدّ حالات عدم التوازن: البذرة 28 (عادي)، 3I₀ = 843 A.', 'The game solves the 13.8 kV network balanced per phase except for earth faults. A phase-to-earth fault is the strongest unbalance: seed 28 (normal), 3I₀ = 843 A.'),
    note: T('ملاحظة صادقة: اللعبة لا تمثّل أحمال الجهد المنخفض طورًا طورًا؛ عدم توازن الجهد المنخفض في هذا المختبر فقط.', 'Honest note: the game does not model LV loads phase by phase; LV unbalance is in this lab only.'),
    open: T('افتح في اللعبة', 'Open in the game'),
  },
} as const;

const mcq = (id: string, stem: Text, enStem: string, opts: Text[], answer: number, wrong: Record<string, Text>, solution: Text): QuizItem =>
  ({ id, stem, enStem, options: opts.map((text, i) => ({ id: 'abc'[i]!, text })), answer: 'abc'[answer]!, wrong, solution });

export const C1 = mcq('c1', S.c1, S.c1.en, [...S.c1o], 1, { a: S.c1w.a, c: S.c1w.c }, S.c1s);
export const C4 = mcq('c4', S.c4, S.c4.en, [...S.c4o], 0, { b: S.c4w.b, c: S.c4w.c }, S.c4s);
export const C6 = mcq('c6', S.c6, S.c6.en, [...S.c6o], 0, { b: S.c6w.b, c: S.c6w.c }, S.c6s);
export const Q2 = mcq('q2', T('حمل غير متوازن على 400/230 V بمعامل قدرة 1: Ia = 100 A و Ib = 80 A و Ic = 60 A. قاس فنّي تيار الطور A وحده وحسب P = √3 × 400 × 100 = 69.3 kW. ما القدرة الفعلية؟', 'Unbalanced load on 400/230 V at unity power factor: Ia 100 A, Ib 80 A, Ic 60 A. A technician measured phase A only and computed P = √3 × 400 × 100 = 69.3 kW. What is the real power?'),
  'Unbalanced 100/80/60 A at 400/230 V, PF 1. Real power?',
  [T('69.3 kW', '69.3 kW'), T('55.4 kW', '55.4 kW'), T('166 kW', '166 kW')], 1,
  { a: T('قياس طور واحد لا يمثّل حملًا غير متوازن.', 'One phase does not represent an unbalanced load.'), c: T('√3·U·I مع مجموع التيارات يضاعف الحساب ثلاث مرات تقريبًا.', '√3·U·I with the sum of currents counts it about three times.') },
  T('P = 230.9 × (100 + 80 + 60) = 55.4 kW. اجمع الأطوار واحدًا واحدًا.', 'P = 230.9 × (100 + 80 + 60) = 55.4 kW. Add the phases one by one.'));
