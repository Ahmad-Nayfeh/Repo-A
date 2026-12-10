/**
 * Geometry facts of the generic package (pad-mounted) distribution substation in «المعرض» (#/gallery/substation, D-080).
 * Pure data, no three.js: the page (parts list, hotspot anchors, flow steps) and the scene (src/three/sub/subScene.ts)
 * both read it, and tests/unit/sub3d.test.ts checks it. Metres, y up, the doors on the front toward +z.
 *
 * Three compartments side by side behind the front doors, seen from the front: MV (an RMU: two ring switches and a
 * circuit-breaker tee-off, the RMU exhibit's model at 0.88 scale) | transformer (a hermetic ONAN tank, simplified) | LV
 * (incomer, busbars, eight 300 A outgoing MCCBs at 150 mm centres, neutral and earth bars). A concrete plinth carries
 * the enclosure; its front wall is cut open to show the cable trench, the ring cables coming in and the LV feeders going
 * out through ducts in the back wall. An earth electrode in an inspection pit stands at the right front corner.
 * Sizes are drawn (generic), not to any product or to a specification.
 */

/** Concrete plinth with the cable trench inside (floor y = 0). */
export const PLINTH = { x0: -1.75, x1: 1.75, z0: -0.9, z1: 0.9, h: 0.42, slab: 0.08, wall: 0.12 } as const;
/** Enclosure: outer faces; the roof overhangs by `eave`. */
export const ENC = { x0: -1.6, x1: 1.6, z0: -0.75, z1: 0.75, y0: PLINTH.h, y1: PLINTH.h + 2.0, wall: 0.03, eave: 0.07 } as const;
/** Compartments (x ranges of the inside, between the partitions). */
export type CompId = 'mv' | 'tx' | 'lv';
export const COMP: Record<CompId, readonly [number, number]> = { mv: [-1.57, -0.47], tx: [-0.43, 0.73], lv: [0.77, 1.57] };
/** Partitions between compartments (centre x). */
export const PARTS_X = [-0.45, 0.75] as const;
/** Doors: x range of each leaf on the front, the hinge side, and the compartment. Leaves stop under the fixed louvre band. */
export const DOOR_Y = [ENC.y0 + 0.06, ENC.y1 - 0.3] as const;
/**
 * `open`: swing when open (radians, outward). The end doors fold back past 90°; the transformer's two leaves stop at
 * 90°, so they stand edge-on between the compartments instead of covering the MV and LV openings.
 */
export const DOORS: readonly { id: string; comp: CompId; x0: number; x1: number; hinge: 'l' | 'r'; louvres: boolean; open: number }[] = [
  { id: 'mv', comp: 'mv', x0: -1.565, x1: -0.475, hinge: 'l', louvres: false, open: 2.0 },
  { id: 'txL', comp: 'tx', x0: -0.425, x1: 0.15, hinge: 'l', louvres: true, open: Math.PI / 2 },
  { id: 'txR', comp: 'tx', x0: 0.15, x1: 0.725, hinge: 'r', louvres: true, open: Math.PI / 2 },
  { id: 'lv', comp: 'lv', x0: 0.775, x1: 1.565, hinge: 'r', louvres: false, open: 2.0 },
];
/** The door fraction from which the inside hotspots show. */
export const INSIDE_K = 0.6;
/** Smooth door angle for a door fraction k (0 shut … 1 open) and the door's full swing. */
export const doorAngle = (k: number, open: number) => { const t = Math.min(1, Math.max(0, k)); return open * t * t * (3 - 2 * t); };

/** RMU (src/three/rmu/parts.ts built at this scale): placed in the MV compartment, its front toward the door. */
export const RMU_S = 0.88;
export const RMU_AT = { x: -1.02, y: ENC.y0, z: 0.0 } as const;
/** Same as SW_ANGLE.closed in src/three/rmu/pose.ts: all three switches closed (the unit is in service). */
export const RMU_CLOSED = Math.PI / 2;
/** World x of the RMU functions r1 | t | r2 (FX in parts.ts × scale) and the cable-end point under each. */
export const RMU_FX = { r1: RMU_AT.x - 0.4 * RMU_S, t: RMU_AT.x, r2: RMU_AT.x + 0.4 * RMU_S } as const;
/** Where the RMU's cables leave its cable compartments (parts.ts: BUSH.z + 0.11, bottom of the cable stub), world. */
export const RMU_CABLE = { y: RMU_AT.y - 0.115 * RMU_S, z: RMU_AT.z + 0.23 * RMU_S } as const;

