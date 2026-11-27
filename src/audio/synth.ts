/**
 * One synthesized trip chime (GDD §6; D-011: audio beyond one chime is v1.x). No audio files; the AudioContext
 * is only created after a user gesture (any action), and a mute setting is respected.
 */
import { store } from '../i18n/i18n';

let ctx: AudioContext | null = null;
export const isMuted = () => store.get('gs.mute') === '1';
export function setMuted(m: boolean) { store.set('gs.mute', m ? '1' : '0'); }

export function chime() {
  if (isMuted()) return;
  try {
    ctx ??= new AudioContext();
    const now = ctx.currentTime;
    for (const [f, dt] of [[880, 0], [660, 0.18]] as const) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, now + dt);
      g.gain.exponentialRampToValueAtTime(0.15, now + dt + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dt + 0.35);
      o.connect(g).connect(ctx.destination);
      o.start(now + dt); o.stop(now + dt + 0.4);
    }
  } catch { /* audio unavailable */ }
}

// ---------- v2 sound design (D-024): synthesized effects + lesson voice ----------
const ac = () => (ctx ??= new AudioContext());
function tone(f0: number, f1: number, dur: number, type: OscillatorType, vol: number, delay = 0) {
  const c = ac(), now = c.currentTime + delay;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, now); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), now + dur);
  g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(vol, now + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  o.connect(g).connect(c.destination); o.start(now); o.stop(now + dur + 0.05);
}
function noise(dur: number, vol: number, freq: number, delay = 0) {
  const c = ac(), now = c.currentTime + delay, n = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
  let seed = 12345; for (let i = 0; i < n; i++) { seed = (seed * 1103515245 + 12345) & 0x7fffffff; d[i] = ((seed / 0x7fffffff) * 2 - 1) * (1 - i / n); }
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8;
  const g = c.createGain(); g.gain.value = vol;
  src.connect(f).connect(g).connect(c.destination); src.start(now);
}
export type Sfx = 'trip' | 'switch' | 'restore' | 'read' | 'blocked';
export function sfx(kind: Sfx) {
  if (isMuted()) return;
  try {
    if (kind === 'trip') { noise(0.25, 0.5, 900); tone(140, 45, 0.6, 'sawtooth', 0.12, 0.02); tone(70, 40, 0.9, 'sine', 0.25, 0.05); }
    else if (kind === 'switch') { noise(0.06, 0.6, 2500); noise(0.09, 0.4, 700, 0.05); }
    else if (kind === 'restore') { tone(55, 60, 0.9, 'sine', 0.15); [523, 659, 784].forEach((f, i) => tone(f, f, 0.5, 'triangle', 0.08, 0.08 + i * 0.09)); }
    else if (kind === 'read') { tone(1200, 1200, 0.07, 'square', 0.04); tone(1600, 1600, 0.07, 'square', 0.04, 0.09); }
    else if (kind === 'blocked') { tone(220, 180, 0.25, 'square', 0.06); }
  } catch { /* audio unavailable */ }
}

let voiceEl: HTMLAudioElement | null = null;
export const isVoiceOn = () => store.get('gs.voice') !== '0';
export function setVoiceOn(v: boolean) { store.set('gs.voice', v ? '1' : '0'); if (!v) voiceEl?.pause(); }
/** Play a pre-recorded narration clip from ./voice/<lang>/<name>.mp3 (stops the previous one). */
export function voice(name: string, lang = 'ar') {
  voiceEl?.pause();
  if (!isVoiceOn() || isMuted()) return;
  try { voiceEl = new Audio(`./voice/${lang}/${name}.mp3`); void voiceEl.play().catch(() => {}); } catch { /* no audio */ }
}
export function stopVoice() { voiceEl?.pause(); }
