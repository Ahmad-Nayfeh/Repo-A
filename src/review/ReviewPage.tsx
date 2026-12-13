import { useEffect, useRef, useState } from 'preact/hooks';
import { lang, t, digits, store } from '../i18n/i18n';
import { PageHead } from '../ui/PageHead';
import { Challenge, bidi, tx, type Text } from '../lab/kit/teach';
import { getEvidence, itemSeed, markKnown } from '../lab/kit/evidence';
import { PLACES, type PlaceId } from '../map/places';
import { PLACE_TEXT } from '../map/strings';
import { unitLabs, UNITS } from '../path/path';
import { livePathCtx } from '../path/live';
import { P as PS } from '../path/strings';
import { planReview, planSkip, candidates, skipPassed, daysUntil, minutesFor, DAY_MS, type Pick } from './schedule';
import { liveReviewCtx } from './live';
import { loadMaker, type RItem } from './items';
import { R, SKILL } from './strings';
import './review.css';

/**
 * #/recall — today's mixed review (spaced and interleaved, D-067) and #/recall?skip=<place> — a place's skip test.
 * Items are the labs' own seeded «تحقّق» generators, answered with the lab kit's Challenge (wrong-answer map, worked
 * solution only after the first attempt); first attempts go through recordEvidence, so the skills update as in the lab.
 * One item at a time: later items are not even rendered before their turn.
 */
const fill = (s: Text, p: Record<string, string | number> = {}) => {
  let r = tx(s);
  for (const [k, v] of Object.entries(p)) r = r.split(`{${k}}`).join(String(v));
  return r;
};
const labName = (l: string) => t(`lab_${l}`);
const skillText = (s: string) => { const x = SKILL[s]; return x ? tx(x) : s; };

function dateIn(days: number, now: number): string {
  if (days <= 1) return tx(R.tomorrow);
  const loc = `${lang.value === 'ar' ? 'ar' : 'en-GB'}-u-nu-${digits.value === 'arab' ? 'arab' : 'latn'}-ca-gregory`;
  return new Date(now + days * DAY_MS).toLocaleDateString(loc, { weekday: 'long', day: 'numeric', month: 'long' });
}

/** One review item: loads its generator, then the kit's Challenge; reports whether the first attempt was right. */
function Item({ p, n, of, mode, onNext }: { p: Pick; n: number; of: number; mode: 'review' | 'skip'; onNext: (firstOk: boolean) => void }) {
  void lang.value;
  const [make, setMake] = useState<((seed: number) => RItem) | null>(null);
  const [err, setErr] = useState(false);
  const [tried, setTried] = useState(false);
  const tries = useRef(0);
  const ok1 = useRef(false);
  const head = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    let alive = true;
    loadMaker(p.gen).then((m) => { if (alive) setMake(() => m); }, () => { if (alive) setErr(true); });
    return () => { alive = false; };
  }, [p.gen]);
  useEffect(() => { head.current?.focus(); }, []);
  const q = make ? make(p.seed) : null;
  // test seam, developer flag only (never in a release check): the key of the item on screen, for e2e runs that must
  // answer right on the first attempt. It is not in the page and not read by any screen.
  if (store.get('gs.dev.labs') === '1') (window as unknown as { __recall?: unknown }).__recall = q ? { answer: q.answer, unit: q.unit, skill: q.skill, seed: p.seed } : null;
  const last = n === of;
  return (
    <section class="card rv-item" aria-labelledby="rv-q-h" data-lab={p.lab} data-seed={p.seed} data-test="rv-item">
      <h2 id="rv-q-h" tabIndex={-1} ref={head}>{fill(R.prog, { n, of })}</h2>
      <p class="rv-src"><span class="k-chip rv-lab" data-test="rv-lab">{bidi(fill(R.from, { lab: labName(p.lab) }))}</span>
        {mode === 'review' && !p.due && <small class="muted"> {tx(R.extra)}</small>}</p>
      {err && <p class="k-fb no" role="alert">{tx(R.loadErr)}</p>}
      {!q && !err && <p class="muted">{t('loading')}</p>}
      {q && (
        <Challenge key={p.seed}
          prompt={<>{q.notes?.map((h, i) => <p key={i} class="k-note">{bidi(tx(h))}</p>)}<p>{bidi(tx(q.prompt))}</p></>}
          enStem={q.prompt.en} answer={q.answer} unit={q.unit} tol={q.tol} absTol={q.absTol} wrongMap={q.wrong}
          skill={q.skill} item={`${mode}.${p.gen}:${p.seed}`} test="rv-answer"
          solution={<p class="k-ltr">{q.solution}</p>}
          onTry={() => { tries.current += 1; setTried(true); }}
          onSolved={() => { if (tries.current === 1) ok1.current = true; }} />
      )}
      {tried && <div class="rv-next"><button class="primary" data-test="rv-next" onClick={() => onNext(ok1.current)}>{tx(last ? R.finish : R.next)}</button></div>}
    </section>
  );
}

/**
 * What a skip test covers: a map place (`skip=<place>`, D-067), one lab of the path (`skip=lab:<id>`) or a unit's check
 * (`skip=unit:<n>`, its open labs; D-095).
 */