/** Transformer: hermetic tank with corrugated fins on the front and back, on skids; MV cable box on its left wall. */
export const TX = { x: 0.17, z: -0.02, w: 0.86, d: 0.46, y0: ENC.y0 + 0.08, h: 0.8, fin: 0.09, pitch: 0.05 } as const;
export const TX_TOP = TX.y0 + TX.h;
export const TX_BOX = { x0: TX.x - TX.w / 2 - 0.16, x1: TX.x - TX.w / 2, y0: TX.y0 + 0.42, y1: TX.y0 + 0.74, z0: TX.z - 0.17, z1: TX.z + 0.17 } as const;
/** LV bushings on the cover (a, b, c, n), back row. */
export const TX_LV_X = [-0.06, 0.1, 0.26, 0.42].map((d) => TX.x + d - 0.18);
export const TX_LV_Z = TX.z - 0.1;

/** LV board: mounting plate on the back wall, incomer at the top, busbars, 2 rows × 4 outgoing MCCBs, N and E bars. */
export const LV = {
  plateZ: -0.6, x: 1.17,
  incomer: { y0: ENC.y0 + 1.24, y1: ENC.y0 + 1.58, w: 0.36, d: 0.2 },
  bus: { y: [ENC.y0 + 1.1, ENC.y0 + 1.04, ENC.y0 + 0.98, ENC.y0 + 0.92], x0: 0.84, x1: 1.5 },
  mccbX: [0.945, 1.095, 1.245, 1.395],
  mccbY: [ENC.y0 + 0.7, ENC.y0 + 0.4],
  mccb: { w: 0.105, h: 0.2, d: 0.12 },
  earthY: ENC.y0 + 0.14,
} as const;
/** Height at which the transformer's LV leads cross the partition into the LV compartment. */
export const LV_LEAD_Y = ENC.y0 + 1.42;
/** Earth electrode (rod) in an inspection pit at the right front corner, and its conductor to the plinth. */
export const ROD = { x: 2.05, z: 0.7 } as const;

export type SubViewId = 'front' | 'mv' | 'tx' | 'lv';
export const SUB_VIEWS: readonly SubViewId[] = ['front', 'mv', 'tx', 'lv'];

export type SubPartId = 'enclosure' | 'ringIn' | 'rmu' | 'interlock' | 'teeOff' | 'transformer' | 'louvres' | 'lvIncomer' | 'lvFeeders' | 'earthing' | 'trench';
/**
 * Hotspot anchors (world metres). `inside`: only seen with the doors open (the page opens them when such a part is
 * picked). `comp`: the compartment the part belongs to. List order = the numbers on the model.
 */
export const SUB_SPOTS: readonly { id: SubPartId; at: readonly [number, number, number]; inside?: boolean; comp?: CompId }[] = [
  { id: 'enclosure', at: [-1.25, ENC.y1 + 0.08, 0.55] },
  { id: 'ringIn', at: [-1.18, 0.2, PLINTH.z1] },
  { id: 'rmu', at: [RMU_FX.r2, ENC.y0 + 1.05 * RMU_S, RMU_AT.z + 0.41 * RMU_S], inside: true, comp: 'mv' },
  { id: 'interlock', at: [RMU_FX.t, ENC.y0 + 0.45 * RMU_S, RMU_AT.z + 0.42 * RMU_S], inside: true, comp: 'mv' },
  { id: 'teeOff', at: [(TX_BOX.x0 + TX_BOX.x1) / 2, TX_BOX.y0 - 0.12, TX_BOX.z1], inside: true, comp: 'tx' },
  { id: 'transformer', at: [TX.x + 0.2, TX.y0 + TX.h * 0.55, TX.z + TX.d / 2 + TX.fin], inside: true, comp: 'tx' },
  { id: 'louvres', at: [0.15, ENC.y1 - 0.15, ENC.z1 + 0.02] },
  { id: 'lvIncomer', at: [LV.x, (LV.incomer.y0 + LV.incomer.y1) / 2, LV.plateZ + LV.incomer.d + 0.01], inside: true, comp: 'lv' },
  { id: 'lvFeeders', at: [LV.mccbX[3], LV.mccbY[0], LV.plateZ + LV.mccb.d + 0.02], inside: true, comp: 'lv' },
  { id: 'earthing', at: [ROD.x, 0.12, ROD.z] },
  { id: 'trench', at: [1.05, 0.2, PLINTH.z1] },
];

