/**
 * Geometry facts of the generic distribution transformer in «المعرض» (#/gallery/tx). Pure data, no three.js: the
 * page (parts list, hotspot anchors) and the scene (src/three/tx/txScene.ts) both read it, and tests/unit/tx3d.test.ts
 * checks it. Metres, y up, the front of the tank toward +z. A generic oil-immersed ONAN unit with a conservator,
 * sized roughly like a 500 kVA, 13.8 kV / 400 V unit; it shows no manufacturer's design.
 */

/** Tank (outer faces), wall thickness, corrugated fins (depth out of the wall, pitch). */
export const TANK = { x0: -0.55, x1: 0.55, z0: -0.3, z1: 0.3, y0: 0.14, y1: 1.15, wall: 0.012, fin: 0.12, pitch: 0.055 } as const;
/** Three-limb core: limb centres, limb radius (stepped section drawn as an octagon), yokes. */
export const CORE = { limbs: [-0.33, 0, 0.33], r: 0.072, y0: 0.24, y1: 1.02, yoke: 0.12, depth: 0.14 } as const;
/** Windings on each limb: LV inside (next to the core), HV outside; radii and height. */
export const WIND = { lv: [0.084, 0.108], hv: [0.12, 0.155], y0: 0.38, y1: 0.88 } as const;
/** Oil surface inside the tank (the tank is full to just under the cover; the conservator takes the expansion). */
export const OIL_Y = 1.135; // just under the cover (TANK.y1 − wall): a conservator unit keeps the main tank full (review TX3D-I1)
/** Conservator: horizontal drum above the cover at the back. */
export const CONS = { x0: -0.42, x1: 0.42, y: 1.5, z: -0.24, r: 0.11 } as const;
/** Bushing rows on the cover: three HV at the front, four LV (a, b, c, n) behind them. */
export const HV_X = [-0.3, 0, 0.3] as const;
export const HV_Z = 0.15;
export const LV_X = [-0.3, -0.1, 0.1, 0.3] as const;
export const LV_Z = -0.06;
/** Off-load tap-changer head on the cover (front right), five positions. */
export const TAP = { x: 0.44, z: 0.2, positions: 5 } as const;

/**
 * Cutaway: one clipping plane z = c keeps the back (z < c). It cuts the tank walls, bottom and fins, the windings and
 * the core, never the cover and what stands on it (bushings, tap-changer head, conservator). 0 = closed; the tank's
 * front wall is gone from `INSIDE_K`; 1 cuts through the middle of the core and windings.
 */
export const CUT = { front: TANK.z1 + TANK.fin + 0.04, back: -0.03 } as const;
export const cutZ = (k: number) => CUT.front + (CUT.back - CUT.front) * Math.min(1, Math.max(0, k));
export const INSIDE_K = 0.4;
/** The cut the page opens when an inside part is chosen (through the HV and LV windings, in front of the core). */
export const SHOW_K = 0.75;

/** Nameplate and earthing terminal on the right (+x) wall, which has no fins; both behind the deepest cut. */
export const PLATE = { y: 0.76, z: -0.1, w: 0.2, h: 0.13 } as const;
export const EARTH = { y: 0.26, z: -0.16 } as const;

export type TxViewId = 'front' | 'cut' | 'top' | 'side';
export const TX_VIEWS: readonly TxViewId[] = ['front', 'cut', 'top', 'side'];

export type TxPartId = 'tank' | 'conservator' | 'oil' | 'hv' | 'lv' | 'tap' | 'core' | 'lvWinding' | 'hvWinding' | 'plate' | 'earth';
/** Hotspot anchors (world metres) and whether the part is only seen through the cutaway. List order = the numbers. */
export const TX_SPOTS: readonly { id: TxPartId; at: readonly [number, number, number]; inside?: boolean }[] = [
  { id: 'tank', at: [TANK.x0 - TANK.fin, 0.62, -0.08] },
  { id: 'conservator', at: [-0.15, CONS.y + CONS.r, CONS.z] },
  { id: 'oil', at: [-0.46, OIL_Y, 0.02], inside: true },
  { id: 'hv', at: [HV_X[0], TANK.y1 + 0.36, HV_Z] },
  { id: 'lv', at: [LV_X[3], TANK.y1 + 0.2, LV_Z] },
  { id: 'tap', at: [TAP.x, TANK.y1 + 0.11, TAP.z] },
  { id: 'core', at: [CORE.limbs[2], CORE.y1 - CORE.yoke / 2, 0.06], inside: true },
  { id: 'lvWinding', at: [CORE.limbs[1], WIND.y1 - 0.08, 0.06], inside: true },
  { id: 'hvWinding', at: [CORE.limbs[0], (WIND.y0 + WIND.y1) / 2, 0.08], inside: true },
  { id: 'plate', at: [TANK.x1 + 0.02, PLATE.y, PLATE.z] },
  { id: 'earth', at: [TANK.x1 + 0.05, EARTH.y, EARTH.z] },
];

/**
 * Exploded view (D-102): the main parts move apart along the vertical axis (y), as when the active part is lifted out
 * of the tank, and back together. At explode k (0…1) a part of group g moves up by `TX_EX_OFF[g] · k` metres. The
 * offsets keep a clear gap of at least `TX_EX_GAP` between neighbouring groups at k = 1 (tests/unit/tx3d.test.ts):
 * tank at the bottom, then the core, the LV winding, the HV winding (the windings slide up off the core limbs), the
 * cover with its bushings and the tap-changer head, and the conservator on top. The leads from the windings to the
 * bushings are hidden while the parts are apart.
 */
export type TxExGroup = 'tank' | 'core' | 'lvWinding' | 'hvWinding' | 'cover' | 'conservator';
export const TX_EX_GAP = 0.1;
export const TX_EX_OFF: Record<TxExGroup, number> = { tank: 0, core: 1.03, lvWinding: 1.79, hvWinding: 2.39, cover: 2.22, conservator: 2.72 };
/** Vertical extent of each group at k = 0 (metres), for the gap check and the camera. */
export const TX_EX_SPAN: Record<TxExGroup, readonly [number, number]> = {
  tank: [0, TANK.y1], core: [CORE.y0, CORE.y1], lvWinding: [WIND.y0, WIND.y1], hvWinding: [WIND.y0 + 0.02, WIND.y1 - 0.02],
  cover: [TANK.y1, TANK.y1 + 0.03 + 0.32 + 0.06], conservator: [TANK.y1 + 0.03, CONS.y + CONS.r],
};
/** Bottom-to-top order of the groups when apart (the legend lists them top to bottom). */
export const TX_EX_ORDER: readonly TxExGroup[] = ['tank', 'core', 'lvWinding', 'hvWinding', 'cover', 'conservator'];
/** The group each listed part moves with (the oil stays in the tank; plate and earthing terminal are on the tank wall). */
export const TX_PART_EX: Record<TxPartId, TxExGroup> = {
  tank: 'tank', conservator: 'conservator', oil: 'tank', hv: 'cover', lv: 'cover', tap: 'cover', core: 'core',
  lvWinding: 'lvWinding', hvWinding: 'hvWinding', plate: 'tank', earth: 'tank',
};
/** Parts pinned while the view is exploded: one per group (with both bushing rows and the tap changer on the cover). */
export const TX_EX_MAIN = ['tank', 'core', 'lvWinding', 'hvWinding', 'hv', 'tap', 'conservator'];
/** Explode at which the parts inside the tank (core, windings) are out of it and their pins may show. */
export const TX_EX_OUT = 0.8;