function skipTarget(id: string | null): { id: string; labs: string[]; title: string; back: string } | null {
  if (!id) return null;
  const pl = PLACES.find((x) => x.id === id && x.measure === 'skills');
  if (pl) return { id: pl.id, labs: pl.labs, title: fill(R.skipTitle, { p: tx(PLACE_TEXT[pl.id as PlaceId].name) }), back: '#/explore' };
  const lab = /^lab:([a-z0-9]+)$/.exec(id);
  if (lab) return { id, labs: [lab[1]!], title: fill(R.skipTitle, { p: t(`lab_${lab[1]}`) }), back: '#/' };
  const unit = /^unit:(\d+)$/.exec(id);
  const u = unit ? UNITS.find((x) => x.n === Number(unit[1])) : undefined;
  if (u) { const nm = PS.units[u.id]!; return { id, labs: unitLabs(livePathCtx(), u.n), title: fill(PS.skipUnit, { p: tx(nm) }), back: '#/' }; }
  return null;
}

export function ReviewPage({ q, go: _go }: { q: URLSearchParams; go: (h: string) => void }) {
  void lang.value;
  const skipId = q.get('skip');
  const place = skipTarget(skipId);
  const [run, setRun] = useState(0);
  const [now] = useState(() => Date.now());
  // planned once per visit: answering must not reshuffle the list. A skip test takes a new seed on every visit, so a
  // reload after seeing the solutions gives other questions.
  const [planS, setPlan] = useState<Pick[] | null>(null);
  const plan = planS ?? [];
  const [idx, setIdx] = useState(0);
  const [ok, setOk] = useState<boolean[]>([]);
  const [known, setKnown] = useState<string[] | null>(null);
  useEffect(() => {
    const ctx = liveReviewCtx(now);
    const p = place ? planSkip(place.labs, ctx.open, itemSeed(`skip.${place.id}`, true), 0) : planReview(ctx, itemSeed('review'));
    setPlan(p); setIdx(0); setOk([]); setKnown(null);
  }, [skipId, run]);
  const top = useRef<HTMLHeadingElement>(null);
  const finished = plan.length > 0 && idx >= plan.length;
  const empty = planS !== null && plan.length === 0;
  useEffect(() => { if (finished) top.current?.focus(); }, [finished]);

  const next = (first: boolean) => {
    const res = [...ok, first];
    setOk(res);
    if (idx + 1 >= plan.length && place && skipPassed(res)) {
      const skills = [...new Set(plan.map((x) => x.skill))];
      for (const s of skills) markKnown(s);
      setKnown(skills);
    }
    setIdx(idx + 1);
  };

  const title = place ? place.title : tx(R.title);
  const backHref = place ? place.back : '#/control';
  const ctx = liveReviewCtx(now);
  const soon = candidates(ctx).filter((c) => c.overdue < 0).map((c) => -c.overdue);
  const nextDays = soon.length ? Math.min(...soon) : null;

  return (
    <div class="lab rv ds-page screen">
      <div class="lab-head">
        <PageHead crumbs={place ? [] : [{ href: '#/control', label: t('nav_home') }]} title={bidi(title)} titleRef={top} sub={bidi(tx(place ? R.skipLead : R.lead))} />
      </div>
      {plan.length > 0 && !finished && <p class="muted small" data-test="rv-meta">{bidi(fill(R.meta, { n: plan.length, m: minutesFor(plan.length) }))}</p>}
      {!place && empty && (
        <section class="card" data-test="rv-none">
          <h2>{tx(R.none)}</h2>
          <p>{bidi(nextDays !== null ? fill(R.nextOn, { d: dateIn(nextDays, now) }) : tx(R.noneStart))}</p>
          <a class="ds-btn rv-go" href={backHref}>{tx(R.back)}</a>
        </section>
      )}
      {place && empty && <section class="card" data-test="rv-none"><h2>{tx(R.skipNone)}</h2><a class="ds-btn rv-go" href={place.back}>{tx(R.toMap)}</a></section>}
      {plan.length > 0 && !finished && plan[idx] && (
        <Item key={`${run}-${idx}`} p={plan[idx]!} n={idx + 1} of={plan.length} mode={place ? 'skip' : 'review'} onNext={next} />
      )}
      {finished && (
        <section class="card rv-done" aria-labelledby="rv-done-h" data-test="rv-done">
          <h2 id="rv-done-h">{tx(R.done)}</h2>
          <p role="status">{bidi(fill(R.score, { n: ok.filter(Boolean).length, of: plan.length }))}</p>
          {place && (known ? (
            <>
              <p data-test="skip-pass">{tx(R.skipPass)}</p>
              <ul class="rv-list">{known.map((s) => <li key={s}>{bidi(fill(R.skillIn, { lab: labName(plan.find((x) => x.skill === s)!.lab), s: skillText(s) }))}</li>)}</ul>
            </>
          ) : <p data-test="skip-fail">{tx(R.skipFail)}</p>)}
          {!place && (
            <ul class="rv-list">
              {plan.map((p, i) => {
                const d = daysUntil(getEvidence(p.skill), Date.now(), ctx.offsetMin);
                return (
                  <li key={p.skill} data-test="rv-result">
                    <b>{ok[i] ? tx(R.itemOk) : tx(R.itemNo)}</b> · {bidi(fill(R.skillIn, { lab: labName(p.lab), s: skillText(p.skill) }))}
                    {d !== null && <small class="muted"> · {bidi(fill(R.nextOn, { d: dateIn(Math.max(1, d), Date.now()) }))}</small>}
                  </li>
                );
              })}
            </ul>
          )}
          <div class="rv-acts">
            {place && !known && <button class="ghost" data-test="skip-again" onClick={() => setRun(run + 1)}>{tx(R.skipAgain)}</button>}
            <a class="ds-btn rv-go" href={backHref}>{tx(place ? R.toMap : R.back)}</a>
          </div>
        </section>
      )}
    </div>
  );
}

export default ReviewPage;