/**
 * How power flows through it: the five steps of the overlay, each with the path the highlight draws (world points).
 * MV steps are drawn warm, LV steps cool. The path runs inside the equipment, so it is drawn over it (an x-ray line).
 */
export type FlowStep = 'ring' | 'rmu' | 'tx' | 'lv' | 'feeders';
export const FLOW_STEPS: readonly FlowStep[] = ['ring', 'rmu', 'tx', 'lv', 'feeders'];
type P3 = readonly [number, number, number];
const TY = 0.17; // trench run height
const busY = ENC.y0 + 1.17 * RMU_S; // RMU busbar height
export const FLOW_PATHS: Record<FlowStep, { mv: boolean; paths: P3[][] }> = {
  ring: { mv: true, paths: [
    [[RMU_FX.r1, TY, PLINTH.z0 - 0.15], [RMU_FX.r1, TY, RMU_CABLE.z], [RMU_FX.r1, RMU_CABLE.y + 0.2, RMU_CABLE.z]],
    [[RMU_FX.r2, RMU_CABLE.y + 0.2, RMU_CABLE.z], [RMU_FX.r2, TY, RMU_CABLE.z], [RMU_FX.r2, TY, PLINTH.z0 - 0.15]],
  ] },
  rmu: { mv: true, paths: [
    [[RMU_FX.r1, RMU_CABLE.y + 0.2, RMU_CABLE.z], [RMU_FX.r1, busY, -0.06], [RMU_FX.r2, busY, -0.06], [RMU_FX.r2, RMU_CABLE.y + 0.2, RMU_CABLE.z]],
    [[RMU_FX.t, busY, -0.06], [RMU_FX.t, RMU_CABLE.y + 0.2, RMU_CABLE.z]],
  ] },
  tx: { mv: true, paths: [
    [[RMU_FX.t, RMU_CABLE.y + 0.2, RMU_CABLE.z], [RMU_FX.t, TY, RMU_CABLE.z], [TX_BOX.x0 + 0.06, TY, RMU_CABLE.z], [TX_BOX.x0 + 0.06, TX_BOX.y0, TX.z], [TX_BOX.x1, (TX_BOX.y0 + TX_BOX.y1) / 2, TX.z], [TX.x - 0.2, TX.y0 + 0.4, TX.z]],
  ] },
  lv: { mv: false, paths: [
    [[TX.x - 0.2, TX.y0 + 0.4, TX.z], [TX_LV_X[1]!, TX_TOP, TX_LV_Z], [TX_LV_X[1]!, LV_LEAD_Y, TX_LV_Z], [LV.x - LV.incomer.w / 2 - 0.08, LV_LEAD_Y, TX_LV_Z], [LV.x - LV.incomer.w / 2 - 0.08, (LV.incomer.y0 + LV.incomer.y1) / 2, LV.plateZ + 0.1], [LV.x, (LV.incomer.y0 + LV.incomer.y1) / 2, LV.plateZ + 0.12], [LV.x, LV.bus.y[1], LV.plateZ + 0.08]],
    [[LV.bus.x0 + 0.06, LV.bus.y[1], LV.plateZ + 0.08], [LV.bus.x1 - 0.06, LV.bus.y[1], LV.plateZ + 0.08]],
  ] },
  feeders: { mv: false, paths: LV.mccbX.flatMap((x, i) => {
    const z = LV.plateZ + LV.mccb.d + 0.04 + (i % 2) * 0.03;
    return [
      [[x, LV.bus.y[1], LV.plateZ + 0.08], [x, LV.mccbY[0], z], [x, TY, z], [x, TY, PLINTH.z0 - 0.15]],
      [[x + 0.02, LV.mccbY[1] + 0.1, z + 0.06], [x + 0.02, TY + 0.05, z + 0.06], [x + 0.02, TY + 0.05, PLINTH.z0 - 0.15]],
    ] as P3[][];
  }) },
};
