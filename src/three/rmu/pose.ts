import { FN_IDS, energy, type FnId, type FnKind, type Net, type SwPos } from '../../engine/switchgear';

/**
 * Engine state → what the RMU scene shows (research/X2 §3.6). Pure: no three.js, no time; unit-tested in Node.
 * The scene eases its parts toward these targets (or jumps under reduced motion); the same state always gives
 * the same pose.
 */
export interface FnView {
  kind: FnKind;
  sw: SwPos;
  cb: 'closed' | 'open' | null;
  fuses: boolean[] | null;
  tripped: boolean;
  cover: 'open' | 'closed';
  test: 'open' | 'closed';
  lockMain: boolean;
  lockEarth: boolean;
  tag: boolean;
  /** VPIS lamps L1 L2 L3 */
  vpis: boolean[];
  /** caution notice / barrier for an adjacent live unit (field procedures, rule 5) */
  screen: boolean;
}
export interface RmuView { id: string; gasOk: boolean; fns: Record<FnId, FnView> }
export interface SceneView { rmus: RmuView[] }

/** Engine state → scene view. `screens`: RMUs whose live units carry caution notices; `work`: the ports being worked on. */
export function viewOf(net: Net, screens: string[] = [], work: string[] = []): SceneView {
  const e = energy(net);
  return {
    rmus: net.rmus.map((r) => ({
      id: r.id, gasOk: r.gasOk,
      fns: Object.fromEntries(FN_IDS.map((fn) => {
        const f = r.fns[fn], p = `${r.id}.${fn}`, on = e.live.has(p);
        return [fn, {
          kind: f.kind, sw: f.sw, cb: f.cb, fuses: f.fuses ? [...f.fuses] : null, tripped: f.tripped, cover: f.cover, test: f.test,
          lockMain: f.lock.main, lockEarth: f.lock.earth, tag: f.tag, vpis: [on, on, on],
          screen: screens.includes(r.id) && !work.includes(p),
        } satisfies FnView];
      })) as Record<FnId, FnView>,
    })),
  };
}

const PI = Math.PI;
/**
 * Rotation of the 3-position switch shaft (radians about the unit's x axis, measured from the front toward the top).
 * The same angle drives the mimic indicator on the front panel, so both always agree:
 * closed = up to the busbar contact (90°), open = between (150°), earthed = down to the earth contact (210°).
 * The order is monotonic, as on a real 3-position switch: closed and earthed are never adjacent.
 */
export const SW_ANGLE: Record<SwPos, number> = { closed: PI / 2, open: (5 * PI) / 6, earthed: (7 * PI) / 6 };

/** Cable compartment cover: hinged on its left edge, swung out ~109° when open. */
export const COVER_ANGLE = { closed: 0, open: -1.9 } as const;
/** Cable test access flap (on the cover): turned up when open. */
export const TEST_ANGLE = { closed: 0, open: -1.35 } as const;
/** Gas gauge needle (radians from 12 o'clock, clockwise positive): green zone vs red zone. */
export const GAUGE_ANGLE = { ok: 0.55, low: -1.05 } as const;

/** Shutters over the operating-shaft sockets: the interlock made visible (the shaft that cannot move is covered). */
export function shutters(sw: SwPos): { main: boolean; earth: boolean } {
  return { main: sw === 'earthed', earth: sw === 'closed' };
}

/** Position indicator flag: index into the atlas (0 = I closed, 1 = O open, 2 = earthed). */
export const FLAG: Record<SwPos, number> = { closed: 0, open: 1, earthed: 2 };

/** One target pose per functional unit (numbers only; the scene maps them onto meshes). */
export interface FnPose { shaft: number; cover: number; test: number; shutMain: boolean; shutEarth: boolean; flag: number; lamps: boolean[]; cbFlag: number | null; fuseRed: boolean; blown: boolean[] }
export function poseOf(f: FnView): FnPose {
  const sh = shutters(f.sw);
  return {
    shaft: SW_ANGLE[f.sw], cover: COVER_ANGLE[f.cover], test: TEST_ANGLE[f.test], shutMain: sh.main, shutEarth: sh.earth,
    flag: FLAG[f.sw], lamps: [...f.vpis], cbFlag: f.cb === null ? null : f.cb === 'closed' ? 0 : 1,
    fuseRed: f.kind === 'fuse' && f.tripped, blown: f.fuses ? [...f.fuses] : [false, false, false],
  };
}

/** Eased approach toward a target, frame-rate independent (exponential smoothing written with arithmetic only). */
export function approach(cur: number, target: number, dt: number, rate = 9): number {
  const k = Math.min(1, dt * rate);
  const v = cur + (target - cur) * k;
  return Math.abs(target - v) < 1e-3 ? target : v;
}

/** Cutaway slider (0 … 1) → clipping plane constant (front plane z = c; everything in front of it is cut). */
export const CUT = { from: 0.46, to: -0.02 } as const;
export function cutZ(k: number): number { const t = Math.min(1, Math.max(0, k)); return CUT.from + (CUT.to - CUT.from) * t; }
