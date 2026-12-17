import { useEffect, useRef, useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { t, lang, setLang, digits, setDigits, store, fmt } from '../i18n/i18n';
import { isMuted, setMuted, isVoiceOn, setVoiceOn } from '../audio/synth';
import { ENGINE_VERSION } from '../engine/version';
import { webglOk } from '../three/gpu';
import { diagText, fallbackLevel, readDiag, setFallbackLevel } from '../three/diag';
import { Icon } from './icons';
import { PageHead } from './PageHead';
import { motionPref, setMotionPref, type MotionPref } from './motion';
import { exportCode, parseCode, applyImport, collect, summarize, type Summary } from '../career/transfer';

/** One labelled segmented control (radio group). */
function Seg<T extends string>({ id, label, value, options, onChange, note }: { id: string; label: string; value: T; options: { v: T; label: string; dir?: 'ltr' | 'rtl' }[]; onChange: (v: T) => void; note?: string }) {
  return (
    <div class="set-row stack">
      <span class="set-label" id={id}>{label}{note && <small>{note}</small>}</span>
      <div class="seg" role="radiogroup" aria-labelledby={id}>
        {options.map((o) => (
          <button key={o.v} type="button" role="radio" aria-checked={value === o.v} class={value === o.v ? 'on' : ''} dir={o.dir}
            onClick={() => onChange(o.v)}>{o.label}</button>
        ))}
      </div>
    </div>
  );
}

function Switch({ icon, label, checked, onChange }: { icon: string; label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label class="set-row">
      <span class="set-ico" aria-hidden="true"><Icon name={icon} size={20} /></span>
      <span class="set-label">{label}</span>
      <input type="checkbox" role="switch" class="switch" checked={checked} onChange={(e) => onChange((e.target as HTMLInputElement).checked)} />
    </label>
  );
}

function Group({ title, icon, children }: { title: string; icon: string; children: ComponentChildren }) {
  return (
    <section class="set-group">
      <h2 class="set-h"><Icon name={icon} size={16} /> {title}</h2>
      <div class="set-card">{children}</div>
    </section>
  );
}

export function Settings({ theme, setTheme }: { theme: string; setTheme: (t: string) => void }) {
  void lang.value; void digits.value;
  const [muted, setM] = useState(isMuted());
  const [voiceOn, setV] = useState(isVoiceOn());
  const [view, setView] = useState(store.get('gs.view') === '2d' ? '2d' : '3d');
  const [q3d, setQ] = useState(store.get('gs.q3d') ?? 'auto');
  const [motion, setMo] = useState<MotionPref>(motionPref());
  const gl = webglOk();
  return (
    <div class="settings-page ds-page ds-narrow screen">
      <PageHead crumbs={null} title={t('settings')} sub={t('st_sub')} />

      <Group title={t('st_display')} icon="globe">
        <Seg id="st-lang" label={t('language')} value={lang.value} onChange={setLang}
          options={[{ v: 'ar', label: 'العربية' }, { v: 'en', label: 'English' }]} />
        <Seg id="st-theme" label={t('theme')} value={theme === 'light' || theme === 'dark' ? theme : 'auto'} onChange={setTheme}
          options={[{ v: 'auto', label: t('motion_device') }, { v: 'light', label: t('themeLight') }, { v: 'dark', label: t('themeDark') }]} />
        <Seg id="st-digits" label={t('digitsLabel')} note={lang.value === 'en' ? t('st_digitsNote') : undefined} value={digits.value} onChange={setDigits}
          options={[{ v: 'latn', label: t('digitsLatn') }, { v: 'arab', label: t('digitsArab') }]} />
        <Seg id="st-motion" label={t('st_motion')} note={t('st_motionNote')} value={motion} onChange={(v) => { setMotionPref(v); setMo(v); }}
          options={[{ v: 'device', label: t('motion_device') }, { v: 'reduce', label: t('motion_reduce') }, { v: 'full', label: t('motion_full') }]} />
      </Group>

      <Group title={t('st_sound')} icon="sound">
        <Switch icon={muted ? 'mute' : 'sound'} label={t('st_soundFx')} checked={!muted} onChange={(on) => { setMuted(!on); setM(!on); }} />
        <Switch icon="hand" label={t('st_voice')} checked={voiceOn} onChange={(on) => { setVoiceOn(on); setV(on); }} />
      </Group>

      {gl && <Group title={t('st_map')} icon="cube">
        <Seg id="st-view" label={t('st_mapDefault')} value={view} onChange={(v) => { setView(v); store.set('gs.viewV3', '1'); store.set('gs.view', v); }}
          options={[{ v: '3d', label: t('mapCity') }, { v: '2d', label: t('mapDiagram') }]} />
        <Seg id="st-q3d" label={t('st_q3d')} value={q3d} onChange={(v) => { setQ(v); if (v === 'auto') { try { localStorage.removeItem('gs.q3d'); } catch { /* storage unavailable */ } } else store.set('gs.q3d', v); }}
          options={[{ v: 'auto', label: t('q_auto') }, { v: 'low', label: t('q_low') }, { v: 'medium', label: t('q_medium') }, { v: 'high', label: t('q_high') }]} />
      </Group>}

      <Diag3dBlock />

      <Transfer />

      <Group title={t('st_about')} icon="info">
        <a class="set-row link-row" href="#/notes"><span class="set-label">{t('modelNotes')}</span><Icon name="chev" size={18} class="chev" /></a>
        <a class="set-row link-row" href="#/glossary"><span class="set-label">{t('glossary')}</span><Icon name="chev" size={18} class="chev" /></a>
        <a class="set-row link-row" href="#/about"><span class="set-label">{t('about')}</span><Icon name="chev" size={18} class="chev" /></a>
      </Group>
      <footer class="set-foot">
        <p>{t('footer')} <a href="#/about">{t('footerMore')}</a></p>
        <p dir="auto">{t('title')} · {t('st_version', { v: String(ENGINE_VERSION) })}</p>
      </footer>
    </div>
  );
}

/**
 * «تشخيص العرض ثلاثي الأبعاد» (D-108): the last self-check of the 3D lesson scene (src/three/diag.ts): the GPU as the
 * browser names it, the quality tier, the fallback the scene stepped down to and any shader error, with a copy button so a
 * report is one tap; and a button that tries the full 3D again.
 */
function Diag3dBlock() {
  const [d] = useState(readDiag);
  const [lv, setLv] = useState(fallbackLevel);
  const [copied, setCopied] = useState(false);
  const text = diagText(d, lv);
  const copy = async () => { try { await navigator.clipboard.writeText(text); setCopied(true); } catch { (document.getElementById('st-diag') as HTMLTextAreaElement | null)?.select(); } };
  return (
    <section class="set-group" data-test="diag3d">
      <h2 class="set-h"><Icon name="cube" size={16} /> {t('st_diag')}</h2>
      <p class="set-note">{lv > 0 ? t('st_diagFallback', { n: String(lv) }) : t('st_diagOk')}</p>
      <textarea id="st-diag" class="set-diag" readOnly rows={5} dir="ltr" value={text} aria-label={t('st_diag')} />
      <div class="set-row">
        <button type="button" class="ds-btn" onClick={copy} data-test="diag-copy">{copied ? t('st_diagCopied') : t('st_diagCopy')}</button>
        {lv > 0 && <button type="button" class="ds-btn" onClick={() => { setFallbackLevel(0); setLv(0); }} data-test="diag-reset">{t('st_diagReset')}</button>}
      </div>
    </section>
  );
}

const storage = (): Storage | null => { try { return localStorage; } catch { return null; } };

function Transfer() {
  const [code, setCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [paste, setPaste] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [pending, setPending] = useState<{ keys: Record<string, string>; now: Summary; next: Summary } | null>(null);
  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';
  const s = storage();

  const doExport = async () => { if (!s) return; setCopied(false); setCode(await exportCode(s)); };
  const copy = async () => {
    if (!code) return;
    try { await navigator.clipboard.writeText(code); setCopied(true); } catch {
      const ta = document.getElementById('tr-code') as HTMLTextAreaElement | null; ta?.select(); // let the player copy by hand
    }
  };
  const share = async () => { if (code) { try { await navigator.share({ title: t('tr_shareTitle'), text: code }); } catch { /* dismissed */ } } };
  const check = async () => {
    setErr(null);
    const r = await parseCode(paste);
    if (!r.ok) { setErr(t(`tr_err_${r.error}`)); return; }
    setPending({ keys: r.keys, now: summarize(s ? collect(s) : {}), next: summarize(r.keys) });
  };
  const confirm = () => {
    if (!s || !pending) return;
    applyImport(s, pending.keys);
    history.replaceState(history.state, '', '#/control'); // keeps the in-app depth stamp (D-098 review M-3) // the rank and certifications show what was imported
    location.reload();
  };

  return (
    <section class="set-group">
      <h2 class="set-h"><Icon name="share" size={16} /> {t('tr_title')}</h2>
      <div class="set-card pad">
        <p class="set-desc">{t('tr_desc')}</p>
        <button class="primary wide" onClick={doExport} data-test="tr-export"><Icon name="share" size={18} /> {t('tr_export')}</button>
        {code && <div class="tr-out">
          <label for="tr-code" class="set-label">{t('tr_codeLabel')}</label>
          <textarea id="tr-code" class="code-box" readOnly dir="ltr" rows={3} value={code} onFocus={(e) => (e.target as HTMLTextAreaElement).select()} />
          <div class="btns">
            <button onClick={copy}><Icon name={copied ? 'check' : 'copy'} size={18} /> {copied ? t('tr_copied') : t('tr_copy')}</button>
            {canShare && <button onClick={share}><Icon name="share" size={18} /> {t('tr_share')}</button>}
          </div>
        </div>}
        <hr />
        <label for="tr-paste" class="set-label">{t('tr_import')}</label>
        <textarea id="tr-paste" class="code-box" dir="ltr" rows={3} placeholder={t('tr_paste')} value={paste}
          onInput={(e) => { setPaste((e.target as HTMLTextAreaElement).value); setErr(null); }} spellcheck={false} autocomplete="off" />
        {err && <p class="tr-err" role="alert">{err}</p>}
        <button class="wide" onClick={check} disabled={!paste.trim()}><Icon name="import" size={18} /> {t('tr_check')}</button>
      </div>
      {pending && <ConfirmImport now={pending.now} next={pending.next} onCancel={() => setPending(null)} onConfirm={confirm} />}
    </section>
  );
}

function ConfirmImport({ now, next, onCancel, onConfirm }: { now: Summary; next: Summary; onCancel: () => void; onConfirm: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    (box.current?.querySelector('button') as HTMLElement | null)?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onCancel(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const rows: [string, keyof Summary][] = [['tr_xp', 'xp'], ['tr_cards', 'cards'], ['tr_jobs', 'jobs'], ['tr_stars', 'stars']];
  return (
    <div class="modal-back" role="dialog" aria-modal="true" aria-labelledby="tr-confirm-title">
      <div class="modal tr-modal" ref={box}>
        <h3 id="tr-confirm-title">{t('tr_confirmTitle')}</h3>
        <table class="tr-compare">
          <thead><tr><th /><th>{t('tr_now')}</th><th>{t('tr_incoming')}</th></tr></thead>
          <tbody>{rows.map(([k, f]) => <tr key={f}><th scope="row">{t(k)}</th><td>{fmt(now[f])}</td><td class={next[f] !== now[f] ? 'chg' : ''}>{fmt(next[f])}</td></tr>)}</tbody>
        </table>
        <p class="warn-text">{t('tr_warn')}</p>
        <p class="muted small">{t('tr_tip')}</p>
        <div class="btns">
          <button onClick={onCancel}>{t('cancel')}</button>
          <button class="primary" onClick={onConfirm}>{t('tr_confirm')}</button>
        </div>
      </div>
    </div>
  );
}
