// The edit: what is on screen when. Times in seconds. Captions: one idea each; ‹…› keeps an LTR run (value + unit)
// whole and in order; *…* is amber. Shot frames come from build/shots/<id>/ (meta.json: frames, taps, marks, notes).
window.buildEDL = (S) => {
  const sec = (shot, mark) => (S[shot]?.marks?.[mark] ?? 0) / 30;           // seconds into a shot
  const len = (shot) => (S[shot]?.frames ?? 30) / 30;                        // shot length, s
  const E = { clips: [], caps: [], kicks: [], cards: [] };
  const cap = (t0, t1, text) => E.caps.push({ t0, t1, text });
  const clip = (c) => { E.clips.push(c); return c.t0 + c.dur; };
  E.hook = { t1: 10, l1t: 4.3, l1: 'عطلٌ في كابلٍ تحت الشارع… والحيّ كلّه في الظلام.', l2t: 6.6, l2: 'من يُعيد الكهرباء؟ وكيف… بأمان؟' };
  E.brand = { t0: 9.6, t1: 16.0, promise: 'حيٌّ كامل على شبكة ‹13.8 kV›: شغّله، وافهمه، وأصلح أعطاله.' };

  // ---- 0 · the district map home
  let t = clip({ shot: 'home', t0: 15.8, dur: 9.2, from: 0, winIn: true, winOut: true, cam: [[0, 640, 360, 1], [1.2, 640, 360, 1], [8.5, 835, 470, 1.38]] });
  E.kicks.push({ t0: 16.2, t1: t - 0.2, text: 'تيّار' });
  cap(16.4, 20.4, 'خريطة الحيّ هي البيت.');
  cap(20.5, t - 0.2, 'وكل مكانٍ فيها *درسٌ* تدخله.');

  // ---- 1 · control room: lesson 1 in the 3D city, then the shift report and «لماذا؟»
  E.cards.push({ t0: t, t1: t + 2.2, num: '01', title: 'غرفة التحكم', sub: 'أنت مهندس التحكم المناوب.' });
  const L0 = t + 2.2, Ld = len('lesson');
  const m = (k) => L0 + sec('lesson', k);
  clip({ shot: 'lesson', t0: L0, dur: Ld, from: 0, winIn: true, cam: [
    [0, 640, 360, 1], [sec('lesson', 'read') - 0.3, 640, 360, 1], [sec('lesson', 'read') + 0.6, 840, 400, 1.22], [sec('lesson', 'near') - 0.4, 840, 400, 1.22],
    [sec('lesson', 'near') + 0.5, 640, 380, 1.08], [sec('lesson', 'end') - 0.2, 640, 380, 1.08], [Ld, 800, 399, 1.12]] });
  const lk0 = L0;
  cap(L0 + 0.3, m('read') - 0.3, 'انقطعت الكهرباء عن *265* منزلًا.');
  cap(m('read') - 0.2, m('bracket') - 0.3, '*حدِّد* مكان العطل: اقرأ المؤشرات.');
  cap(m('bracket') - 0.2, m('near') - 0.4, 'الأعلام تحصر العطل بين وحدتين.');
  cap(m('near') - 0.3, m('cb') - 0.5, '*اعزل* الكابل المعطوب: افتح طرفيه.');
  cap(m('cb') - 0.4, m('nop') - 0.5, '*أعِد* التغذية: أغلق القاطع في المحطة…');
  cap(m('nop') - 0.4, m('nop') + 1.5, '…ثم نقطة الفتح من الطرف الآخر.');
  cap(m('nop') + 1.6, L0 + Ld - 0.1, 'عادت الكهرباء إلى *كل* المنازل.');
  t = L0 + Ld;
  const R1 = sec('result', 'lab') - 0.06;
  t = clip({ shot: 'result', t0: t, dur: R1, from: 0, xf: 0.6, cam: [[0, 640, 330, 1.05], [2.2, 640, 330, 1.05], [3.8, 660, 400, 1.38], [R1, 680, 410, 1.42]] });
  cap(t - R1 + 0.2, t - R1 + sec('result', 'why') + 0.6, 'في تقرير المناوبة: نجومك وأرقامك.');
  cap(t - R1 + sec('result', 'why') + 0.7, t - 0.05, 'ولكل ما حدث زرّ: *لماذا؟*');
  const R2 = len('result') - sec('result', 'lab');
  const c = S.result?.notes?.card || { x: 220, y: 200, w: 840, h: 307 };
  t = clip({ shot: 'result', t0: t, dur: R2, from: 'lab', xf: 0.35, winOut: true, cam: [[0, 640, 360, 1.0], [0.6, 640, 360, 1.0], [2.2, c.x + c.w / 2, c.y + c.h / 2, 1.3], [R2, c.x + c.w / 2, c.y + c.h / 2, 1.36]] });
  cap(t - R2 + 0.1, t - 0.2, 'فيفتح المختبر… *بأرقام مناوبتك*.');
  E.kicks.push({ t0: lk0 + 0.2, t1: t - 0.2, text: 'غرفة التحكم' });

  // ---- 2 · the labs
  E.cards.push({ t0: t, t1: t + 2.2, num: '02', title: 'المختبر', sub: 'تجارب تشرح ما يحدث في الشبكة.' });
  t += 2.2; const lab0 = t;
  t = clip({ shot: 'labcat', t0: t, dur: len('labcat'), from: 0, winIn: true, cam: [[0, 640, 360, 1.0], [len('labcat'), 640, 360, 1.1]] });
  cap(lab0 + 0.3, t - 0.1, '*11* مختبرًا… بأرقام شبكتك نفسها.');
  const T0 = 1.2, Td = len('tprot') - T0, tp = t - T0;
  t = clip({ shot: 'tprot', t0: t, dur: Td, from: 36, xf: 0.5, cam: [[0, 640, 380, 1.14], [Td, 640, 380, 1.2]] });
  cap(tp + T0 + 0.1, tp + sec('tprot', 'r1') - 0.1, '*توقّع أولًا*… ثم انظر.');
  cap(tp + sec('tprot', 'r1'), tp + sec('tprot', 'r2') - 0.1, 'كل *«لكن…»* يكشف ما ينكسر،');
  cap(tp + sec('tprot', 'r2'), tp + sec('tprot', 'r3') - 0.1, 'وكل *«فتضيف…»* جزءٌ يصلحه.');
  cap(tp + sec('tprot', 'r3'), t - 0.1, 'هكذا تُبنى حماية المحوّل، خطوةً خطوة.');
  const ts = t, sm = sec('tsim', 'sim');
  t = clip({ shot: 'tsim', t0: t, dur: len('tsim'), from: 0, xf: 0.5, cam: [[0, 640, 560, 1.22], [sm - 1.3, 640, 560, 1.22], [sm + 0.3, 640, 400, 1.0], [len('tsim'), 640, 410, 1.04]] });
  cap(ts + 0.2, ts + sec('tsim', 'c2') + 0.4, 'احسب بيدك أولًا…');
  cap(ts + sec('tsim', 'c2') + 0.5, ts + sec('tsim', 'f40') - 0.3, '…فيُفتح المحاكي: *المنحنى* يجيب.');
  cap(ts + sec('tsim', 'f40') - 0.2, t - 0.1, 'غيِّر المصهر… وانظر ما يتغيّر.');
  const ep = S.earth?.notes?.plot || { x: 220, y: 300, w: 840, h: 398 }, te = t;
  t = clip({ shot: 'earth', t0: t, dur: len('earth'), from: 0, xf: 0.5, winOut: true, cam: [[0, 640, 440, 1.1], [len('earth'), 640, 450, 1.16]] });
  cap(te + 0.2, t - 0.2, 'والتأريض، والقصر، والكابلات… *كلها هنا*.');
  E.kicks.push({ t0: lab0 + 0.2, t1: t - 0.2, text: 'المختبر' });
  void ep;

  // ---- 3 · the 3D gallery
  E.cards.push({ t0: t, t1: t + 2.2, num: '03', title: 'المعرض', sub: 'المعدّات من الداخل، ثلاثية الأبعاد.' });
  t += 2.2; const gal0 = t;
  const G = [
    ['g_rmu', 'وحدة الحلقة الرئيسية… *بمقطعٍ* يكشف داخلها.'],
    ['g_tx', 'محوّل التوزيع: القلب والملفّات والزيت.'],
    ['g_cable', 'كابل ‹13.8 kV›… *طبقةً بعد طبقة*.'],
    ['g_sub', 'محطة التوزيع المدمجة: افتح أبوابها.'],
  ];
  G.forEach(([id, text], i) => {
    const st = S[id]?.notes?.stage || { x: 520, y: 150, w: 690, h: 431 };
    const z = Math.min(1.75, 0.94 * 1280 / st.w), cx = st.x + st.w / 2, cy = st.y + st.h / 2, d = len(id);
    const t0 = t;
    t = clip({ shot: id, t0: t, dur: d, from: 0, xf: 0.6, winIn: i === 0, winOut: i === G.length - 1, cam: [[0, cx, cy, z * 0.96], [d, cx, cy, z * 1.02]] });
    cap(t0 + (i === 0 ? 0.3 : 0.15), t - 0.1, text);
  });
  E.kicks.push({ t0: gal0 + 0.2, t1: t - 0.2, text: 'المعرض' });

  // ---- 4 · field procedures
  E.cards.push({ t0: t, t1: t + 2.2, num: '04', title: 'الميدان', sub: 'إجراءات العزل وقواعد السلامة.' });
  t += 2.2; const f0 = t, fd = len('field'), fm = (k) => f0 + sec('field', k);
  const fb = S.field?.notes?.fb || { x: 513, y: 700, w: 687, h: 130 };
  t = clip({ shot: 'field', t0: t, dur: fd, from: 0, winIn: true, winOut: true, cam: [[0, 640, 360, 1.0], [sec('field', 'earth') + 0.9, 640, 360, 1.0], [sec('field', 'earth') + 1.8, 640, Math.min(fb.y + fb.h / 2 - 120, 540), 1.12], [sec('field', 'open') - 0.2, 640, Math.min(fb.y + fb.h / 2 - 120, 540), 1.12], [sec('field', 'open') + 0.8, 640, 380, 1.0], [sec('field', 'B') + 1.5, 640, 400, 1.0], [fd, 640, 460, 1.02]] });
  cap(f0 + 0.3, fm('earth') + 0.9, 'نفِّذ العزل بنفسك، خطوةً خطوة.');
  cap(fm('earth') + 1.0, fm('open') - 0.1, 'خطوة خاطئة؟ *القفل يرفضها*… ويشرح السبب.');
  cap(fm('open'), t - 0.1, 'افصل، واقفل، وعلّق البطاقة… بالترتيب.');
  E.kicks.push({ t0: f0 + 0.2, t1: t - 0.2, text: 'الميدان' });

  // ---- close
  E.close = { t0: t + 0.1, chips: ['مجاني', 'بالعربية', 'يعمل بلا إنترنت', 'ويب وأندرويد'] };
  E.dur = E.close.t0 + 12.5;
  return E;
};
